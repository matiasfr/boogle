// Ring gates, rivet cases, footing release and the load verdict at each ring stage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { railwayAtRing, RING_STAGES } from '../src/sim/railway-seed-ring.ts';
import { Aperture } from '../src/sim/railway-components.ts';
import { RAIL_HALTS } from '../src/sim/railway-lines.ts';
import { RING_HEAD, RING_END } from '../src/sim/railway-ring-layout.ts';
import { haulSettled, haulTarget, haulU } from '../src/sim/railway-ring-haul.ts';
import { TRAIN_PHASE, type RailTrain } from '../src/sim/railway-train.ts';
import { railwayCheck } from '../src/sim/railway-check.ts';
import { WORKS } from '../src/sim/railway-works-layout.ts';
import { footingTotal } from '../src/sim/railway-queries-works.ts';
import { roomWorks } from '../src/sim/railway-queries-room.ts';
import { standingAt } from './helpers/rail-rows.ts';
import { worldVerdict, stageWorld } from './helpers/railway-check.ts';
import {
  account,
  act,
  advanceWorks,
  aperture,
  invariant,
  railFootRelease,
  railwayAtWorks,
  ringHead,
  stopsOf,
  train,
  trains,
  works,
} from './helpers/rail.ts';
import { LINE2, A, RAILHEAD, seed, carry, until, placeAt, running } from './helpers/railway-ring-fixture.ts';

test('each ring op is refused before its gate and accepted after', () => {
  // The jib is refused before Q7 (a footing off the Works rack, offered at site 3).
  const before = seed(railwayAtWorks('crossing-done'));
  until(before, () => works(before.w).rack > 0);
  assert.equal(act(before, 'a', 'rail.footTake', { rack: 0 }), 1);
  assert.equal(act(before, 'a', 'rail.footSet', { site: 3 }), 0, 'site 3 before Q7');
  assert.equal(act(before, 'a', 'rail.footTake', { rack: 2 }), 0, 'an empty railhead rack');
  // At deck-laid (Q7 laid): the brace and the rivet are refused; the jib takes the first bent's footing.
  const deck = seed(railwayAtRing('deck-laid'));
  assert.equal(act(deck, 'a', 'rail.brace', { revision: 1 }), 0, 'the brace before set === 14');
  assert.equal(act(deck, 'a', 'rail.strike', { id: 2 }), 0, 'the rivet before the leaf is down');
  until(deck, () => aperture(deck.w).rack > 0);
  assert.equal(carry(deck), 1);
  assert.deepEqual([aperture(deck.w).set, aperture(deck.w).cw], [1, 0]);
  // At gap-footed: the counterweight hangs, the brace takes, the rivet waits for the leaf.
  const gap = seed(railwayAtRing('gap-footed'));
  assert.equal(act(gap, 'a', 'rail.strike', { id: 2 }), 0, 'the rivet with the leaf raised');
  assert.equal(act(gap, 'a', 'rail.brace', { revision: 2 }), 0, 'a brace naming another leaf');
  assert.equal(act(gap, 'a', 'rail.brace', { revision: 1 }), 1);
  assert.equal(aperture(gap.w).brace, 2, 'braced');
  assert.equal(act(gap, 'a', 'rail.strike', { id: 2 }), 0, 'the rivet with the leaf braced, not down');
});

test('room works follows the bents jib after a pair of footings moves the railhead', () => {
  const deck = railwayAtRing('deck-laid');
  until(deck, () => aperture(deck.w).rack >= 2);
  assert.equal(carry(deck), 1);
  assert.equal(carry(deck), 1);
  until(deck, () => haulSettled(aperture(deck.w), deck.t));
  assert.equal(ringHead(deck.w), 1);
  const result = roomWorks(deck.w);
  const { x, y, z } = RING_HEAD[1]!.jib;
  assert.equal(result.site, 'bents');
  assert.deepEqual(result.at, { x, y, z });
  assert.deepEqual(result.needs, [{ what: 'footings', have: 2, of: WORKS.ring }]);
});

test('brace then four weights, and four weights then brace: the leaf is down on the last accepted op', () => {
  const a = seed(railwayAtRing('leaf-raised'));
  assert.equal(act(a, 'a', 'rail.brace', { revision: 1 }), 1);
  for (let k = 0; k < WORKS.counterweight; k++) {
    assert.equal(aperture(a.w).brace, 2, `braced, ${k} hung`);
    assert.equal(carry(a), 1);
  }
  assert.equal(aperture(a.w).brace, 0, 'down on the fourth weight');
  const b = seed(railwayAtRing('leaf-raised'));
  for (let k = 0; k < WORKS.counterweight; k++) assert.equal(carry(b), 1);
  assert.deepEqual([aperture(b.w).cw, aperture(b.w).brace], [4, 1], 'four hung, still raised on its pawl');
  assert.equal(act(b, 'a', 'rail.brace', { revision: 1 }), 1);
  assert.equal(aperture(b.w).brace, 0, 'down on the brace');
  // A repeat brace or strike moves nothing (only the actor's request outcome is recorded).
  const was = { ...aperture(b.w) };
  assert.equal(act(b, 'a', 'rail.brace', { revision: 1 }), 0);
  assert.deepEqual({ ...aperture(b.w) }, was, 'a repeat brace');
  assert.equal(act(b, 'a', 'rail.strike', { id: 2 }), 1);
  const joined = { ...aperture(b.w) },
    rows = trains(b.w).map((r) => ({ ...r }));
  assert.equal(act(b, 'a', 'rail.strike', { id: 2 }), 0);
  assert.deepEqual({ ...aperture(b.w) }, joined, 'a repeat strike');
  assert.deepEqual(
    trains(b.w).map((r) => ({ ...r })),
    rows,
    'and no train replanned',
  );
});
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
