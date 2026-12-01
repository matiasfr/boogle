import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './helpers/rail-tune.ts';
import { RAILWAY_SOURCES } from '../../src/sim/railway-layout.ts';
import { railwayAtTrains, train, trees } from '../../test/helpers/rail.ts';
import { trainAlong } from '../../src/sim/railway-train.ts';
import { railwayCheck } from '../../src/sim/railway-check.ts';
import { SOUTH_POST, HALL } from '../../src/place/home-station.ts';
import { benchPlaces, playerCarId } from '../../src/sim/seats.ts';
import { railLinePoint } from '../../src/sim/railway-line-path.ts';
import { homeStand } from '../../src/sim/home-departure.ts';
import { RAIL_LINES } from '../../src/sim/railway-lines.ts';

test(
  'Home holds use host presence, distinct places, departure expiry and fresh sessions',
  { timeout: 300000 },
  async (t) => {
    const post = { x: 1000 + SOUTH_POST.x, y: HALL.floor + 1, z: SOUTH_POST.z };
    const poses = new Map([
      ['guest', { ...post }],
      ['friend', { ...post }],
    ]);
    let clock = () => 0;
    const f = await fixture(t, { positions: () => [...poses].map(([pid, p]) => ({ ...p, pid, at: clock() })) });
    clock = f.now;
    const seed = railwayAtTrains('trains-on');
    while (f.host.sync.world.tick < seed.t) f.host.step(0.1);
    await f.host.sync.whenDurable();
    f.host.rules.railway.world().load(seed.w.snapshot(), railwayCheck);
    f.host.rules.railway.touchAll();
    const a = f.join('guest', false, () => post),
      b = f.join('friend', false, () => post);
    for (let i = 0; i < 150 && !a.mirror.seats.visit(0); i++) f.run(1, 100);
    const v = a.mirror.seats.visit(0)!;
    assert.ok(v);
    const trip = { line: 0, slot: v.slot, visit: v.visit, stop: 1 };
    poses.get('guest')!.y += 10;
    a.adapter.act('seat.hold', trip);
    f.run(3);
    assert.equal(a.refused.at(-1)?.op, 'seat.hold');
    poses.set('guest', { ...post });
    a.adapter.act('seat.hold', trip);
    b.adapter.act('seat.hold', trip);
    f.run(3);
    const ha = a.mirror.seats.hold('guest')!,
      hb = b.mirror.seats.hold('friend')!;
    assert.deepEqual([ha.id, hb.id], benchPlaces(v.slot).slice(0, 2));
    assert.equal(a.mirror.seats.seatOf('guest'), null);
    const original = { ...post };
    const acceptedHold = a.edits.at(-1);
    const live = f.host.rules.railway.world();
    assert.ok(!homeStand(live, v.slot));
    const point = railLinePoint(0, trainAlong(train(live, v.slot), 0, f.host.sync.world.tick));
    Object.assign(post, { x: point.x / 100, y: point.y / 100 + 12, z: point.z / 100 });
    Object.assign(poses.get('guest')!, post, { riding: [playerCarId(v.slot), 0, 1, 0, 0] });
    a.adapter.act('seat.sit', { id: ha.id });
    f.run(2);
    assert.equal(a.refused.at(-1)?.reason, 'taken');
    assert.equal(a.mirror.seats.hold('guest')?.id, ha.id);
    Object.assign(post, original);
    poses.set('guest', { ...original });
    f.host.deliver({ t: 'r:edit', e: acceptedHold }, 'guest');
    f.run(2);
    assert.deepEqual(a.mirror.seats.hold('guest'), ha);
    assert.equal(a.accepted.filter((e) => e.op === 'seat.hold').length, 1);
    a.adapter.act('seat.sit', { id: ha.id });
    f.run(2);
    assert.equal(a.refused.at(-1)?.reason, 'taken');
    b.adapter.act('seat.cancel', { visit: v.visit + 1 });
    f.run(2);
    assert.equal(b.mirror.seats.hold('friend')?.visit, v.visit);
    f.host.depart('friend');
    f.run(2);
    assert.equal(a.mirror.seats.hold('friend'), undefined);
    assert.equal('seatHold' in f.host.sync.snapshot().data, false);
    const w = f.host.rules.railway.world();
    for (let i = 0; i < 3000 && !homeStand(w, v.slot); i++) f.run(1, 100);
    assert.ok(homeStand(w, v.slot));
    const platform = RAIL_LINES[0]!.halts[0]!.platforms[0]!;
    Object.assign(post, { x: platform.x / 100, y: platform.y / 100, z: platform.z / 100 });
    f.run(8, 100);
    assert.ok(a.adapter.callTrain(0, 1));
    f.run(5, 100);
    assert.equal(a.mirror.seats.visit(0)?.visit, v.visit);
    assert.ok(a.mirror.seats.visit(0)!.due > v.due);
    for (let i = 0; i < 3000 && a.mirror.seats.hold('guest'); i++) f.run(1, 100);
    assert.equal(a.mirror.seats.hold('guest'), undefined);
    a.adapter.act('seat.hold', trip);
    f.run(2);
    assert.equal(a.refused.at(-1)?.op, 'seat.hold');
    for (let i = 0; i < 200 && !a.mirror.seats.visit(0); i++) f.run(1, 100);
    const next = a.mirror.seats.visit(0)!;
    assert.notEqual(next.visit, v.visit);
    Object.assign(post, poses.get('guest'));
    a.adapter.act('seat.hold', { ...trip, slot: next.slot, visit: next.visit });
    f.run(3);
    assert.ok(a.mirror.seats.hold('guest'));
    await f.restart();
    assert.equal(f.host.rules.seats.seats.holds.size, 0);
  },
);

test('a friend chopping wood does not withdraw the advertised Home departure', { timeout: 300000 }, async (t) => {
  const post = { x: 1000 + SOUTH_POST.x, y: HALL.floor + 1, z: SOUTH_POST.z };
  let clock = () => 0;
  const f = await fixture(t, { positions: () => [{ ...post, pid: 'guest', at: clock() }] });
  clock = f.now;
  const seed = railwayAtTrains('trains-on');
  f.host.sync.world.tick = seed.t;
  const api = f.host.rules.railway;
  api.world().load(seed.w.snapshot(), railwayCheck);
  api.touchAll();
  const guest = f.join('guest', false, () => post);
  const source = RAILWAY_SOURCES[trees(api.world()).findIndex((tree) => tree.left > 0)]!;
  f.join('woodcutter', false, () => ({ x: source[1] / 100, y: 24, z: source[2] / 100 }));
  for (let i = 0; i < 100 && !guest.mirror.seats.visit(0); i++) f.run(1, 100);
  const visit = guest.mirror.seats.visit(0)!;
  assert.ok(visit && visit.due > f.host.sync.world.tick + 1);
  const account = api.account('woodcutter')!;
  const request = account.request + 1;
  f.host.deliver(
    {
      t: 'r:edit',
      e: {
        op: 'rail.chop',
        id: source[0],
        yaw: 0,
        collapsed: false,
        at: [source[1], 2400, source[2]],
        epoch: account.epoch,
        request,
        ms: 1000,
      },
    },
    'woodcutter',
  );
  assert.equal(api.outcome('woodcutter', account.epoch, request)?.status, 'accepted');
  assert.ok(guest.adapter.act('seat.hold', { line: 0, slot: visit.slot, visit: visit.visit, stop: 1 }));
  f.run(3);
  assert.equal(guest.mirror.seats.hold('guest')?.visit, visit.visit);
});
