// Independent review of claude/greybox-leg2-rules (docs/plans/greybox-leg2.md, steps 1 to 3). Each test here fails on
// the reviewed branch and names the defect it shows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RAIL_LEGS } from '../src/sim/railway-route.ts';
import { rail } from '../src/sim/railway-rows.ts';
import { legRow } from '../src/sim/railway-queries-route.ts';
import { act, advance, invariant, pilesWithIds } from './helpers/rail.ts';
import { Leg } from '../src/sim/railway-components.ts';
import { checkRoute } from '../src/sim/railway-check-route.ts';
import { BAY, copy } from './helpers/review-greybox-leg2.ts';

test("a lift and a put-down at the West landing's rack does not mint logs without end", () => {
  const s = copy('bay-open');
  const produced0 = rail(s.w).depotProduced,
    bill = RAIL_LEGS[BAY]!.sections[0]!.logs;
  // Take what a back holds, put it down beside the rack, take again: the frame is never fed.
  for (let k = 0; k < 4; k++) {
    const n = act(s, 'a', 'rail.depotTake', { leg: BAY });
    // Builder's fix (the stand-in mints the section's kit once): put-down units are not restocked, so the rack runs out
    // after the first cycles and a later take finds nothing; only the first must take (the review's claim is below).
    if (k === 0) assert.ok(n > 0, `cycle ${k}: a takes logs off the rack`);
    // Put down in piles a metre apart (a pile holds fewer than a back may carry).
    for (let left = n, j = 0; left > 0; j++) {
      const put = act(s, 'a', 'rail.drop', { x: 80100 + 100 * (8 * k + j), y: 490, z: -100, n: left, kind: 0 });
      assert.ok(put > 0, `cycle ${k}: put down`);
      left -= put;
    }
    advance(s, 2);
  }
  assert.equal(invariant(s.w), null);
  assert.equal(legRow(s.w, BAY).laid, 0);
  const minted = rail(s.w).depotProduced - produced0;
  assert.ok(minted <= bill, `${minted} logs minted at the West landing for a section of ${bill}, nothing fed`);
});

// Builder's follow-up: the put-down units stay in their piles, retaken by hand, so the section still completes with
// nothing minted again; the load check refuses a stand-in over its bill.
test('units put down at the West landing are taken up again and the first section lays; nothing more is minted', () => {
  const s = copy('bay-open');
  const produced0 = rail(s.w).depotProduced;
  const n = act(s, 'a', 'rail.depotTake', { leg: BAY });
  assert.ok(n > 0);
  for (let left = n, j = 0; left > 0; j++)
    left -= act(s, 'a', 'rail.drop', { x: 80100 + 100 * j, y: 490, z: -100, n: left, kind: 0 });
  advance(s, 5);
  assert.equal(rail(s.w).depotProduced, produced0, 'not restocked');
  for (const p of pilesWithIds(s.w)) if (p.kind === 0) act(s, 'a', 'rail.take', { id: p.id });
  for (let guard = 0; legRow(s.w, BAY).start < 0; guard++) {
    assert.ok(guard < 200, 'the first section fed');
    for (const pid of ['a', 'b']) {
      act(s, pid, 'rail.depotTake', { leg: BAY });
      act(s, pid, 'rail.depotRailTake', { leg: BAY });
      act(s, pid, 'rail.legStock', { leg: BAY });
    }
    advance(s, 1);
  }
  assert.equal(rail(s.w).depotProduced, produced0, 'nothing minted again');
  assert.equal(invariant(s.w), null);
  // The load check catches a stand-in whose loaded rails pass its bill.
  const over = copy('bay-open');
  Object.assign(over.w.mut(Leg, over.w.lookup(Leg, BAY)!)!, { loadedRails: RAIL_LEGS[BAY]!.sections[0]!.rails + 1 });
  assert.throws(() => checkRoute(over.w), /stand-in over its bill/);
});
