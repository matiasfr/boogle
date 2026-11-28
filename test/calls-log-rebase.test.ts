import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test, { type TestContext } from 'node:test';
import { callsLog } from '../dev/codex/calls-log-rebase.ts';

const row = (call: string) => `| 28 Nov | ${call} | Plan | Builder | Reason | open |\n`;
const table = (title: string, rows: string) =>
  `## ${title}\n\n| Date | Call | Where | By | Why | Status |\n| --- | --- | --- | --- | --- | --- |\n${rows}`;
const existing = row('Existing call');

function scratch(t: TestContext, base: string, main: string, job: string, otherConflict = false) {
  const cwd = mkdtempSync(join(tmpdir(), 'calls-log-rebase-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  const git = (...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: 'pipe' });
  git('init', '-q', '-b', 'target');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'Calls log test');
  git('config', 'core.autocrlf', 'false');
  mkdirSync(join(cwd, 'docs'));
  const commit = (content: string, subject: string) => {
    writeFileSync(join(cwd, callsLog), content);
    if (otherConflict) writeFileSync(join(cwd, 'code'), subject + '\n');
    git('add', '.');
    git('commit', '-qm', subject);
  };
  commit(base, 'base');
  git('branch', 'job');
  commit(main, 'main update');
  git('switch', '-q', 'job');
  commit(job, 'job update');
  const original = git('rev-parse', 'HEAD');
  const options = { cwd, env, encoding: 'utf8' } as const;
  return {
    probe: () =>
      spawnSync(process.execPath, [resolve('dev/codex/calls-log-rebase.ts'), cwd, 'target', 'HEAD'], options),
    rebase: () => spawnSync(process.execPath, [resolve('dev/rule-rebase.ts'), cwd, 'target', '--calls-only'], options),
    read: () => readFileSync(join(cwd, callsLog), 'utf8'),
    assertUnchanged() {
      assert.equal(git('rev-parse', 'HEAD'), original);
      assert.equal(git('status', '--porcelain'), '');
      assert.equal(this.read(), job);
    },
  };
}

test('competing appends keep main rows first and shared rows once', (t) => {
  const shared = row('Shared call');
  const main = row('Main call') + shared;
  const job = row('Job call') + shared;
  const repo = scratch(t, table('One', existing), table('One', existing + main), table('One', existing + job));
  const probe = repo.probe();
  assert.equal(probe.status, 8, probe.stderr);
  assert.equal(probe.stdout.trim(), callsLog);
  const result = repo.rebase();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(repo.read(), table('One', existing + main + row('Job call')));
});

test('appends to different tables merge cleanly', (t) => {
  const two = (one: string, two: string) => table('One', existing + one) + '\n' + table('Two', existing + two);
  const main = row('Main call');
  const job = row('Job call');
  const repo = scratch(t, two('', ''), two(main, ''), two('', job));
  assert.equal(repo.probe().status, 0);
  assert.equal(repo.rebase().status, 0);
  assert.equal(repo.read(), two(main, job));
});

test('step 10 shape refuses an adjacent apostrophe repair without duplicating the pennants row', (t) => {
  const old = row('Pin two warm tapered pennants. Shape and colours await the owner?s look.');
  const fixed = old.replace('owner?s', "owner's");
  const additions = row('Expose timber at the Camp bill corners') + row('Wear through the corners along the grain');
  const repo = scratch(
    t,
    table('One', old + existing),
    table('One', fixed + existing),
    table('One', additions + old + existing),
  );
  assert.equal(repo.probe().status, 8);
  assert.equal(repo.rebase().status, 8);
  repo.assertUnchanged();
});

test('a deletion next to an append is refused without resurrecting the deleted row', (t) => {
  const deleted = row('Removed call');
  const repo = scratch(
    t,
    table('One', deleted + existing),
    table('One', existing),
    table('One', row('Job call') + deleted + existing),
  );
  assert.equal(repo.probe().status, 8);
  assert.equal(repo.rebase().status, 8);
  repo.assertUnchanged();
});

for (const withCallsConflict of [false, true]) {
  test(`a conflict outside the calls log is ineligible (${withCallsConflict ? 'alongside calls' : 'alone'})`, (t) => {
    const base = table('One', existing);
    const repo = scratch(
      t,
      base,
      withCallsConflict ? base + row('Main call') : base,
      withCallsConflict ? base + row('Job call') : base,
      true,
    );
    const probe = repo.probe();
    assert.equal(probe.status, 1, probe.stderr);
    assert.deepEqual(probe.stdout.trim().split(' '), withCallsConflict ? ['code', callsLog] : ['code']);
    assert.equal(repo.rebase().status, 8);
    repo.assertUnchanged();
  });
}
