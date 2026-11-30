// The train garage's catalogue and readout maths (docs/brainstorms/engine-garage.md), pure: no scene, DOM or clock.
// Local view data only: nothing here is sent, saved or read by the simulation. Speeds and times come from the
// railway's own leg maths (src/sim/railway-train.ts) so a number on the screen is the number the timetable gives.
import { BOILER, boilerCars, boilerSpeed, kitBills, trainLegTicks, TRAIN } from '../../sim/railway-train.ts';
import { LINE2, RAIL_LINES } from '../../sim/railway-lines.ts';
import { ROW_LINE } from '../../sim/railway-route.ts';
import { WORKS, INSTALL_STEEL, TRADE_ROW as SIM_TRADE_ROW, type InstallPart } from '../../sim/railway-works-layout.ts';
import { TRADE } from '../../sim/railway-trade-layout.ts';
import type { TradeRefusal } from '../../sim/railway.ts';
import { LINE2_KIT } from '../../sim/railway-line2-layout.ts';
import { prefabs as railwayPrefabs } from '../../content/prefabs/railway.ts';

const carBench = railwayPrefabs.find((p) => p.key === 'railway.car-bench')!;
const playerSeats = Object.keys(carBench.layout.attach).length;

// ---------------------------------------------------------------- categories
export type CatId = 'engine' | 'cars' | 'cargo' | 'looks' | 'whistle';
export type Group = 'fn' | 'cos';
/** The rail's two headed groups: what a part changes in what the train does, and what it only changes in look or
 * sound (brief, "Acting on the owner's notes" (c)). An entry is in one group only. */
export const CATS: readonly { id: CatId; name: string; group: Group }[] = [
  { id: 'engine', name: 'Engine', group: 'fn' },
  { id: 'cars', name: 'Cars', group: 'fn' },
  { id: 'cargo', name: 'Cargo', group: 'fn' },
  { id: 'looks', name: 'Looks', group: 'cos' },
  { id: 'whistle', name: 'Whistle', group: 'cos' },
];
export const GROUP_NAME: Record<Group, string> = { fn: 'Upgrades', cos: 'Looks and sounds' };

// ---------------------------------------------------------------- what the room has
/** The room's facts the garage reads (Local view of accepted state; nothing here writes any). */
export type RoomFacts = {
  site?: 0 | 1;
  postOpen?: boolean;
  /** The boiler is fitted: the trains run (`line2.trains`). */
  boilerFitted: boolean;
  /** The footing wagon is coupled to a line-2 train. */
  wagonCoupled: boolean;
  cargoState?: 'rolling' | 'running';
  /** The shunter or the footing wagon is using the table (the roll-out): the garage waits ("The table's busy"). */
  tableBusy: boolean;
  /** The cradle is fitted and the table has turned to line 2. */
  upgradeReady: boolean;
  /** Steel has come home (`Shed.steel` of 1 or more): the longer boiler can be installed. */
  steelHome: boolean;
  rackSteel: number;
  /** Unspent steel in both stores. */
  steel: number;
  /** The room's line 2 wears the longer boiler (`Line.boiler` of 2 or more). */
  longFitted: boolean;
  /** The boiler row this tab last saw (`Line.boiler`). */
  boilerRev: number;
  /** Shared revision of the line's boiler fits. */
  installRev: number;
  gorgeReached: boolean;
  /** Garage step 4: whose copy stands on the table (`Shed.tableLine`), the table's bring revision (`Shed.bringRev`),
   * the table's hold after a bring or an install (the server refuses both until it runs out), and the chips. */
  tableLine: number;
  bringRev: number;
  held: boolean;
  lines: readonly LineFacts[];
};
/** One chip: line 2, or a trade line whose trade is open. `row` is its `Line.boiler`, `rev` its `Line.rev`; `kitTrip`
 * whether a leg its trains carry kit for still has two sections to lay (the third readout). */
export type LineFacts = {
  line: number;
  name: string;
  row: number;
  rev: number;
  kitTrip: boolean;
  joinedCave?: boolean;
  swapRefusal?: TradeRefusal;
};

export type PartId =
  | 'boiler'
  | 'blast'
  | 'long'
  | 'big'
  | 'plough'
  | 'four'
  | 'kitcar'
  | 'wagon'
  | 'steelcar'
  | 'roof'
  | 'toot'
  | 'two'
  | 'quick'
  | 'strong'
  | 'worktrain'
  | 'flatbed';
/** How big an install of this part is (brief, "Three sizes of install"): a tunable table, not three code paths. */
export type Size = 'small' | 'medium' | 'large';
export type Standing =
  /** Fitted to the room's train. */
  | 'installed'
  /** Came with an unlock and is on the train. */
  | 'free'
  /** Cannot be installed yet because the material is missing: the tile says what it needs and what is in. */
  | 'steel'
  /** The material is home: it can be installed now. */
  | 'ready'
  /** Garage step 4: the line is already paid for and wears the other boiler, so this one goes on for nothing. */
  | 'swap'
  | TradeRefusal
  /** A later part took its place; it cannot be put back. */
  | 'replaced'
  /** Not built yet: shown so the category reads true, with no picture of its own. */
  | 'later';
/** One line of a part's bill: the material, how many it needs and how many are home. */
export type Bill = { what: string; need: number; have: number };
// Draft bill locations for the owner's edit.
export function billLocation(facts: RoomFacts, part: PartId) {
  if (part === 'long') return '';
  if (facts.rackSteel > 0) {
    return facts.steel === facts.rackSteel ? ' on Ring Island' : " in Home's bay and on Ring Island";
  }
  return facts.site === 1 && facts.steel > 0 ? " in Home's bay" : '';
}
/** The longer boiler needs steel home (`Shed.steel` of 1 or more: the server's rule for `rail.install`). */
export const LONG_NEEDS_STEEL = 1;
export const INSTALL_PART = { blast: 1, long: 2, big: 3, quick: 5, strong: 6, worktrain: 7 } as const;
export type InstallId = keyof typeof INSTALL_PART;
export const isInstall = (id: PartId): id is InstallId => Object.hasOwn(INSTALL_PART, id);
/** `INSTALL_PART` the other way: the part an install number fits. */
export const INSTALL_ID = Object.fromEntries(Object.entries(INSTALL_PART).map(([id, n]) => [n, id])) as Record<
  InstallPart,
  InstallId
>;
export type Part = {
  id: PartId;
  cat: CatId;
  name: string;
  desc: string;
  standing: Standing;
  /** The words on its tile (the brief's strings). */
  pill: string;
  size: Size;
  /** What it still needs before it can be installed, as a bill: what, how many, how many are in. Absent when
   * nothing is missing. There is no try-on (owner, 14 November 2026): a part installs when the room has this. */
  needs?: Bill;
  /** The note under the title when the part costs nothing but a gate. */
  price?: string;
};

/** The Looks and Whistle parts, the same on every line's copy. */
const COSMETICS: Part[] = [
  {
    id: 'roof',
    cat: 'looks',
    name: 'Roof and lamps',
    desc: 'Built and switched off. It has no rule, so it is a look.',
    standing: 'later',
    pill: 'Later',
    size: 'small',
  },
  {
    id: 'toot',
    cat: 'whistle',
    name: 'Toot',
    desc: 'Today’s whistle.',
    standing: 'installed',
    pill: 'Installed',
    size: 'small',
  },
  {
    id: 'two',
    cat: 'whistle',
    name: 'Two-tone',
    desc: 'Not built yet.',
    standing: 'later',
    pill: 'Later',
    size: 'small',
  },
];
/** The chip `line`'s facts, or undefined while it has none (a trade line not open). */
export const lineFacts = (room: RoomFacts, line: number) => room.lines.find((l) => l.line === line);
/** Garage step 4's rows: Quick is row 4, Strong row 5 (src/sim/railway-train.ts BOILER); a trade line's own rows. */
export const TRADE_ROW = {
  quick: SIM_TRADE_ROW[INSTALL_PART.quick],
  strong: SIM_TRADE_ROW[INSTALL_PART.strong],
} as const;
/** Owner placeholders for the held Install and a refusal that arrives while it is in flight. */
export const TRADE_DENIAL = {
  'trade-building': "Locked in until this line's laid.",
  'trade-repicked': 'Swap used',
} as const satisfies Record<TradeRefusal, string>;
const TRADE_PILL = {
  installed: 'Installed',
  'trade-building': 'Locked while building',
  'trade-repicked': TRADE_DENIAL['trade-repicked'],
  swap: 'Free swap (once)',
  ready: 'Ready',
};
/** A trade line's first fit costs one steel. Its only free swap opens on the final lay. */
function tradeParts(room: RoomFacts, line: number): Part[] {
  const fit = lineFacts(room, line);
  const row = fit?.row ?? 0;
  const boiler = (id: 'quick' | 'strong', name: string, desc: string): Part => {
    const need = INSTALL_STEEL[INSTALL_PART[id]],
      have = Math.min(room.steel, need);
    const on = row === TRADE_ROW[id],
      paid = row > 0;
    const standing = on ? 'installed' : paid ? (fit?.swapRefusal ?? 'swap') : have >= need ? 'ready' : 'steel';
    return {
      id,
      cat: 'engine',
      name,
      desc,
      size: 'large',
      standing,
      pill: standing === 'steel' ? `STEEL ${have}/${need}` : TRADE_PILL[standing],
      ...(on || paid ? {} : { needs: { what: 'STEEL', need, have } }),
    };
  };
  const strong = row === TRADE_ROW.strong;
  return [
    ...(line === ROW_LINE.cave
      ? []
      : [boiler('quick', 'Quick boiler', `${speedMs(BOILER[TRADE_ROW.quick].speed)} m/s. The same cars.`)]),
    line === ROW_LINE.cave && room.site === 1 && !strong
      ? {
          id: 'strong',
          cat: 'engine',
          name: 'Cave boiler',
          desc: 'Fit at the Home Roundhouse.',
          size: 'large',
          standing: 'later',
          pill: 'Fit at Home',
        }
      : boiler(
          'strong',
          line === ROW_LINE.cave ? 'Cave boiler' : 'Strong boiler',
          `${speedMs(BOILER[TRADE_ROW.strong].speed)} m/s. One more car, for kit.`,
        ),
    {
      id: 'four',
      cat: 'cars',
      name: `${playerSeats} seats`,
      desc: `The knifeboard car seats ${playerSeats} players.`,
      standing: 'installed',
      pill: 'Installed',
      size: 'medium',
    },
    {
      id: 'kitcar',
      cat: 'cargo',
      name: 'Rail and kit car',
      desc: "Stakes and boards. One section's kit a trip.",
      standing: 'installed',
      pill: 'Installed',
      size: 'medium',
    },
    {
      id: 'flatbed',
      cat: 'cargo',
      name: 'Kit flatbed',
      desc:
        line === ROW_LINE.cave
          ? "The cave boiler adds a second section's kit."
          : strong
            ? "Came with the Strong boiler. A second section's kit."
            : 'Comes with the Strong boiler.',
      standing: strong ? 'free' : 'later',
      pill: strong ? 'Installed' : 'Later',
      size: 'medium',
    },
    ...COSMETICS,
  ];
}
/** A part someone could install now on any chip's line: the post's knob turns orange for it (plan, call 16). */
export const readyAnywhere = (room: RoomFacts) =>
  room.lines.some((l) => partsOf(room, l.line).some((p) => isInstall(p.id) && p.standing === 'ready'));

/** The parts of `line`'s copy (the table's by default): line 2's catalogue, or a trade line's. */
export function partsOf(room: RoomFacts, line = room.tableLine): Part[] {
  if (line !== GARAGE_LINE) return tradeParts(room, line);
  const bigBoilerBill = (available: boolean, installed: boolean) => {
    const need = INSTALL_STEEL[INSTALL_PART.big],
      have = Math.min(room.steel, need);
    const standing: Standing = installed ? 'installed' : !available ? 'later' : have >= need ? 'ready' : 'steel';
    return {
      standing,
      pill: installed ? 'Installed' : !available ? 'Later' : have >= need ? 'Ready' : `STEEL ${have}/${need}`,
      ...(available && !installed ? { needs: { what: 'STEEL', need, have } } : {}),
    };
  };
  return [
    {
      id: 'boiler',
      cat: 'engine',
      name: 'Boiler',
      desc: 'The first install. It woke the trains.',
      standing: room.longFitted ? 'replaced' : 'installed',
      pill: room.longFitted ? 'Replaced' : 'Installed',
      size: 'large',
    },
    {
      id: 'blast',
      cat: 'engine',
      name: 'Blast pipe',
      desc: 'Free: the 20 m/s upgrade',
      standing: room.boilerRev >= 1 ? 'installed' : room.upgradeReady ? 'ready' : 'later',
      pill: room.boilerRev >= 1 ? 'Installed' : room.upgradeReady ? 'Ready' : 'Later',
      size: 'medium',
      price: 'Free: the 20 m/s upgrade',
    },
    {
      id: 'long',
      cat: 'engine',
      name: 'Longer boiler',
      desc: 'A steel boiler, half a metre longer, with a taller chimney and a sand dome. It runs faster and pulls one more car.',
      standing: room.longFitted ? 'installed' : room.steelHome ? 'ready' : 'steel',
      pill: room.longFitted ? 'Installed' : room.steelHome ? 'Ready' : 'Needs steel',
      size: 'large',
      ...(room.longFitted || room.steelHome ? {} : { needs: { what: 'Steel', need: LONG_NEEDS_STEEL, have: 0 } }),
      price: 'Free: the reward for reaching steel',
    },
    {
      id: 'big',
      cat: 'engine',
      name: 'Big boiler',
      desc: `${BOILER[3].speed / 10} m/s. The same cars.`,
      size: 'large',
      ...bigBoilerBill(room.gorgeReached && room.longFitted, room.boilerRev >= 3),
    },
    {
      id: 'plough',
      cat: 'engine',
      name: 'Plough and headlamp',
      desc: 'Not built yet.',
      standing: 'later',
      pill: 'Later',
      size: 'medium',
    },
    {
      id: 'four',
      cat: 'cars',
      name: `${playerSeats} seats, ${TRADE.riderPlaces} riders`,
      desc: `The knifeboard car seats ${playerSeats} players; the riders' coach behind it seats ${TRADE.riderPlaces}.`,
      standing: 'installed',
      pill: 'Installed',
      size: 'medium',
    },
    {
      id: 'kitcar',
      cat: 'cargo',
      name: 'Rail and kit car',
      desc: 'Stakes and boards. The forge fills it at Home: 32 rails and 32 logs a trip.',
      standing: 'installed',
      pill: 'Installed',
      size: 'medium',
    },
    {
      id: 'worktrain',
      cat: 'cargo',
      name: 'Cargo train',
      size: 'large',
      desc: 'Hauls Quarry stone home and carries spare logs and rails to the build rack.',
      standing: room.cargoState ? 'installed' : room.steelHome && room.steel >= INSTALL_STEEL[7] ? 'ready' : 'steel',
      pill:
        room.cargoState === 'running'
          ? 'Running'
          : room.cargoState === 'rolling'
            ? 'Rolling out'
            : room.steel >= INSTALL_STEEL[7]
              ? room.steelHome
                ? 'Ready'
                : 'First steel at Home'
              : `STEEL ${Math.min(room.steel, INSTALL_STEEL[7])}/2`,
      ...(room.cargoState
        ? {}
        : { needs: { what: 'STEEL', need: INSTALL_STEEL[7], have: Math.min(room.steel, INSTALL_STEEL[7]) } }),
    },
    room.wagonCoupled
      ? {
          id: 'wagon',
          cat: 'cargo',
          name: 'Footing wagon',
          desc: `It rolled out of the stall when the kiln lit. ${WORKS.wagonCap} footings a trip, Quarry to Pier.`,
          standing: 'free',
          pill: 'Free with the kiln',
          size: 'medium',
        }
      : {
          id: 'wagon',
          cat: 'cargo',
          name: 'Footing wagon',
          desc: 'It waits in the stall until the cradle is fitted and the table turns.',
          standing: 'later',
          pill: 'Waits in the stall',
          size: 'medium',
        },
    // Steel's own car (docs/plans/fourth-car.md, V2): free with the longer boiler, so the screen shows it owned once
    // the line is fitted and as a later part until then. Placeholder strings, for the owner's list.
    room.longFitted
      ? {
          id: 'steelcar',
          cat: 'cargo',
          name: 'Steel car',
          desc: 'Came with the longer boiler. 6 steel a trip.',
          standing: 'free',
          pill: 'Owned',
          size: 'medium',
        }
      : {
          id: 'steelcar',
          cat: 'cargo',
          name: 'Steel car',
          desc: 'Comes with the longer boiler. 6 steel a trip.',
          standing: 'later',
          pill: 'Later',
          size: 'medium',
        },
    ...COSMETICS,
  ];
}

// ---------------------------------------------------------------- the line, speed and cars
/** Line 2 is the line the first build previews (it carries the cargo; the brief's examples are its). */
export const GARAGE_LINE = LINE2;
/** The engine's top speed in m/s (a line's `speed` is cm a tick; TRAIN.speed 200 is 20 m/s). */
export const speedMs = (cmPerTick: number) => cmPerTick / 10;
/** What each boiler sets (owner, 10 November: "certain boilers are faster but also raise the cap of the amount of
 * cars"): its top speed and how many cars the engine pulls. */
export const BOILERS = {
  // Owner, 16 November: the coach comes with passenger trains outside the allowance; Strong adds cargo.
  boiler: { ...BOILER[0], pulls: 4 },
  table: { ...BOILER[1], pulls: 4 },
  long: { ...BOILER[2], pulls: 5 },
  big: { ...BOILER[3], pulls: 5 },
} as const;
export type BoilerId = keyof typeof BOILERS;
/** The boiler an install moment's wheels start from, the one the part replaces: the Big boiler's from the long
 * boiler's rate (owner, 18 November 2026, docs/decisions-look.md#d-2026-11-18-decisions-page-look). */
export const MOMENT_FROM: Record<Exclude<InstallId, 'quick' | 'strong' | 'worktrain'>, BoilerId> = {
  blast: 'boiler',
  long: 'table',
  big: 'long',
};
/** The line's run for the readouts: the Village stop to the line's last stop, in centimetres, or, until the island
 * halt is in the catalogue (generic-lines v26/v27), the brief's planned 1.2 km, which is the run the 10-second rule
 * and the per-minute numbers are about. */
export const PLANNED_RUN_CM = 120000;
export function lineRunCm(line = GARAGE_LINE): { cm: number; planned: boolean; end: string } {
  // As far as Ring Island: the greybox route's halts past it (a leg's) are not the garage's run yet.
  const halts = RAIL_LINES[line]!.halts.filter((h) => !h.leg && !h.shut);
  const real = halts.at(-1)!.s - halts[0]!.s;
  return real >= PLANNED_RUN_CM
    ? { cm: real, planned: false, end: halts.at(-1)!.name }
    : { cm: PLANNED_RUN_CM, planned: true, end: 'the island' };
}
/** Seconds for one nonstop run of `cm` from a stand at top speed `speed` (cm a tick), with the line's acceleration. */
export function runSeconds(cm: number, speed: number, accel?: number) {
  const row = BOILER.find((b) => b.speed === speed);
  return trainLegTicks(cm, 0, { speed, accel: accel ?? row?.accel ?? TRAIN.accel, brake: row?.brake }) / 10;
}
/** A round trip: two runs and three stands (the brief's throughput note). */
export const roundTripSeconds = (run: number) => 2 * run + (3 * TRAIN.dwellTicks) / 10;
/** Items a minute from `load` a trip, one train, to a tenth. */
export const perMinute = (load: number, run: number) => Math.round(((load * 60) / roundTripSeconds(run)) * 10) / 10;
/** Owner, 10 November: "A speed part is offered only where it saves about ten seconds a trip". */
export const SAVES_AT_LEAST_S = 10;
export const speedSaved = (cm: number, from: number, to: number) => runSeconds(cm, from) - runSeconds(cm, to);
export const speedOffered = (cm: number, from: number, to: number) => speedSaved(cm, from, to) >= SAVES_AT_LEAST_S;

// ---------------------------------------------------------------- readouts
/** One row. `now` and `then` are numeric amounts, with an optional unit. */
export type Row = {
  id: string;
  label: string;
  kind: 'number' | 'text';
  now: number;
  then: number;
  /** Decimal places the count shows. */
  digits?: number;
  unit?: string;
  /** The unit when the shown count is 1 ("1 section"). */
  one?: string;
  text?: string;
};
export const rowChanged = (r: Row) => r.kind !== 'text' && r.now !== r.then;

/** The rows a part shows, for the part chosen against what the category has now. Only rows the part changes carry a
 * preview (brief, call 37); a part that changes nothing shows what the category is today. `fitted`: the room wears
 * the longer boiler, so today's numbers are its and no row carries a preview. */
export function rowsFor(cat: CatId, chosen: PartId, boiler = 0): Row[] {
  const gorge = RAIL_LINES[LINE2]!.halts.find((h) => h.name === 'High Gorge')!;
  const { cm, end } =
    chosen === 'big' ? { cm: gorge.s - RAIL_LINES[LINE2]!.halts[0]!.s, end: gorge.name } : lineRunCm();
  const cap = WORKS.wagonCap;
  if (cat === 'engine') {
    const a = boiler >= 3 ? BOILERS.big : boiler === 2 ? BOILERS.long : boiler === 1 ? BOILERS.table : BOILERS.boiler,
      b =
        chosen === 'big'
          ? BOILERS.big
          : chosen === 'long' && boiler < 2
            ? BOILERS.long
            : chosen === 'blast' && boiler === 0
              ? BOILERS.table
              : a;
    const runA = runSeconds(cm, a.speed),
      runB = runSeconds(cm, b.speed);
    const rows: Row[] = [
      { id: 'speed', label: 'Top speed', kind: 'number', now: speedMs(a.speed), then: speedMs(b.speed), unit: ' m/s' },
      { id: 'cars', label: 'Cars it pulls', kind: 'number', now: a.pulls, then: b.pulls },
      {
        id: 'foot',
        label: `Footings to ${end} a minute`,
        kind: 'number',
        digits: 1,
        now: perMinute(cap, runA),
        then: perMinute(cap, runB),
      },
      {
        id: 'kit',
        label: 'Rails and logs a minute',
        kind: 'number',
        digits: 1,
        now: perMinute(LINE2_KIT.rails, runA),
        then: perMinute(LINE2_KIT.rails, runB),
      },
    ];
    return rows;
  }
  if (cat === 'cars')
    return [
      { id: 'seats', label: 'Seats', kind: 'number', now: playerSeats, then: playerSeats },
      { id: 'riders', label: 'Riders', kind: 'number', now: TRADE.riderPlaces, then: TRADE.riderPlaces },
    ];
  if (cat === 'cargo') {
    const run = runSeconds(cm, BOILER[boiler]!.speed);
    return [
      { id: 'footTrip', label: 'Footings a trip', kind: 'number', now: cap, then: cap },
      {
        id: 'footRate',
        label: 'Footings a minute',
        kind: 'number',
        digits: 1,
        now: perMinute(cap, run),
        then: perMinute(cap, run),
      },
      { id: 'kitTrip', label: 'Rails a trip', kind: 'number', now: LINE2_KIT.rails, then: LINE2_KIT.rails },
    ];
  }
  if (cat === 'looks')
    return [{ id: 'look', label: 'What it changes', kind: 'text', now: 0, then: 0, text: 'The look only' }];
  return [{ id: 'sound', label: 'Its sound', kind: 'text', now: 0, then: 0, text: 'Hear it' }];
}

/** A trade line's rows (garage step 4, "Readouts", revised): its top speed and the cars it pulls, then what its trains
 * carry, "Kit a trip" in sections while a leg they carry kit for has two sections still to lay, else "No
 * multi-section haul" (drafts). `row` is the line's boiler now; the chosen boiler's row is the preview, and a chosen row the
 * line already wears changes nothing. Not a rate a minute: Strong's two sections save seconds, not half the time. */
export function tradeRowsFor(cat: CatId, chosen: PartId, row: number, line: number, kitTrip: boolean): Row[] {
  const then = chosen === 'quick' || chosen === 'strong' ? TRADE_ROW[chosen] : row;
  const kit: Row = kitTrip
    ? {
        id: 'kitTrip',
        label: 'Kit a trip',
        kind: 'number',
        now: kitBills(row),
        then: kitBills(then),
        unit: ' sections',
        one: ' section',
      }
    : { id: 'kitTrip', label: 'Kit a trip', kind: 'text', now: 0, then: 0, text: 'No multi-section haul' };
  if (cat === 'engine')
    return [
      {
        id: 'speed',
        label: 'Top speed',
        kind: 'number',
        now: speedMs(boilerSpeed(line, row)),
        then: speedMs(boilerSpeed(line, then)),
        unit: ' m/s',
      },
      { id: 'cars', label: 'Cars it pulls', kind: 'number', now: 2 + boilerCars(row), then: 2 + boilerCars(then) },
      kit,
    ];
  if (cat === 'cars') return [{ id: 'seats', label: 'Seats', kind: 'number', now: playerSeats, then: playerSeats }];
  if (cat === 'cargo') return [kit];
  return rowsFor(cat, chosen);
}
/** The cruise a trade boiler's moment runs its wheels up from: the row the line wore before the fit (plan, MOMENT_FROM
 * for parts 5 and 6). */
export const tradeFromSpeed = (line: number, row: number) => speedMs(boilerSpeed(line, row));

// ---------------------------------------------------------------- the install moment (brief, "The install moment")
/** Milliseconds and sizes, one tunable table. `hold` is the press-and-hold that lifts the part; `hang` the pause above
 * its seat before the drop; `hitStop` the garage's own clock stopping at the hit; `shake` the camera's trauma of 1. */
export const SIZES = {
  small: { hold: 600, hang: 0, hitStop: 0, shake: 0, bolts: 0 },
  medium: { hold: 900, hang: 120, hitStop: 50, shake: 0.2, bolts: 2 },
  large: { hold: 1200, hang: 180, hitStop: 70, shake: 0.35, bolts: 4 },
} as const satisfies Record<Size, { hold: number; hang: number; hitStop: number; shake: number; bolts: number }>;
/** Times of the Large moment, ms since the commit (`c+0`). */
export const MOMENT = {
  quiet: 180, // c+180: the drop starts
  hit: 320, // c+320: the part meets the ghost
  settle: 390,
  bolts: 650, // c+650: the first bolt, and the numbers start landing
  boltEvery: 200,
  answer: 1450, // c+1450: the safety valve, the wheels run up
  whistle: 1800,
  rest: 4800,

  /** Each row starts counting this far after the one above, and counts for `count` ms. */
  rowGap: 150,
  count: 500,
  /** Released early, the ring drains back over this long. */
  drain: 250,
  /** The drop: 0.6 m over 140 ms. */
  drop: 140,
  hang: 0.6,
  /** A skip is offered from here (the game's one skip chip) and the hit can never be skipped. */
  skipFrom: 800,
  /** A real install hangs at `quiet` for the server's answer; this long after the commit with none, the part lowers. */
  answerBy: 2500,
  /** Someone else's install (G4): the part lifts off its stand over this long before the same moment plays. */
  catchUp: 400,
  /** A tab's own install that the server accepted after its hang gave up plays the moment this far and ends: the drop,
   * the bolts and the steam, with no whistle and no turn. */
  briefEnd: 1950,
} as const;

/** The hold's place along the lift (0 stand, 1 hanging over the seat): the ring's value, pushed back a little in the
 * last third so finishing is a small effort. */
export const liftOf = (ring: number) => {
  const r = Math.min(1, Math.max(0, ring));
  return r < 2 / 3 ? r * 1.12 : (2 / 3) * 1.12 + (r - 2 / 3) * 0.78;
};
/** Fast then slowing, 0 to 1. */
export const easeOut = (u: number) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
/** A row's number `u` (0..1) of the way from `now` to `then`, to its digits. */
export function countAt(now: number, then: number, u: number, digits = 0) {
  const v = now + (then - now) * easeOut(u);
  const k = 10 ** digits;
  return Math.round(v * k) / k;
}
/** Row `index`'s count progress `ms` after the commit: starts at `MOMENT.bolts + index * rowGap`. */
export const rowProgress = (ms: number, index: number) => (ms - MOMENT.bolts - index * MOMENT.rowGap) / MOMENT.count;

// ---------------------------------------------------------------- what a row shows through an install
/** Where the garage is in an install: idle, the hold lifting the part, and the moment after the commit. */
export type Phase = 'idle' | 'holding' | 'moment';
/** What a row reads: its value, whether "old →" is still in front of it, and whether it is in the preview colour. */
export type Shown = { value: number; arrow: boolean; preview: boolean };
/** `ms` is since the commit during `moment`. A row the part does not change is always ink, with no arrow. */
export function shownRow(row: Row, index: number, phase: Phase, ms: number): Shown {
  if (!rowChanged(row)) return { value: row.then, arrow: false, preview: false };
  const digits = row.digits ?? 0;
  if (phase === 'moment') {
    const u = rowProgress(ms, index);
    if (u <= 0) return { value: row.then, arrow: true, preview: true };
    return { value: countAt(row.now, row.then, u, digits), arrow: false, preview: true };
  }

  return { value: row.then, arrow: true, preview: true };
}
