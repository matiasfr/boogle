import assert from 'node:assert/strict';
import test from 'node:test';
import { Train } from '../src/sim/railway-components.ts';
import { legKitCap, legRow } from '../src/sim/railway-queries-route.ts';
import { train } from '../src/sim/railway-rows.ts';
import { laySection } from '../src/sim/railway-seed-legs.ts';
import { TRAIN, TRAIN_PHASE, boilerCars, kitBills } from '../src/sim/railway-train.ts';
import { stopsOf } from '../src/sim/railway-queries.ts';
import { endBlocks, LINE_SLOTS } from '../src/sim/railway-trains.ts';
import { legRailheadHold } from '../src/sim/railway-sys-route-kit.ts';
import { act, invariant, restore, unaudited } from './helpers/rail.ts';
import { BAY, CUT, CANOPY, gate, bayMidSteel, bringBay, fitStrong, until } from './helpers/railway-leg3-hold.ts';

test('Strong fitted by rail.bring and rail.install loads two bills, holds at Bell Rock and unloads at the next head', { timeout: 300000 }, (t) => {
  const s = bayMidSteel();
  bringBay(s);
  fitStrong(s);
  assert.equal(boilerCars(5), 1);
  assert.deepEqual([kitBills(0), kitBills(4), kitBills(5)], [1, 1, 2]);
  assert.deepEqual(legKitCap(s.w, CUT, 2), { logs: 20, rails: 20 }, 'the bay cut has one bill left');
  const slot = LINE_SLOTS[BAY]![0]!;
  const row = () => train(s.w, slot);
  until(s, () => row().logs === 40 && row().rails === 40, 'two Canopy bills aboard at West landing');
  assert.equal(row().at, 0);
  assert.equal(row().boiler, 5);
  laySection(s, CUT);
  assert.ok(act(s, 'a', 'rail.gate', { id: gate }));
  until(
    s,
    () => row().at === 2 && row().phase === TRAIN_PHASE.STAND && row().logs === 20,
    'section one unloaded at Bell Rock',
  );
  assert.equal(legRow(s.w, CANOPY).rackLogs, 20);
  assert.equal(legRailheadHold(s.w, slot, s.t), 'hold');
  for (const boiler of [0, 4]) {
    const other = restore(s.w);
    other.mut(Train, other.lookup(Train, slot)!)!.boiler = boiler;
    assert.equal(legRailheadHold(other, slot, s.t), 'on', 'standard and Quick carry on');
  }
  const idle = unaudited({ w: restore(s.w), t: s.t });
  const deadline = row().depart + TRAIN.dwellTicks + TRAIN.railheadHoldTicks;
  // Isolate the timeout on the quiet arrival snapshot; live traffic can release it sooner.
  assert.equal(legRailheadHold(idle.w, slot, deadline - 1), 'hold');
  assert.equal(legRailheadHold(idle.w, slot, deadline), 'on');
  const signal = endBlocks(BAY, stopsOf(idle.w, BAY))[1].signal;
  // Place the follower at the signal on this arrival. A changed run time can leave it en route until after the timeout.
  const following = LINE_SLOTS[BAY]!.find((k) => k !== slot)!;
  const follower = idle.w.mut(Train, idle.w.lookup(Train, following)!)!;
  Object.assign(follower, { phase: TRAIN_PHASE.STAND, at: -1, to: -1, track: 0, from: signal, dest: signal, origin: 0 });
  assert.equal(legRailheadHold(idle.w, slot, idle.t), 'yield');
  assert.ok(LINE_SLOTS[BAY]!.some(other => {
    const follower = train(idle.w, other);
    return other !== slot && follower.phase === TRAIN_PHASE.STAND && follower.at === -1 && follower.from === signal;
  }), 'a following bay train is standing at the approach signal');
  assert.ok(idle.t < deadline);
  assert.equal(train(idle.w, slot).logs, 20);
  until(idle, () => train(idle.w, slot).phase === TRAIN_PHASE.RUN, 'Strong leaves under pressure');
  t.diagnostic(`pressure departure at ${idle.t}, deadline ${deadline}`);
  laySection(s, CANOPY);
  const laid = s.t;
  assert.equal(legRow(s.w, CANOPY).laid, 1);
  assert.equal(legRailheadHold(s.w, slot, s.t), 'on', 'Bell Rock is now a middle halt');
  until(s, () => row().at === 3 && legRow(s.w, CANOPY).rackLogs === 20 && row().logs === 0, 'same train unloads at head 1');
  assert.equal(invariant(s.w), null);
  t.diagnostic(`head 1 racked ${s.t - laid} ticks after the lay; deadline ${deadline}`);
});
