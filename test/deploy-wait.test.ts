// Deployment polling uses a fake clock and deterministic Git responses.
import test from 'node:test';
import assert from 'node:assert/strict';
import childProcess from 'node:child_process';
import { readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { fileURLToPath } from 'node:url';
import { isClientBuildCommit } from '../dev/client-build.ts';
import { smokeBudget, supersededPagesNotice, waitForServerBuild } from '../dev/deploy-wait.ts';
import { sourceFunction } from '../dev/level/source.ts';
import { SITE_GATE_MINUTES, siteGate } from '../dev/site-gate.ts';

const short = smokeBudget('short');
const long = smokeBudget('long');
const SERVER_WAIT_MS = 24 * 60_000;

const olderPages = 'a'.repeat(40);
const expectedPages = 'b'.repeat(40);
const newerPages = 'c'.repeat(40);
const docsPages = 'd'.repeat(40);
const featurePages = 'e'.repeat(40);
const serverNotice = `Smoke superseded: expected server build ${expectedPages}; live server build ${newerPages} is a strict descendant.`;

test('client build commits exclude docs-only changes', (t) => {
  const git = t.mock.method(childProcess, 'execFileSync', (_command: string, args: string[]) => {
    assert.deepEqual(args.slice(0, -1), [
      'diff-tree',
      '--diff-merges=first-parent',
      '--no-commit-id',
      '--name-only',
      '-r',
      '--no-renames',
      '--root',
      '-z',
    ]);
    return args.at(-1) === docsPages ? 'release notes.md\0' : 'release notes.md\0index.html\0';
  });
  syncBuiltinESMExports();
  try {
    assert.equal(isClientBuildCommit(docsPages), false);
    assert.equal(isClientBuildCommit(newerPages), true);
    assert.equal(git.mock.callCount(), 2);
  } finally {
    git.mock.restore();
    syncBuiltinESMExports();
  }
});

test('Smoke checks first-parent order and refreshes a stale tracking ref', () => {
  const main = 'refs/remotes/origin/main';
  let history = [expectedPages, olderPages];
  let fetches = 0;
  const isLaterOnMain = sourceFunction<(expected: string, live: string) => boolean>(
    fileURLToPath(new URL('../dev/main-order.ts', import.meta.url)),
    'isLaterOnMain',
    {
      spawnSync: (command: string, args: string[]) => {
        assert.equal(command, 'git');
        if (args[0] === 'rev-list') {
          assert.deepEqual(args, ['rev-list', '--first-parent', main]);
          return { status: 0, stdout: history.join('\n') };
        }
        assert.deepEqual(args, ['fetch', '--no-tags', 'origin', `+refs/heads/main:${main}`]);
        fetches++;
        history = [newerPages, expectedPages, olderPages];
        return { status: 0, stdout: '' };
      },
    },
  );
  assert.equal(isLaterOnMain(olderPages, expectedPages), true);
  assert.equal(fetches, 0);
  assert.equal(isLaterOnMain(expectedPages, newerPages), true);
  assert.equal(fetches, 1);
  assert.equal(isLaterOnMain(newerPages, expectedPages), false);
  assert.equal(isLaterOnMain(newerPages, newerPages), false);
  assert.equal(isLaterOnMain(expectedPages, featurePages), false);
});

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

test('older and off-main builds exhaust the long budget with one ancestry check per minute', async () => {
  for (const wrong of [olderPages, featurePages]) {
    const endpoint = fakeEndpoint(() => wrong);
    const checked: [string, string][] = [];
    await assert.rejects(
      waitForServerBuild(expectedPages, {
        ...endpoint,
        ...long,
        isLaterOnMain: (ancestor, candidate) => {
          checked.push([ancestor, candidate]);
          return false;
        },
      }),
      /did not converge within 6000s/,
    );
    assert.equal(endpoint.polls.length, 400);
    assert.deepEqual(
      checked,
      Array.from({ length: 100 }, () => [expectedPages, wrong]),
    );
  }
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

// deploy.yml publishes the site only once the server its pages require is live (dev/site-gate.ts).
test('the site gate deploys at once when its server build is already live', async () => {
  const endpoint = fakeEndpoint(() => expectedPages);
  const gate = await siteGate(
    { server: 'https://host.example', serverBuild: expectedPages },
    {
      ...endpoint,
      readBuild: (server, timeout) => (assert.equal(server, 'https://host.example'), endpoint.readBuild(timeout)),
    },
  );
  assert.equal(gate.deploy, true);
  assert.deepEqual(endpoint.polls, [0], 'a commit that leaves the server alone does not wait');
});

test('the site gate holds the site until the server deploy lands', async () => {
  const endpoint = fakeEndpoint((elapsed) => (elapsed < 12 * 60_000 ? olderPages : expectedPages));
  const gate = await siteGate(
    { server: 'https://host.example', serverBuild: expectedPages },
    { ...endpoint, readBuild: (_server, timeout) => endpoint.readBuild(timeout), isLaterOnMain: () => false },
  );
  assert.equal(gate.deploy, true);
  assert.equal(endpoint.now(), 12 * 60_000, 'deployed on the first probe that saw the new server');
});

test('the site gate skips a deploy a newer server superseded, and fails when its server never arrives', async () => {
  const newer = fakeEndpoint(() => newerPages);
  const skipped = await siteGate(
    { server: 'https://host.example', serverBuild: expectedPages },
    { ...newer, readBuild: (_server, timeout) => newer.readBuild(timeout), isLaterOnMain: () => true },
  );
  assert.equal(skipped.deploy, false);
  const stuck = fakeEndpoint(() => olderPages);
  await assert.rejects(
    siteGate(
      { server: 'https://host.example', serverBuild: expectedPages },
      { ...stuck, readBuild: (_server, timeout) => stuck.readBuild(timeout), isLaterOnMain: () => false },
    ),
    /did not converge within 3600s/,
  );
  assert.equal(SITE_GATE_MINUTES, 60);
});

test('the site gate has nothing to wait for without a server build', async () => {
  const gate = await siteGate({ server: '', serverBuild: '' }, { readBuild: () => assert.fail('unexpected probe') });
  assert.equal(gate.deploy, true);
});

test('deploy.yml publishes nothing before the site gate', () => {
  const workflow = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  const gate = workflow.indexOf('node dev/site-gate.ts dist');
  assert.ok(gate > 0, 'the build job runs the site gate');
  assert.ok(gate < workflow.indexOf('name: Deploy to Cloudflare'), 'before the Cloudflare deploy');
  assert.match(workflow, /name: Deploy to Cloudflare\n\s+if: steps\.server\.outputs\.deploy == 'true'/);
  assert.match(workflow, /deploy: \$\{\{ steps\.server\.outputs\.deploy \}\}/);
  assert.match(workflow, /\n {2}deploy:\n {4}needs: build\n {4}if: needs\.build\.outputs\.deploy == 'true'\n/);
});
