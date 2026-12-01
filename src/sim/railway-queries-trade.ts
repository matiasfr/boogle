// The town economy's facts on the world (docs/plans/slice5-town-economy.md, "Queries"): the one home for trade
// arithmetic, pure reads that the trade systems, the trains' side of them and the load check share. R1: the yards and
// the freight (a train loads where it stands); R2: the staked plots; R2b: the full-load stop (freightStop), the one
// stop freight adds.
//
//   yardId, townId                 the rows' entity ids by slot
//   yardAtStop(line, stop, dir)    the yard serving this stop and heading (-1 for no yard)
//   freightAboard(w, yard)         a yard's crates aboard its line's trains
//   plotsStakedOf(town, wood, stone, bought)   the plots staked for those deliveries (R2), lowest first
//   plotsStaked(w, town)           the same on the world, excluding bought plots
//   freightStop(w, slot, r, k, dir)  R2b's full-load stop: halt k going `dir` is a service stop for train `slot`
//   R3, riders and fares (every town's, from TRADE.routes; the Till is one):
//   routeFar(w, route)             its far halt: `b`, or (`b` 'end') its line's current open end (a query, no state)
//   routeAhead(w, route, dir)      the halt its riders ride to going `dir`
//   fareOf(w, route, farePct)      2 to board and 1 a 100 m between its halts, times the room's fare percent
//   (riders never add a stop: the ruling of 12 November; they board and step off only where a train already stands)
//   townBuildings(w, town, tick)   the starting buildings plus completed houses
//   tillRate(w, pct)               every route's demand rate in Boogles a minute; boxCap(w, pct) the strongbox's cap
//   riderPlaces()           riders' places on a train, separate from the four player seats
//   ridersAboard(w, route)         riders on the route's line's trains
import type { World } from '../ecs/index.ts';
import { LINE_SLOTS } from './railway-trains.ts';
import {
  TRADE,
  TRADE_PCT,
  deliveredForPlot,
  type TradePct,
  type TradeRoute,
  type TradeYard,
} from './railway-trade-layout.ts';
import { CARGO_SLOT, LINE2, RAIL_LINES, RAIL_TRAINS, WALL_LEG } from './railway-lines.ts';
import { WORKS } from './railway-works-layout.ts';
import { TRAIN_PHASE, type RailTrain } from './railway-train.ts';
import { Plot, Steel, Town, Train, Works, Yard } from './railway-components.ts';
import { quarryStoneMarked } from './railway-queries-gift.ts';
import {
  footingsOwed,
  kitOwed,
  ringJoined,
  steelNeed,
  stopsOf,
  wagonSlot,
  worksId,
  type Row,
} from './railway-queries.ts';
import { gorgeStop, joinedCaveStop, lapSlots, runLine } from './railway-lap.ts';
import { RAIL_LEGS } from './railway-route.ts';
import { legDone, legKitSurplus, legKitWaiting, legRow } from './railway-queries-route.ts';

export const yardId = (w: World, slot: number) => w.lookup(Yard, slot)!;
export const townId = (w: World, slot: number) => w.lookup(Town, slot)!;
/** Gates for requesting a freight stop. The homeward Quarry may still load on a rider's call before the pier. */
export function yardOpen(w: World, yard: TradeYard) {
  switch (yard.after) {
    case 'wall':
      return legDone(w, WALL_LEG);
    case 'pier':
      return w.get(Works, worksId(w))!.pierSet >= WORKS.pier;
    case 'ring':
      return ringJoined(w);
    case 'quay':
      return legDone(w, 4);
    case 'gorge':
      return ringJoined(w) && legDone(w, 0);
    default:
      return true;
  }
}

export function yardLive(yard: TradeYard, joined: boolean) {
  const join = joined && RAIL_LINES[yard.line]!.joins;
  const dir = yard.dir ?? -1;
  return join
    ? {
        line: join.line,
        stop: joinedCaveStop(yard.line, yard.stop),
        home: joinedCaveStop(yard.line, yard.home),
        dir: -dir,
      }
    : { line: yard.line, stop: yard.stop, home: yard.home, dir };
}

/** Original freight cars keep their yards. A yard on a joined branch is served by the through fleet. */
export function yardServes(yard: TradeYard, slot: number, joined: boolean) {
  return (
    yard.line === RAIL_TRAINS[slot]!.line || (joined && RAIL_LINES[yard.line]!.joins?.line === runLine(slot, joined))
  );
}
const pickups = (joined: boolean) => TRADE.yards.map((yard) => yardLive(yard, joined));
const originalPickups = pickups(false),
  joinedPickups = pickups(true);
export const yardAtStop = (slot: number, stop: number, dir: number, joined: boolean): number =>
  (joined ? joinedPickups : originalPickups).findIndex(
    (p, i) => p.stop === stop && p.dir === dir && yardServes(TRADE.yards[i]!, slot, joined),
  );

export function pickupCarrier(w: World, slot: number, yard: TradeYard) {
  const homeStone = yard.line === LINE2 && yard.goods === 'stone' && yard.home === 0;
  if (slot === CARGO_SLOT) return homeStone;
  return !homeStone || w.get(Train, w.lookup(Train, CARGO_SLOT)!)!.phase === TRAIN_PHASE.SHED;
}

const emptyOutwardCar = (r: Readonly<Row<typeof Train>>) =>
  !r.wagon && !r.legKit && !r.foot && !r.logs && !r.rails && !r.steel && !r.workStop;

/** A build errand has priority when a running train can load or unload it, including surplus
 * kit returning home. Stock waiting for a player at a closed frame needs no train. */
function outwardBlocksBuild(w: World) {
  const steel = steelNeed(w);
  if (steel.logs + steel.rails > 0 || w.get(Steel, w.single(Steel))!.rack > 0 || footingsOwed(w, LINE2)) return true;
  const activeTrip = RAIL_TRAINS.some(({ line }, slot) => {
    const car = w.get(Train, w.lookup(Train, slot)!)!;
    if (car.phase === TRAIN_PHASE.SHED) return false;
    if (car.foot || car.steel || car.workStop || car.spareBill) return true;
    if (!car.logs && !car.rails) return slot !== CARGO_SLOT && kitOwed(w, car, line);
    if (!legKitWaiting(w, line, car)) return true;
    const surplus = legKitSurplus(w, slot);
    return surplus.logs + surplus.rails > 0;
  });
  if (activeTrip) return true;
  // A timed lay opens the next drop automatically. At Bay it also dispatches the first
  // feeder, which is still in the shed when the Quarry train plans its trip.
  return RAIL_LEGS.some((leg, k) => {
    const row = legRow(w, k);
    if (row.start < 0) return false;
    const next = leg.sections[row.laid + 1];
    return !!next && (next.logs > row.rackLogs + row.heldLogs || next.rails > row.rackRails + row.heldRails);
  });
}
export function outwardAvailable(w: World, slot: number, yard?: TradeYard) {
  if (slot === CARGO_SLOT || !ringJoined(w)) return false;
  const car = w.get(Train, w.lookup(Train, slot)!)!;
  const waitingKit =
    yard?.allowWaitingKit === true &&
    !car.wagon &&
    !car.workStop &&
    !car.foot &&
    !car.steel &&
    legKitWaiting(w, RAIL_TRAINS[slot]!.line, car);
  return (emptyOutwardCar(car) || waitingKit) && !outwardBlocksBuild(w);
}
/** A yard's crates aboard its line's trains. */
export function freightAboard(w: World, yard: number) {
  const row: TradeYard = TRADE.yards[yard]!;
  const joined = legDone(w, WALL_LEG);
  return lapSlots(yardLive(row, joined).line, joined).reduce((n, k) => {
    const r = w.get(Train, w.lookup(Train, k)!)!;
    if (r.freightOrigin !== yard + 1) return n;
    return n + r.freight - (row.gift ? r.stoneGivers.length / 2 : 0);
  }, 0);
}
/** The plots on offer (staked) in `town` for its deliveries: the lowest unbought plots whose timber and stone
 * thresholds are met, at most TRADE.stakedAtOnce (call 1). A query, not state: a late joiner and a reload agree. */
export function plotsStakedOf(
  town: number,
  wood: number,
  stone: number,
  bought: (k: number) => boolean = () => false,
  joined = false,
  gorge = false,
  canopy = false,
  quay = false,
  steel = 0,
  salt = 0,
  copper = 0,
  wall = false,
): number[] {
  const arrivals = { ring: joined, gorge, canopy, quay, wall };
  const out: number[] = [];
  for (const [k, p] of (TRADE.plots[town] ?? []).entries()) {
    if (out.length >= TRADE.stakedAtOnce) break;
    if ('after' in p && !arrivals[p.after]) continue;
    if ('spare' in p && !bought(0)) continue;
    if (!bought(k) && deliveredForPlot(p, wood, stone, steel, salt, copper)) out.push(k);
  }
  return out;
}
/** plotsStakedOf on the world's Town row; a town with no row has nothing staked ([], as plotsStakedOf for a town
 * with no priced plots). Bought plots free the next eligible offer. */
export function plotsStaked(w: World, town: number): number[] {
  const id = w.lookup(Town, town),
    t = id === undefined ? undefined : w.get(Town, id);
  return t
    ? plotsStakedOf(
        town,
        t.wood,
        t.stone,
        (k) => plotBought(w, plotSlot(town, k)),
        ringJoined(w),
        legDone(w, 0),
        legDone(w, 3),
        legDone(w, 4),
        t.steel,
        t.salt,
        t.copper,
        legDone(w, WALL_LEG),
      )
    : [];
}
/** R2b, the full-load stop (the freight-stops ruling, calls 3 to 5): halt `k` going `dir` is a service stop for train
 * `slot` (row `r`) when its line's yard stands at that middle halt, the train is heading home, the yard's `after` is
 * met (the pier's twelve footings), the yard holds TRADE.loadStop crates and the train has room for them (empty, at 8),
 * and the train is on no build errand (call 4: not the footing wagon's, no kit aboard, no kit owed). A yard at a line's
 * end needs none: every train stands there. A train standing at the yard for any other reason loads all the same
 * (freightLoads). */
export function freightStop(
  w: World,
  slot: number,
  r: Readonly<RailTrain>,
  k: number,
  dir: number,
  joined = legDone(w, WALL_LEG),
) {
  // The yard belongs to the original freight car. Its stop is on the running line.
  const line = RAIL_TRAINS[slot]!.line,
    y = yardAtStop(slot, k, dir, joined);
  if (y < 0) return false;
  const yard: TradeYard = TRADE.yards[y]!;
  if (k === 0 || k >= stopsOf(w, runLine(slot, joined)).length - 1) return false;
  if (yard.dir === 1 && !outwardAvailable(w, slot, yard)) return false;
  // Ring is already the outward stone train's delivery stop. Pick up the next load
  // on that stand (or a requested stand), keeping build feeders on their timetable.
  if (!pickupCarrier(w, slot, yard) || yard.pickupStop === 'existing-stand' || !yardOpen(w, yard)) return false;
  if (slot === CARGO_SLOT)
    return (
      !r.logs &&
      !r.rails &&
      w.get(Yard, yardId(w, y))!.stock >= TRADE.loadStop &&
      TRADE.freightCap - w.get(Train, w.lookup(Train, slot)!)!.freight >= TRADE.loadStop
    );
  // Ruling D (greybox route, 12 November; amends call 4's kit exemption): no stop while a kit is owed or aboard and able
  // to unload at a halt open now; a leg kit waiting for its railhead (legKitWaiting) is no errand.
  if (r.wagon || (r.logs + r.rails > 0 && !legKitWaiting(w, line, r)) || kitOwed(w, r, line)) return false;
  // The ruling of 12 November: while line 2's wagon is owed footings, the economy adds no stop on that line.
  if (footingsOwed(w, line)) return false;
  const freight = w.get(Train, w.lookup(Train, slot)!)!.freight;
  if (yard.gift && !freight && quarryStoneMarked(w) > 0) return true;
  // The original Quarry trains make the automatic outward calls. The coaches added
  // for later railheads keep the homeward service spaced, and load on requested calls.
  if (
    yard.reserveOriginFleet &&
    RAIL_TRAINS[slot]!.shed &&
    LINE_SLOTS[yard.line]!.some((k) => !RAIL_TRAINS[k]!.shed && emptyOutwardCar(w.get(Train, w.lookup(Train, k)!)!))
  )
    return false;
  return w.get(Yard, yardId(w, y))!.stock >= TRADE.loadStop && TRADE.freightCap - freight >= TRADE.loadStop;
}

// ---------------------------------------------------------------- R3: riders, fares and the strongbox
/** A route's far halt: its `b`, or for `b: 'end'` its line's current open end (the ruling of 12 November: the
 * riders' far end follows line 2's end as Q6, Q7 and the rivet move it on; a query, no state). */
export function routeFar(w: World, route: number) {
  const r: TradeRoute = TRADE.routes[route]!;
  if (r.b === 'end' && r.line === LINE2 && legDone(w, WALL_LEG)) return gorgeStop;
  return r.b === 'end' ? stopsOf(w, r.line).length - 1 : r.b;
}
/** The route halt a train going `dir` carries its riders to: the far halt going up (+s), `a` going down. */
export const routeAhead = (w: World, route: number, dir: number) =>
  dir > 0 ? routeFar(w, route) : TRADE.routes[route]!.a;
/** A route's fare in whole Boogles: 2 to board plus 1 for each whole 100 m between its halts (Decided), times the
 * room's `farePct` / 100, rounded down. The Village to Far Head: 2 + floor(507 m / 100 m) = 7. */
export function fareOf(w: World, route: number, farePct: number = 100) {
  const r = TRADE.routes[route]!,
    halts = RAIL_LINES[r.line]!.halts;
  const far = halts[routeFar(w, route)]!.s;
  const base = TRADE.fare.board + TRADE.fare.per100m * Math.floor(Math.abs(far - halts[r.a]!.s) / 10000);
  return Math.floor((base * farePct) / 100);
}
/** Priced plot keys leave room for up to sixteen slots per town. */
export const plotSlot = (town: number, k: number) => town * 16 + k;
export function plotBought(w: World, slot: number): boolean {
  const id = w.lookup(Plot, slot);
  return id !== undefined && w.get(Plot, id)!.at >= 0;
}
export function plotBuilt(w: World, slot: number, tick: number): boolean {
  const id = w.lookup(Plot, slot),
    p = id === undefined ? undefined : w.get(Plot, id);
  return !!p && p.at >= 0 && tick >= p.at + TRADE.buildTicks;
}
export const housesOf = (w: World, town: number, tick: number): number =>
  (TRADE.plots[town] ?? []).reduce((n, p, k) => n + (plotBuilt(w, plotSlot(town, k), tick) ? p.riders : 0), 0);
/** Every bought building doubles the other prices immediately, including the yard and unfinished builds. */
export function plotPrice(w: World, town: number, k: number, pricePct: number): number {
  const p = TRADE.plots[town]?.[k];
  if (!p) return 0;
  let price = p.base;
  for (let j = 0; j < TRADE.plots[town]!.length; j++) if (plotBought(w, plotSlot(town, j))) price *= TRADE.houseOrder;
  return Math.floor((price * pricePct) / 100);
}
export const townBuildings = (w: World, town: number, tick: number) => TRADE.startBuildings + housesOf(w, town, tick);
/** The yard changes the Works' colour at completion; carrying still waits for the wagon's commissioning. */
export function loaderBuilt(w: World, tick: number): boolean {
  for (let town = 0; town < TRADE.plots.length; town++) {
    const ps = TRADE.plots[town]!;
    for (let k = 0; k < ps.length; k++) {
      const p = ps[k]!;
      if ('gives' in p && p.gives === 'loader' && plotBuilt(w, plotSlot(town, k), tick)) return true;
    }
  }
  return false;
}
export const loaderOn = (w: World, tick: number): boolean => loaderBuilt(w, tick) && wagonSlot(w) >= 0;
/** One deck, one cargo. The coupled wagon has its own deck and leaves its train's kit car free. */
export const deckHeld = (r: Readonly<RailTrain>): boolean => !r.wagon && r.foot > 0;
export const footCap = (r: Readonly<Row<typeof Train>>): number => (r.wagon ? WORKS.wagonCap : WORKS.loaderCap);
export const footCarrier = (w: World, r: Readonly<Row<typeof Train>>, tick: number): boolean =>
  r.wagon ||
  (RAIL_TRAINS[r.slot]!.line === LINE2 &&
    loaderOn(w, tick) &&
    (r.foot > 0 || (!r.legKit && r.logs + r.rails + r.steel + r.freight === 0)));
/** Demand income, before the seat cap, in whole Boogles a minute. */
export function tillRate(w: World, pct: TradePct, tick: number = 0) {
  let hundredths = 0;
  TRADE.routes.forEach((r, k) => {
    const demand = 2 * townBuildings(w, r.town, tick) + r.farTowns.reduce((n, town) => n + housesOf(w, town, tick), 0);
    hundredths += demand * TRADE.ridersPerMin * pct.riderPct * fareOf(w, k, pct.farePct);
  });
  return Math.floor(hundredths / 100);
}
/** The sack's fill limit at today's rate; an earned balance is never clamped to a lower rate. */
export const sackCap = (w: World, pct: TradePct, tick: number = 0) => TRADE.sackMin * tillRate(w, pct, tick);
/** Only staked, unbought plots are on offer. */
export function dearestOnOffer(w: World, pricePct: number) {
  let dearest = 0;
  TRADE.plots.forEach((_ps, town) => {
    for (const k of plotsStaked(w, town)) dearest = Math.max(dearest, plotPrice(w, town, k, pricePct));
  });
  return dearest;
}
/** The larger of twenty minutes' demand income or 1.5 times the dearest current offer. */
export function boxCap(w: World, pct: TradePct, tick: number = 0) {
  const b = TRADE.box;
  return Math.max(
    b.incomeMin * tillRate(w, pct, tick),
    Math.floor((dearestOnOffer(w, pct.pricePct ?? TRADE_PCT.pricePct) * b.dearestNum) / b.dearestDen),
  );
}
/** Riders' places on each passenger car; player seats never set the fare-paying capacity. */
export const riderPlaces = () => TRADE.riderPlaces;
/** Riders aboard the route's line's trains. */
export const ridersAboard = (w: World, route: number) =>
  LINE_SLOTS[TRADE.routes[route]!.line]!.reduce((n, k) => n + w.get(Train, w.lookup(Train, k)!)!.riders, 0);
/** The riders waiting at route halt `k` to ride the way `dir` (at `a` they go up to `b`, at `b` down to `a`). */
export function waitingFor(w: World, route: number, k: number, dir: number) {
  const r = TRADE.routes[route]!,
    t = w.get(Town, townId(w, r.town))!;
  if (k === r.a && dir > 0) return t.wait0;
  if (k === routeFar(w, route) && dir < 0) return t.wait1;
  return 0;
}
