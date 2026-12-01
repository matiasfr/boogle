#!/usr/bin/env bash
# Sprint landing (owner, 30 November 2026; docs/plans/sprint.md): put a job's commits on HOTBOX's local `main`
# with no pull request, CI, review gate or deploy. Nothing is pushed: the sprint ships once, at its end.
#
#   npm run land -- <worktree> [--no-check]
#
#   1. Refuses a worktree with uncommitted changes, and one that has `main` itself checked out
#      (no checkout holds `main`; jobs work on their own branch or a detached HEAD).
#   2. Rebases the worktree's commits onto local `main`. A conflict lands nothing: resolve it in the
#      worktree (keep both sides) and land again.
#   3. When code changed, runs typecheck, the compiled prefab check and lints the changed files. No tests,
#      looks or suites: those run once, at the sprint's end. `--no-check` skips this for docs and bookkeeping.
#      The prefab check is here because the sprint's first browser run did not boot: a new prefab control
#      had landed without its compiled artifact, which typecheck and lint cannot see.
#   4. Advances `main` to the rebased tip only if `main` has not moved meanwhile, and tries again if it has.
#
# Exit: 0 landed or nothing to land, 2 dirty or misused, 3 conflict, 4 typecheck, prefab check or lint failed,
# 5 main kept moving.
set -uo pipefail

wt=""
check=1
for arg in "$@"; do
  case "$arg" in
    --no-check) check=0 ;;
    *) wt="$arg" ;;
  esac
done
if [ -z "$wt" ] || ! wt=$(cd "$wt" 2>/dev/null && pwd); then
  echo "land: usage: npm run land -- <worktree> [--no-check]"
  exit 2
fi
if ! git -C "$wt" rev-parse --verify -q refs/heads/main >/dev/null; then
  echo "land: no local main branch here. Nothing landed."
  exit 2
fi
if [ -n "$(git -C "$wt" status --porcelain)" ]; then
  echo "land: $wt has uncommitted changes. Commit them first. Nothing landed."
  exit 2
fi
if [ "$(git -C "$wt" symbolic-ref -q HEAD || true)" = "refs/heads/main" ]; then
  echo "land: $wt has main checked out. Work on a branch or a detached HEAD. Nothing landed."
  exit 2
fi

for _try in 1 2 3 4 5; do
  base=$(git -C "$wt" rev-parse refs/heads/main)
  if ! git -C "$wt" rebase -q "$base"; then
    git -C "$wt" rebase --abort 2>/dev/null || true
    echo "land: CODE CONFLICT rebasing onto main ($(git -C "$wt" rev-parse --short "$base")). Nothing landed."
    echo "land: run 'git rebase main' in $wt, keep both sides, then land again."
    exit 3
  fi
  tip=$(git -C "$wt" rev-parse HEAD)
  if [ "$tip" = "$base" ]; then
    echo "land: nothing to land; $wt is at main."
    exit 0
  fi

  if [ "$check" = 1 ]; then
    changed=$(git -C "$wt" diff --name-only --diff-filter=d "$base" "$tip" | grep -Ev '^docs/|\.md$|\.(png|jpg|jpeg|webp|gif|mp4|webm)$' || true)
    if [ -n "$changed" ]; then
      if ! (cd "$wt" && npm run -s typecheck); then
        echo "land: typecheck failed. Nothing landed."
        exit 4
      fi
      if ! (cd "$wt" && npm run -s prefabs -- --check >/dev/null); then
        echo "land: compiled prefabs are out of date (npm run prefabs -- --check). Nothing landed."
        exit 4
      fi
      lintable=$(printf '%s\n' "$changed" | grep -E '\.(ts|tsx|js|mjs|cjs)$' || true)
      if [ -n "$lintable" ]; then
        # shellcheck disable=SC2086
        if ! (cd "$wt" && npm run -s lint -- $lintable); then
          echo "land: lint failed. Nothing landed."
          exit 4
        fi
      fi
    fi
  fi

  branch=$(git -C "$wt" rev-parse --abbrev-ref HEAD)
  if git -C "$wt" update-ref -m "land: $branch" refs/heads/main "$tip" "$base" 2>/dev/null; then
    count=$(git -C "$wt" rev-list --count "$base..$tip")
    echo "land: on main at $(git -C "$wt" rev-parse --short "$tip") ($count commit(s) from $branch). Local only: nothing was pushed."
    exit 0
  fi
  echo "land: main moved while checking; rebasing again."
done
echo "land: main kept moving. Nothing landed; run it again."
exit 5
