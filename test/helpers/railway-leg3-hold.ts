import assert from 'node:assert/strict';
import { RAIL_GATES, ROW_LINE } from '../../src/sim/railway-route.ts';
import { line, shed } from '../../src/sim/railway-rows.ts';
import { BRING_TICKS } from '../../src/sim/railway-works-layout.ts';
import { act, advance, buildSeedWorld, steelHome, unaudited, type Seed } from './rail.ts';

export const BAY = ROW_LINE.bay,
  CUT = 2,
  CANOPY = 3;
export const gate = RAIL_GATES.findIndex((g) => g.id === 'canopy');
export function until(s: Seed, predicate: () => boolean, message: string) {
  for (let k = 0; !predicate(); k++) {
    assert.ok(k < 8000, message);
    advance(s, 1);
  }
}
/** bay-mid with the works lit and the first steel home, by accepted ops and ticks only. */
export const bayMidSteel = () => unaudited(steelHome(buildSeedWorld('bay-mid')));
/** Garage step 4: the bay line's copy brought to the table, then the copies' swap waited out. */
export function bringBay(s: Seed) {
  assert.equal(act(s, 'a', 'rail.bring', { site: 0, line: BAY, revision: shed(s.w).bringRev }), 1);
  advance(s, BRING_TICKS);
}
/** Strong (part 6) installed on the bay line, by accepted rail.install. */
export function fitStrong(s: Seed) {
  assert.equal(act(s, 'a', 'rail.install', { site: 0, line: BAY, part: 6, revision: line(s.w, BAY).rev }), 1);
  assert.equal(line(s.w, BAY).boiler, 5);
}
