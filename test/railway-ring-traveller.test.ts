// Train placement and motion as the ring railhead moves during a haul.
import test from 'node:test';
import assert from 'node:assert/strict';
import { railwayAtRing } from '../src/sim/railway-seed-ring.ts';
import { RING_HEAD, RING_END } from '../src/sim/railway-ring-layout.ts';
import { HAUL, haulEnd, haulSettled, haulTarget, haulU } from '../src/sim/railway-ring-haul.ts';
import { TRAIN, TRAIN_PHASE, trainAlong } from '../src/sim/railway-train.ts';
import { WORKS } from '../src/sim/railway-works-layout.ts';
import { standingAt } from './helpers/rail-rows.ts';
import { act, advanceWorks, aperture, ringHead, ringOpen, stopsOf, train, type Seed } from './helpers/rail.ts';
import { LINE2, A, seed, carry, until, placeAt, running, checkAt } from './helpers/railway-ring-fixture.ts';

/** Carry the next pair (two footings) once the rack holds them: the tick of the second, the haul's end. */
function pair(s: Seed) {
  until(s, () => aperture(s.w).rack >= 2 - (aperture(s.w).set % 2));
  if (aperture(s.w).set % 2 === 0) assert.equal(carry(s), 1);
  assert.equal(carry(s, 'b'), 1);
  assert.equal(aperture(s.w).set % 2, 0, 'a pair');
  return { at: s.t, end: haulEnd(aperture(s.w)) };
}

test("a pair leaves the trains' Railhead at the old head until the haul settles", () => {
  const s = seed(railwayAtRing('deck-laid'));
  assert.equal(aperture(s.w).stop, 0);
  const { at, end } = pair(s);
  assert.equal(end - at, HAUL.after + HAUL.ready + 48 + HAUL.settle, 'a 20 m haul settles 12.7 s after the pair');
  assert.equal(ringHead(s.w), 1, 'the rack and the jib are a bent on from the pair');
  for (; s.t < end; advanceWorks(s, 1)) {
    assert.equal(aperture(s.w).stop, 0, `the stop holds through the haul (tick ${s.t})`);
    assert.equal(ringOpen(s.w).head, 0);
    assert.equal(stopsOf(s.w, LINE2)[4], RING_HEAD[0]!.s, 'the Railhead stop at the old head');
    checkAt(s, 'mid-haul');
  }
  assert.equal(s.t, end);
  assert.equal(aperture(s.w).stop, 1, 'at haulEnd the stop follows the deck');
  assert.equal(stopsOf(s.w, LINE2)[4], RING_HEAD[1]!.s);
  checkAt(s, 'settled');
});

test('at haulEnd a train standing at the old head leaves homeward; one running replans with no jump', () => {
  // The end block holds one train, so the two cases take turns, bent by bent. Each train is placed on the tick before
  // the haul settles: the re-route is the settle's, not the pair's.
  const s = seed(railwayAtRing('deck-laid'));
  const cases: [number, number] = [0, 0];
  while (aperture(s.w).set < WORKS.ring) {
    const { end } = pair(s);
    const old = aperture(s.w).stop,
      head = ringHead(s.w),
      standingCase = head % 2 === 1;
    advanceWorks(s, end - 1 - s.t);
    assert.equal(aperture(s.w).stop, old, 'still the old head the tick before');
    const stops = stopsOf(s.w, LINE2);
    assert.equal(stops[4], RING_HEAD[old]!.s);
    placeAt(s, A, standingCase ? standingAt(stops, 4, 1, s.t) : running(stops[3]!, 4, stops[4]!, s.t - 20));
    const along = trainAlong(train(s.w, A), LINE2, end);
    advanceWorks(s, 1);
    assert.equal(s.t, end);
    assert.equal(aperture(s.w).stop, head, 'the stop moved at haulEnd');
    assert.equal(stopsOf(s.w, LINE2)[4], RING_HEAD[head]!.s, 'the Railhead stop a bent on');
    const a = train(s.w, A);
    assert.equal(trainAlong(a, LINE2, s.t), along, 'from where it was, no jump');
    if (standingCase) {
      assert.notEqual(a.at, 4, 'no longer standing at the Railhead');
      assert.ok(a.phase === TRAIN_PHASE.RUN ? a.track === 1 : a.at === -1 && a.to === -1, 'a signal stand');
      until(s, () => train(s.w, A).phase === TRAIN_PHASE.RUN, 600);
      assert.equal(train(s.w, A).track, 1, 'it leaves homeward');
    } else {
      assert.equal(a.dest, RING_HEAD[head]!.s, 'the one running to it is replanned to the new stop');
      assert.equal(a.to, 4);
    }
    cases[standingCase ? 0 : 1]++;
    checkAt(s, 'settled');
  }
  assert.deepEqual(cases, [4, 3], 'seven moves: four with a train standing, three with one running');
  assert.equal(stopsOf(s.w, LINE2).length, 5, 'the island still shut');
});

test('a train arriving mid-haul stands its dwell at the old head', () => {
  const s = seed(railwayAtRing('deck-laid'));
  const { end } = pair(s);
  const stops = stopsOf(s.w, LINE2);
  placeAt(s, A, running(stops[4]! - 3000, 4, stops[4]!, s.t));
  until(s, () => train(s.w, A).phase === TRAIN_PHASE.STAND, 200);
  const arrived = s.t;
  assert.ok(arrived + TRAIN.dwellTicks < end, `it arrives (tick ${arrived}) with its dwell inside the haul (${end})`);
  assert.deepEqual([train(s.w, A).at, train(s.w, A).from], [4, RING_HEAD[0]!.s], 'standing at the old head');
  for (; s.t < arrived + TRAIN.dwellTicks; advanceWorks(s, 1)) {
    assert.deepEqual([train(s.w, A).phase, train(s.w, A).at], [TRAIN_PHASE.STAND, 4], `its dwell (tick ${s.t})`);
    checkAt(s, 'mid-haul');
  }
  assert.equal(aperture(s.w).stop, 0, 'the haul still running');
});

test("a pair inside the last haul's chock moves the stop once, at its own settle", () => {
  const s = seed(railwayAtRing('deck-laid'));
  until(s, () => aperture(s.w).rack >= 4);
  const first = pair(s);
  // Into the chock: travel done, not yet settled.
  advanceWorks(s, first.end - 4 - s.t);
  assert.equal(haulU(aperture(s.w), s.t), RING_HEAD[1]!.u, 'the deck at the new head, chocking');
  assert.ok(!haulSettled(aperture(s.w), s.t));
  const second = pair(s);
  assert.equal(second.at, first.end - 4, 'the second pair inside the chock');
  const moves: number[] = [];
  let was = aperture(s.w).stop;
  while (s.t < second.end + 20) {
    advanceWorks(s, 1);
    checkAt(s, 'two hauls');
    if (aperture(s.w).stop !== was) moves.push(s.t);
    was = aperture(s.w).stop;
  }
  assert.deepEqual(moves, [second.end], "once, at the second haul's settle, never at the first's");
  assert.equal(aperture(s.w).stop, 2);
});

test('a rivet struck before the last haul settles: the island opens at once, the Railhead follows at the settle', () => {
  const s = seed(railwayAtRing('deck-laid'));
  while (aperture(s.w).set < WORKS.ring - 1) {
    until(s, () => aperture(s.w).rack > 0, 12000);
    assert.equal(carry(s), 1);
  }
  // The fourteenth, the brace, the four weights and the rivet, all on one tick.
  until(s, () => aperture(s.w).rack >= 1 + WORKS.counterweight, 12000);
  until(s, () => haulSettled(aperture(s.w), s.t));
  assert.equal(carry(s), 1);
  const end = haulEnd(aperture(s.w));
  assert.equal(act(s, 'a', 'rail.brace', { revision: 1 }), 1);
  for (let k = 0; k < WORKS.counterweight; k++) assert.equal(carry(s), 1);
  assert.equal(act(s, 'a', 'rail.strike', { id: 2 }), 1, 'the rivet, mid-haul');
  assert.ok(s.t < end);
  assert.deepEqual(stopsOf(s.w, LINE2).slice(4), [RING_HEAD[6]!.s, RING_END.s], 'the island open, the stop at 6');
  for (; s.t < end; advanceWorks(s, 1)) assert.equal(aperture(s.w).stop, 6, `the stop holds (tick ${s.t})`);
  assert.equal(aperture(s.w).stop, 7);
  assert.deepEqual(stopsOf(s.w, LINE2).slice(4), [RING_HEAD[7]!.s, RING_END.s], 'the Railhead a middle halt at 7');
  checkAt(s, 'settled');
  advanceWorks(s, 1500);
});
test("a bent's second footing stamps moved and from; its first does not", () => {
  const s = railwayAtRing('deck-laid');
  until(s, () => aperture(s.w).rack >= 4);
  assert.deepEqual([aperture(s.w).moved, aperture(s.w).from], [-1, 0]);
  assert.equal(carry(s), 1);
  assert.deepEqual([aperture(s.w).moved, aperture(s.w).from], [-1, 0]);
  assert.equal(carry(s, 'b'), 1);
  assert.deepEqual([aperture(s.w).moved, aperture(s.w).from], [s.t, RING_HEAD[0]!.u]);
  const stamp = { ...aperture(s.w) };
  advanceWorks(s, 1);
  assert.equal(carry(s), 1);
  assert.deepEqual([aperture(s.w).moved, aperture(s.w).from], [stamp.moved, stamp.from]);
});

test('a pair completed mid-haul replans from where the traveller is', () => {
  const s = railwayAtRing('deck-laid');
  until(s, () => aperture(s.w).rack >= 4);
  assert.equal(carry(s), 1);
  assert.equal(carry(s, 'b'), 1);
  // Three travel ticks give a fractional curve value: the stamp must use the canonical integer pose.
  advanceWorks(s, HAUL.after + HAUL.ready + 3);
  assert.equal(carry(s), 1);
  const before = { ...aperture(s.w) };
  const u = haulU(before, s.t);
  assert.ok(u > RING_HEAD[0]!.u && u < haulTarget(before));
  assert.equal(Number.isInteger(u), true);
  assert.equal(carry(s, 'b'), 1, 'no new refusal while hauling');
  const after = aperture(s.w);
  assert.equal(after.moved, s.t);
  assert.equal(after.from, u);
  assert.equal(haulU(after, s.t), haulU(before, s.t), 'no jump at the accepted rule tick');
});
