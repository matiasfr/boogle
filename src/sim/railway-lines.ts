// The railway's lines as data (docs/plans/generic-lines.md, step 1): the only place a line is defined. A line's index
// is its position in RAIL_LINES, a halt's id (rail.call's `id`) its position in RAIL_HALTS, a train's slot its position
// in RAIL_TRAINS; all three follow catalog order, so reordering is a WORLD_NS break. railway-train.ts's TRAIN_STOPS,
// LINE_HALTS, TRAIN_HOME and trainStopsOf are views of it. Pure integers (world cm, cm a tick), no imports but the
// works and ring layouts (./railway-ring-layout.ts imports only this file's RailPlatform type, so it is not a cycle).
import { PIER_STOP_CM } from './railway-works-layout.ts';
import {
  RING_END,
  RING_END_BRAKE_CMS2,
  RING_HALT,
  RING_HEAD,
  RING_JOINT_UP,
  RING_PATH,
} from './railway-ring-layout.ts';
import {
  HEAD_BACK_CM,
  HEAD_STOP_BACK_CM,
  destinationMark,
  RAIL_LEGS,
  ROW_LINE,
  ROW_SHIFT,
  type RowId,
  legS,
  legStartS,
  pathOf,
  rowHalt,
  rowPoint,
  rowSide,
} from './railway-route.ts';
import { WORLD_LINES } from './railway-world-lines.ts';

export type RailEndKind = 'stub' | 'crossover' | 'loop';
/** Where a line turns back: a stub (the two tracks merge into one terminal track at `mergeCm`), a crossover (a facing
 * crossover at `mergeCm`, used while this halt is the open end), or (v27+) a balloon loop of `loopCm`. */
export type RailEnd = {
  kind: RailEndKind;
  mergeCm: number;
  /** Where its block meets the line (cm): the merge, past a stub's turnout. */
  edgeCm: number;
  /** Where a train that can't enter waits, on the inbound track (cm). */
  signalCm: number;
  loopCm?: number;
};
/** Where a player stands to use a halt: world cm, and the reach of its lever. */
export type RailPlatform = { x: number; z: number; y: number; reach: number };
export type RailHalt = {
  name: string;
  /** Cm along the line where a train stands. */
  s: number;
  /** Fixed platform datum when the scheduled stop is set back from its original position. */
  platformS?: number;
  /** The QJob slot whose completion opens it; -1 open from the start. */
  opens: number;
  /** [+s, -s]: original-side platform (track 0), offset-side platform (track 1), for right-hand running.
   * At the open far end both ways use the original side; haltPlatform applies that and moving heads. */
  platforms: readonly [RailPlatform, RailPlatform];
  /** Set on a halt that can be the line's open end: how it turns trains back. */
  end?: RailEnd;
  // v27's halt fields (docs/plans/ring-island-build1.md, R3a), read by the pure train code only.
  /** It opens only once Ring Island's rivet is struck (`ring.joined`), on top of its `opens` slot. */
  ring?: true;
  /** Its stop per railhead (`RING_HEAD[k].s`): the stop is `heads[head]`, and its `end` is written for `heads[0]`
   * and moves with the stop (endBlocks). `s` is `heads[0]`. */
  heads?: readonly number[];
  /** While it is not an open end, only trains going this way (-1: down, homeward) stop there: the owner's
   * "homeward-only stop". */
  only?: -1;
  /** A leg ending here on the up track (going +s) brakes at this rate (cm a tick²), not the line's `accel`. */
  brake?: number;
  // The greybox route's halt fields (docs/plans/greybox-route.md, step 3), read by the pure train code only.
  /** It opens once section `section` of RAIL_LEGS[`slot`] is laid (on top of `opens` and `ring`); with `heads`, its
   * stop is `heads[laid - 1 - section]` (the leg's railhead, at the last section laid; the last head once more are). */
  leg?: { slot: number; section: number };
  /** A `heads` halt's platform at each head (absent: Ring Island's railhead, whose platforms are RING_HEAD's). */
  headPlatforms?: readonly RailPlatform[];
  /** A catalog halt a later leg's rules open: shut at every stage until then. */
  shut?: true;
  /** Closed behind (the orchestrator's ruling on call 88): once its line has this many open stops it passes both ways,
   * a stop no train makes and nobody asks for, though it stays in the line's halts (open stops stay a prefix). A passed
   * head of the stack line closes when the section after next lays, so the lay's ride-on (call 88) is over first. */
  closesAt?: number;
};
export type RailLineDef = {
  /** Stable, never reused. */
  id: string;
  name: string;
  /** World (x, z) cm every 10 m along it, sampled from Place's rail curves (src/place/layout.ts). */
  path: readonly number[];
  /** In s order. */
  halts: readonly RailHalt[];
  /** The halt its first train stands at before it wakes. */
  home: number;
  trains: number;
  /** Cruise, cm a tick. */
  speed: number;
  /** Cm a tick². */
  accel: number;
  /** Braking may be stronger than the initial boiler's pull-away. */
  brake?: number;
  /** Set on a line with the balanced hold at its ends (railway-trains.ts, balancedHold): the most ticks past its dwell
   * a train ready to leave an end waits for the gap ahead to grow to the gap behind. A safe integer from 1 to
   * BALANCE_MAX_TICKS (balanceOk; trainPlaces refuses any other). */
  balance?: number;
  /** The greybox route (step 3): how many trains run at each stage of RAIL_LEGS[`leg`], by its sections laid
   * (`trains[0]` is `trains`). A stage's extra trains wait in the shed (TRAIN_PHASE.SHED) until they join at the line's
   * first halt (./railway-trains.ts, fleetJoin). Absent: `trains` at every stage. */
  fleet?: readonly { leg: number; trains: readonly number[]; opens?: readonly { stop: number; trains: number }[] }[];
  /** Block signals (the greybox route, step 3): cm along the line where a train may hold short of its goal on either
   * track, with no halt, between halts too far apart for the block rule to let a follower start (it needs the whole leg
   * clear of the train ahead). Each stands between two halts of the line, never at one. */
  signals?: readonly number[];
  /** Its trains run on the receiving line once this leg is complete. */
  joins?: { line: number; leg: number };
};
/** The longest balanced hold a line may ask for: 3 minutes, about one round trip of line 2 to the island (138.8 s
 * non-stop, about 220 s under heavy asks). */
export const BALANCE_MAX_TICKS = 1800;
/** Whether a line's `balance` is absent or a whole number of ticks from 1 to BALANCE_MAX_TICKS. */
export const balanceOk = (b: number | undefined) =>
  b === undefined || (Number.isSafeInteger(b) && b >= 1 && b <= BALANCE_MAX_TICKS);

const both = (p: RailPlatform) => [p, p] as const;
/** A stub's turnout: past its merge the two tracks part over this length (src/place/layout.ts draws it). */
export const TURNOUT_CM = 2000;
/** How far a train reaches from its along (cm): the engine's nose ahead (+s), from v33 the steel car's tail behind on
 * the wagon's train (below). The cars are src/entities/railway/cars.ts's TRAIN_CARS at TRAIN_OFFSETS (test/railway-lines.test.ts keeps them
 * in step), so a longer train moves every signal with it. From v28 (ring-island-build2, R3, call 15) the reach ahead
 * is the longer boiler's, rail-map's long train (8.2 m), whichever boiler a train wears: one extent, one block rule.
 * The drawn longer engine reaches less (test/railway-lines.test.ts holds this at least the drawn one). From v57
 * (docs/plans/rider-coach.md, R2b) the reach behind is the steel car's tail on the wagon's coach train (16.1 m, cars.ts's
 * TRAIN_TAIL_M), whichever cars a train pulls: one extent for every train, as ahead. */
export const TRAIN_EXTENT = { aheadCm: 820, behindCm: 1610 } as const;
/** Maximum nose for a Coastliner consist on a protected approach, measured from the players' car. */
export const DIESEL_EXTENT = { aheadCm: 1500, behindCm: 2050 } as const;
export const ELECTRIC_EXTENT = { aheadCm: 1600, behindCm: 2050 } as const;
export const BULLET_EXTENT = { aheadCm: 1800, behindCm: 2050 } as const;
/** Work consist nose and tail measured about its first cargo flat, including the projecting drawbars. */
export const CARGO_EXTENT = { aheadCm: 1600, behindCm: 1610 } as const;
export const BUFFER_MARGIN_CM = 310;
/** A line end at `mergeCm`, at its line's low end (`side` -1, the first halt) or high end (+1). Its block reaches the
 * merge plus a stub's turnout (`edgeCm`: past it the tracks are apart; a crossover's block starts at the crossover);
 * its signal stands outside that by the reach of an inbound train's leading end, so a train held there is clear of the
 * block and of a train leaving it. */
export const railEnd = (kind: RailEndKind, mergeCm: number, side: -1 | 1): RailEnd => {
  const edgeCm = mergeCm - side * (kind === 'stub' ? TURNOUT_CM : 0),
    lead = side < 0 ? BULLET_EXTENT.behindCm : BULLET_EXTENT.aheadCm;
  return { kind, mergeCm, edgeCm, signalCm: edgeCm - side * lead };
};
// Step 2's up platforms (src/place/layout.ts OFFSET_HALTS, lat -6.95), at their deck: Quarry s 154-174.5, Far Head
// s 513-535. These offset-side platforms serve homeward trains; the original side serves outbound trains.
const QUARRY_UP: RailPlatform = { x: 106912, z: 3135, y: 2502, reach: 1160 };
const FAR_HEAD_UP: RailPlatform = { x: 135850, z: -17195, y: 2502, reach: 1260 };
/** The Pier's one platform from Q6 on (ring-island-build1, call 53): s 719-741 m, lat +2.9, east of the down track;
 * the pier rack stands on it. v26's west platform mirrored across the track at s 730, 2.9 m east of the path point
 * (140259, -35846). */
export const PIER_EAST: RailPlatform = { x: 140566, z: -35484, y: 2502, reach: 1575 };
/** The piled west platform after Q7: s 719-741 m, lateral -6.95, beside the homeward track. */
const PIER_WEST: RailPlatform = { x: 139581, z: -35441, y: 2502, reach: 1575 };

// ---------------------------------------------------------------- the greybox route's rows (greybox-route.md, step 3)
// From ./railway-route.ts's catalog (RAIL_LEGS, derived from the generated WORLD_LINES), appended to the catalog below:
// line 2 runs on from Ring Island along the `ring` row to High Gorge, and the `ns`, `bay` and `cave` rows follow it as
// lines 2 to 4 (ROW_LINE), every halt shut until a later leg's rules open it.
const ringRow = WORLD_LINES.find((l) => l.id === 'ring')!;
/** The leg that grows line 2 (the stack line). */
const STACK_LEG = RAIL_LEGS.findIndex((l) => l.row === 'ring');
const STACK = RAIL_LEGS[STACK_LEG]!;
/** A moving railhead's stop stands 10 m short of the laid end, its stub merging 20 m short of the stop (RING_HEAD's). */
const HEAD_MERGE_CM = 2000;
/** Line 2's path on from s 1220 m (its index stays s / 1000) to the `ring` row's end, past the Gorge's buffers. */
const stackPath: readonly number[] = (() => {
  const out: number[] = [];
  for (let at = 122000; at <= legS(STACK, ringRow.fromCm + ringRow.lengthCm); at += 1000) {
    const p = rowPoint('ring', at + ROW_SHIFT.ring);
    out.push(p.x, p.z);
  }
  return out;
})();
/** The stack railhead's stop at each section laid but the last (the Gorge's is the last's). */
const STACK_HEADS = STACK.sections.slice(0, -1).map((sec) => legS(STACK, sec.toCm) - HEAD_STOP_BACK_CM);
const STACK_HEAD_PLATFORMS = STACK_HEADS.map((at) => rowPoint('ring', at + ROW_SHIFT.ring));
// Stack-west-platforms: homeward service at a passed head boards at its west deck, with the usual 12.6 m reach.
const STACK_HEAD_WEST = STACK_HEADS.map((at) => rowSide('ring', at + ROW_SHIFT.ring - 250, -805, 90, 1260));
const STACK_HALTS: readonly RailHalt[] = [
  // The stack line's railheads, one halt a head (the step 4 review's call 88): head k opens once section k is laid, a
  // stub end while it is the line's last; when the next section lays the line runs on past it (endMoved) and it stays a
  // stop, so the first train after the lay stops there and takes whoever stands there on to the new head. Heads 1 and
  // 2 close behind when the section after next lays (`closesAt`); the third stays, a request stop both ways (the step 4
  // review's `Stack halt`).
  ...STACK_HEADS.map((at, k): RailHalt => ({
    name: `Stack head ${k + 1}`,
    s: at,
    opens: 6,
    ring: true,
    leg: { slot: STACK_LEG, section: k },
    platforms: [STACK_HEAD_PLATFORMS[k]!, STACK_HEAD_WEST[k]!],
    end: railEnd('stub', at - HEAD_MERGE_CM, 1),
    ...(k < STACK_HEADS.length - 1 ? { closesAt: STACK.railheadHalt + k + 3 } : {}),
  })),
  // High Gorge: open once the fourth section is laid; buffers past the platforms, a crossover before them (the row's).
  {
    name: 'High Gorge',
    s: legS(STACK, STACK.sections.at(-1)!.toCm),
    opens: 6,
    ring: true,
    leg: { slot: STACK_LEG, section: STACK.sections.length - 1 },
    platforms: both(rowHalt('ring', STACK.destRowHalt)),
    end: railEnd('crossover', legS(STACK, ringRow.ends.find((e) => e.at === 'end')!.sCm), 1),
  },
];
/** A catalog row's far end, in cm along it. */
const rowEndCm = (id: 'ns' | 'bay' | 'cave') =>
  WORLD_LINES.find((l) => l.id === id)!.ends.find((e) => e.at === 'end')!.sCm;
/** A catalog row as a sim line of its own: its path every 10 m (pathOf), its halts at the row's stops, every one shut
 * (a later leg's rules open them, with their ends and trains). No train runs on it yet. */
function rowLine(id: 'ns' | 'bay' | 'cave'): RailLineDef {
  const r = WORLD_LINES.find((l) => l.id === id)!,
    pts = pathOf(r.pts),
    path: number[] = [];
  for (let k = 0; k < pts.length; k += 3) path.push(pts[k]!, pts[k + 1]!);
  return {
    id: r.id,
    name: r.name,
    path,
    halts: r.halts.map((h, k) => ({
      name: h.name,
      s: r.stops[k]!,
      opens: -1,
      shut: true,
      platforms: both({ x: h.x, z: h.z, y: h.y, reach: h.reach }),
    })),
    home: 0,
    trains: 0,
    speed: r.speed,
    accel: r.accel,
  };
}
/** A built leg's halt platforms by right-hand running (owner, 18 November: "Yes, every line"; docs/plans/running-side.md):
 * [outward, homeward], each 5.8 m off the row's centre on its own side (the formation's platforms), on the deck 0.9 m
 * over the rail, with a halt's reach. */
const legPlatforms = (id: RowId, cm: number): readonly [RailPlatform, RailPlatform] => [
  rowSide(id, cm, 580, 90, 1260),
  rowSide(id, cm, -580, 90, 1260),
];
/** Insert a built leg's heads and destination after the existing open prefix. The first leg also opens
 * the home halt. Each leg supplies its fleet stages and signals on the approach to its heads. */
function appendLeg(
  base: RailLineDef,
  legId: string,
  headName: string,
  destEnd: number,
  trains: readonly number[],
): RailLineDef {
  const slot = RAIL_LEGS.findIndex((l) => l.id === legId),
    leg = RAIL_LEGS[slot]!,
    id = leg.row,
    r = WORLD_LINES.find((l) => l.id === id)!,
    last = leg.sections.length - 1,
    heads = leg.sections.slice(0, -1).map((sec) => legS(leg, sec.toCm) - HEAD_BACK_CM),
    from = r.stops[0]!,
    dest = legS(leg, leg.sections[last]!.toCm);
  for (const stop of r.stops) {
    if (stop > leg.fromCm && stop < dest && !heads.includes(stop))
      throw new Error(`railway: ${leg.id} has no head for catalog stop ${stop}`);
  }
  const halts: RailHalt[] = [
    ...(base.fleet
      ? base.halts.slice(0, leg.railheadHalt)
      : [
          {
            name: r.halts[0]!.name,
            s: from,
            opens: -1,
            leg: { slot, section: 0 },
            platforms: legPlatforms(id, from),
            end: railEnd('crossover', r.ends.find((e) => e.at === 'start')!.sCm, -1),
          },
        ]),
    // One halt a head (call 88), a stub end while it is the line's last; a two-section leg's one head stays a request
    // stop both ways once passed (the stack's third head's rule: nothing lays after next to close it behind).
    ...heads.map((at, k): RailHalt => ({
      name: r.halts[r.stops.indexOf(at)]?.name ?? `${headName} ${k + 1}`,
      s: at - (HEAD_STOP_BACK_CM - HEAD_BACK_CM),
      platformS: at,
      opens: -1,
      leg: { slot, section: k },
      platforms: legPlatforms(id, at),
      end: railEnd('stub', at - HEAD_MERGE_CM, 1),
      ...(k < heads.length - 1 && !r.stops.includes(at) ? { closesAt: leg.railheadHalt + k + 3 } : {}),
    })),
    {
      name: r.halts[leg.destRowHalt]!.name,
      s: destinationMark(id, dest),
      ...(destinationMark(id, dest) !== dest ? { platformS: dest } : {}),
      opens: -1,
      leg: { slot, section: last },
      platforms: legPlatforms(id, dest),
      end: railEnd('crossover', destEnd, 1),
    },
    ...base.halts.filter((halt) => halt.s > dest),
  ];
  return {
    ...base,
    halts,
    fleet: [...(base.fleet ?? []), { leg: slot, trains }],
    signals: [...(base.signals ?? []), ...leg.sections.slice(0, -1).map((sec) => legS(leg, sec.toCm))],
  };
}

export const WALL_LEG = RAIL_LEGS.findIndex((leg) => leg.id === 'wall');
const wall = RAIL_LEGS[WALL_LEG]!;
const caveRow = WORLD_LINES.find((r) => r.id === 'cave')!;
const caveLine = appendLeg(
  appendLeg(rowLine('cave'), 'cave', 'Cave head', caveRow.stops[2]! - 2450, [0, 1, 2, 2]),
  'wall',
  'Wall head',
  rowEndCm('cave'),
  [2, 2, 3, 3, 4, 4, 5],
);
/** The two formation centres have different offsets. Measure the joint along its final tangent. */
export const LAP_JOINT_START = legS(STACK, ringRow.fromCm + ringRow.lengthCm);
const ringEnd = ringRow.pts.at(-1)!;
const previous = ringRow.pts.at(-2)!;
const caveEnd = caveRow.pts.at(-1)!;
const dx = ringEnd[0] - previous[0],
  dz = ringEnd[1] - previous[1];
const joint = Math.round(
  ((caveEnd[0] - ringEnd[0]) * dx + (caveEnd[1] - ringEnd[1]) * dz) / Math.sqrt(dx * dx + dz * dz),
);
export const LAP_S0 = LAP_JOINT_START + joint + caveRow.lengthCm;
export const lapJoined = (legs: readonly number[]) => legs[WALL_LEG] === wall.sections.length;
const lapHalts: RailHalt[] = caveLine.halts
  .slice(0, -1)
  .filter((h) => h.closesAt === undefined)
  .reverse()
  .map((h) => ({
    name: h.name,
    s: LAP_S0 - h.s,
    opens: 6,
    ring: true,
    leg: { slot: WALL_LEG, section: wall.sections.length - 1 },
    platforms: h === caveLine.halts[0] ? both(h.platforms[0]) : [h.platforms[1], h.platforms[0]],
    ...(h === caveLine.halts[0] ? { end: railEnd('crossover', LAP_S0 - h.end!.mergeCm, 1) } : {}),
  }));
const lapPath: number[] = [];
for (let s = (Math.floor(LAP_JOINT_START / 1000) + 1) * 1000; s <= LAP_S0; s += 1000) {
  const p = rowPoint('cave', LAP_S0 - s);
  lapPath.push(p.x, p.z);
}

export const LINE2_ON: readonly number[] = [...stackPath, ...lapPath];

export const RAIL_LINES: readonly RailLineDef[] = [
  {
    id: 'line1',
    name: 'Line 1',
    path: [
      91749, 420, 92689, 78, 93629, -264, 94484, -761, 94957, -1628, 95151, -2609, 95390, -3577, 95751, -4509, 96044,
      -5465, 96322, -6426, 96578, -7392, 96828, -8361, 97099, -9323, 97442, -10263, 97592, -11243, 97320, -12203, 97213,
      -13188, 97478, -14143, 98294, -14683, 99267, -14911, 100264, -14922, 101264, -14900, 102264, -14900,
    ],
    halts: [
      // Terminal stubs: the two tracks merge at s 36 and 182 m (generic-lines, "Migrating lines 1 and 2").
      {
        name: 'Village',
        s: 1400,
        opens: -1,
        platforms: both({ x: 92985, z: 375, y: 1902, reach: 1260 }),
        end: railEnd('stub', 3600, -1),
      },
      {
        name: 'Camp',
        s: 20700,
        opens: -1,
        platforms: both({ x: 100964, z: -14610, y: 3102, reach: 1360 }),
        end: railEnd('stub', 18200, 1),
      },
    ],
    home: 1,
    trains: 1,
    speed: 140,
    accel: 2.5,
    brake: 3.5,
  },
  {
    id: 'line2',
    name: 'Line 2',
    path: [
      91734,
      1235,
      92673,
      893,
      93613,
      551,
      94570,
      276,
      95537,
      478,
      96295,
      1122,
      97002,
      1829,
      97716,
      2530,
      98622,
      2921,
      99620,
      2900,
      100617,
      2976,
      101600,
      3153,
      102571,
      3391,
      103543,
      3627,
      104527,
      3803,
      105525,
      3865,
      106525,
      3850,
      107523,
      3799,
      108509,
      3738,
      109387,
      3260,
      110221,
      2710,
      111042,
      2138,
      111857,
      1559,
      112662,
      966,
      113457,
      359,
      114252,
      -247,
      115057,
      -841,
      115881,
      -1407,
      116715,
      -1959,
      117541,
      -2522,
      118349,
      -3112,
      119138,
      -3725,
      119919,
      -4350,
      120695,
      -4981,
      121471,
      -5612,
      122249,
      -6240,
      123029,
      -6866,
      123808,
      -7493,
      124588,
      -8119,
      125369,
      -8743,
      126153,
      -9363,
      126940,
      -9981,
      127726,
      -10599,
      128515,
      -11214,
      129306,
      -11825,
      130103,
      -12430,
      130906,
      -13025,
      131718,
      -13608,
      132537,
      -14183,
      133360,
      -14751,
      134185,
      -15316,
      135015,
      -15874,
      135868,
      -16396,
      136720,
      -16919,
      137516,
      -17522,
      138198,
      -18253,
      138754,
      -19083,
      139192,
      -19981,
      139523,
      -20924,
      139759,
      -21895,
      139944,
      -22878,
      140106,
      -23865,
      140236,
      -24856,
      140330,
      -25852,
      140393,
      -26850,
      140427,
      -27849,
      140438,
      -28849,
      140434,
      -29849,
      140421,
      -30849,
      140403,
      -31849,
      140378,
      -32848,
      140343,
      -33848,
      140303,
      -34847,
      140259,
      -35846,
      140215,
      -36845,
      // v27: on from the pier head over the bents and the Pilgrims' Way to Ring Island (RING_PATH, s 750 m on).
      ...RING_PATH,
      // The greybox route: on along the `ring` row to High Gorge (s 1220 m on).
      ...LINE2_ON,
    ],
    halts: [
      {
        name: 'Village, line 2',
        // Coach adds 3.4 m behind the players: advance the mark equally so every freight car stays put.
        s: 2165,
        opens: -1,
        platforms: both({ x: 92985, z: 375, y: 1902, reach: 1260 }),
        end: railEnd('stub', 3400, -1),
      },
      {
        name: 'Quarry',
        s: 16500,
        opens: -1,
        platforms: [{ x: 107672, z: 4147, y: 2502, reach: 1250 }, QUARRY_UP],
      },
      // The end until Q6 opens the pier: a facing crossover at s 490-512 m turns trains onto the down track.
      {
        name: 'Far Head',
        s: 52400,
        opens: -1,
        platforms: [{ x: 136361, z: -16353, y: 2502, reach: 1260 }, FAR_HEAD_UP],
        end: railEnd('crossover', 49000, 1),
      },
      // s 719-741 m, lat +2.9, east of the down track; the pier rack stands on it. Open once Q6 (slot 5) is laid; the
      // end until Q7 (slot 6) is laid (the far tracks merge at s 556 m, the pier's root), then homeward-only (owner,
      // 10 November: no up train stops there).
      {
        name: 'Pier',
        s: PIER_STOP_CM,
        opens: 5,
        platforms: [PIER_EAST, PIER_WEST],
        end: railEnd('stub', 55600, 1),
        only: -1,
      },
      // The moving railhead (ring-island-build1, R3): open once Q7 is laid, its stop at the bent the gap is footed to
      // (`heads`), its end a stub that moves with it; every up train eases in (call 46).
      {
        name: 'Railhead',
        s: RING_HEAD[0]!.s,
        opens: 6,
        platforms: [RING_HEAD[0]!.platform, RING_JOINT_UP],
        end: railEnd('stub', RING_HEAD[0]!.mergeCm, 1),
        heads: RING_HEAD.map((h) => h.s),
        brake: RING_END_BRAKE_CMS2 / 100,
      },
      // Ring Island: open once the rivet is struck; buffers 15 m past the platforms, a crossover before them (R1b).
      {
        name: 'Ring Island',
        s: RING_END.s,
        opens: 6,
        platforms: [RING_HALT.down, RING_HALT.up],
        end: railEnd('crossover', RING_END.mergeCm, 1),
        ring: true,
      },
      // The greybox route (step 3): the stack railhead and High Gorge.
      ...STACK_HALTS,
      ...lapHalts,
    ],
    home: 0,
    trains: 1,
    speed: 140,
    accel: 2.5,
    brake: 3.5,
    // The balanced hold, capped 60 s past the dwell (R3b, call 47).
    balance: 600,
    // The greybox route: 3, then 6 from the first section laid (ruling A.4, call 63; six from short-turn's ruling on
    // step 1's sheet, call 5: the sixth waits in the shed and joins at the Village as the fourth and fifth do).
    fleet: [
      {
        leg: STACK_LEG,
        trains: [1, 6, 6, 6, 6],
        opens: [
          { stop: 3, trains: 2 },
          { stop: 4, trains: 3 },
        ],
      },
    ],
    // Block signals at the stack line's section ends but the last (10 m past each railhead stop), so a train follows
    // another up the 1.5 km from Ring Island block by block (re-measure ruling 1).
    signals: [
      ...STACK.sections.slice(0, -1).map((sec) => legS(STACK, sec.toCm)),
      ...(caveLine.signals ?? []).map((s) => LAP_S0 - s).reverse(),
    ],
  },
  // The incline ends at Bell Rock. The bay cut's crossover there serves until the line grows on to Canopy.
  appendLeg(
    appendLeg(rowLine('ns'), 'incline', 'Incline head', 110600, [0, 1, 2]),
    'causeway',
    'Causeway head',
    rowEndCm('ns'),
    [2, 2],
  ),
  appendLeg(
    appendLeg(
      appendLeg(rowLine('bay'), 'bay-cut', 'Bay head', 119248, [0, 1, 2]),
      'bell-canopy',
      'Canopy head',
      236000,
      [2, 2, 3, 3],
    ),
    'notch-tunnel',
    'Notch head',
    rowEndCm('bay'),
    [3, 3],
  ),
  { ...caveLine, joins: { line: ROW_LINE.ring, leg: WALL_LEG } },
];

/** Line 2's index: the line that carries cargo (the Q6 and Q7 kits, the footing wagon). */
export const LINE2 = RAIL_LINES.findIndex((l) => l.id === 'line2');
/** A line the pure train code runs: its index in RAIL_LINES, or a line the catalog does not hold (a test's fixture
 * line, its trains slots 0 to `trains - 1` of the rows it is given). A catalog row passed as an object is its index
 * (lineIndex), so it never runs as a fixture. */
export type LineRef = number | RailLineDef;
export const lineDef = (line: LineRef): RailLineDef => (typeof line === 'number' ? RAIL_LINES[line]! : line);
/** The catalog index of a line (a catalog row object counts as its own index), or -1 for a fixture line. */
export const lineIndex = (line: LineRef): number => (typeof line === 'number' ? line : RAIL_LINES.indexOf(line));
/** Whether halt `k` of a line with `n` open stops refuses trains going `dir`: an `only` halt that is not an open end
 * serves only its own way (the homeward-only Pier: no up train stops there, for any reason). */
export function trainPassesBy(line: LineRef, k: number, dir: number, n: number) {
  const h = lineDef(line).halts[k];
  // A halt closed behind passes both ways (the greybox route's passed heads).
  if (h?.closesAt !== undefined && n >= h.closesAt) return true;
  const only = h?.only;
  return only !== undefined && dir !== only && k !== 0 && k !== n - 1;
}
/** Halt `halt`'s platform (a RAIL_HALTS id, or a halt) for a train going `way` (+1 out, -1 home).
 * `end` means this halt is its line's open far end: both ways stand on the original side. The Ring Railhead's
 * original side moves with `head`; a greybox railhead has one platform per head, both ways. */
export function haltPlatform(halt: number | RailHalt, way: number, head = 0, end = false): RailPlatform {
  const h = typeof halt === 'number' ? RAIL_HALTS[halt]! : halt;
  if (h.headPlatforms) return h.headPlatforms[head] ?? h.headPlatforms[0]!;
  const original = end || way > 0;
  return h.heads && original ? RING_HEAD[head]!.platform : h.platforms[original ? 0 : 1];
}

// ---------------------------------------------------------------- the circuit (generic-lines, "The state shape" 2)
/** One number round a line for ordering and spacing only (never stored): the up track (0) runs `s - s0` from the start
 * end, the down track (1) on round to `C = 2 (sEnd - s0)`. `stops` are the line's open stops, so its ends are
 * `stops[0]` and the last; a stub or crossover turns in place and adds no length. */
export function circuitCm(stops: readonly number[], track: number, s: number) {
  const s0 = stops[0]!,
    len = stops[stops.length - 1]! - s0;
  return track ? 2 * len - (s - s0) : s - s0;
}
/** The circuit's length for these open stops. */
export const circuitLen = (stops: readonly number[]) => 2 * (stops[stops.length - 1]! - stops[0]!);
/** How far `to` lies ahead of `from` going round a circuit of `c` (0 to c - 1). */
export const circuitAhead = (from: number, to: number, c: number) => (((to - from) % c) + c) % c;
/** Where a line's `n` trains stand before they wake, and again when they wake (rail.boilerFit), over its open stops:
 * train k at the open halt nearest `c = home + k·C/n` round the circuit (its first at `home`), standing on the track
 * whose way out is inward (an end's way out; a middle halt's track by the half of the circuit it is nearest on). A
 * place already taken by an earlier train is skipped (with three trains on line 2's first stops, two are nearest Far
 * Head's down track), so no two trains stand on one spot, and so is a halt that refuses the way out (trainPassesBy:
 * the homeward-only Pier going up). With no place left it throws: the catalog is refused (railway-train.ts checks
 * every stage of every catalog line at load), rather than two trains stacked. `n` is how many to place (a stage's
 * fleet: railway-train.ts, fleetOf); `trains` by default. */
export function trainPlaces(line: LineRef, stops: readonly number[], n = lineDef(line).trains) {
  const l = lineDef(line),
    c = circuitLen(stops),
    last = stops.length - 1;
  if (!balanceOk(l.balance)) throw new Error(`railway: line ${l.id} has a balance of ${l.balance} ticks`);
  const at = (k: number, track: number) => circuitCm(stops, track, stops[k]!);
  const home = at(l.home, l.home === last ? 1 : 0);
  const taken: { stop: number; track: number }[] = [];
  return Array.from({ length: n }, (_v, k) => {
    const want = (home + Math.floor((k * c) / n)) % c;
    let best = { stop: 0, track: 0, d: c + 1 };
    for (let stop = 0; stop <= last; stop++)
      for (const track of stop === 0 ? [0] : stop === last ? [1] : [0, 1]) {
        if (taken.some((t) => t.stop === stop && t.track === track)) continue;
        if (trainPassesBy(line, stop, track ? -1 : 1, stops.length)) continue;
        const p = at(stop, track) % c,
          d = Math.min(circuitAhead(p, want, c), circuitAhead(want, p, c));
        if (d < best.d) best = { stop, track, d };
      }
    if (best.d > c) throw new Error(`railway: line ${l.id} has no place for train ${k} over ${stops.length} stops`);
    const place = { stop: best.stop, track: best.track };
    taken.push(place);
    return place;
  });
}
/** The stops open before any QJob is complete (the pier is the last halt and opens last). */
const FIRST_STOPS = RAIL_LINES.map((l) => l.halts.filter((h) => h.opens < 0).map((h) => h.s));
/** The train rows a line has: its first stage's `trains`, or its fleet's most. */
export const lineRows = (l: RailLineDef) => Math.max(l.trains, ...(l.fleet ?? []).flatMap((f) => f.trains));
/** One entry per train (its slot): its line, and the halt and track it stands at before it wakes. The first stage's
 * trains in line order, then (the greybox route, step 3) each line's fleet rows past its first stage, in line order,
 * standing in the shed (`shed`) at the line's first halt until they join. */
export const RAIL_TRAINS: readonly { line: number; home: number; track: number; shed?: true; cargo?: true }[] = [
  ...RAIL_LINES.flatMap((_l, line) =>
    trainPlaces(line, FIRST_STOPS[line]!).map((p) => ({ line, home: p.stop, track: p.track })),
  ),
  ...RAIL_LINES.flatMap((l, line) =>
    Array.from({ length: lineRows(l) - l.trains }, () => ({ line, home: 0, track: 0, shed: true as const })),
  ),
  { line: LINE2, home: 0, track: 0, shed: true, cargo: true },
];
export const CARGO_SLOT = RAIL_TRAINS.length - 1;
/** Quarry's homeward siding, measured along line 2 in cm. */
export const QUARRY_SIDING = { entry: 27400, clearHigh: 25400, stand: 23700, clearLow: 22000, exit: 20000 } as const;
/** Every halt, line by line in s order; its index is the halt id. */
export const RAIL_HALTS: readonly (RailHalt & { line: number; stop: number })[] = RAIL_LINES.flatMap((l, line) =>
  l.halts.map((h, stop) => ({ ...h, line, stop })),
);

// The greybox route's catalog checks, at load (a bad row throws at the first import, as trainPlaces does).
if (RAIL_LINES[ROW_LINE.ring]?.id !== 'line2') throw new Error('railway: the ring row is not line 2');
RAIL_LINES.forEach((l) => {
  for (const [index, f] of (l.fleet ?? []).entries()) {
    const leg = RAIL_LEGS[f.leg];
    if (
      !leg ||
      RAIL_LINES[leg.line] !== l ||
      (index > 0 && f.leg <= l.fleet![index - 1]!.leg) ||
      f.trains.length !== leg.sections.length + 1 ||
      f.trains[0] !== (index ? l.fleet![index - 1]!.trains.at(-1) : l.trains) ||
      // None before the first lay only on a line its leg's first section opens (it has no track until then).
      f.trains.some(
        (n, k) => !Number.isSafeInteger(n) || n < (k ? Math.max(1, f.trains[k - 1]!) : l.halts[0]?.leg ? 0 : 1),
      ) ||
      f.opens?.some(
        (r, k) =>
          !Number.isSafeInteger(r.stop) ||
          r.stop < 0 ||
          r.stop >= l.halts.length ||
          !Number.isSafeInteger(r.trains) ||
          r.trains < l.trains ||
          r.trains > lineRows(l) ||
          (k > 0 && (r.stop <= f.opens![k - 1]!.stop || r.trains < f.opens![k - 1]!.trains)),
      ) ||
      l.home !== 0
    )
      throw new Error(`railway: line ${l.id} has a bad fleet`);
  }
});
/** Whether leg k's rules are built: its sim line holds its railhead (step 3 builds the stack leg's only). A leg that is
 * not built is never open, whatever its `after` (./railway-queries-route.ts, legOpen). */
export const legBuilt = (k: number) => {
  const leg = RAIL_LEGS[k];
  return !!leg && RAIL_LINES[leg.line]?.halts[leg.railheadHalt]?.leg?.slot === k;
};
RAIL_LEGS.forEach((leg, k) => {
  if (!legBuilt(k)) return;
  const halts = RAIL_LINES[leg.line]!.halts,
    last = leg.sections.length - 1;
  // A built leg has a head halt for each section but the last, in order from its railhead halt, each opened by its
  // section, at the section's end less HEAD_BACK_CM; the halt before its railhead is its from halt (at its start) and
  // the one after its last head its destination, which its last section opens (greybox-leg2.md, step 2).
  for (let j = 0; j < last; j++) {
    const h = halts[leg.railheadHalt + j];
    if (
      h?.leg?.slot !== k ||
      h.leg.section !== j ||
      h.heads ||
      !h.end ||
      h.s !== legS(leg, leg.sections[j]!.toCm) - HEAD_STOP_BACK_CM
    )
      throw new Error(`railway: leg ${leg.id}'s heads`);
  }
  const dest = halts[leg.railheadHalt + last];
  if (
    halts[leg.railheadHalt - 1]?.s !== legStartS(leg) ||
    dest?.leg?.slot !== k ||
    dest.leg.section !== last ||
    dest.heads ||
    !dest.end ||
    dest.s !== destinationMark(leg.row, legS(leg, leg.sections[last]!.toCm))
  )
    throw new Error(`railway: leg ${leg.id}'s ends`);
});
