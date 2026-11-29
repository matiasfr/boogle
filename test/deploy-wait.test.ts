// CI race regressions use a local Git/HTTP fixture and a fake clock for polling.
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
test('Smoke handles supersession before and during room checks', { timeout: 60_000 }, async (t) => {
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
  const newer = commit('fixture.ts');
  let livePages = expected;
  let liveServer = newer;
  let roomRace: 'server' | 'unproven' | undefined;
  let serverProbes = 0;
  let roomRequests = 0;
  const server = createServer((request, response) => {
    switch (request.url) {
      case '/version.json':
        if (roomRace && roomRequests > 0) {
          response.writeHead(503).end();
          break;
        }
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ build: livePages, serverBuild: expected, server: url }));
        break;
      case '/':
        response.writeHead(200, { 'Content-Type': 'text/html' });
        response.end(`<meta name="boogle-build" content="${expected}"><script src="/entry.js"></script>`);
        break;
      case '/entry.js':
        response.writeHead(200, { 'Content-Type': 'text/javascript' });
        response.end('export {};');
        break;
      case '/version':
        serverProbes++;
        if (!roomRace && liveServer === expected) livePages = newer;
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ build: liveServer }));
        break;
      default:
        roomRequests++;
        if (roomRace) liveServer = roomRace === 'server' ? newer : feature;
        response.writeHead(roomRequests === 1 ? 502 : 503).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.close();
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const url = `http://127.0.0.1:${address.port}`;
  const output = join(cwd, 'github-output');
  for (const kind of ['server', 'Pages']) {
    git('update-ref', 'refs/remotes/origin/main', expected);
    writeFileSync(output, '');
    const inActions = kind === 'server';
    const { stdout } = await run(process.execPath, [smoke, '--url', url, '--build', expected], {
      cwd,
      env: { ...process.env, GITHUB_ACTIONS: String(inActions), GITHUB_OUTPUT: 'github-output' },
      timeout: 10_000,
    });
    assert.equal(
      stdout.trimEnd().split(/\r?\n/).at(-1),
      `${inActions ? '::notice::' : ''}Smoke superseded: expected ${kind} build ${expected}; live ${kind} build ${newer} is a strict descendant.`,
    );
    assert.equal(readFileSync(output, 'utf8'), 'superseded=true\n');
    assert.equal(git('rev-parse', 'origin/main'), newer);
    liveServer = expected;
  }
  assert.equal(serverProbes, 2);
  assert.equal(roomRequests, 0);
  const docs = commit('release notes.md');
  git('switch', '-qc', 'feature', expected);
  const feature = commit('feature.ts');
  git('switch', '-q', 'main');
  // Replay the 100-minute polling budget against the fixture's fixed first-parent history.
  const main = git('rev-list', '--first-parent', 'origin/main').split(/\r?\n/);
  for (const wrong of [expected, feature]) {
    const endpoint = fakeEndpoint(() => wrong);
    const checked: string[] = [];
    await assert.rejects(
      waitForServerBuild(newer, {
        ...endpoint,
        ...long,
        isLaterOnMain: (ancestor, candidate) => {
          checked.push(candidate);
          const index = main.indexOf(candidate);
          return index >= 0 && index < main.indexOf(ancestor);
        },
      }),
      /did not converge within 6000s/,
    );
    assert.equal(endpoint.polls.length, 400);
    assert.deepEqual(checked, Array<string>(100).fill(wrong));
  }
  for (const [wanted, live] of [
    [newer, expected],
    [expected, docs],
    [expected, feature],
    [expected, unknownPages],
  ] as const) {
    livePages = live;
    writeFileSync(output, '');
    await assert.rejects(
      run(process.execPath, [smoke, '--url', url, '--build', wanted], {
        cwd,
        env: { ...process.env, GITHUB_OUTPUT: 'github-output' },
      }),
      {
        code: 1,
        stderr: new RegExp(`expected ${wanted}, found ${live}; could not prove a newer client build on origin/main`),
      },
    );
    assert.equal(readFileSync(output, 'utf8'), '');
  }
  // Skip only the room retry's restart pause in the child. Keep both HTTP attempts and their deadlines.
  const skipRestartPause =
    'const timer = setTimeout; globalThis.setTimeout = (fn, ms, ...args) => timer(fn, ms === 8000 ? 0 : ms, ...args);';
  for (const scenario of ['server', 'unproven'] as const) {
    roomRace = scenario;
    roomRequests = 0;
    livePages = expected;
    liveServer = expected;
    writeFileSync(output, '');
    const probe = run(
      process.execPath,
      [
        '--import',
        'data:text/javascript,' + encodeURIComponent(skipRestartPause),
        smoke,
        '--url',
        url,
        '--build',
        expected,
      ],
      {
        cwd,
        env: { ...process.env, GITHUB_ACTIONS: 'false', GITHUB_OUTPUT: 'github-output' },
        timeout: 20_000,
      },
    );
    if (scenario === 'server') {
      assert.ok(
        (await probe).stdout.includes(
          `Smoke superseded: expected server build ${expected}; live server build ${newer} is a strict descendant.`,
        ),
      );
      assert.equal(readFileSync(output, 'utf8'), 'superseded=true\n');
    } else {
      await assert.rejects(probe, {
        code: 1,
        stderr: /FAIL live smoke: AssertionError .*smoke guest registration[\s\S]*503 !== 200/,
      });
      assert.equal(readFileSync(output, 'utf8'), '');
    }
    assert.equal(roomRequests, 2);
  }
});

const olderPages = 'a'.repeat(40);
const expectedPages = 'b'.repeat(40);
const newerPages = 'c'.repeat(40);
const unknownPages = 'e'.repeat(40);
const serverNotice = `Smoke superseded: expected server build ${expectedPages}; live server build ${newerPages} is a strict descendant.`;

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

test('server wait ends at the first proven newer build and probes changed SHAs immediately', async () => {
  const checked: string[] = [];
  const endpoint = fakeEndpoint((elapsed) => (elapsed < 30_000 ? olderPages : newerPages));
  assert.deepEqual(
    await waitForServerBuild(expectedPages, {
      ...endpoint,
      ...long,
      isLaterOnMain: (ancestor, descendant) => {
        assert.equal(ancestor, expectedPages);
        checked.push(descendant);
        return descendant === newerPages;
      },
    }),
    { actual: newerPages, superseded: true, notice: serverNotice },
  );
  assert.deepEqual(checked, [olderPages, newerPages]);
  assert.deepEqual(endpoint.polls, [0, 15_000, 30_000]);
});

test('ancestry proven after the server deadline still times out', async () => {
  const endpoint = fakeEndpoint(() => newerPages);
  await assert.rejects(
    waitForServerBuild(expectedPages, {
      ...endpoint,
      ...short,
      isLaterOnMain: () => {
        endpoint.advance(SERVER_WAIT_MS + 1);
        return true;
      },
    }),
    /did not converge within 1440s/,
  );
  assert.deepEqual(endpoint.polls, [0]);
});

test('an inconclusive ancestry check is retried after a cooldown for the same SHA', async () => {
  const endpoint = fakeEndpoint(() => newerPages);
  const checkedAt: number[] = [];
  assert.deepEqual(
    await waitForServerBuild(expectedPages, {
      ...endpoint,
      ...short,
      isLaterOnMain: () => {
        checkedAt.push(endpoint.now());
        return checkedAt.length === 2;
      },
    }),
    { actual: newerPages, superseded: true, notice: serverNotice },
  );
  assert.deepEqual(checkedAt, [0, 60_000]);
  assert.deepEqual(endpoint.polls, [0, 15_000, 30_000, 45_000, 60_000]);
});

test('Pages-only deploy accepts its older serverBuild immediately, without expecting HEAD', async () => {
  const endpoint = fakeEndpoint(() => olderPages);
  assert.deepEqual(
    await waitForServerBuild(olderPages, {
      ...endpoint,
      ...long,
      isLaterOnMain: () => assert.fail('unexpected git lookup'),
    }),
    { actual: olderPages, superseded: false },
  );
  assert.deepEqual(endpoint.polls, [0]);
  assert.deepEqual(endpoint.sleeps, []);
});

test('server deploy recovers from a restart and converges after six minutes of polling', async () => {
  const endpoint = fakeEndpoint((elapsed) => {
    if (elapsed === 0) throw new Error('HTTP 503');
    if (elapsed === 15000) return '';
    return elapsed < 6 * 60 * 1000 ? 'previous' : expectedPages;
  });
  assert.deepEqual(await waitForServerBuild(expectedPages, { ...endpoint, ...short }), {
    actual: expectedPages,
    superseded: false,
  });
  assert.equal(endpoint.now(), 360000);
  assert.equal(endpoint.polls.length, 25);
  assert.ok(endpoint.sleeps.every((ms) => ms === 15000));
});

test('the long wait reaches the exact build after two queued deploys', async () => {
  const endpoint = fakeEndpoint((elapsed) => {
    if (elapsed < 25 * 60_000) return 'previous';
    return elapsed < 50 * 60_000 ? 'first-deploy' : expectedPages;
  });
  assert.deepEqual(await waitForServerBuild(expectedPages, { ...endpoint, ...long }), {
    actual: expectedPages,
    superseded: false,
  });
  assert.equal(endpoint.now(), 50 * 60_000);
  assert.equal(endpoint.polls.length, 201);
});

test('failed or superseded deploy remaining on the wrong commit fails after 100 minutes', async () => {
  for (const wrong of ['HEAD', newerPages.slice(0, 8), '']) {
    const endpoint = fakeEndpoint(() => wrong);
    const waiting = waitForServerBuild(expectedPages, {
      ...endpoint,
      ...long,
      isLaterOnMain: () => assert.fail('malformed SHA reached ancestry check'),
    });
    await assert.rejects(waiting, (error: Error) => {
      assert.ok(error.message.includes(`did not converge within 6000s: expected source commit ${expectedPages}`));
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
    return expectedPages;
  });
  await assert.rejects(waitForServerBuild(expectedPages, { ...endpoint, ...short }), /matching commit arrived after/);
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
