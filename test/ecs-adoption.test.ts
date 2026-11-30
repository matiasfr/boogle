import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { hashTune } from '../src/sim/tune.ts';
import { serverWorld } from './helpers/server-world.ts';
import { act, advance, buildSeedWorld } from '../src/sim/railway-seeds.ts';
import { restore } from '../src/sim/railway-drive.ts';
import { upgradePool } from '../src/sim/railway-queries-works.ts';

test('the production Node entry rejects an undeclared write and a cycle with two live rooms', () => {
  // A broken cycle detector can block the JS thread. Enforce the deadline outside the runtime.
  const probe = new URL('./helpers/becsy-probe.ts', import.meta.url).href;
  const json = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import {packageProbe} from ${JSON.stringify(probe)}; console.log(JSON.stringify(await packageProbe()));`,
    ],
    {
      timeout: 10000,
      encoding: 'utf8',
      env: { ...process.env, NODE_ENV: 'production' },
    },
  );
  const report = JSON.parse(json);
  assert.deepEqual(report.values, [13, 29]);
  assert.equal(report.survivor, 29);
  assert.match(report.write, /didn't mark component .+ as writeable/);
  assert.match(report.cycle, /Precedence cycles detected/);
});

// Captured on fe7ee03887b753f577b350222e3bb55b9f448947 before introducing Becsy.
test('the predecessor tune stream preserves receipts, revision, mirror and checkpoint identity', () => {
  const host = serverWorld();
  const mirror = host.join('peer');
  assert.equal(hashTune(host.railTune.tune), 1461607166);
  for (const [expectedRevision, v, revision, hash] of [
    [0, 80, 1, 1769433507],
    [0, 90, null, 1769433507],
    [1, 95, 2, 1611597067],
  ] as const) {
    const command = { op: 'tune.commit', key: 'railFeedMs', requestId: 'pilot', expectedRevision, v };
    assert.deepEqual(
      host.run('alice', command),
      revision === null
        ? { status: 'rejected', result: null, durable: false }
        : {
            status: 'accepted',
            durable: true,
            result: { requestId: 'pilot', status: 'applied', key: command.key, v, revision },
          },
    );
    assert.equal(hashTune(host.railTune.tune), hash);
    host.flush();
    assert.equal(hashTune(mirror.tune.tune), hash);
  }
});

test('replay the guided cave fit and the competing two-table cargo orders across restores', () => {
  const seed = buildSeedWorld('quay-garage');
  assert.deepEqual([seed.t, seed.w.hash()], [29920, 291597412]);
  for (const [wait, pid, op, fields, result, hash, steel] of [
    [0, 'a', 'rail.bring', { site: 0, line: 4, revision: 0 }, 1, 786245988, 12],
    [60, 'b', 'rail.install', { site: 0, line: 4, part: 5, revision: 0 }, 0, 619638607, 12],
    [0, 'a', 'rail.install', { site: 0, line: 4, part: 6, revision: 0 }, 1, 2571261266, 11],
    [0, 'b', 'rail.install', { site: 0, line: 4, part: 6, revision: 0 }, 0, 643749912, 11],
    [120, 'b', 'rail.install', { site: 1, line: 1, part: 7, revision: 1 }, 1, 2461599840, 9],
    [0, 'a', 'rail.install', { site: 0, line: 1, part: 7, revision: 1 }, 0, 2519281370, 9],
  ] as const) {
    advance(seed, wait);
    assert.equal(act(seed, pid, op, fields), result);
    assert.equal(seed.w.hash(), hash);
    seed.w = restore(seed.w);
    assert.equal(seed.w.hash(), hash);
    assert.equal(upgradePool(seed.w), steel);
  }
});
