import { RAIL_LINES } from '../../src/sim/railway-lines.ts';
import { advance } from '../../src/sim/railway-seed-route.ts';
import { buildSeedWorld } from '../../src/sim/railway-seeds.ts';
import { railTrainsOf, trainStops } from '../../src/sim/railway-queries-trains.ts';
import { TRAIN_PHASE, trainAlong } from '../../src/sim/railway-train.ts';
import { cycleTicks } from '../../src/sim/railway-trains.ts';
import { seedDoc } from './ring-mid-seed.ts';
import { APPROACH_CM, type trainApproach } from './train-approaches.ts';

// Allow 34 s of room time for the renderer, scenery and fixed camera to come up.
const LEAD_TICKS = 340;

/** Save a normal outward run just before the named halt, using rule ticks before opening Chromium's game page. */
export async function buildTrainApproach({ stage, line, halt }: NonNullable<ReturnType<typeof trainApproach>>) {
  const start = performance.now();
  const seed = buildSeedWorld(stage);
  const stops = trainStops(seed.w, line);
  const def = RAIL_LINES[line]!;
  const stop = stops[def.halts.findIndex((h) => h.name === halt)];
  if (stop === undefined) throw new Error(`train approach: ${halt} is closed on ${stage}`);
  const target = stop - APPROACH_CM;
  const limit = 3 * cycleTicks(line, stops);
  for (let elapsed = 0; elapsed <= limit; elapsed++) {
    for (const row of railTrainsOf(seed.w, line)) {
      if (row.phase !== TRAIN_PHASE.RUN || row.track !== 0 || row.dest < stop) continue;
      const captureAt = seed.t + LEAD_TICKS;
      if (trainAlong(row, line, captureAt - 1) >= target || trainAlong(row, line, captureAt) < target) continue;
      const along = trainAlong(row, line, seed.t);
      const doc = await seedDoc(seed);
      console.log(
        `train approach: ${stage}, ${halt}, ${((stop - along) / 100).toFixed(1)} m out, ` +
          `tick ${seed.t} (+${elapsed}), seed ready in ${((performance.now() - start) / 1000).toFixed(1)} s`,
      );
      return doc;
    }
    advance(seed, 1);
  }
  throw new Error(`train approach: no outward train reached ${halt} on ${stage} in ${limit} ticks`);
}
