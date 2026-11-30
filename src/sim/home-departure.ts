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

/** Advance a private snapshot in small slices. The first physical stand-to-run wins, in slot order. */
export function projectHome(w: World, start: number, step: (w: World, tick: number) => void) {
  const copy = w.clone();
  let tick = start;
  const waiting = homeLines.filter((l) => trainStops(w, l).length >= 2);
  const bound = Math.max(
    0,
    ...waiting.map((l) => {
      const stops = trainStops(w, l);
      return cycleTicks(l, stops) + 2 * (stops.length - 2) * 50 + 1200;
    }),
  );
  const slots = RAIL_TRAINS.flatMap((t, slot) => (!t.cargo && waiting.includes(runningLine(w, slot)) ? [slot] : []));
  return {
    advance(budget: number, found: (line: number, slot: number, due: number) => void) {
      while (budget-- > 0 && waiting.length && tick < start + bound) {
        const standing = slots.filter((slot) => homeStand(copy, slot));
        step(copy, ++tick);
        for (const slot of standing) {
          const line = runningLine(copy, slot);
          const i = waiting.indexOf(line);
          if (i < 0 || train(copy, slot).phase !== TRAIN_PHASE.RUN) continue;
          waiting.splice(i, 1);
          found(line, slot, tick);
        }
      }
      return !waiting.length || tick >= start + bound;
    },
  };
}
