// Owner-requested CI race regression: no network or real timers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { smokeBudget, supersededPagesNotice, waitForServerBuild } from '../dev/deploy-wait.ts';

const short = smokeBudget('short');
const long = smokeBudget('long');
const SERVER_WAIT_MS = 24 * 60_000;

const smoke = fileURLToPath(new URL('../dev/live-smoke.ts', import.meta.url));
const run = promisify(execFile);
for (const scenario of ['feature branch', 'docs-only main commit', 'newer client build'] as const) {
  const name =
    scenario === 'newer client build'
      ? 'Smoke refreshes stale origin/main and accepts a newer client build'
      : `Smoke rejects a build SHA from a ${scenario}`;
  test(name, { timeout: 60_000 }, async (t) => {
    mkdirSync('.look', { recursive: true });
    const temporary = mkdtempDisposableSync(join('.look', 'smoke-review-'));
    t.after(() => temporary.remove());
    const cwd = temporary.path;
    const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
    git('init', '-q', '-b', 'main');
    git('config', 'user.name', 'Smoke test');
    git('config', 'user.email', 'smoke@example.test');
    git('remote', 'add', 'origin', '.');
    function commit(file: string) {
      writeFileSync(join(cwd, file), 'test');
      git('add', file);
      git('commit', '-qm', file);
      return git('rev-parse', 'HEAD');
    }
    const expected = commit('index.html');
    git('update-ref', 'refs/remotes/origin/main', expected);
    if (scenario === 'feature branch') git('checkout', '-qb', 'feature');
    const extension = scenario === 'docs-only main commit' ? 'md' : 'ts';
    const build = commit(`fixture.${extension}`);
    if (scenario === 'docs-only main commit') git('update-ref', 'refs/remotes/origin/main', build);
    const server = createServer((_request, response) => {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ build }));
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => {
      server.close();
    });
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    const url = `http://127.0.0.1:${address.port}`;
    const probe = run(process.execPath, [smoke, '--url', url, '--build', expected], {
      cwd,
      env: { ...process.env, GITHUB_ACTIONS: 'false', GITHUB_OUTPUT: '' },
      timeout: 30_000,
    });
    if (scenario === 'newer client build') {
      assert.match((await probe).stdout, /Smoke superseded/);
      assert.equal(git('rev-parse', 'origin/main'), build);
    } else {
      await assert.rejects(probe, { code: 1, stderr: /Pages deployed commit/ });
    }
  });
}

const olderPages = 'a'.repeat(40);
const expectedPages = 'b'.repeat(40);
const newerPages = 'c'.repeat(40);
const divergedPages = 'd'.repeat(40);
const unknownPages = 'e'.repeat(40);

test('matching Pages build continues without checking git ancestry', () => {
  assert.equal(
    supersededPagesNotice(expectedPages, expectedPages, () => assert.fail('unexpected git lookup')),
    undefined,
  );
});

test('a proven strict descendant gives Smoke a superseded notice', () => {
  assert.equal(
    supersededPagesNotice(expectedPages, newerPages, (ancestor, descendant) => {
      assert.equal(ancestor, expectedPages);
      assert.equal(descendant, newerPages);
      return true;
    }),
    `Smoke superseded: expected Pages build ${expectedPages}; live Pages build ${newerPages} is a strict descendant.`,
  );
});

test('older, diverged and unverifiable Pages builds fail closed', () => {
  for (const live of [olderPages, divergedPages, unknownPages]) {
    assert.throws(
      () => supersededPagesNotice(expectedPages, live, () => false),
      new Error(
        `Pages deployed commit: expected ${expectedPages}, found ${live}; could not prove a newer client build on origin/main`,
      ),
    );
  }
});

test('missing and malformed Pages build IDs fail before checking git', () => {
  for (const live of [undefined, '', 'HEAD', newerPages.slice(0, 8)]) {
    assert.throws(
      () => supersededPagesNotice(expectedPages, live, () => assert.fail('unexpected git lookup')),
      /Pages deployed commit: expected a full commit SHA for both builds/,
    );
  }
});

function fakeEndpoint(reply: (elapsed: number, timeout: number) => string) {
  let elapsed = 0;
  const polls: number[] = [];
  const sleeps: number[] = [];
  return {
    polls,
    sleeps,
    now: () => elapsed,
    advance: (ms: number) => {
      elapsed += ms;
    },
    sleep: (ms: number) => {
      sleeps.push(ms);
      elapsed += ms;
      return Promise.resolve();
    },
    readBuild: (timeout: number) => {
      polls.push(elapsed);
      // Promise owns synchronous fake endpoint failures too, just like fetch/json.
      return Promise.resolve().then(() => reply(elapsed, timeout));
    },
  };
}

test('Pages-only deploy accepts its older serverBuild immediately, without expecting HEAD', async () => {
  const endpoint = fakeEndpoint(() => 'older-server-source');
  assert.equal(await waitForServerBuild('older-server-source', { ...endpoint, ...long }), 'older-server-source');
  assert.deepEqual(endpoint.polls, [0]);
  assert.deepEqual(endpoint.sleeps, []);
});

test('server deploy recovers from a restart and converges after six minutes of polling', async () => {
  const endpoint = fakeEndpoint((elapsed) => {
    if (elapsed === 0) throw new Error('HTTP 503');
    if (elapsed === 15000) return '';
    return elapsed < 6 * 60 * 1000 ? 'previous' : 'expected';
  });
  assert.equal(await waitForServerBuild('expected', { ...endpoint, ...short }), 'expected');
  assert.equal(endpoint.now(), 360000);
  assert.equal(endpoint.polls.length, 25);
  assert.ok(endpoint.sleeps.every((ms) => ms === 15000));
});

test('the long wait reaches the exact build after two queued deploys', async () => {
  const endpoint = fakeEndpoint((elapsed) => {
    if (elapsed < 25 * 60_000) return 'previous';
    return elapsed < 50 * 60_000 ? 'first-deploy' : 'expected';
  });
  assert.equal(await waitForServerBuild('expected', { ...endpoint, ...long }), 'expected');
  assert.equal(endpoint.now(), 50 * 60_000);
  assert.equal(endpoint.polls.length, 201);
});

test('failed or superseded deploy remaining on the wrong commit fails after 100 minutes', async () => {
  for (const wrong of ['previous', 'newer', '']) {
    const endpoint = fakeEndpoint(() => wrong);
    await assert.rejects(waitForServerBuild('expected', { ...endpoint, ...long }), (error: Error) => {
      assert.match(error.message, /did not converge within 6000s.*expected source commit expected/);
      assert.match(error.message, /last probe at \+5985\.000s/);
      assert.ok(error.message.includes(`wrong commit ${wrong || '<empty>'}`));
      assert.match(error.message, /deploy-server.yml.*failed, cancelled or superseded/);
      return true;
    });
    assert.equal(endpoint.now(), 100 * 60_000);
    assert.equal(endpoint.polls.length, 400);
  }
});

test('unavailable endpoint fails with the probe error and last observed commit', async () => {
  const endpoint = fakeEndpoint((elapsed) => {
    if (elapsed === 0) return 'previous';
    throw new Error('HTTP 503');
  });
  await assert.rejects(
    waitForServerBuild('expected', { ...endpoint, ...short }),
    /last reported commit previous at \+0\.000s;.*endpoint unavailable: Error: HTTP 503/,
  );
  assert.equal(endpoint.now(), SERVER_WAIT_MS);
});

test('a missing response never passes and reports the last probe', async () => {
  const endpoint = fakeEndpoint(() => {
    throw new Error('HTTP 503');
  });
  await assert.rejects(
    waitForServerBuild('expected', { ...endpoint, ...long }),
    /expected source commit expected; last reported commit <no response>; last probe at \+5985\.000s: endpoint unavailable/,
  );
  assert.equal(endpoint.now(), 100 * 60_000);
  assert.equal(endpoint.polls.length, 400);
});

test('the workflow mode selects the short or long timeout at each layer', () => {
  assert.deepEqual(short, { waitMinutes: 24, scriptMinutes: 26 });
  assert.deepEqual(smokeBudget(), short);
  assert.deepEqual(long, { waitMinutes: 100, scriptMinutes: 102 });
  const workflow = readFileSync(new URL('../.github/workflows/smoke.yml', import.meta.url), 'utf8');
  assert.ok(workflow.includes("timeout-minutes: ${{ vars.SMOKE_WAIT_MODE == 'short' && 32 || 110 }}"));
  assert.ok(workflow.includes("SMOKE_WAIT_MODE: ${{ vars.SMOKE_WAIT_MODE == 'short' && 'short' || 'long' }}"));
});

test('request time counts against the deadline and the final request budget is bounded', async () => {
  const budgets: number[] = [];
  const endpoint = fakeEndpoint((_elapsed, timeout) => {
    budgets.push(timeout);
    endpoint.advance(budgets.length === 96 ? timeout : 1234);
    return 'previous';
  });
  await assert.rejects(
    waitForServerBuild('expected', {
      ...endpoint,
      ...short,
      sleep: (ms) => endpoint.sleep(ms + (endpoint.polls.length === 95 ? 11_000 : 0)),
    }),
    /did not converge/,
  );
  assert.equal(endpoint.now(), SERVER_WAIT_MS);
  assert.equal(budgets[0], 5000);
  assert.equal(budgets.at(-1), 4000);
  assert.deepEqual(
    endpoint.polls.slice(0, -1),
    Array.from({ length: 95 }, (_, i) => i * 15000),
  );
  assert.equal(endpoint.polls.at(-1), SERVER_WAIT_MS - 4000);
});

test('a response arriving after the deadline cannot turn a timeout green', async () => {
  const endpoint = fakeEndpoint(() => {
    endpoint.advance(SERVER_WAIT_MS + 1);
    return 'expected';
  });
  await assert.rejects(waitForServerBuild('expected', { ...endpoint, ...short }), /did not converge/);
  assert.deepEqual(endpoint.sleeps, []);
});

test('a newer dispatch replaces obsolete pending Smoke checks', () => {
  const workflow = readFileSync(new URL('../.github/workflows/smoke.yml', import.meta.url), 'utf8');
  const concurrency = workflow.match(/^concurrency:\n((?:[ \t]+[^\n]*\n)+)/m)?.[1];
  assert.ok(concurrency);
  assert.match(concurrency, /^\s*cancel-in-progress: false\s*$/m);
  assert.doesNotMatch(concurrency, /^\s*queue:/m);
});

test('timeout distinguishes when the last build was seen from a later failed probe', async () => {
  const endpoint = fakeEndpoint((elapsed) => {
    if (elapsed === 0) return 'previous';
    throw new Error('HTTP 503');
  });
  await assert.rejects(waitForServerBuild('expected', { ...endpoint, ...short }), (error: Error) => {
    assert.match(error.message, /previous[^;]*\+0(?:\.000)?s/);
    assert.match(error.message, /last probe at \+1425\.000s/);
    return true;
  });
});
