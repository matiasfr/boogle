import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test, { type TestContext } from 'node:test';

const bash =
  process.platform === 'win32' ? join(process.env.ProgramFiles ?? 'C:/Program Files', 'Git/bin/bash.exe') : 'bash';

function scratch(t: TestContext, mode: string) {
  const cwd = mkdtempSync(join(tmpdir(), 'ship-queue-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  const git = (...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim();
  git('init', '-q', '-b', 'main');
  git('init', '-q', '--bare', 'remote');
  git('remote', 'add', 'origin', './remote');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'Ship queue test');
  git('config', 'core.autocrlf', 'false');
  const commit = (file: string, content: string) => {
    writeFileSync(join(cwd, file), content + '\n');
    git('add', file);
    git('commit', '-qm', content);
    return git('rev-parse', 'HEAD');
  };
  const base = commit('shared file', 'base');
  const pending = commit('shared file', 'pending');
  git(
    'push',
    '-q',
    'origin',
    (mode === 'merged' ? pending : base) + ':refs/heads/main',
    pending + ':refs/heads/ship/pending',
  );
  git('switch', '-qc', 'job', base);
  const head = commit(mode === 'clean' || mode.startsWith('pre-pr-') ? 'other' : 'shared file', 'job');
  const pushed = 'ship/job-' + head.slice(0, 7);
  const trusted = join(cwd, 'trusted');
  git('clone', '-q', 'remote', trusted);
  mkdirSync(join(trusted, 'dev/codex'), { recursive: true });
  writeFileSync(
    join(trusted, 'dev/codex/ship-branch.sh'),
    `set -e
echo check
if [[ "$MODE" = cleanup* || "$MODE" = pre-pr-* ]]; then
  git -C "$1" push -q origin "$JOB:refs/heads/$PUSHED"
  echo "ship: pushed 1 commit(s) to $PUSHED."
fi
if [[ "$MODE" = cleanup* ]]; then
  git -C "$1" push -q origin "$PENDING:refs/heads/main"
fi
`,
  );
  const bin = join(cwd, 'bin');
  mkdirSync(bin);
  const stub = (name: string, script: string) =>
    writeFileSync(join(bin, name), '#!/usr/bin/env bash\n' + script, { mode: 0o755 });
  stub('sleep', 'exit 0\n');
  stub(
    'gh',
    `echo "$1 $2 $3" >>"$TRACE"
case "$1 $2" in
  'run list')
    if [[ "$3 $4" = '--workflow automerge.yml' && "$MODE" = pre-pr-* ]]; then
      [[ "$*" = *"Auto-merge $PUSHED @$JOB"* && "$*" = *'.conclusion == "failure"'* && "$*" = *'.conclusion == "cancelled"'* ]] || exit 97
      if [[ "$MODE" = pre-pr-cancelled ]]; then printf '430 (cancelled)\\n'; else printf '429 (failure)\\n'; fi
    elif [[ "$3" = --commit && "$MODE" = pre-pr-* ]]; then
      git push -q origin "$JOB:refs/heads/main"
    elif [[ "$3" = --branch ]]; then
      [[ "$4" = "$PUSHED" ]] || exit 97
      printf '%s\\n' 101 102
    elif [[ "$MODE" = outage ]]; then
      exit 1
    elif [[ "$MODE" != dead && "$MODE" != cleanup* && " $* " = *' in_progress '* ]]; then
      printf 'ship/pending\\t%s\\n' "$PENDING"
    fi ;;
  'pr list')
    if [[ "$4" = ship/pending ]]; then echo 'OPEN https://example.invalid/pull/42'
    elif [[ "$4" = "$PUSHED" && "$MODE" = pre-pr-existing && "$*" = *'--state all'* && "$*" = *"$JOB"* ]]; then echo 73
    elif [[ "$4" = "$PUSHED" && " $* " = *' number,headRefOid,isCrossRepository '* && "$MODE" = cleanup ]]; then echo 73
    fi ;;
  'run cancel'|'pr close') ;;
  *) exit 97 ;;
esac
`,
  );
  if (mode === 'cleanup-fails') {
    writeFileSync(
      join(cwd, 'remote/hooks/pre-receive'),
      '#!/bin/sh\nwhile read -r old new ref; do\n  case "$new" in *[!0]*) ;; *) exit 1 ;; esac\ndone\n',
      { mode: 0o755 },
    );
  }
  const trace = join(cwd, 'trace');
  writeFileSync(trace, '');
  const script =
    mode === 'spaces'
      ? 'mkdir -p "$PWD/Claude work"; cp -a "$PWD/.git" "$PWD/Claude work/"; git -C "$PWD/Claude work" remote set-url origin "$PWD/remote"; exec bash "$QUEUE" "$PWD/Claude" "work" --dry-run'
      : mode === 'missing'
        ? 'exec bash "$QUEUE" "$PWD/no-such-dir" --dry-run'
        : 'export PATH="$(cd "$STUB_BIN" && pwd):$PATH"; exec bash "$QUEUE" "$PWD" "$@"';
  const wait = mode.startsWith('cleanup') || mode.startsWith('pre-pr-');
  const result = spawnSync(bash, ['-c', script, 'queue', ...(wait ? ['--wait'] : [])], {
    cwd,
    env: {
      ...env,
      BOOGLE_TRUSTED: trusted,
      BOOGLE_SHIP_LOCK: join(cwd, 'lock'),
      MODE: mode,
      PENDING: pending,
      PUSHED: pushed,
      JOB: head,
      TRACE: trace,
      STUB_BIN: bin,
      QUEUE: resolve('dev/ship-queue.sh'),
    },
    encoding: 'utf8',
    timeout: 60_000,
  });
  return {
    result,
    pending,
    pushed,
    output: result.stdout ?? '',
    trace: () => readFileSync(trace, 'utf8').trim().split(/\r?\n/),
    branches: () =>
      git('--git-dir=remote', 'for-each-ref', '--format=%(refname:short)', 'refs/heads/ship/').split(/\r?\n/),
    head: () => git('rev-parse', 'HEAD'),
    original: head,
  };
}

for (const [conclusion, id] of [
  ['failure', 429],
  ['cancelled', 430],
] as const) {
  test(`wait stops when Auto-merge finishes with ${conclusion} before opening a PR`, (t) => {
    const repo = scratch(t, `pre-pr-${conclusion}`);
    assert.equal(repo.result.status, 12, repo.output);
    assert.ok(repo.output.includes(`Auto-merge run ${id} (${conclusion})`));
    assert.ok(repo.output.includes(repo.pushed));
    assert.ok(!repo.trace().some((line) => line.startsWith('run list --commit')));
  });
}

test('wait continues when the failed Auto-merge run already has a PR for the pushed SHA', (t) => {
  const repo = scratch(t, 'pre-pr-existing');
  assert.equal(repo.result.status, 0, repo.output);
  assert.match(repo.output, /ship: on main/);
  assert.ok(repo.trace().includes('run list --workflow'));
});

test('pending ship conflict exits before check and names the ship, tip, PR and file', (t) => {
  const repo = scratch(t, 'conflict');
  assert.equal(repo.result.status, 11, repo.output + repo.result.stderr);
  assert.match(repo.output, new RegExp(`ship/pending \\(.*${repo.pending}.*pull/42.*\\).*shared file`));
  assert.doesNotMatch(repo.output, /^check$/m);
  assert.equal(repo.head(), repo.original);
});

for (const mode of ['clean', 'merged', 'dead', 'outage']) {
  test(`pending ship probe allows check (${mode})`, (t) => {
    const repo = scratch(t, mode);
    assert.equal(repo.result.status, 0, repo.output + repo.result.stderr);
    assert.match(repo.output, /^check$/m);
    assert.ok(
      repo.trace().some((line) => line.startsWith('run list')),
      'the probe queried CI',
    );
    assert.equal(
      repo.trace().some((line) => line.startsWith('pr list')),
      false,
    );
    if (mode === 'outage') assert.match(repo.output, /could not probe pending ships/);
  });
}

test('exit 8 cancels active runs, deletes only its own pushed branch and closes its PR', (t) => {
  const repo = scratch(t, 'cleanup');
  assert.equal(repo.result.status, 8, repo.output + repo.result.stderr);
  assert.deepEqual(repo.branches(), ['ship/pending']);
  assert.match(repo.output, /cancelled CI runs 101 102; deleted ship\/job-\w+; closed #73/);
  assert.deepEqual(
    repo.trace().filter((line) => /^(run cancel|pr close)/.test(line)),
    ['run cancel 101', 'run cancel 102', 'pr close 73'],
  );
});

test('exit 8 keeps manual instructions when branch deletion fails', (t) => {
  const repo = scratch(t, 'cleanup-fails');
  assert.equal(repo.result.status, 8, repo.output + repo.result.stderr);
  assert.deepEqual(repo.branches(), [repo.pushed, 'ship/pending']);
  assert.deepEqual(
    repo.trace().filter((line) => line.startsWith('run cancel')),
    ['run cancel 101', 'run cancel 102'],
  );
  assert.match(repo.output, /Rerun ship-queue to rebase and reship, and close its pull request if one opens\./);
});

test('reassembles a worktree path split on spaces and errors clearly on missing directories', (t) => {
  const spaced = scratch(t, 'spaces');
  assert.equal(spaced.result.status, 0, spaced.output + spaced.result.stderr);
  assert.match(spaced.output, /dry run, checks passed/);
  const missing = scratch(t, 'missing');
  assert.equal(missing.result.status, 1);
  assert.match(missing.result.stderr ?? '', /worktree directory not found/);
});
