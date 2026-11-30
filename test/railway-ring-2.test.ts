// Ring gates, rivet cases, footing release and the load verdict at each ring stage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RING_STAGES } from '../src/sim/railway-seed-ring.ts';
import { Aperture } from '../src/sim/railway-components.ts';
import { RAIL_HALTS } from '../src/sim/railway-lines.ts';
import { RING_END } from '../src/sim/railway-ring-layout.ts';
import { haulSettled, haulTarget, haulU } from '../src/sim/railway-ring-haul.ts';
import { TRAIN_PHASE, type RailTrain } from '../src/sim/railway-train.ts';
import { railwayCheck } from '../src/sim/railway-check.ts';
import { WORKS } from '../src/sim/railway-works-layout.ts';
import { footingTotal } from '../src/sim/railway-queries-works.ts';
import { standingAt } from './helpers/rail-rows.ts';
import { worldVerdict, stageWorld } from './helpers/railway-check.ts';
import {
  account,
  act,
  advanceWorks,
  aperture,
  invariant,
  railFootRelease,
  ringHead,
  stopsOf,
  train,
  works,
} from './helpers/rail.ts';
import { LINE2, A, RAILHEAD, placeAt, running } from './helpers/railway-ring-fixture.ts';
import { railwayAtRing, seed, carry } from './helpers/railway-ring.ts';

test("Ring Island opens on the rivet and only then, with a train in each of endMoved's cases", () => {
  const down = seed(railwayAtRing('leaf-raised'));
  assert.equal(act(down, 'a', 'rail.brace', { revision: 1 }), 1);
  for (let k = 0; k < WORKS.counterweight; k++) assert.equal(carry(down), 1);
  assert.equal(stopsOf(down.w, LINE2).length, 5, 'the leaf down: the island still shut');
  const stops = stopsOf(down.w, LINE2),
    edge = RAIL_HALTS[RAILHEAD]!.end!.edgeCm + stops[4]! - RAIL_HALTS[RAILHEAD]!.s;
  // One world per case (the end block holds one train): standing at the Railhead, the end; running up to it short of
  // its stub's edge; and running past the edge, onto the stub.
  const cases: [string, Partial<RailTrain>, (r: RailTrain) => void][] = [
    [
      'standing',
      standingAt(stops, 4, 1, down.t),
      (r) => assert.deepEqual([r.phase, r.at], [TRAIN_PHASE.STAND, 4], 'stays: the Railhead is a middle halt now'),
    ],
    [
      'short of the edge',
      running(edge - 6000, 4, stops[4]!, down.t - 1),
      (r) => assert.ok(r.req !== 0 && !r.turn, 'asked to stop at the Railhead, as v26 at Far Head'),
    ],
    [
      'past the edge',
      running(edge + 200 - 620, 4, stops[4]!, down.t - 1),
      (r) => assert.equal(r.turn, true, 'turns back there'),
    ],
  ];
  for (const [name, row, expect] of cases) {
    const s = seed(down);
    placeAt(s, A, row);
    assert.equal(stopsOf(s.w, LINE2).length, 5, `${name}: shut before the rivet`);
    assert.equal(act(s, 'a', 'rail.strike', { id: 2 }), 1, name);
    assert.equal(aperture(s.w).joined, s.t);
    assert.deepEqual(stopsOf(s.w, LINE2).slice(4), [stops[4], RING_END.s], `${name}: the island halt is open`);
    expect(train(s.w, A) as RailTrain);
    advanceWorks(s, 1500);
  }
});

test('a leaver keeps the gap as it stands: their footing goes back to the Works rack', () => {
  const s = seed(railwayAtRing('gap-footed'));
  assert.equal(act(s, 'b', 'rail.footTake', { rack: 2 }), 1);
  const ring = { ...aperture(s.w) },
    rack = works(s.w).rack;
  assert.equal(railFootRelease(s.w, 'b', account(s.w, 'b')!.epoch), 1);
  assert.deepEqual({ ...aperture(s.w) }, ring, 'Aperture is unchanged');
  assert.equal(works(s.w).rack, rack + 1);
  assert.equal(footingTotal(s.w), works(s.w).poured);
  assert.equal(invariant(s.w), null);
});

test('each ring seed stage is settled and passes the world check', () => {
  for (const stage of RING_STAGES) {
    const s = railwayAtRing(stage);
    assert.ok(haulSettled(aperture(s.w), s.t), `${stage}: settled`);
    assert.equal(haulU(aperture(s.w), s.t), haulTarget(aperture(s.w)), `${stage}: at target`);
    assert.equal(aperture(s.w).stop, ringHead(s.w), `${stage}: the trains' Railhead at the head`);
    assert.doesNotThrow(() => railwayCheck(s.w, s.t), `${stage}: the check at its tick`);
    const w = stageWorld(stage);
    assert.ok(w.single(Aperture) >= 0, stage);
    assert.equal(worldVerdict(w), null, `${stage}: the world check`);
  }
});
