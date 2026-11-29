import assert from 'node:assert/strict';
import { RAIL_HALTS, RAIL_TRAINS } from '../../src/sim/railway-lines.ts';
import { TRAIN, trainAlong, type RailTrain } from '../../src/sim/railway-train.ts';
import { trainSpacing } from '../../src/sim/railway-trains.ts';
import { check, railTick, restore, stopsOf, train, trains, type Seed } from './rail.ts';

export const PIER = 3;
export const seed = (s: Seed): Seed => ({ w: restore(s.w), t: s.t });
const rowsOf = (s: Seed) => (k: number) => train(s.w, k) as RailTrain;
/** One rule tick with the whole load check and the spacing, and no train jumping. */
export function tick(s: Seed, what = '') {
  const before = trains(s.w).map((r) => trainAlong(r as RailTrain, RAIL_TRAINS[trains(s.w).indexOf(r)]!.line, s.t));
  railTick(s.w, ++s.t);
  const broken = check(s.w) ?? trainSpacing(rowsOf(s), (l) => stopsOf(s.w, l), s.t);
  if (broken) assert.fail(`${what} tick ${s.t}: ${broken}`);
  trains(s.w).forEach((r, k) => {
    const d = Math.abs(trainAlong(r as RailTrain, RAIL_TRAINS[k]!.line, s.t) - before[k]!);
    assert.ok(d <= TRAIN.speed + 1, `${what} train ${k} jumps ${d} cm at ${s.t}`);
  });
}
export const HALT_OF = (line: number, stop: number) => RAIL_HALTS.findIndex((h) => h.line === line && h.stop === stop);
