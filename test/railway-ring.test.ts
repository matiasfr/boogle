// Ring gates, rivet cases, footing release and the load verdict at each ring stage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RING_HEAD } from '../src/sim/railway-ring-layout.ts';
import { haulSettled } from '../src/sim/railway-ring-haul.ts';
import { WORKS } from '../src/sim/railway-works-layout.ts';
import { roomWorks } from '../src/sim/railway-queries-room.ts';
import { act, aperture, railwayAtWorks, ringHead, trains, works } from './helpers/rail.ts';
import { until } from './helpers/railway-ring-fixture.ts';
import { railwayAtRing, seed, carry } from './helpers/railway-ring.ts';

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
