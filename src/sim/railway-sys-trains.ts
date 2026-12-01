// The trains' systems (docs/plans/ecs-migration-railway.md, section 2): a stop request, and the trains' step
// (./railway-trains.ts) with the world's side of it: line 2's kits (Q6's to Far Head, Q7's to the Pier, then the steel
// works' to Ring Island and its steel home: ./railway-sys-steel.ts), the footing wagon (the pier's twelve to the Pier,
// then Ring Island's to the Railhead) and the cart's hold on line 1.
import { defineSystem, type World } from '../ecs/index.ts';
import { LINE2_KIT, LINE2_STATIONS } from './railway-line2-layout.ts';
import { CART_PHASE } from './railway-cart.ts';
import { cargoLoad, cargoArrive, cargoGap, spareDraw, spareDrop } from './railway-cargo.ts';
import {
  TRAIN,
  TRAIN_PHASE,
  trainStopsOf,
  reqAdd,
  reqHas,
  trainDir,
  trainPassesBy,
  type ServiceStop,
} from './railway-train.ts';
import { CARGO_SLOT, LINE2, RAIL_HALTS, RAIL_LINES, RAIL_TRAINS, lapJoined } from './railway-lines.ts';
import { runningLine } from './railway-queries-trains.ts';
import { lineSlots, atEnd, trainStepLine, type TrainIO, type TrainMoveIO } from './railway-trains.ts';
import { WORKS } from './railway-works-layout.ts';
import { railInt } from './railway.ts';
import {
  HaltYard,
  Account,
  Aperture,
  Cart,
  DEPOT_OUT,
  Forge,
  Line,
  QJobRun,
  SteelClock,
  QJob,
  Rail,
  Shed,
  Town,
  Plot,
  Steel,
  Train,
  Works,
  Yard,
  Till,
  Leg,
  LegYard,
  Route,
} from './railway-components.ts';
import {
  gateDown,
  LINE2_SLOTS,
  timingOf,
  apertureId,
  aboard,
  cartId,
  depotNeed,
  footingsOwed,
  footOwed,
  forgeId,
  kitJob,
  kitOwed,
  kitStop,
  lineId,
  q7Laid,
  qCompleted,
  ringOpen,
  qjobId,
  railId,
  ringJoined,
  shedId,
  stopsOf,
  trainId,
  wagonSlot,
  worksId,
  type Row,
} from './railway-queries.ts';
import {
  CAST,
  castBatch,
  donated,
  workHalt,
  QUARRY_YARD,
  quarryQueued,
  homeWorkNeed,
  giverList,
  rideableLogs,
  takeGivers,
  workDestination,
  workQueued,
  workRoom,
} from './railway-queries-gift.ts';
import { LINE_TIMING } from './railway-line.ts';
import type { LineTiming } from './railway-line-schedule.ts';
import type { Act, Tick } from './railway-sys-core.ts';
import { freightArrives, freightLoads, ridersArrive, ridersBoard } from './railway-sys-trade.ts';
import { joinedCaveStop, lapSlots, runLine } from './railway-lap.ts';
import { deckHeld, footCap, footCarrier, freightStop, outwardAvailable, yardLive } from './railway-queries-trade.ts';
import { TRADE, type TradePct, type TradeYard } from './railway-trade-layout.ts';
import { boilerAdopt, lightSteel, steelArrives, steelLoads, steelService } from './railway-sys-steel.ts';
import { legKitArrive, legKitLoad, legKitService, legRailheadHold } from './railway-sys-route-kit.ts';
import { fleetOf } from './railway-train.ts';
import { legDone, legsLaid, routeRow, routeId } from './railway-queries-route.ts';
import { RAIL_LEGS } from './railway-route.ts';
const causewaySlot = RAIL_LEGS.findIndex((l) => l.id === 'causeway');
const causeway = RAIL_LEGS[causewaySlot]!;

/** A stop request (docs/plans/works-late-game.md, step 1; docs/plans/generic-lines.md, 7): one digit per halt per way,
 * so a repeat adds no request. A platform call can extend an unextended stand once (depart still equals arrived).
 * From a halt's lever it is the line's (`Line.req`), served by the
 * next train that way that can still brake for it (trainServes); aboard (`train`, the rider's slot) it is that train's
 * own, for a middle halt its way. Never an open end's way in: no train stands at that platform. A train standing at
 * that halt, leaving the way asked, waits a full dwell from now. Never a way the halt refuses (the homeward-only Pier's
 * up way once Q7 is laid: trainPassesBy). */
export const call = defineSystem(
  'rail.call',
  { reads: [Rail, QJob, Aperture, Leg], writes: [Train, Line], phase: 'act', order: 32 },
  (w, { e, tick }: Act) => {
    const halt = railInt(e.id, RAIL_HALTS.length - 1) ? RAIL_HALTS[e.id] : undefined;
    if (!halt || (e.dir !== -1 && e.dir !== 1) || w.get(Rail, railId(w))!.trains < 0) return 0;
    // The pier halt is there once Q6 is laid.
    const stops = stopsOf(w, halt.line),
      n = stops.length,
      dir = e.dir;
    if (halt.stop >= n || (halt.stop === 0 && dir < 0) || (halt.stop === n - 1 && dir > 0)) return 0;
    if (trainPassesBy(halt.line, halt.stop, dir, n)) return 0;
    const wait = (slot: number) => {
      const r = w.get(Train, trainId(w, slot))!;
      // depart === arrived is the unextended stand, reset together only on arrival. A first call (or a lay's
      // redirected dwell) consumes that allowance; repeats cannot prolong it, including after save/restore.
      // A shed train is not in service: never at a platform. Arrival-based holds and headway remain unchanged.
      if (
        r.phase === TRAIN_PHASE.STAND &&
        r.at === halt.stop &&
        trainDir(r) === dir &&
        r.depart === r.arrived &&
        tick > r.depart
      ) {
        w.mut(Train, trainId(w, slot))!.depart = tick;
        return true;
      }
      return false;
    };
    if (e.train !== undefined) {
      if (!railInt(e.train, RAIL_TRAINS.length - 1) || runningLine(w, e.train) !== halt.line) return 0;
      const r = w.get(Train, trainId(w, e.train))!;
      if (r.phase === TRAIN_PHASE.SHED || e.train === CARGO_SLOT) return 0;
      if (atEnd(halt.stop, stops) || trainDir(r) !== dir || reqHas(r.req, halt.stop, dir, n)) return 0;
      w.mut(Train, trainId(w, e.train))!.req = reqAdd(r.req, halt.stop, dir, n);
      wait(e.train);
      return 1;
    }
    const l = w.get(Line, lineId(w, halt.line))!;
    // A request can predate the stand. Its first eligible platform call gets one boarding dwell even with the
    // digit pending. Further calls cannot move depart again; no per-request or per-player state is needed.
    let refreshed = false;
    for (const slot of lineSlots(halt.line, stops)) if (slot !== CARGO_SLOT && wait(slot)) refreshed = true;
    if (reqHas(l.req, halt.stop, dir, n)) return refreshed ? 1 : 0;
    w.mut(Line, lineId(w, halt.line))!.req = reqAdd(l.req, halt.stop, dir, n);
    return 1;
  },
);
/** Line 2's footing carrier arriving: at the quarry it loads what the Works rack has and the pier (then, once Q7 is laid,
 * the ring) still needs; at the Pier, until Q7 is laid, it unloads everything onto the pier rack; at the Railhead it
 * unloads onto the railhead rack, up to the rack's room (the rest rides on). One apply each. No ring footing ever
 * reaches the pier rack (call 65): carriers load none before Q7 is laid, and unload none at the Pier after.
 * Loader decks load going out only; every carrier's aboard count reserves the shared owed quantity. */
function footingsArrive(w: World, row: Row<typeof Train>, tick: number) {
  if (!footCarrier(w, row, tick)) return;
  if (row.at === 1 && (row.wagon || trainDir(row) > 0)) {
    const works = w.get(Works, worksId(w))!;
    const need = footOwed(w, aboard(w, 'foot'));
    const n = Math.min(footCap(row) - row.foot, works.rack, need);
    if (n <= 0) return;
    w.mut(Works, worksId(w))!.rack -= n;
    row.foot += n;
  } else if (row.at === 3 && row.foot && !q7Laid(w)) {
    w.mut(Works, worksId(w))!.pierRack += row.foot;
    row.foot = 0;
  } else if (row.at === 4 && row.foot) {
    const id = apertureId(w),
      n = Math.min(row.foot, WORKS.wagonCap - w.get(Aperture, id)!.rack);
    if (n <= 0) return;
    w.mut(Aperture, id)!.rack += n;
    row.foot -= n;
  }
}
/** The stops a line 2 train makes with no request (docs/plans/works-late-game.md, step 1): the village going home
 * while the active train-fed job's kit is owed and not aboard, and that job's halt (`kitStop`: Q6's Far Head, Q7's
 * the Pier, call 62) while it is aboard; the quarry going out while its wagon has room and footings are owed; the Pier
 * while its wagon carries the pier's footings (before Q7), the Railhead going out while it carries the ring's. Slice 5's
 * freight clause comes first, on any line (R2b, freightStop): a yard at a middle halt, once its `after` is met, for a
 * homeward train that is empty and on no build errand when a whole trainload waits (never while the wagon is owed
 * footings). Riders add no stop (the ruling of 12 November): they board and step off where a train already stands.
 * Trains run end to end on their track since v26, so no ask can turn one back short of an errand. */
function serviceOf(w: World, slot: number, r: Readonly<Row<typeof Train>>, tick: number, joined: boolean): ServiceStop {
  // Slice 5 R2b: a yard's full-load stop, on any line from its TRADE.yards row (freightStop); the greybox route's kit
  // at its rack, on any line with an open leg (legKitService).
  if (slot === CARGO_SLOT) {
    return (k, dir) =>
      (r.spareBill > 0 && k === spareDrop(w, r.spareBill)) ||
      ((freightStop(w, slot, r, k, dir, joined) || !!spareDraw(w, k, dir)) &&
        cargoGap(w, stopsOf(w, LINE2), tick, k === 1 && dir === -1));
  }
  const route = legKitService(w, slot, r);
  const yard: TradeYard | undefined = TRADE.yards[r.freightOrigin - 1];
  const home = yard && yardLive(yard, joined).home;
  const freight: ServiceStop = (k, dir) =>
    freightStop(w, slot, r, k, dir, joined) ||
    route(k, dir) ||
    (k === home && (yard?.dir !== 1 || outwardAvailable(w, slot, yard)));
  // Build and gift errands stay with their original consists.
  if (RAIL_TRAINS[slot]!.line !== LINE2) return freight;
  return (k, dir) =>
    freight(k, dir) ||
    (k === 1 && dir > 0 && quarryCarrier(r) && quarryQueued(w) > 0) ||
    (r.workStop !== 0 && (k === workHalt(r.workStop) || k === 0)) ||
    (k === 0 && dir < 0 && (rideableLogs(w) > 0 || w.get(Rail, railId(w))!.stoneRack > 0) && workDestination(w) > 0) ||
    (k === 0 && dir < 0 && kitOwed(w, r)) ||
    (k === kitStop(w) && r.logs + r.rails > 0) ||
    (k === 1 && dir > 0 && footCarrier(w, r, tick) && r.foot < footCap(r) && footOwed(w, aboard(w, 'foot')) > 0) ||
    (k === 3 && footCarrier(w, r, tick) && r.foot > 0 && !q7Laid(w)) ||
    (k === 4 && dir > 0 && footCarrier(w, r, tick) && r.foot > 0) ||
    steelService(w, r, k, dir);
}
function quarryCarrier(r: Readonly<Row<typeof Train>>) {
  return !r.legKit && !r.workStop && !r.freight && !r.steel && !deckHeld(r) && r.logs < LINE2_KIT.logs;
}
/** The rows a moved end or stop rewrites (endMoved, stopMoved in ./railway-trains.ts), over the world's Train rows and
 * open stops (read after the change that moved them). */
export function trainMoveIO(w: World): TrainMoveIO {
  return {
    row: (slot) => w.get(Train, trainId(w, slot))!,
    set: (slot, patch) => void Object.assign(w.mut(Train, trainId(w, slot))!, patch),
    stops: (line) => stopsOf(w, line),
  };
}
/** The world's side of the trains' step (./railway-trains.ts): rows, stops, every line's yard freight (slice 5,
 * ./railway-sys-trade.ts), and line 2's cargo, wagon and the cart's hold on line 1. Transfers and phase changes are
 * atomic inside this tick apply. */
function trainIO(
  w: World,
  headPct: number,
  pct: TradePct,
  tick: number,
  timing: () => LineTiming,
  returnLogs: (n: number) => void,
): TrainIO {
  const row = (slot: number) => w.get(Train, trainId(w, slot))!;
  const laid = legsLaid(w);
  // Every train in this tick reads the same completed jobs, ring and leg prefix.
  const jobs = qCompleted(w),
    ring = ringOpen(w);
  const open = RAIL_LINES.map((_, line) => trainStopsOf(line, jobs, ring, laid));
  const joined = lapJoined(laid);
  // This predicate identifies the original coaches, kit and footing wagon.
  const line2 = (slot: number) => RAIL_TRAINS[slot]!.line === LINE2;
  return {
    row,
    set: (slot, patch) => void Object.assign(w.mut(Train, trainId(w, slot))!, patch),
    line: (line) => w.get(Line, lineId(w, line))!,
    setLine: (line, patch) => void Object.assign(w.mut(Line, lineId(w, line))!, patch),
    stops: (line) => open[line]!,
    awake: w.get(Rail, railId(w))!.trains,
    headPct,
    service: (slot) => serviceOf(w, slot, row(slot), tick, joined),
    arrive(slot) {
      if (
        RAIL_TRAINS[slot]!.line === causeway.line &&
        row(slot).at === causeway.railheadHalt &&
        routeRow(w).reached < 0 &&
        legDone(w, causewaySlot)
      )
        w.mut(Route, routeId(w))!.reached = tick;
      freightArrives(w, slot, joined);
      if (slot === CARGO_SLOT) return cargoArrive(w);
      ridersArrive(w, slot, pct, tick);
      // The greybox route: a leg's kit off at its rack (none while a Q job's kit is owed: one open leg comes after Q7).
      legKitArrive(w, slot, tick);
      if (!line2(slot)) return;
      const r = w.mut(Train, trainId(w, slot))!;
      // Set reserved logs aside while ordinary kit unloads. A stale mark rides home on the same car.
      r.logs -= r.workLogs;
      if (r.workStop > 0 && r.at === workHalt(r.workStop)) {
        // Only marked cargo can advance a bill or supply an early cast.
        const n = Math.min(r.workLogs + r.workStone, workRoom(w, r.workStop));
        if (r.workStop === CAST) {
          const kiln = w.mut(Works, worksId(w))!;
          kiln.poured += n / 4;
          kiln.rack += n / 4;
          if (r.workStone) kiln.castStone += n;
          else kiln.castLogs += n;
        } else if (r.workStop === 1) w.mut(HaltYard, w.lookup(HaltYard, QUARRY_YARD)!)!.logs += n;
        else if (r.workStop === 5) {
          const steel = w.mut(Steel, w.single(Steel))!;
          steel.logs += n;
          lightSteel(w, tick);
          steel.giftDelivered += n;
        } else {
          const rail = w.mut(Rail, railId(w))!;
          const k = r.workStop + 3;
          const job = w.mut(QJob, qjobId(w, k))!;
          job.stock += n;
          job.delivered += n;
          if (n) fundQ(w, k, tick, timing());
          rail.depotGiftDelivered += n;
        }
        if (r.workGivers) {
          const landed = new Set(giverList(r.workGivers.slice(0, n * 2)));
          let index = 0;
          w.each([Account], (aid) => {
            if (landed.has(index++)) w.mut(Account, aid)!.workThanks |= 1 << r.workStop;
          });
          r.workGivers = '';
        }
        if (r.workStone) r.workStone -= n;
        else r.workLogs -= n;
        if (r.workLogs || r.workStone) r.workStop = -r.workStop;
      } else if (r.workStop && r.at === 0) {
        const rail = w.mut(Rail, railId(w))!;
        returnLogs(r.workLogs);
        rail.stoneRack += r.workStone;
        r.workStone = 0;
        const stop = Math.abs(r.workStop);
        if (stop === 5) w.mut(Steel, w.single(Steel))!.outLogs -= r.workLogs;
        if (stop === 2 || stop === 3) rail[DEPOT_OUT[stop + 3]!] -= r.workLogs;
        r.workLogs = 0;
        r.workGivers = '';
      }
      if (!r.workLogs && !r.workStone) r.workStop = 0;
      // A kit unloads at its job's halt (Q6's at Far Head, Q7's at the Pier: call 62).
      if (r.at === kitStop(w) && (r.logs || r.rails)) {
        const rail = w.mut(Rail, railId(w))!;
        rail.depot += r.logs;
        rail.depotRails += r.rails;
        r.logs = r.rails = 0;
      }
      if (!r.workStop || r.wagon) footingsArrive(w, r, tick);
      steelArrives(w, r);
      r.logs += r.workLogs;
    },
    standing(slot, tick) {
      // A train standing at its line's yard heading home loads, whatever it stopped for (slice 5; R2b's full-load stop
      // in serviceOf is the one stop freight adds).
      freightLoads(w, slot, joined);
      // R3: riders waiting here to ride its way board, whatever it stopped for.
      if (slot === CARGO_SLOT) {
        cargoLoad(w);
        if (row(slot).at === 0) boilerAdopt(w, trainId(w, slot), LINE2);
        return 'on';
      }
      ridersBoard(w, slot);
      const r = row(slot);
      // The footing wagon couples to the first line 2 train standing at the village once it has rolled out; a train
      // still standing when the install lands holds for WORKS.upgradeTicks + WORKS.rollTicks. Including its
      // prior dwell, the Village wait is bounded by TRAIN.dwellTicks + WORKS.upgradeTicks + WORKS.rollTicks.
      if (line2(slot) && r.at === 0 && wagonSlot(w) < 0) {
        const due = w.get(Shed, shedId(w))!.ready;
        if (due >= 0 && tick >= due) {
          w.mut(Train, trainId(w, slot))!.wagon = true;
          return 'again';
        }
        if (due >= 0) return 'hold';
      }
      // Slot origin selects the fitting depot. Routing and passenger calls still use the running line.
      const origin = RAIL_TRAINS[slot]!.line;
      const running = runLine(slot, joined);
      const caveFit = origin !== running && w.get(Line, lineId(w, origin))!.rev > 0;
      if (r.at === (caveFit ? joinedCaveStop(origin, 0) : 0))
        boilerAdopt(w, trainId(w, slot), caveFit ? origin : running);
      else if (caveFit && r.at === 0 && r.boiler === 0)
        // A cave slot first leaves the shed at the joined Village. Match the reflected standard
        // cruise until it can take the paid flatbed at West landing.
        w.mut(Train, trainId(w, slot))!.boiler = 1;
      if (!line2(slot)) {
        if (legKitLoad(w, slot, tick) === 'hold' || legRailheadHold(w, slot, tick) === 'hold') return 'hold';
        // The cart's hold is line 1's alone (its trains meet the cart); the greybox route's lines never wait for it.
        if (RAIL_TRAINS[slot]!.line !== LINE1) return 'on';
        return w.get(Cart, cartId(w))!.phase !== CART_PHASE.REST ? 'hold' : 'on';
      }
      // The active train-fed job's kit (its bill, up to the kit car's LINE2_KIT) loads onto whichever line 2 train
      // stands at the village while it is owed.
      const quarry = r.at === 1 && trainDir(r) > 0 && quarryCarrier(r) && quarryQueued(w) > 0;
      if (
        (r.at === 0 || quarry) &&
        !r.legKit &&
        !r.workStop &&
        !r.freight &&
        !r.steel &&
        !deckHeld(r) &&
        (quarry || w.get(Rail, railId(w))!.rack || w.get(Rail, railId(w))!.stoneRack)
      ) {
        const stop = quarry ? 3 : workDestination(w);
        const rail = w.mut(Rail, railId(w))!;
        const batch = stop === CAST ? castBatch(w) : { n: 0, stone: false };
        const n = quarry
          ? Math.min(quarryQueued(w), LINE2_KIT.logs - r.logs)
          : stop === CAST
            ? Math.min(batch.n, 4 * Math.floor((LINE2_KIT.logs - r.logs) / 4))
            : stop
              ? Math.min(
                  stop === 1 ? rideableLogs(w) : donated(w),
                  stop === 1 ? LINE2_KIT.logs - r.logs : LINE2_KIT.logs,
                  homeWorkNeed(w, stop),
                )
              : 0;
        if (n > 0) {
          if (quarry) w.mut(HaltYard, w.lookup(HaltYard, QUARRY_YARD)!)!.logs -= n;
          else if (batch.stone) rail.stoneRack -= n;
          else rail.rack -= n;
          const car = w.mut(Train, trainId(w, slot))!;
          car.workStop = stop;
          if (batch.stone) car.workStone = n;
          else car.workLogs = n;
          takeGivers(
            w,
            n,
            (_aid, index, count) => {
              car.workGivers += index.toString(16).padStart(2, '0').repeat(count);
            },
            quarry ? 'quarryGift' : batch.stone ? 'queuedStone' : 'queuedGift',
          );
          const displaced = Math.max(0, car.logs + n - LINE2_KIT.logs);
          // Cancel displaced kit at its mint before departure, as for a full leg carrier.
          car.logs += (batch.stone ? 0 : n) - displaced;
          if (stop === 5) w.mut(Steel, w.single(Steel))!.outLogs += n - displaced;
          if (stop === 2 || stop === 3) {
            rail[DEPOT_OUT[stop + 3]!] += n - displaced;
            rail.depotProduced -= displaced;
          }
        }
      }
      const kit = kitJob(w);
      if (!deckHeld(r) && r.at === 0 && kit >= 0 && w.get(QJob, qjobId(w, kit))!.start < 0) {
        const need = depotNeed(w, kit, w.get(QJob, qjobId(w, kit))!);
        // Gifts for a different stop need another car. Mint only the Q kit that the queued timber cannot cover.
        const stop = LINE2_STATIONS[kit]!.kitStop!;
        const queued = workQueued(w, stop) + (stop === 3 ? quarryQueued(w) : 0);
        const n = Math.min(LINE2_KIT.logs - r.logs - r.workStone, Math.max(0, need.logs - queued));
        const rails = Math.min(LINE2_KIT.rails - r.rails, need.rails, w.get(Forge, forgeId(w))!.rack);
        if (n || rails) {
          const rail = w.mut(Rail, railId(w))!,
            m = w.mut(Train, trainId(w, slot))!;
          rail[DEPOT_OUT[kit]!] += n;
          rail.depotProduced += n;
          m.logs += n;
          rail.shelfOut += rails;
          m.rails += rails;
          if (rails) w.mut(Forge, forgeId(w))!.rack -= rails;
        }
        if (
          depotNeed(w, kit, w.get(QJob, qjobId(w, kit))!).rails > 0 &&
          w.get(Forge, forgeId(w))!.lit >= 0 &&
          tick < r.depart + TRAIN.dwellTicks + TRAIN.kitWaitTicks
        )
          return 'hold';
      }
      // After the rivet the kit car is the steel works' (ring-island-build2, R2): its kit's need loads here.
      if (r.at === 0 && kit < 0 && ringJoined(w) && !r.workStone) steelLoads(w, trainId(w, slot));
      // The greybox route: the open leg's kit loads at the kit halt (never alongside a Q job's: legs open after Q7).
      return row(slot).workStop ? 'on' : legKitLoad(w, slot, tick);
    },
    // The footing wagon's train is never held for headway (nor by the balanced hold) while the pier or the ring still
    // owes footings (design review, 9; ring-island-build1, R3).
    cargoReady: () => {
      const commissioned = w.get(Line, lineId(w, LINE2))!.cargo;
      return commissioned >= 0 && tick >= commissioned + WORKS.upgradeTicks + WORKS.rollTicks;
    },
    headExempt: (slot) => slot === CARGO_SLOT || (row(slot).wagon && footingsOwed(w, RAIL_TRAINS[slot]!.line)),
    // The greybox route: the trains a line runs at its legs' stage (its fleet).
    slots: (line) => lapSlots(line, joined),
    fleet: (line) => fleetOf(line, laid, open[line]!),
  };
}
export function fundQ(w: World, k: number, tick: number, timing: LineTiming) {
  const spec = LINE2_STATIONS[k]!;
  const id = qjobId(w, k);
  const j = w.get(QJob, id)!;
  if (j.start >= 0 || !gateDown(w, spec) || j.stock !== spec.bill[0] || j.railStock !== spec.bill[1]) return;
  const jm = w.mut(QJob, id)!,
    run = w.mut(QJobRun, id)!;
  jm.stock = jm.railStock = 0;
  run.allocation = spec.bill[0];
  run.railAllocation = spec.bill[1];
  jm.start = run.lastTick = tick;
  // Rails still on the shelf or aboard the cart go back to the forge rack: they only ever wait for an unfunded
  // stretch.
  const rail = w.get(Rail, railId(w))!,
    onCart = w.get(Cart, cartId(w))!.rails,
    trainRails = aboard(w, 'rails');
  if (spec.shelf && (rail.depotRails || rail.shelfOut || onCart || trainRails)) {
    w.mut(Forge, forgeId(w))!.rack += rail.depotRails + onCart + trainRails;
    Object.assign(w.mut(Rail, railId(w))!, { depotRails: 0, shelfOut: 0 });
    if (onCart) w.mut(Cart, cartId(w))!.rails = 0;
    for (const k of LINE2_SLOTS) if (w.get(Train, trainId(w, k))!.rails) w.mut(Train, trainId(w, k))!.rails = 0;
  }
  // Each stretch pins the room's timing when funded; Q2/Q3 lay faster, as in Place.
  Object.assign(jm, timingOf(timing), {
    cruiseCmPerTick: Math.max(1, Math.floor((timing.cruiseCmPerTick * spec.speed) / 100)),
  });
}
/** Line 1's index: the line whose trains meet the cart. */
const LINE1 = RAIL_LINES.findIndex((l) => l.id === 'line1');
function trainStep(w: World, tick: number, headPct: number, pct: TradePct, timing = () => LINE_TIMING as LineTiming) {
  if (w.get(Rail, railId(w))!.trains < 0) return;
  // All slots finish their stands before returned timber becomes available for the next dispatch.
  let returned = 0;
  const io = trainIO(w, headPct, pct, tick, timing, (n) => {
    returned += n;
  });
  for (let line = 0; line < RAIL_LINES.length; line++) trainStepLine(io, line, tick);
  if (returned) {
    const rail = w.mut(Rail, railId(w))!;
    rail.rack += returned;
    rail.returnedLogs += returned;
  }
}
export const trainTick = defineSystem(
  'rail.trainTick',
  {
    reads: [Plot],
    writes: [
      QJob,
      QJobRun,
      Cart,
      SteelClock,
      Train,
      Line,
      Rail,
      Forge,
      Works,
      Aperture,
      Yard,
      Town,
      Till,
      Steel,
      Shed,
      Leg,
      LegYard,
      Route,
      Account,
      HaltYard,
    ],
    phase: 'tick',
    order: 3,
  },
  (w, { tick, headPct, farePct, riderPct, pricePct, timing }: Tick) =>
    trainStep(w, tick, headPct, { farePct, riderPct, pricePct }, timing),
);
