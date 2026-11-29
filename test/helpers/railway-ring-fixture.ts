import assert from 'node:assert/strict';
import { Line, Train } from '../../src/sim/railway-components.ts';
import { RAIL_HALTS } from '../../src/sim/railway-lines.ts';
import { TRAIN_PHASE, type RailTrain } from '../../src/sim/railway-train.ts';
import { railwayCheck } from '../../src/sim/railway-check.ts';
import { LINE_SLOTS } from '../../src/sim/railway-trains.ts';
import { standingAt } from './rail-rows.ts';
import { act, advanceWorks, invariant, restore, stopsOf, type Seed } from './rail.ts';

export const LINE2 = 1;
export const [A, B, C] = LINE_SLOTS[LINE2] as [number, number, number];
export const halt = (name: string) => RAIL_HALTS.findIndex((h) => h.name === name);
export const PIER = halt('Pier'),
  RAILHEAD = halt('Railhead');
export const seed = (s: Seed): Seed => ({ w: restore(s.w), t: s.t });
/** A footing from the railhead rack to the jib: 1 if both ops were accepted. */
export const carry = (s: Seed, pid = 'a') =>
  act(s, pid, 'rail.footTake', { rack: 2 }) && act(s, pid, 'rail.footSet', { site: 3 });
/** Advance until `ok`, checking footings every tick. */
export function until(s: Seed, ok: () => boolean, max = 6000) {
  for (let t = 0; !ok(); t++) {
    assert.ok(t < max, `in time (tick ${s.t})`);
    advanceWorks(s, 1);
  }
}
/** Lay the row's pose on slot `k` (a test's placement): its cargo (kit, wagon, footings) stays as it is. */
function put(s: Seed, k: number, row: Partial<RailTrain>) {
  const pose: Partial<RailTrain> = { ...row };
  for (const f of ['logs', 'rails', 'wagon', 'foot'] as const) delete pose[f];
  Object.assign(s.w.mut(Train, s.w.lookup(Train, k)!)!, pose);
}
export const running = (from: number, to: number, dest: number, tick: number): Partial<RailTrain> => ({
  phase: TRAIN_PHASE.RUN,
  at: to - 1,
  to,
  track: 0,
  depart: tick,
  arrived: tick,
  req: 0,
  from,
  v0: 0,
  dest,
  turn: false,
  origin: 0,
});
/** Line 2's trains placed for one case at the Railhead: `k` as given, the other two standing at the Village going up
 * and the Quarry going down, their dwell just begun. */
export function placeAt(s: Seed, k: number, row: Partial<RailTrain>) {
  const stops = stopsOf(s.w, LINE2);
  const [p, q] = [A, B, C].filter((x) => x !== k);
  put(s, p!, standingAt(stops, 0, 0, s.t));
  put(s, q!, standingAt(stops, 1, 1, s.t));
  put(s, k, row);
  for (const id of s.w.ids(Line)) Object.assign(s.w.mut(Line, id)!, { req: 0, left0: -1, left1: -1 });
  const placed = invariant(s.w);
  if (placed !== null) assert.fail(`the placement (tick ${s.t}): ${placed}`);
}

/** The world check at the rule tick the world stands at (the haul's invariants need it). */
export const checkAt = (s: Seed, what: string) =>
  assert.doesNotThrow(() => railwayCheck(s.w, s.t), `${what} (tick ${s.t})`);
