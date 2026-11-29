#!/usr/bin/env bash
# npm run ship-queue -- <worktree> [--wait] [--dry-run] [--reviewed "<stamp> <who, what they found>"]
#   [--orchestrator-read "<what changed in the tests>"] [--nightly-known "<why>"] [--main-known "<why>"]
# The orchestrator's merge queue, for Claude or Codex: one ship at a time across every session on this machine.
#   1. The review trigger is dev/review-stamp.ts (its REVIEW_PATHS and test rules; each file's rule is printed). Refuses
#      a branch with a file that needs review unless --reviewed starts with the review stamp of exactly those files'
#      diff, recomputed here before any rebase, so a fix pushed after the review needs a new review (orchestrate-boogle skill,
#      "Review"). A branch whose review-path files are only tests with no assertion change needs --orchestrator-read.
#   1b. Holds a review-path branch (either kind) while the last scenarios verdict (the weekly job, or `npm run daily --
#      scenarios` by hand) is not a pass, unless --nightly-known says why, and while a `red-main` issue is open, unless
#      --main-known says why (it is the fix, or unrelated).
#      --dry-run stops after these checks.
#   2. Takes a machine-wide lock for the local part only (rebase, gate, push), so the next ship can start while CI runs.
#   3. Runs dev/codex/ship-branch.sh from the trusted checkout (../boogle-trusted, detached at origin/main), never from
#      the branch being shipped; a missing or broken trusted checkout is exit 1.
#      ship-branch uses the trusted rule-rebase tool for pinned railway output and version collisions.
#   4. With --wait, polls up to 30 minutes for the commits on origin/main, starts CI once if none ran for the push, and
#      reruns a cancelled CI run's failed jobs once (a job at its time limit on a slow runner).
# Exit: 0 shipped (with --wait: on main; with --dry-run: checks passed), 1 cannot ship (no trusted checkout), 4 needs
# review, the stamp is stale or the orchestrator's read is missing, 5 not on main after the wait, 6 held by a red
# nightly, 7 held by a red main, 8 with --wait: the ship conflicts with main, seen while its CI runs or on its pull
# request (rerun to reship). An append-only calls-log conflict is retried once through the same gates. 9 held
# by the world wipe (players are on), 10 another ship-queue is already shipping this worktree, 11 conflicts with a
# pending ship before the check, 12 Auto-merge failed or was cancelled before opening a PR, otherwise ship-branch's status.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
raw="${1:?worktree path}"
shift
# npm on Windows splits unquoted paths with spaces (e.g. "Claude work") across argv before bash sees them.
while [ ! -d "$raw" ] && [ $# -gt 0 ] && [[ "$1" != --* ]]; do
  raw="$raw $1"
  shift
done
if [ ! -d "$raw" ]; then
  echo "ship-queue: worktree directory not found: $raw" >&2
  exit 1
fi
wt=$(cd "$raw" && pwd) || exit 1
gitdir=$(git -C "$wt" rev-parse --absolute-git-dir) || exit 1
log=$(mktemp "$gitdir/ship-queue.log.XXXXXXXX") || exit 1
ship_queue() (
wait=0 dry=0 reviewed='' known='' read='' mainknown=''
while [ $# -gt 0 ]; do
  case "$1" in
    --wait) wait=1 ;;
    --dry-run) dry=1 ;;
    --reviewed) reviewed="${2:?--reviewed needs a note}"; shift ;;
    --orchestrator-read) read="${2:?--orchestrator-read needs a note}"; shift ;;
    --nightly-known) known="${2:?--nightly-known needs a reason}"; shift ;;
    --main-known) mainknown="${2:?--main-known needs a reason}"; shift ;;
    *) echo "Unknown argument: $1"; exit 1 ;;
  esac
  shift
done
# The pinned Node (.nvmrc) from nvm, first on PATH: the one lookup is dev/node-version.ts.
if bin=$(node "$here/node-version.ts" --bin); then PATH="$bin:$PATH"; fi
main=$(git -C "$wt" worktree list --porcelain | sed -n '1s/^worktree //p')
trusted=${BOOGLE_TRUSTED:-$(dirname "$main")/boogle-trusted}

preflight() (
# One line per review-path file: `review <file>: <rule>` or `read <file>: <rule>` (dev/review-stamp.ts owns the list).
verdicts=$(node "$here/review-stamp.ts" "$wt" --files --no-fetch --base "$1") || exit 1
risky=$(grep '^review ' <<<"$verdicts" || true)
if [ -n "$risky" ]; then
  # Computed before ship-branch rebases; dev/review-stamp.ts says why a rebase onto unrelated main commits keeps it.
  stamp=$(node "$here/review-stamp.ts" "$wt" --id --no-fetch --base "$1") || exit 1
  given=${reviewed%% *}
  if [ -z "$reviewed" ]; then
    echo "ship-queue: needs an independent review before it ships (rule per file; the stamp covers the read files too):"
    echo "$verdicts" | sed "s/^/  /"
    echo "Review it (orchestrate-boogle skill, \"Review\"), then pass --reviewed \"$stamp <who, what they found>\"."
    exit 4
  elif ! [[ "$given" =~ ^[0-9a-f]{12}$ ]]; then
    echo "ship-queue: --reviewed must start with the review stamp of the code that was read (npm run review-stamp -- $wt)."
    echo "  got: $reviewed"
    exit 4
  elif [ "$given" != "$stamp" ]; then
    echo "ship-queue: the reviewed files changed after the review (stamp $given, now $stamp): re-review, then pass the new stamp."
    echo "$verdicts" | sed "s/^/  /"
    exit 4
  fi
  echo "ship-queue: reviewed: $reviewed"
elif [ -n "$verdicts" ]; then
  if [ -z "$read" ]; then
    echo "ship-queue: review-path changes require orchestrator read (no independent review needed; rule per file):"
    echo "$verdicts" | sed 's/^read /  /'
    echo "Read them yourself, then pass --orchestrator-read \"<what changed>\"."
    exit 4
  fi
  echo "ship-queue: orchestrator read: $read"
fi
if [ -n "$verdicts" ]; then
  # The newest scenarios verdict, scheduled or by hand (dev/daily/verdicts.ts, the heartbeat's reader too).
  verdict=$(env ${BOOGLE_DAILY_DIR:+BOOGLE_DAILY_STATE="$BOOGLE_DAILY_DIR"} node "$here/daily/verdicts.ts" scenarios 2>/dev/null | tail -1)
  if [ -z "$verdict" ]; then
    echo "ship-queue: no scenarios run recorded; not held."
  elif ! [[ "$verdict" =~ ^Daily\ scenarios:\ passed\. ]]; then
    echo "ship-queue: the last nightly scenarios run was not a pass:"
    echo "  $verdict"
    if [ -z "$known" ]; then
      echo 'Review-path ships wait for a green scenarios run (weekly, or npm run daily -- scenarios). Look at the evidence; if it is unrelated or already tracked, pass'
      echo '--nightly-known "<why this failure is unrelated or already tracked>".'
      exit 6
    fi
    echo "ship-queue: nightly known: $known"
  fi
  # Red combinations are why main CI runs: a review-path ship waits for a green main (ci.yml's red-main job closes the
  # issue). If GitHub cannot be read, say so and do not hold.
  if ! red=$(gh issue list --label red-main --state open --limit 1 --json number,url --jq '.[] | "#\(.number) \(.url)"' 2>/dev/null); then
    echo "ship-queue: could not read red-main issues (gh); not held."
  elif [ -n "$red" ]; then
    echo "ship-queue: main is red ($red)."
    if [ -z "$mainknown" ]; then
      echo 'Review-path ships wait for a green main; ci-autofix bisects and opens a claude/fix-main-* PR. If this branch is the fix or'
      echo 'the failure is unrelated, pass --main-known "<why>".'
      exit 7
    fi
    echo "ship-queue: main known: $mainknown"
  fi
fi
)
git -C "$wt" fetch -q origin
preflight origin/main || exit $?
if [ "$dry" = 1 ]; then echo "ship-queue: dry run, checks passed; nothing locked or shipped."; exit 0; fi
# The trusted checkout must be a checkout of its own with the ship script, or nothing could ship: never report success.
if ! [ -f "$trusted/dev/codex/ship-branch.sh" ] ||
  # Both sides go through cd and pwd -P: on Windows git prints C:/... where Git Bash's pwd prints /c/....
  [ "$(cd "$(git -C "$trusted" rev-parse --show-toplevel 2>/dev/null || echo /nonexistent)" 2>/dev/null && pwd -P)" != \
    "$(cd "$trusted" && pwd -P)" ]; then
  echo "ship-queue: no trusted checkout at $trusted: git -C $main worktree add --detach $trusted origin/main"
  exit 1
fi

lock=${BOOGLE_SHIP_LOCK:-/tmp/boogle-ship-$(id -u).lock}
# One ship-queue per worktree, held through --wait: two sessions of one thread shipped one ../boogle-wake commit twice
# (27 November: #2634 and its empty twin #2635, whose --wait then polled a closed pull request for 30 minutes).
wtlock="$lock.wt-$(printf '%s' "$wt" | cksum | cut -d' ' -f1)"
wtunlock() { rm -f "${wtlock:?}/pid"; rmdir "$wtlock" 2>/dev/null; }
until mkdir "$wtlock" 2>/dev/null; do
  other=$(cat "$wtlock/pid" 2>/dev/null || true)
  [ -n "$other" ] || { sleep 1; other=$(cat "$wtlock/pid" 2>/dev/null || true); } # just taken: its pid is being written
  if [ -n "$other" ] && kill -0 "$other" 2>/dev/null; then
    echo "ship-queue: another ship-queue (pid $other) is already shipping $wt; nothing done. Read its log or its pull request."
    exit 10
  fi
  rm -f "${wtlock:?}/pid"; rmdir "$wtlock" 2>/dev/null # a dead ship's
done
echo $$ >"$wtlock/pid"
trap wtunlock EXIT
retry_base='' stale_branch='' stale_sha='' conflict_message=''
probe_pending() (
  cd "$wt" || return 1
  git fetch -q --prune origin '+refs/heads/main:refs/remotes/origin/main' \
    '+refs/heads/ship/*:refs/remotes/origin/ship/*' || return 1
  local base status runs batch branch tip candidate pending clash prs pr
  base=$(git rev-parse origin/main) || return 1
  # Live means push/dispatch CI queued or running for the exact remote tip, with an open PR or none yet.
  # Two bulk queries avoid a request per old ship ref. A push with no visible run yet falls outside this probe.
  runs=''
  for status in queued in_progress; do
    batch=$(gh run list --workflow ci.yml --status "$status" --limit 100 \
      --json headBranch,headSha,event --jq '.[] | select((.headBranch | startswith("ship/")) and
        (.event == "push" or .event == "workflow_dispatch")) | [.headBranch, .headSha] | @tsv') || return 1
    runs+="$batch"$'\n'
  done
  # Project both tips onto main while retaining shared branch history for stacked ships.
  # These temporary commits are unreachable. The merge does not change the index, worktree, or refs.
  on_main() {
    local tree
    tree=$(git merge-tree --write-tree --no-messages "$base" "$1") || return $?
    git -c user.name=ship-queue -c user.email=ship-queue@localhost commit-tree "$tree" -p "$base" -p "$1" \
      -m 'ship conflict probe' ||
      return 2
  }
  candidate=''
  while IFS=$'\t' read -r branch tip; do
    [[ "$branch" == ship/* && "$tip" =~ ^[0-9a-f]{40,64}$ ]] || continue
    [ "$(git rev-parse -q --verify "refs/remotes/origin/$branch")" = "$tip" ] || continue
    git merge-base --is-ancestor "$tip" "$base"
    status=$?
    [ "$status" = 0 ] && continue
    [ "$status" = 1 ] || return 1
    if [ -z "$candidate" ]; then candidate=$(on_main HEAD) || return 1; fi
    pending=$(on_main "$tip")
    status=$?
    [ "$status" = 1 ] && continue # This ship already conflicts with main.
    [ "$status" = 0 ] || return 1
    clash=$(git merge-tree --write-tree --name-only --no-messages "$pending" "$candidate")
    status=$?
    [ "$status" = 0 ] && continue
    [ "$status" = 1 ] && [ -n "$clash" ] || return 1
    prs=$(gh pr list --head "$branch" --base main --state all --json url,state,headRefOid,isCrossRepository \
      --jq ".[] | select(.headRefOid == \"$tip\" and (.isCrossRepository | not)) | \"\(.state) \(.url)\"") || return 1
    pr=$(sed -n 's/^OPEN //p' <<<"$prs" | head -1)
    [ -z "$prs" ] || [ -n "$pr" ] || continue
    clash=${clash#*$'\n'}
    echo "ship-queue: pending ship $branch ($tip${pr:+, $pr}) conflicts in ${clash//$'\n'/, }. Rebase this branch over $tip now, resolve the conflicts, then rerun ship-queue once $tip is on main."
    return 11
  done <<<"$runs"
  return 0
)

clean_dead_push() (
  # Only retire the ref this invocation pushed, and only while it still points at the checked commit.
  [[ "$pushed" == ship/* && "$sha" == "${pushed##*-}"* && "${pushed##*-}" =~ ^[0-9a-f]{7,64}$ ]] || return 1
  cd "$wt" || return 1
  local runs id cancelled='' numbers number closed='' failed=0
  runs=$(gh run list --branch "$pushed" --commit "$sha" --workflow ci.yml --limit 100 --json status,databaseId \
    --jq '.[] | select(.status == "queued" or .status == "in_progress") | .databaseId') || return 1
  for id in $runs; do
    if gh run cancel "$id" >/dev/null; then cancelled+=" $id"; else failed=1; fi
  done
  # The lease only guards this deletion against a concurrent ref change.
  git push --force-with-lease="refs/heads/$pushed:$sha" origin --delete "$pushed" >/dev/null || return 1
  numbers=$(gh pr list --head "$pushed" --base main --state open --json number,headRefOid,isCrossRepository \
    --jq ".[] | select(.headRefOid == \"$sha\" and (.isCrossRepository | not)) | .number") || return 1
  for number in $numbers; do
    if gh pr close "$number" >/dev/null; then closed+=" #$number"; else failed=1; fi
  done
  [ "$failed" = 0 ] || return 1
  echo "${cancelled:+cancelled CI runs${cancelled}; }deleted $pushed${closed:+; closed${closed}}"
)

close_stale() {
  [ -n "$stale_branch" ] || return 0
  local number
  number=$(gh pr list --head "$stale_branch" --base main --state open --json number,headRefOid \
    --jq ".[] | select(.headRefOid == \"$stale_sha\") | .number" 2>/dev/null) || return 0
  if [ -n "$number" ] && gh pr close "$number" --comment "Reshipped as $pushed after resolving the calls log conflict."; then
    stale_branch=''
  fi
}
while true; do
retry_requested=0
until mkdir "$lock" 2>/dev/null; do
  holder=$(cat "$lock/pid" 2>/dev/null || true)
  if [ -n "$holder" ] && ! kill -0 "$holder" 2>/dev/null; then
    echo "ship-queue: clearing a dead ship's lock (pid $holder)"
    rm -f "${lock:?}/pid" && rmdir "$lock" 2>/dev/null
    continue
  fi
  sleep 5
done
echo $$ >"$lock/pid"
unlock() { rm -f "${lock:?}/pid"; rmdir "$lock" 2>/dev/null; }
trap 'unlock; wtunlock' EXIT
if ! { git -C "$trusted" fetch -q origin && git -C "$trusted" checkout -q --detach origin/main; }; then
  echo "ship-queue: could not move the trusted checkout $trusted to origin/main; nothing shipped."
  exit 1
fi
# Capture every line from the branch. Send its console tail directly to the caller so the outer tee logs it only once.
if [ -n "$retry_base" ]; then
  [ "$(git -C "$wt" rev-parse HEAD)" = "$stale_sha" ] || { echo "$conflict_message"; exit 8; }
  # Main can advance while the retry waits for the machine lock. Recheck before using a newer base.
  latest=$(git -C "$trusted" rev-parse HEAD)
  if [ "$latest" != "$retry_base" ]; then
    git -C "$wt" merge-base --is-ancestor "$stale_sha" "$latest" && { echo "ship: on main"; exit 0; }
    node "$here/codex/calls-log-rebase.ts" "$wt" "$latest" "$stale_sha" >/dev/null
    [ "$?" = 8 ] || { echo "$conflict_message"; exit 8; }
    retry_base=$latest
  fi
  preflight "$retry_base" || exit $?
else
  pending_conflict=$(probe_pending 2>/dev/null)
  case $? in
    11) echo "$pending_conflict"; exit 11 ;;
    0) ;;
    *) echo "ship-queue: could not probe pending ships; continuing." ;;
  esac
fi
first_line=$(($(wc -l <"$log") + 1))
BOOGLE_CALLS_RESHIP_BASE="$retry_base" BOOGLE_CALLS_RESHIP_HEAD="$stale_sha" \
  BOOGLE_QUEUE_CAPTURES_SHIP=1 bash "$trusted/dev/codex/ship-branch.sh" "$wt" 2>&1 | tee -a "$log" | tail -6 >&3
status=$?
unlock
trap wtunlock EXIT
if [ -n "$retry_base" ] && [ "$status" = 8 ]; then echo "$conflict_message"; exit 8; fi
[ "$status" = 0 ] || exit "$status"
[ "$wait" = 1 ] || exit 0

# Wait on the commit the ship pushed, not the worktree's HEAD: a worktree another session moved to main mid-ship read
# as "on main" while nothing had merged (25 November, the honk step).
sha=$(git -C "$wt" rev-parse HEAD)
pushed=$(tail -n "+$first_line" "$log" | sed -n 's/^ship: pushed .* to \(ship\/[^ ]*\)\.$/\1/p' | tail -1)
if [ -n "$pushed" ]; then
  git -C "$wt" fetch -q origin "+refs/heads/$pushed:refs/remotes/origin/$pushed" 2>/dev/null || true
  remote=$(git -C "$wt" rev-parse -q --verify "refs/remotes/origin/$pushed" || true)
  if [ -n "$remote" ] && [[ "$remote" != "${pushed##*-}"* ]]; then
    echo "ship: $pushed holds ${remote:0:9}, not the commit it is named for (the worktree moved during the ship); nothing will merge. Rerun ship-queue."
    exit 5
  fi
  [ -z "$remote" ] || sha=$remote
fi
if [ -n "$retry_base" ]; then
  if [ -z "$pushed" ] || [ "$pushed" = "$stale_branch" ]; then echo "$conflict_message"; exit 8; fi
  echo "ship: reshipped as $pushed after resolving a conflict confined to docs/agent-calls.md."
  close_stale
fi
reran=0
left() { git -C "$wt" fetch -q origin; git -C "$wt" log "origin/main..$sha" --oneline | wc -l | tr -d ' '; }
for i in $(seq 1 90); do
  [ "$(left)" = 0 ] && { close_stale; echo "ship: on main"; exit 0; }
  if [ $((i % 3)) = 0 ]; then
    close_stale
    pr=''
    branch=$(git -C "$wt" branch -r --contains "$sha" | sed -n 's|^ *origin/\(ship/.*\)$|\1|p' | head -1)
    if [ -n "$pushed" ]; then
      # Auto-merge runs are on main. Match the title from the triggering push or manual CI dispatch.
      failed_merge=$(gh run list --workflow automerge.yml --event workflow_run --limit 100 \
        --json displayTitle,status,conclusion,databaseId \
        --jq "[.[] | select(.displayTitle == \"Auto-merge $pushed @$sha (push)\" or
          .displayTitle == \"Auto-merge $pushed @$sha (workflow_dispatch)\")] | .[0] |
          select(.status == \"completed\" and (.conclusion == \"failure\" or .conclusion == \"cancelled\")) |
          \"\(.databaseId) (\(.conclusion))\"" 2>/dev/null) || failed_merge=''
      if [ -n "$failed_merge" ] &&
        existing_pr=$(gh pr list --head "$pushed" --base main --state all --json number,headRefOid,isCrossRepository \
          --jq ".[] | select(.headRefOid == \"$sha\" and (.isCrossRepository | not)) | .number" 2>/dev/null) &&
        [ -z "$existing_pr" ]; then
        echo "ship-queue: Auto-merge run $failed_merge finished before opening a pull request for $pushed ($sha)."
        exit 12
      fi
    fi
    if [ -n "${pushed:-$branch}" ]; then
      pr=$(gh pr list --head "${pushed:-$branch}" --state open --json number,mergeStateStatus \
        -q '.[0] | select(.mergeStateStatus == "DIRTY") | .number' 2>/dev/null) || pr=''
    fi
    # Probe the paths even if CI hasn't opened the PR yet. Pin the base so the retry can recheck the same diff.
    base=$(git -C "$wt" rev-parse origin/main)
    clash=$(node "$here/codex/calls-log-rebase.ts" "$wt" "$base" "$sha")
    merged=$?
    if [ -n "$pr" ]; then
      conflict_message="ship: pull request #$pr conflicts with main; nothing merged. Rerun ship-queue to rebase and reship, then close #$pr."
    elif [ -n "$clash" ]; then
      conflict_message="ship: ${sha:0:9} now conflicts with main in $clash (another ship landed while this one was in CI); nothing will merge. Rerun ship-queue to rebase and reship, and close its pull request if one opens."
    fi
    if [ "$merged" = 8 ] && [ -z "$retry_base" ] && [ -n "$pushed" ]; then
      retry_base=$base stale_branch=$pushed stale_sha=$sha
      retry_requested=1
      break
    fi
    if [ -n "$pr" ] || [ -n "$clash" ]; then
      if cleanup=$(clean_dead_push 2>/dev/null); then
        echo "${conflict_message%% Rerun*} Cleanup: $cleanup. Rerun ship-queue to rebase and reship."
      else
        echo "$conflict_message"
      fi
      exit 8
    fi
  fi
  # A CI run cancelled at a job's time limit (a slow runner: the halt yard's server job, 19 November) never merges and
  # nobody is told: rerun its failed jobs once. Only the newest run for this commit is read.
  if [ "$reran" = 0 ] && [ $((i % 3)) = 0 ]; then
    run=$(gh run list --commit "$sha" --workflow ci.yml --json databaseId,status,conclusion \
      -q '.[0] | select(.status == "completed" and .conclusion == "cancelled") | .databaseId' 2>/dev/null)
    if [ -n "$run" ]; then
      echo "ship-queue: CI run $run for $sha was cancelled (a job's time limit?); rerunning its failed jobs once"
      gh run rerun "$run" --failed && reran=1
    fi
  fi
  # A push sometimes gets no CI run ("workflow file issue" on Auto-merge, seen 9 November): start CI once by hand.
  if [ "$i" = 12 ] && [ "$(gh run list --commit "$sha" --workflow ci.yml --json databaseId -q length 2>/dev/null)" = 0 ]; then
    branch=$(git -C "$wt" branch -r --contains "$sha" | sed -n 's|^ *origin/\(ship/.*\)$|\1|p' | head -1)
    [ -z "$branch" ] || { echo "ship-queue: no CI run for $sha; starting ci.yml on $branch"; gh workflow run ci.yml --ref "$branch"; }
  fi
  sleep 20
done
[ "$retry_requested" = 1 ] && continue
echo "ship: not on main after 30 minutes. Runs for $sha:"
gh run list --commit "$sha" -L 6 2>/dev/null
exit 5
done
)

# Keep the preflight and wait messages live while saving them alongside the branch output.
exec 3>&1
ship_queue "$@" 2>&1 | tee -a "$log"
status=$?
if [ "$status" != 0 ]; then echo "full output: $log"; fi
exit "$status"
