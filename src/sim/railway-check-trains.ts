// The trains' and lines' part of the load check (docs/plans/ecs-migration-railway.md, M8b): its conditions on the rows
// and the world queries. The conditions are railway-trains.ts's own (lineReqOk, trainRowBroken, lineBlocksBroken: one
// copy, so v27's run here too); this file reads the world for them. Run by railwayCheck (./railway-check.ts). The
// spacing needs a tick and is not part of it (trainSpacing).
//
//   checkTrains(w)   each line's asks and headway ticks; each train's shape and bounds by its line and open stops,
//                    its legs, its turn-back, its riders' asks and the asleep placement; at most one train in or bound
//                    for each end block (throws on the first broken one)
import type { World } from '../ecs/index.ts';
import { RAILWAY_MAX_INT, railInt } from './railway.ts';
import { LINE2, RAIL_LINES, RAIL_TRAINS } from './railway-lines.ts';
import { lineBlocksBroken, lineReqOk, trainRowBroken } from './railway-trains.ts';
import { TRAIN_PHASE, fleetOf, kitBills, trainIdle } from './railway-train.ts';
import { LEG_KIT_MOST, SERVED_LEGS, legsLaid } from './railway-queries-route.ts';
import { lines, rail, trains } from './railway-rows.ts';
import { stopsOf } from './railway-queries.ts';
import { WORKS } from './railway-works-layout.ts';
import { railTrainsOf, runningLine } from './railway-queries-trains.ts';

const bad = (what: string): never => {
  throw new Error(`railway: ${what}`);
};
/** The most of each kind a train of `line` carries: line 2's kit car (32), a section's bill on a line that carries a
 * leg's kit (greybox-leg2.md, step 2: one kit a train), else none. */
const cargoOf = (line: number) => (line === LINE2 ? 32 : SERVED_LEGS[line]!.length ? LEG_KIT_MOST : 0);
/** The trains' and lines' whole-world invariants; throws on the first broken one. */
export function checkTrains(w: World) {
  // The train and line row counts are railwayCheck's own count check, which refuses first.
  const awake = rail(w).trains >= 0;
  const stops = (line: number) => stopsOf(w, line);
  lines(w).forEach((l, line) => {
    if (
      !lineReqOk(l.req, line, stops(line)) ||
      !railInt(l.left0, RAILWAY_MAX_INT, -1) ||
      !railInt(l.left1, RAILWAY_MAX_INT, -1)
    )
      bad('line');
    if (!awake && (l.req || l.left0 >= 0 || l.left1 >= 0)) bad('line asleep');
  });
  const rows = trains(w);
  // The greybox route's fleet: a shed train is exactly its idle row, only a fleet row is ever in the shed, the shed
  // rows are the line's last, and a line runs no more than its stage's fleet nor fewer than its first stage's.
  const legs = legsLaid(w);
  rows.forEach((r, slot) => {
    if (r.phase !== TRAIN_PHASE.SHED) return;
    const idle = trainIdle(slot);
    if (
      !RAIL_TRAINS[slot]!.shed ||
      r.freight ||
      r.riders ||
      (Object.keys(idle) as (keyof typeof idle)[]).some((key) => r[key] !== idle[key])
    )
      bad('shed train');
  });
  RAIL_LINES.forEach((l, line) => {
    const all = railTrainsOf(w, line).filter((r) => !RAIL_TRAINS[r.slot]!.cargo);
    const serving = all.filter((r) => r.phase !== TRAIN_PHASE.SHED);
    if (
      serving.length > Math.max(l.trains, fleetOf(line, legs, stops(line))) ||
      serving.length < l.trains ||
      all.slice(serving.length).some((r) => r.phase !== TRAIN_PHASE.SHED)
    )
      bad('fleet');
  });
  rows.forEach((r, slot) => {
    if (r.phase === TRAIN_PHASE.SHED) return;
    const { line, home, track, cargo } = RAIL_TRAINS[slot]!;
    const commissioned = cargo ? lines(w)[LINE2]!.cargo : -1;
    if (
      cargo &&
      (commissioned < 0 ||
        r.arrived < commissioned + WORKS.upgradeTicks + WORKS.rollTicks ||
        r.riders ||
        r.req ||
        r.wagon ||
        r.foot ||
        r.workStop ||
        ((r.logs > 0 || r.rails > 0) && !r.spareBill) ||
        r.steel ||
        r.gift ||
        r.giftRails ||
        r.stoneGivers)
    )
      bad('cargo train');
    const asleep =
      !awake &&
      !!(r.phase || r.at !== home || r.to !== home || r.track !== track || r.depart || r.req || r.logs || r.rails);
    // Motion uses the running line. Cargo capacity belongs to the slot's original cars.
    const running = runningLine(w, slot);
    const broken = trainRowBroken(
      r,
      running,
      stops(running),
      cargoOf(line) * (r.legKit ? kitBills(r.boiler) : 1),
      asleep,
    );
    // Any message trainRowBroken returns is a refusal ('railway: train' or 'railway: rider ask' today), so a new one
    // can never pass the check unnoticed.
    if (broken) throw new Error(broken);
  });
  // Without a tick: standing in a block, or a leg ending in one.
  for (let line = 0; line < RAIL_LINES.length; line++)
    if (
      stops(line).length >= 2 &&
      lineBlocksBroken(
        railTrainsOf(w, line).filter((r) => r.phase !== TRAIN_PHASE.SHED),
        line,
        stops(line),
      )
    )
      bad('end block');
}
