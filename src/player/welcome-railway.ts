// What the welcome back (src/features/welcome-back.ts) remembers of the railway and compares on return, from rows and
// queries through the adapter's read facade (docs/plans/ecs-migration-railway.md, M10). Pure over a world: the card's
// "stretches of track laid" counts the stations laid on both lines (T1 to T3, then Q1 on), each one a stretch.
import type { RailwayAdapter } from '../adapters/railway-session.ts';
import { aperture, forge, steel, works, jobs, type ReadWorld } from '../sim/railway-rows.ts';
import { line2Completed } from '../sim/railway-queries-line2.ts';

/** Stretches of track laid in `w`: line one's stations laid, and line two's. */
export const stretchesLaid = (w: ReadWorld) => jobs(w).filter((j) => j.completion).length + line2Completed(w);

/** Stretches laid since the remembered count `then` (0 for no change, a malformed memory or fewer than then). */
export const stretchesSince = (then: unknown, now: number) =>
  typeof then === 'number' && Number.isFinite(then) ? Math.max(0, now - then) : 0;

/** The railway's world once its whole state is in, or null (not mounted, connecting, or its storage failed). */
export const railwayKnown = (facade: RailwayAdapter['read'] | null): ReadWorld | null =>
  facade && facade.status() === 'ready' ? facade.world() : null;

import { Plot } from '../sim/railway-components.ts';
import { legsLaid, routeRow } from '../sim/railway-queries-route.ts';
import { RAIL_LEGS } from '../sim/railway-route.ts';
import { WORLD_LINES } from '../sim/railway-world-lines.ts';
import { LINE2, RAIL_LINES } from '../sim/railway-lines.ts';
import { PLOT_KIND } from '../sim/railway-trade-layout.ts';
import { PLOT_NAMES, WORKS_NAMES } from '../place/railway-names.ts';

const [village] = RAIL_LINES[0]!.halts;
const [, , farHead, pier, railhead, ringIsland] = RAIL_LINES[LINE2]!.halts;
const originalIsland = WORLD_LINES.find((line) => line.id === 'ns')!.halts[2]!;

export function railwaySnapshot(w: ReadWorld) {
  const first = jobs(w).filter((j) => j.completion).length;
  const second = line2Completed(w);
  const lines = first + second;
  const legs = legsLaid(w);
  const places: string[] = [];
  if (forge(w).lit >= 0) places.push(WORKS_NAMES.forge);
  if (first === 3) places.push(village!.name);
  if (second >= 5) places.push(farHead!.name);
  if (works(w).lit >= 0) places.push(WORKS_NAMES.kiln);
  if (second >= 6) places.push(pier!.name);
  if (second >= 7) places.push(railhead!.name);
  if (aperture(w).joined >= 0) places.push(ringIsland!.name);
  if (steel(w).lit >= 0) places.push(WORKS_NAMES.steel);
  RAIL_LEGS.forEach((spec, k) => {
    if (legs[k]! < spec.sections.length) return;
    const halt = WORLD_LINES.find((line) => line.id === spec.row)?.halts[spec.destRowHalt];
    if (halt) places.push(halt.name);
  });
  if (routeRow(w).arrived >= 0) places.push(originalIsland.name);
  const plots: Record<string, string> = {};
  w.each([Plot], (_id, p) => {
    // The welcome board uses plot numbers for plain plots and choices added after the wind chime.
    if (p.at >= 0) plots[p.slot] = (p.kind <= PLOT_KIND.chime && PLOT_NAMES[p.kind]) || `Plot ${(p.slot % 16) + 1}`;
  });
  return { lines, legs, places, plots };
}

const record = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

/** Numeric memories predate route sections, landmarks and plots. Establish those baselines silently. */
export function railwayDiff(now: ReturnType<typeof railwaySnapshot>, previous: unknown) {
  const old = record(previous);
  const sections = stretchesSince(typeof previous === 'number' ? previous : old.lines, now.lines);
  const legs = old.legs;
  const places = old.places;
  return {
    sections:
      sections + (Array.isArray(legs) ? now.legs.reduce((n, laid, k) => n + stretchesSince(legs[k], laid), 0) : 0),
    places: Array.isArray(places) ? now.places.filter((p) => !places.includes(p)) : [],
    built:
      old.plots && typeof old.plots === 'object'
        ? Object.entries(now.plots)
            .filter(([slot]) => !Object.hasOwn(record(old.plots), slot))
            .map(([, name]) => name)
        : [],
  };
}
