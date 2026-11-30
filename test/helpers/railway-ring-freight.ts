// Q7 freight, the Pier lever and footing conservation under random ops.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32 } from '../../src/sim/rng.ts';
import { railwayAtRing } from '../../src/sim/railway-seed-ring.ts';
import { LINE2_STATIONS, Q7 } from '../../src/sim/railway-line2-layout.ts';
import { RAIL_HALTS } from '../../src/sim/railway-lines.ts';
import { RING_HEAD } from '../../src/sim/railway-ring-layout.ts';
import { haulSettled, haulTarget } from '../../src/sim/railway-ring-haul.ts';
import { TRAIN_PHASE, trainAlong } from '../../src/sim/railway-train.ts';
import { footingTotal } from '../../src/sim/railway-queries-works.ts';
import { act, advanceWorks, aperture, railwayAtWorks, rail, ringHead, train, trains, works } from './rail.ts';
import { LINE2, halt, PIER, RAILHEAD, seed, until, checkAt } from './railway-ring-fixture.ts';

export function registerFreightCases() {
  test("the Pier's up lever: accepted while it is the end, refused once Q7 is laid", () => {
    const end = seed(railwayAtWorks('crossing-done'));
    until(end, () => trains(end.w).some((r) => r.phase === TRAIN_PHASE.STAND && r.at === 3));
    assert.equal(act(end, 'a', 'rail.call', { id: PIER, dir: 1 }), 0, "the end's way in is refused, as every end's");
    assert.equal(act(end, 'a', 'rail.call', { id: PIER, dir: -1 }), 1, 'its way out, home');
    const laid = seed(railwayAtRing('deck-laid'));
    assert.equal(act(laid, 'a', 'rail.call', { id: PIER, dir: 1 }), 0, 'homeward-only once a middle halt');
    assert.equal(act(laid, 'a', 'rail.call', { id: PIER, dir: -1 }), 1);
    assert.equal(act(laid, 'a', 'rail.call', { id: RAILHEAD, dir: -1 }), 1, "the Railhead's way out");
  });

  test("Q7's kit passes Far Head and comes off at the Pier (call 62); its bill is the kit (call 63)", () => {
    const s = seed(railwayAtWorks('crossing-done'));
    const [logs, rails] = LINE2_STATIONS[Q7]!.bill;
    const kit = () => trains(s.w).find((r) => r.logs + r.rails > 0);
    let passedFarHead = false;
    for (let t = 0; t < 6000 && rail(s.w).depot === 0; t++) {
      const was = kit();
      advanceWorks(s, 1);
      const k = kit();
      // The kit train goes up by Far Head with the kit still aboard, and the depot stays empty there.
      if (k && trainAlong(k, LINE2, s.t) > RAIL_HALTS[halt('Far Head')]!.s + 1000) passedFarHead = true;
      if (rail(s.w).depot > 0) {
        assert.ok(was && !k, 'the depot fills the tick the kit comes off');
        assert.equal(train(s.w, was.slot).at, 3, 'at the Pier');
      }
    }
    assert.ok(passedFarHead, 'the kit passed Far Head');
    assert.deepEqual([rail(s.w).depot, rail(s.w).depotRails], [logs, rails], 'one trip, the bill');
    assert.equal(rail(s.w).out6, logs, "Q7's logs issued, a counter like out5 (call 64)");
  });

  test('the wagon carries no ring footing before Q7 (call 65); after, the first reaches the railhead rack', (t) => {
    const s = seed(railwayAtWorks('crossing-done'));
    for (let k = 0; k < 3000; k++) {
      advanceWorks(s, 1);
      assert.equal(aperture(s.w).rack, 0);
      for (const r of trains(s.w)) assert.equal(r.foot, 0, `no footing aboard before Q7 (tick ${s.t})`);
    }
    const deck = seed(railwayAtRing('deck-laid'));
    const from = deck.t;
    until(deck, () => aperture(deck.w).rack > 0, 4000);
    t.diagnostic(`first ring footings on the railhead rack ${((deck.t - from) / 10).toFixed(1)} s after deck-laid`);
  });
}

export function registerFreightFuzz() {
  test('5,000 random ring ops keep the haul invariants, conserve footings and leave the pier rack empty', () => {
    const rand = mulberry32(0x5eed);
    let s = seed(railwayAtRing('deck-laid'));
    const pids = ['a', 'b'];
    const ops = [
      () => ({ op: 'rail.footTake', f: { rack: Math.floor(rand() * 3) } }),
      () => ({ op: 'rail.footSet', f: { site: Math.floor(rand() * 4) } }),
      () => ({ op: 'rail.brace', f: { revision: rand() < 0.8 ? 1 : 2 } }),
      () => ({ op: 'rail.strike', f: { id: Math.floor(rand() * 3) } }),
    ];
    let accepted = 0;
    for (let k = 0; k < 5000; k++) {
      const pid = pids[Math.floor(rand() * pids.length)]!;
      const { op, f } = ops[Math.floor(rand() * ops.length)]!();
      accepted += act(s, pid, op, f);
      advanceWorks(s, Math.floor(rand() * 5));
      assert.equal(footingTotal(s.w), works(s.w).poured, `footings at op ${k}`);
      assert.equal(works(s.w).pierRack, 0, `the pier rack at op ${k}`);
      const a = aperture(s.w);
      assert.equal(a.moved >= 0, a.set >= 2, `haul stamp at op ${k}`);
      assert.ok(Number.isInteger(a.moved) && Number.isInteger(a.from));
      if (a.moved < 0) assert.equal(a.from, 0);
      else assert.ok(a.from >= RING_HEAD[0]!.u && a.from <= haulTarget(a));
      // The trains' stop: at most the build head, never ahead of the deck, at the head once settled (railwayCheck).
      checkAt(s, `the stop at op ${k}`);
      if (haulSettled(a, s.t)) assert.equal(a.stop, ringHead(s.w), `settled at op ${k}`);
      if (rand() < 0.002) s = seed(s);
    }
    assert.ok(accepted > 20, `${accepted} accepted`);
  });
}
