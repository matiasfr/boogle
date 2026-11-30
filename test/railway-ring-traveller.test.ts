// Train placement and motion as the ring railhead moves during a haul.
import test from 'node:test';
import assert from 'node:assert/strict';
import { railwayAtRing } from '../src/sim/railway-seed-ring.ts';
import { RING_HEAD, RING_END } from '../src/sim/railway-ring-layout.ts';
import { HAUL, haulEnd, haulSettled, haulTarget, haulU } from '../src/sim/railway-ring-haul.ts';
import { WORKS } from '../src/sim/railway-works-layout.ts';
import { act, advanceWorks, aperture, ringHead, ringOpen, stopsOf } from './helpers/rail.ts';
import { LINE2, seed, carry, until, checkAt } from './helpers/railway-ring-fixture.ts';
import { pair } from './helpers/railway-ring-traveller.ts';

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
