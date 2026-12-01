import assert from 'node:assert/strict';
import test from 'node:test';
import { createTune, hashTune, serializeTune } from '../src/sim/tune.ts';
import { serverWorld } from './helpers/server-world.ts';
import { act, advance, buildSeedWorld } from '../src/sim/railway-seeds.ts';
import { restore } from '../src/sim/railway-drive.ts';
import { upgradePool } from '../src/sim/railway-queries-works.ts';
import { fixture } from '../server/test/helpers/rail-tune.ts';
import { buildSeedDoc } from '../server/src/seeds/build.ts';
import type { RecoveryEnvelope } from '../src/world/sync.ts';
import { railPredict } from '../src/world/railway-predict.ts';
import { account } from '../src/sim/railway-rows.ts';

test('the awake checkpoint keeps its tick, RNG seed and default tune', async () => {
  const doc = await buildSeedDoc('awake');
  const saved = (doc.data as RecoveryEnvelope).checkpoint;
  assert.deepEqual([doc.tick, saved.tick, saved.seed], [41, 41, 20261028]);
  assert.deepEqual(saved.data.railTune, serializeTune(createTune()));
});

test('a predicted steel take and feed each publish their result on return', () => {
  const host = serverWorld();
  const mirror = host.join('a');
  const seed = buildSeedWorld('steel-kit');
  host.railway.world().load(seed.w.snapshot());
  host.railway.touchAll();
  host.flush();
  const shown = mirror.confirmed().clone();
  const actor = account(seed.w, 'a')!;
  for (const [op, sequence, carried, level] of [
    ['rail.steelTake', 1, 12, 0],
    ['rail.steel', 2, 0, 12],
  ] as const) {
    const edit = { op, kind: 1, epoch: actor.epoch, request: actor.request + sequence };
    assert.deepEqual(railPredict(shown, 'a', edit, seed.t), { n: 12, effect: { carried, level } });
  }
});

test('the live host exposes the second tune edit before the same-turn tick, checkpoint and departure', async (t) => {
  const f = await fixture(t);
  const alice = f.join('alice');
  f.run(3);
  const key = 'railFeedMs';
  alice.adapter.act('tune.set', { key, v: 80 });
  alice.adapter.act('tune.commit', { key, v: 95, expectedRevision: 1, requestId: 'pilot' });
  assert.equal(alice.edits.length, 2);
  for (const edit of alice.edits) f.host.deliver({ t: 'r:edit', e: edit }, 'alice');
  f.host.step(0.1);
  const snapshot = f.host.sync.snapshot();
  f.host.depart('alice');
  assert.deepEqual(snapshot.data.railTune, serializeTune(f.host.rules.railTune.tune));
  assert.equal(hashTune(f.host.rules.railTune.tune), 1611597067);
  await f.host.sync.whenDurable();
});

// Captured on the combined sprint predecessor, fe7ee03887b753f577b350222e3bb55b9f448947.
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
  assert.deepEqual([seed.t, seed.w.hash()], [29877, 3317693980]);
  for (const [wait, pid, op, fields, result, hash, steel] of [
    [0, 'a', 'rail.bring', { site: 0, line: 4, revision: 0 }, 1, 2528093404, 12],
    [60, 'b', 'rail.install', { site: 0, line: 4, part: 5, revision: 0 }, 0, 3389271351, 12],
    [0, 'a', 'rail.install', { site: 0, line: 4, part: 6, revision: 0 }, 1, 3299002714, 11],
    [0, 'b', 'rail.install', { site: 0, line: 4, part: 6, revision: 0 }, 0, 1766143424, 11],
    [120, 'b', 'rail.install', { site: 1, line: 1, part: 7, revision: 1 }, 1, 4272296135, 9],
    [0, 'a', 'rail.install', { site: 0, line: 1, part: 7, revision: 1 }, 0, 833443721, 9],
  ] as const) {
    advance(seed, wait);
    assert.equal(act(seed, pid, op, fields), result);
    assert.equal(seed.w.hash(), hash);
    seed.w = restore(seed.w);
    assert.equal(seed.w.hash(), hash);
    assert.equal(upgradePool(seed.w), steel);
  }
});
