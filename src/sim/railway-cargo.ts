import type { World } from '../ecs/index.ts';
import { Train, Leg, Rail, HaltYard } from './railway-components.ts';
import { LINE2, CARGO_SLOT } from './railway-lines.ts';
import { legId, legMintChain, legKitRoom, legKitDrop, giftBillId } from './railway-queries-route.ts';
import { quarryMarked, QUARRY_YARD } from './railway-queries-gift.ts';
import { haltYardId, haltYardOpen } from './railway-queries-yard.ts';
import { VILLAGE_YARD } from './railway-yard-layout.ts';
import { RAIL_LEGS } from './railway-route.ts';
import { trainGaps } from './railway-trains.ts';
import { TRAIN, BOILER, TRAIN_PHASE, trainDir } from './railway-train.ts';

const cargoId = (w: World) => w.lookup(Train, CARGO_SLOT)!;
const fastest = BOILER[3];
const braking = Math.ceil((fastest.speed * fastest.speed) / (2 * fastest.brake));
// Distance lost to a cruising follower during deceleration, dwell and acceleration, plus its own braking room.
const recovery = Math.ceil((fastest.speed * (fastest.speed / fastest.accel + fastest.speed / fastest.brake)) / 2);
const clearBehind = TRAIN.sepCm + braking + fastest.speed * TRAIN.dwellTicks + recovery;

export function cargoGap(w: World, stops: readonly number[], tick: number, siding: boolean) {
  const gaps = trainGaps(
    (slot) => w.get(Train, w.lookup(Train, slot)!)!,
    LINE2,
    stops,
    CARGO_SLOT,
    tick,
    undefined,
    true,
  );
  // The loading consist clears the main in the siding. Only its approach consumes the follower's gap.
  return !gaps || gaps.behind >= (siding ? TRAIN.sepCm + 2 * braking : clearBehind);
}

/** One trip reserves one section. Re-read both the demand and the bay at the stand. */
export function spareDraw(w: World, stop: number, dir: number) {
  if (dir !== 1 || (stop !== 1 && stop !== 2)) return;
  const car = w.get(Train, cargoId(w))!;
  const yard = stop === 1 ? QUARRY_YARD : 3;
  if (car.freight || car.spareBill || !haltYardOpen(w, yard)) return;
  const bin = w.get(HaltYard, haltYardId(w, yard))!;
  const logs = Math.max(0, bin.logs - (yard === QUARRY_YARD ? quarryMarked(w) : 0));
  if (!logs && !bin.rails) return;
  const chain = legMintChain(w, LINE2);
  for (const [i, k] of chain.legs.entries()) {
    if (!chain.loading[i] || legKitDrop(w, LINE2, k) === stop) continue;
    const { rack } = legKitRoom(w, LINE2, k);
    const aboard = chain.aboard[i]!;
    const takeLogs = Math.min(logs, Math.max(0, rack.logs - aboard.logs), chain.owed[i]!.logs);
    const takeRails = Math.min(bin.rails, Math.max(0, rack.rails - aboard.rails), chain.owed[i]!.rails);
    if (takeLogs || takeRails) return { yard, bill: giftBillId(w, k), logs: takeLogs, rails: takeRails };
  }
}

export function cargoLoad(w: World) {
  const car = w.get(Train, cargoId(w))!;
  if (car.phase !== TRAIN_PHASE.STAND) return;
  const draw = spareDraw(w, car.at, trainDir(car));
  if (!draw) return;
  const bin = w.mut(HaltYard, haltYardId(w, draw.yard))!;
  bin.logs -= draw.logs;
  bin.rails -= draw.rails;
  Object.assign(w.mut(Train, cargoId(w))!, { logs: draw.logs, rails: draw.rails, legKit: true, spareBill: draw.bill });
}

export function spareDrop(w: World, bill: number) {
  const k = (bill - 1) % RAIL_LEGS.length;
  return bill && giftBillId(w, k) === bill ? legKitDrop(w, LINE2, k) : -1;
}

export function cargoArrive(w: World) {
  const car = w.get(Train, cargoId(w))!;
  if (car.phase !== TRAIN_PHASE.STAND || !car.spareBill) return;
  const k = (car.spareBill - 1) % RAIL_LEGS.length;
  if (car.at === 0) {
    const rail = w.mut(Rail, w.single(Rail))!;
    rail.rack += car.logs;
    rail.returnedLogs += car.logs;
    w.mut(HaltYard, haltYardId(w, VILLAGE_YARD))!.rails += car.rails;
    Object.assign(w.mut(Train, cargoId(w))!, { logs: 0, rails: 0, legKit: false, spareBill: 0 });
  } else if (car.at === spareDrop(w, car.spareBill)) {
    const { rack } = legKitRoom(w, LINE2, k);
    const logs = Math.min(rack.logs, car.logs),
      rails = Math.min(rack.rails, car.rails);
    const leg = w.mut(Leg, legId(w, k))!;
    leg.loadedLogs += logs;
    leg.loadedRails += rails;
    leg.rackLogs += logs;
    leg.rackRails += rails;
    leg.spareRackLogs += logs;
    leg.spareRackRails += rails;
    w.mut(Rail, w.single(Rail))!.spareOut += logs;
    const m = w.mut(Train, cargoId(w))!;
    m.logs -= logs;
    m.rails -= rails;
    if (!m.logs && !m.rails) {
      m.legKit = false;
      m.spareBill = 0;
    }
  }
}
