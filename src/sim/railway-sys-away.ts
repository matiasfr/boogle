// The railway while nobody plays (docs/plans/ecs-migration-railway.md, section 2): offline resume with the producers'
// away credit (./railway-away.ts), and the supply pulse (regrowth and recovery, ./railway-supply.ts).
import { defineSystem, type World } from '../ecs/index.ts';
import { RAILWAY_SUPPLY, RAILWAY_T1 as T1 } from './railway-layout.ts';
import { LINE1_GREAT_TREE, LINE1_STATIONS } from './railway-line-layout.ts';
import { LINE2_FORGE as FORGE, LINE2_STATIONS, RAILS } from './railway-line2-layout.ts';
import { CART, CART_PHASE, CART_ROAD, cartCycleTicks } from './railway-cart.ts';
import { LINE_TIMING } from './railway-line.ts';
import type { LineTiming } from './railway-line-schedule.ts';
import {
  railGrows,
  railGrowthAllowed,
  RECOVERY_MINUTES,
  REGROW_MINUTES,
  type SupplyIntervals,
  type SupplyPulse,
} from './railway-supply.ts';
import { RAILWAY_MAX_INT } from './railway.ts';
import {
  Account,
  Aperture,
  Beam,
  Boiler,
  Cart,
  Forge,
  ForgeClock,
  Job,
  JobRun,
  Pile,
  Plot,
  QJob,
  QJobRun,
  Rail,
  RailClock,
  Rock,
  Steel,
  SteelClock,
  Till,
  Train,
  Tree,
  Works,
  Yard,
  YardClock,
  Leg,
  HaltYard,
} from './railway-components.ts';
import {
  activeStation,
  beamId,
  boilerId,
  cartId,
  cartServing,
  cartWants,
  depotNeed,
  FOOT,
  forgeId,
  jobId,
  qActive,
  qjobId,
  railId,
  scheduleOf,
  steelId,
  worksId,
} from './railway-queries.ts';
import { STEEL } from './railway-ring-layout.ts';
import { jobClock } from './railway-sys-core.ts';
import { layLine1 } from './railway-sys-line1.ts';
import { legKitRecovered, legStandInBackstop } from './railway-sys-route-kit.ts';
import {
  boilerPedestal,
  cartLoadGifts,
  cartMint,
  cartArriveHome,
  cartTakeRails,
  cartUnload,
  layLine2,
} from './railway-sys-line2.ts';
import { yardsAway } from './railway-sys-trade.ts';
import { sackCap, tillRate } from './railway-queries-trade.ts';
import { TRADE_PCT, type TradePct } from './railway-trade-layout.ts';
import { yardRecover } from './railway-sys-yard.ts';

/** One capped sack of away fares; the strongbox earns nothing until somebody pours it. */
function tillAway(w: World, ticks: number, tick: number, pct: TradePct) {
  if (ticks <= 0 || w.get(Rail, railId(w))!.trains < 0) return;
  const id = w.single(Till),
    sack = w.get(Till, id)!.sack;
  const next = Math.max(
    sack,
    Math.min(sackCap(w, pct, tick), sack + Math.floor((tillRate(w, pct, tick) * ticks) / 600)),
  );
  if (next > sack) w.mut(Till, id)!.sack = next;
}

// ---------------------------------------------------------------- offline catch-up, sessions, supply, the beam
/** The away credit's producers (./railway-away.ts): `ticks` of production for the forge's rack, the depot cart and the steel works' rack, as
 * the rule tick would make them, never past the rack or the stretch's need, then slice 5's crate yards (the Yard rows,
 * yardsAway). Counted like a tick: poured and the depot's output grow with what is made. Applied before the funded job
 * finishes, so nothing is made for a stretch not yet reached. Returns the forge's and the cart's count (no caller reads
 * it). */
function awayCredit(w: World, ticks: number, tick: number, timing: () => LineTiming) {
  if (ticks <= 0) return 0;
  let made = 0;
  const fid = forgeId(w);
  if (w.get(Forge, fid)!.lit >= 0) {
    const f = w.mut(Forge, fid)!;
    const n = Math.min(FORGE.rackMax - f.rack, Math.floor(ticks / FORGE.pourTicks));
    if (n > 0) {
      f.rack += n;
      f.poured += n;
      made += n;
    }
    if (f.rack >= FORGE.rackMax) {
      const c = w.mut(ForgeClock, fid)!;
      c.lastPour = Math.max(c.lastPour, tick);
    }
  }
  const k = cartServing(w);
  const c = w.get(Cart, cartId(w))!;
  // A funded bill stops dispatch. The cart already on the road still finishes its trip.
  const route =
    k < 0 && c.phase !== CART_PHASE.REST ? LINE2_STATIONS.findIndex((_, i) => CART_ROAD.rackCm(i) === c.to) : k;
  const trips = route >= 0 ? Math.floor(ticks / cartCycleTicks(route)) : 0;
  if (trips > 0) {
    // An outbound cart uses the first credited delivery. A returning cart has already unloaded.
    const freshTrips = trips - (c.phase >= CART_PHASE.LOAD && c.phase <= CART_PHASE.RUN ? 1 : 0);
    if (c.phase >= CART_PHASE.LOAD && c.phase <= CART_PHASE.FORGE)
      cartTakeRails(w, Math.min(cartWants(w, k), w.get(Forge, fid)!.rack));
    cartUnload(w, tick, timing);
    cartArriveHome(w, tick, tick);
    if (freshTrips > 0 && k >= 0 && cartServing(w) === k) {
      const { logs, rails } = depotNeed(w, k, w.get(QJob, qjobId(w, k))!);
      const gift = cartLoadGifts(w, k);
      const n = Math.max(0, Math.min(logs, freshTrips * CART.load) - gift);
      cartMint(w, k, n);
      cartTakeRails(w, Math.min(rails, freshTrips * CART.rails, w.get(Forge, fid)!.rack));
      cartUnload(w, tick, timing);
      cartArriveHome(w, tick, tick);
      made += n;
    }
    w.mut(Cart, cartId(w))!.from = 0;
  }
  // Ring Island's steel works (ring-island-build2, R4): its casts while away, as steelTick makes them, never past its
  // rack or its total; counted in Steel.poured.
  const sid = steelId(w);
  if (w.get(Steel, sid)!.lit >= 0) {
    const st = w.mut(Steel, sid)!;
    const n = Math.min(STEEL.rackCap - st.rack, STEEL.total - st.poured, Math.floor(ticks / STEEL.castTicks));
    if (n > 0) {
      st.rack += n;
      st.poured += n;
    }
    if (st.rack >= STEEL.rackCap || st.poured >= STEEL.total) {
      const c = w.mut(SteelClock, sid)!;
      c.lastCast = Math.max(c.lastCast, tick);
    }
  }
  // Slice 5's crate yards (R2): their own counter is Yard.made.
  yardsAway(w, ticks, tick);
  return made;
}
/** Bounded catch-up for the funded stretch only (the producers' credit comes first, from awayCredit). */
export const resume = defineSystem(
  'rail.resume',
  {
    reads: [Aperture, Leg, Plot],
    writes: [
      Rail,
      RailClock,
      Job,
      JobRun,
      QJob,
      QJobRun,
      Beam,
      Forge,
      ForgeClock,
      Cart,
      Boiler,
      Train,
      Works,
      Yard,
      YardClock,
      Account,
      HaltYard,
      Steel,
      SteelClock,
      Till,
    ],
    phase: 'resume',
    order: 0,
  },
  (
    w,
    {
      ticks,
      marker,
      tick,
      yard,
      pct,
      timing,
    }: { ticks: number; marker: number; tick: number; yard: number; pct: TradePct; timing: () => LineTiming },
  ) => {
    const clock = w.mut(RailClock, railId(w))!;
    if (marker <= clock.resumeMarker) return 0;
    clock.resumeMarker = marker;
    tillAway(w, yard, tick, pct);
    const previouslyUnfunded = cartServing(w);
    awayCredit(w, yard, tick, timing);
    if (previouslyUnfunded >= 0 && w.get(QJob, qjobId(w, previouslyUnfunded))!.start >= 0) return 0;
    const slot = activeStation(w),
      id = jobId(w, slot);
    const j = w.get(Job, id)!;
    if (j.start < 0 || j.completion) {
      const k = qActive(w);
      if (k < 0) return 0;
      const q = w.get(QJob, qjobId(w, k))!;
      if (q.start < 0 || q.completion) return 0;
      const run = w.mut(QJobRun, qjobId(w, k))!;
      const n = Math.min(ticks, scheduleOf(LINE2_STATIONS[k]!, q).totalTicks - run.elapsed);
      run.elapsed += n;
      layLine2(w, tick);
      return n;
    }
    const run = w.mut(JobRun, id)!;
    const n = Math.min(ticks, scheduleOf(LINE1_STATIONS[slot]!, j).totalTicks - run.elapsed);
    run.elapsed += n;
    layLine1(w, tick);
    return n;
  },
);
/** One away credit, consumed once per absolute marker: `yard` production ticks for the producers first (the forge, the
 * depot and slice 5's crate yards) and the fare sack, then up to `ticks` for the funded job. Returns the job ticks advanced. */
export function railResume(
  w: World,
  ticks: number,
  marker: number,
  tick: number,
  yard = 0,
  pct: TradePct = TRADE_PCT,
  timing: () => LineTiming = () => LINE_TIMING,
): number {
  const n = w.run(resume, { ticks, marker, tick, yard, pct, timing });
  w.run(jobClock, undefined);
  return n;
}
const DEFAULT_INTERVALS: SupplyIntervals = { regrow: REGROW_MINUTES, recover: RECOVERY_MINUTES };
/** Keep the saved 31/21 progress units and stage codes unchanged. The global minute phase supplies a deterministic
 * fractional remainder without more per-source state. Clamp elapsed time before multiplying. */
const progressUnits = (marker: number, minutes: number, interval: number, units: number) => {
  const phase = marker % interval;
  return (
    Math.floor(((phase + Math.min(minutes, interval)) * units) / interval) - Math.floor((phase * units) / interval)
  );
};
/** Idempotent accepted event. Nearby/unknown players are excluded by the host before it stamps recover ids. */
export const supply = defineSystem(
  'rail.supply',
  {
    reads: [Account, Aperture, Job, QJob],
    writes: [Rail, RailClock, Pile, Forge, Tree, Rock, Beam, Boiler, Works, Leg, HaltYard],
    phase: 'supply',
    order: 0,
  },
  (w, { e, intervals }: { e: SupplyPulse; intervals: SupplyIntervals }) => {
    const rid = railId(w);
    const clock = w.get(RailClock, rid)!;
    if (e.marker < clock.supplyMarker) return 0;
    const marker = clock.supplyMarker;
    const minutes = marker ? Math.min(1440, e.marker - marker) : 0;
    const regrow = progressUnits(marker, minutes, intervals.regrow, REGROW_MINUTES);
    const recover = progressUnits(marker, minutes, intervals.recover, RECOVERY_MINUTES);
    w.mut(RailClock, rid)!.supplyMarker = e.marker;
    const rail = w.mut(Rail, rid)!;
    let moved = 0,
      rails = 0;
    w.each(
      [Pile],
      (id, pile) => {
        pile.age = Math.min(RECOVERY_MINUTES, pile.age + recover);
        if (pile.age === RECOVERY_MINUTES && e.recover.includes(id)) {
          // Abandoned rails return to the forge's rack; logs and stone to the nearest open halt yard (the Village's
          // is the recovery rack).
          if (pile.kind === RAILS) {
            const f = w.mut(Forge, forgeId(w))!;
            // Keep the aged pile until the whole transfer fits the checkpoint's rack domain.
            if (f.rack + pile.n > 4096) return;
            f.rack += pile.n;
            rails += pile.n;
          }
          // An abandoned footing goes back to the Works rack (past its cap if it must).
          else if (pile.kind === FOOT) w.mut(Works, worksId(w))!.rack += pile.n;
          else yardRecover(w, pile);
          moved += pile.n;
          pile.n = 0;
          w.despawn(id);
        }
      },
      [Pile],
    );
    // Rails back on the forge rack that a West landing stand-in had lost are owed to it again (greybox leg 2, P1); and,
    // a minute on, whatever it has still lost with nothing put down near its rack (the liveness backstop).
    legKitRecovered(w, rails);
    if (minutes > 0) legStandInBackstop(w);
    w.each(
      [Tree],
      (_id, t) => {
        if (t.left !== 0) return;
        const age = t.age;
        if (age < REGROW_MINUTES) t.age = Math.min(REGROW_MINUTES, age + regrow);
        // Each visible stage takes a separate accepted minute, even after a long offline gap.
        if (
          age < REGROW_MINUTES ||
          !minutes ||
          !railGrows(e.grow, t.slot) ||
          !railGrowthAllowed(t.slot, true) ||
          rail.produced > 2147483647 - RAILWAY_SUPPLY - 30 - 15
        )
          return;
        t.age = age + 1;
        if (t.age !== 35) return;
        const yieldCount = rail.axe ? 15 : T1.sourceYield;
        Object.assign(t, { left: yieldCount, big: rail.axe, work: 0, yaw: 0, fell: false });
        rail.produced += yieldCount;
      },
      [Tree],
    );
    const b = w.get(Beam, beamId(w))!;
    if (b.state === 'ground') {
      w.mut(Beam, beamId(w))!.age = Math.min(RECOVERY_MINUTES, b.age + recover);
      // Back to the tree: an abandoned beam recovers once its minutes are up (railBeamRecover).
      const g = w.get(Beam, beamId(w))!;
      if (e.beam !== undefined && g.revision === e.beam && g.age === 21 && g.revision < 2147483647) {
        Object.assign(w.mut(Beam, beamId(w))!, { state: 'available', x: LINE1_GREAT_TREE.x, y: 2970, age: 0 });
        const bm = w.mut(Beam, beamId(w))!;
        bm.z = LINE1_GREAT_TREE.z;
        bm.revision++;
        moved += 1;
      }
    }
    const boiler = w.get(Boiler, boilerId(w))!;
    if (boiler.state === 'ground') {
      const row = w.mut(Boiler, boilerId(w))!;
      row.age = Math.min(RECOVERY_MINUTES, row.age + recover);
      if (e.boiler === row.revision && row.age === 21 && row.revision < RAILWAY_MAX_INT) {
        boilerPedestal(w);
        moved++;
      }
    }
    w.each([Rock], (id, r) => {
      if (r.left !== 0) return;
      const rm = w.mut(Rock, id)!;
      rm.age = Math.min(REGROW_MINUTES, rm.age + regrow);
      if (rm.age === REGROW_MINUTES && rail.stoneProduced <= 2147483647 - 32) {
        Object.assign(rm, { left: 8, work: 0, age: 0 });
        rail.stoneProduced += 8;
      }
    });
    return moved;
  },
);
export function railSupplyPulse(w: World, e: SupplyPulse, intervals: SupplyIntervals = DEFAULT_INTERVALS) {
  return w.run(supply, { e, intervals });
}
