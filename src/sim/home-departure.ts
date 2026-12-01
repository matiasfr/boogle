import type { World } from '../ecs/index.ts';
import { LINE2, RAIL_LINES, RAIL_TRAINS } from './railway-lines.ts';
import { cycleTicks } from './railway-trains.ts';
import { joinedCaveStop } from './railway-lap.ts';
import { runningLine, trainStops } from './railway-queries-trains.ts';
import { rail, train } from './railway-rows.ts';
import { TRAIN_PHASE, trainPassesBy } from './railway-train.ts';

export type HomeVisit = { line: number; slot: number; visit: number; due: number };
export const homeLines = [0, LINE2];
export function directStop(w: World, line: number, stop: number) {
  if (rail(w).trains < 0 || !RAIL_LINES[line]?.halts[stop]) return null;
  const joined = RAIL_TRAINS.some((t, k) => t.line === line && runningLine(w, k) !== line);
  if (joined) {
    stop = joinedCaveStop(line, stop);
    line = LINE2;
  }
  const halt = RAIL_LINES[line]?.halts[stop];
  if (!homeLines.includes(line) || !halt || stop <= 0) return null;
  const n = trainStops(w, line).length;
  if (stop >= n || (halt.closesAt !== undefined && n >= halt.closesAt) || trainPassesBy(line, stop, 1, n)) return null;
  return { line, stop, request: stop !== n - 1 };
}
export const homeStand = (w: World, slot: number) => {
  const r = train(w, slot);
  return r.phase === TRAIN_PHASE.STAND && r.at === 0;
};

// One forward-only private oracle. Both lines share its world, including all freight and headway decisions.
export function homeOracle(w: World, start: number, step: (world: World, tick: number) => void) {
  const copy = w.clone();
  let tick = start;
  const lines = homeLines.filter((l) => trainStops(w, l).length >= 2);
  const horizon = Math.max(
    0,
    ...lines.map((l) => {
      const stops = trainStops(w, l);
      return cycleTicks(l, stops) + 2 * (stops.length - 2) * 50 + 1200;
    }),
  );
  const slots = RAIL_TRAINS.flatMap((t, k) =>
    !t.cargo && (homeLines.includes(t.line) || RAIL_LINES[t.line]!.joins) ? [k] : [],
  );
  return {
    lines,
    horizon,
    tick: () => tick,
    next(found: (line: number, slot: number, due: number) => void) {
      const standing = slots.filter((k) => homeStand(copy, k));
      step(copy, ++tick);
      for (const k of standing) {
        const l = runningLine(copy, k);
        if (lines.includes(l) && train(copy, k).phase === TRAIN_PHASE.RUN) found(l, k, tick);
      }
    },
  };
}

export function projectHome(w: World, start: number, step: (world: World, tick: number) => void) {
  const oracle = homeOracle(w, start, step);
  const waiting = new Set(oracle.lines);
  return {
    advance(budget: number, found: (line: number, slot: number, due: number) => void) {
      while (budget-- > 0 && waiting.size && oracle.tick() < start + oracle.horizon)
        oracle.next((l, k, t) => {
          if (waiting.delete(l)) found(l, k, t);
        });
      return !waiting.size || oracle.tick() >= start + oracle.horizon;
    },
  };
}
