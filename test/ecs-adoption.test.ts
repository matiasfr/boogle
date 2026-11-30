import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { admitsTune, hashTune, createTune, serializeTune } from '../src/sim/tune.ts';
import { serverWorld } from './helpers/server-world.ts';
import { act, advance, buildSeedWorld } from '../src/sim/railway-seeds.ts';
import { restore } from '../src/sim/railway-drive.ts';
import { upgradePool } from '../src/sim/railway-queries-works.ts';
import { checkedTune, pilotIngress, type PilotEdit } from './helpers/becsy-tune.ts';
import { CheckedSystem, CheckedType, createCheckedWorld } from '../src/ecs/becsy-runtime.ts';
import { buildSeedDoc } from '../server/src/seeds/build.ts';
import type { RecoveryEnvelope } from '../src/world/sync.ts';
import { railPredict } from '../src/world/railway-predict.ts';
import { account } from '../src/sim/railway-rows.ts';
import { fixture } from '../server/test/helpers/rail-tune.ts';

test('the seed builder can preserve its step/read loop by awaiting each queued host step', async (t) => {
  const f = await fixture(t);
  const now = f.host.sync.world.tick;
  const submit = pilotIngress();
  const first = submit(() => f.host.step(0.1));
  const second = submit(() => f.host.step(0.1));
  assert.equal(f.host.sync.world.tick, now + 1);
  await Promise.all([first, second]);
  assert.equal(f.host.sync.world.tick, now + 2);
  const target = buildSeedWorld('awake').t;
  while (f.host.sync.world.tick <= target) await submit(() => f.host.step(0.1));
  assert.equal(f.host.sync.snapshot().tick, target + 1);
});

test('two groups can share an open frame, but a shutdown error is only reported at the awaited end', async () => {
  let count = 0;
  const fault = new Error('finalize failed');
  class Twice extends CheckedSystem {
    override execute() {
      count++;
    }
    override finalize() {
      throw fault;
    }
  }
  const group = CheckedSystem.group(Twice);
  const world = await createCheckedWorld([group]);
  const frame = world.createCustomExecutor(group);
  await frame.begin();
  const first = frame.execute(group, 0, 0),
    second = frame.execute(group, 1, 1);
  assert.equal(count, 2);
  await Promise.all([first, second]);
  await world.terminate();
  const closing = frame.end();
  await assert.rejects(closing, (error) => error === fault);
});

for (const turns of [1001, 10000])
  test(`ending a frame after ${turns} successful create/delete groups detects overflow`, async () => {
    class Scratch {
      static schema = { n: CheckedType.float64 };
    }
    class Churn extends CheckedSystem {
      rights = this.query((q) => q.using(Scratch).write);
      override execute() {
        this.createEntity(Scratch, { n: 1 }).delete();
      }
    }
    const group = CheckedSystem.group(Churn);
    const world = await createCheckedWorld([Scratch, group]);
    const frame = world.createCustomExecutor(group);
    await frame.begin();
    for (let i = 0; i < turns; i++) await frame.execute(group, i, 0);
    if (turns === 10000) assert.throws(() => frame.execute(group, turns, 0), /Pool capacity exceeded/);
    await assert.rejects(frame.end(), /Log capacity exceeded, please raise maxLimboComponents above 2000/);
  });

test('a checked single-thread group runs and throws inline, but frame lifecycle failures reject', async () => {
  const failure = new Error('turn failed');
  let run = 0;
  class Probe extends CheckedSystem {
    override execute() {
      if (++run === 2) throw failure;
    }
  }
  const group = CheckedSystem.group(Probe);
  const world = await createCheckedWorld([group]);
  const frame = world.createCustomExecutor(group);
  await frame.begin();
  const completed = frame.execute(group, 0, 0);
  assert.equal(run, 1);
  await completed;
  // begin() is async even for a checked precondition that fails before running any system.
  const invalid = frame.begin();
  await assert.rejects(invalid, /Frame already executing/);
  assert.throws(
    () => frame.execute(group, 1, 1),
    (error) => error === failure,
  );
  await frame.end();
  await world.terminate();
});

test('serialized tune apply matches the frozen host after drain and exposes the first same-turn difference', async () => {
  const host = serverWorld();
  const peer = host.join('alice');
  const pilot = await checkedTune();
  const submit = pilotIngress();
  const first: PilotEdit = { op: 'tune.set', key: 'railFeedMs', v: 80 };
  const second: PilotEdit = { op: 'tune.commit', key: first.key, v: 95, expectedRevision: 1, requestId: 'pilot' };
  const seen: string[] = [];
  let controller = true;
  try {
    const p1 = submit(() => pilot.apply(first, controller));
    const p2 = submit(() => pilot.apply(second, controller));
    const tick = submit(() => {
      seen.push('tick');
    });
    const snapshot = submit(() => serializeTune(pilot.read()));
    const departure = submit(() => {
      controller = false;
      seen.push('disconnect');
    });
    assert.equal(host.run('alice', first).status, 'accepted');
    assert.equal(host.run('alice', second).status, 'accepted');
    host.flush();
    const immediate = host.sync.snapshot().data.railTune;
    assert.equal(peer.tune.tune.revision, 2);
    assert.equal(
      pilot.read().revision,
      1,
      'second admitted turn still waits although both predecessor receipts are available',
    );
    assert.deepEqual(await Promise.all([p1, p2]), [true, true]);
    await tick;
    assert.deepEqual(await snapshot, immediate);
    await departure;
    assert.deepEqual(seen, ['tick', 'disconnect']);
    assert.equal(admitsTune(first, pilot.read().revision, true), true, 'admitted before authority changed');
    assert.equal(await submit(() => pilot.apply(first, controller)), false, 'lost controller before apply');
    assert.equal(await submit(() => pilot.apply(second, true)), false, 'stale revision');
    assert.equal(
      await submit(() => pilot.apply({ ...first, key: 'cost0' }, true)),
      false,
      'the retired site tune has no rail command',
    );
    assert.equal(hashTune(pilot.read()), 1611597067);
  } finally {
    await pilot.close();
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

test('the awaited awake seed keeps its tick, RNG seed and checked tune checkpoint', async () => {
  const doc = await buildSeedDoc('awake');
  const saved = (doc.data as RecoveryEnvelope).checkpoint;
  const pilot = await checkedTune(createTune());
  try {
    assert.deepEqual([doc.tick, saved.tick, saved.seed], [41, 41, 20261028]);
    assert.deepEqual(serializeTune(pilot.read()), saved.data.railTune);
  } finally {
    await pilot.close();
  }
});

test('prewarming predictor scratch still defers the second press past its synchronous observer', async () => {
  const host = serverWorld();
  const mirror = host.join('a');
  const seed = buildSeedWorld('steel-kit');
  host.railway.world().load(seed.w.snapshot());
  host.railway.touchAll();
  host.flush();
  const baseline = mirror.confirmed().clone(),
    scratch = mirror.confirmed().clone();
  const actor = account(seed.w, 'a')!;
  const press = (w: typeof scratch, sequence: number) =>
    railPredict(
      w,
      'a',
      {
        op: sequence === 1 ? 'rail.steelTake' : 'rail.steel',
        kind: 1,
        epoch: actor.epoch,
        request: actor.request + sequence,
      },
      seed.t,
    );
  const expected = [press(baseline, 1), press(baseline, 2)];
  assert.ok(expected.every((result) => result.n > 0));
  const observed: typeof expected = [];
  let input = 0;
  class Predict extends CheckedSystem {
    override execute() {
      observed.push(press(scratch, input));
    }
  }
  const group = CheckedSystem.group(Predict);
  const world = await createCheckedWorld([group]);
  const frame = world.createCustomExecutor(group);
  await frame.begin();
  const submit = pilotIngress();
  const predict = (request: number) =>
    submit(async () => {
      input = request;
      await frame.execute(group, 1, 0);
      await frame.end();
      await frame.begin();
    });
  try {
    const first = predict(1),
      second = predict(2);
    assert.deepEqual(observed, expected.slice(0, 1));
    assert.notEqual(scratch.hash(), baseline.hash(), 'the held steel and its feed have different same-turn states');
    await Promise.all([first, second]);
    assert.deepEqual(observed, expected);
    assert.equal(scratch.hash(), baseline.hash());
  } finally {
    await frame.end();
    await world.terminate();
  }
});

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
