// driven by: dev/look/look.ts --action, after stack-at has loaded the scenery and the camera is fixed.
const { APPROACH_CM, trainApproach } = (await import(
  '/dev/look/train-approaches.ts' as string
)) as typeof import('../train-approaches.ts');
const { railAt, railTrainsOf, rw, trainStops } = (await import(
  '/dev/look/rail-read.ts' as string
)) as typeof import('../rail-read.ts');
const { RAIL_LINES } = (await import(
  '/src/sim/railway-lines.ts' as string
)) as typeof import('../../../src/sim/railway-lines.ts');
const { trainAlong, TRAIN_PHASE } = (await import(
  '/src/sim/railway-train.ts' as string
)) as typeof import('../../../src/sim/railway-train.ts');

const name = new URLSearchParams(location.search).get('trainshot');
const approach = trainApproach(name ?? '');
if (!approach) throw new Error('train approach: set trainshot to the same name as --rail-seed');
const { halt, line } = approach;
const stop = trainStops(rw(), line)[RAIL_LINES[line]!.halts.findIndex((h) => h.name === halt)];
if (stop === undefined) throw new Error(`train approach: ${halt} is closed`);

const start = railAt();
let seen = Infinity;
capture: for (;;) {
  const tick = railAt();
  for (const row of railTrainsOf(rw(), line)) {
    if (row.phase !== TRAIN_PHASE.RUN || row.track !== 0 || row.dest < stop) continue;
    const remaining = stop - trainAlong(row, line, tick);
    seen = Math.min(seen, remaining);
    if (remaining >= 1000 && remaining <= APPROACH_CM) {
      console.log(`TRAIN ${halt}: ${(remaining / 100).toFixed(1)} m out at server tick ${tick} (+${tick - start})`);
      break capture;
    }
  }
  if (tick - start > 450)
    throw new Error(`train approach: missed ${halt}; nearest outward train was ${seen / 100} m out`);
  await new Promise((resolve) => setTimeout(resolve, 100));
}

export {};
