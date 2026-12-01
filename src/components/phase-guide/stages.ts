// Pure stage queries and drafted guide lines for Wave 1 station guides (docs/brainstorms/phase-guides.md).
// Reads accepted server rows (`ReadWorld`) only; no three.js, DOM or sim writes. Every new character line below is a
// draft for the owner's edit (docs/brainstorms/guide-lines-drafts.md; decision d-2026-11-26-placeholder-words-taken);
// Hooter keeps his existing lines from src/entities/ring-folk/lines.ts alongside drafted stage lines.
import { LINE2, RAIL_LINES } from '../../sim/railway-lines.ts';
import { legDone, tradeOpen } from '../../sim/railway-queries-route.ts';
import { RAIL_LEGS } from '../../sim/railway-route.ts';
import { aperture, line, shed, steel, works, type ReadWorld } from '../../sim/railway-rows.ts';
import { SEAM_THROAT } from '../../sim/railway-works.ts';
import { WORKS } from '../../sim/railway-works-layout.ts';
import { HOOTER } from '../../entities/ring-folk/lines.ts';

const STACK_LEG = RAIL_LEGS.findIndex((l) => l.id === 'stack');

export type GuideLines = {
  /** Lines cycled on Talk. */
  talk: readonly string[];
  /** Optional one-line approach bark (10 m, once per stage per page). */
  bark?: string;
  /** True when the guide's phase is finished or not yet active: no `…`, wave or bark, one idle remark on Talk. */
  idle?: boolean;
};

// ---------------------------------------------------------------- Quarry halt: the kiln hand
export type KilnHandStage = 'idle' | 'throat' | 'kiln' | 'footings' | 'pier';

/** Which stage the Quarry halt's kiln hand is in, from accepted state. */
export function kilnHandStage(w: ReadWorld): KilnHandStage {
  const wk = works(w);
  if (wk.breaker < 2) return 'idle';
  if (!(wk.seams & SEAM_THROAT)) return 'throat';
  if (wk.lit < 0) return 'kiln';
  if (shed(w).stall < WORKS.stall) return 'footings';
  if (wk.pierSet < WORKS.pier) return 'pier';
  return 'idle';
}

// Draft lines for the owner's edit (docs/brainstorms/guide-lines-drafts.md).
export const KILN_HAND_LINES: Record<KilnHandStage, GuideLines> = {
  throat: {
    bark: 'That throat seam up the cut wants the breaker!',
    talk: [
      'Follow the roller road up the cut and give that throat seam a whack with the breaker.',
      "Quarry rock's stubborn stuff. I knocked on it all morning and it never answered.",
    ],
  },
  kiln: {
    bark: "Kiln's cold! Check what's left — Home logs or bowl stone.",
    talk: [
      "The kiln takes logs from Home and stone from the bowl up the cut — fill what's left and watch it roar.",
      'Got a friend? One can haul logs from Home while the other mines the bowl.',
    ],
  },
  footings: {
    bark: "Grab a footing off the rack — Home's Roundhouse needs them!",
    talk: [
      'Footings roll down to the rack — shoulder them home one by one until the Roundhouse stall has both.',
      "Heavy, aren't they? Good concrete should feel like it's arguing with your shoes.",
    ],
  },
  pier: {
    talk: [
      'The Roundhouse wagon hauls footings out to the pier rack — from there, shoulder and set them on the pier.',
      "I'll keep the kiln humming. A warm kiln is a happy kiln, and my lunch stays toasty.",
    ],
  },
  idle: {
    idle: true,
    talk: ["Good day at the quarry. Dusty boots, quiet rocks, nothing rolling off that shouldn't be."],
  },
};

// ---------------------------------------------------------------- Home Roundhouse: the roundhouse hand
export type RoundhouseHandStage = 'idle' | 'stall' | 'cradle' | 'turn' | 'steel' | 'trade';

/** Whether any trade line is open for its Quick/Strong boiler trade at the Roundhouse. */
function anyTradeUnfitted(w: ReadWorld): boolean {
  for (let i = 0; i < RAIL_LINES.length; i++) {
    if (i === LINE2) continue;
    if (tradeOpen(w, i) && line(w, i).rev === 0) return true;
  }
  return false;
}

/** Which stage Home's roundhouse hand is in, from accepted state. */
export function roundhouseHandStage(w: ReadWorld): RoundhouseHandStage {
  const wk = works(w);
  const sh = shed(w);
  if (wk.lit >= 0 && sh.stall < WORKS.stall) return 'stall';
  if (sh.stall >= WORKS.stall && sh.cradleRails < WORKS.cradleRails) return 'cradle';
  if (sh.fitted >= 0 && sh.ready < 0) return 'turn';
  if (sh.steel > 0 && line(w, LINE2).boiler < 2) return 'steel';
  if (sh.steel > sh.spent && anyTradeUnfitted(w)) return 'trade';
  return 'idle';
}

// Draft lines for the owner's edit (docs/brainstorms/guide-lines-drafts.md).
export const ROUNDHOUSE_HAND_LINES: Record<RoundhouseHandStage, GuideLines> = {
  stall: {
    bark: 'Bring Quarry halt footings for the stall sockets!',
    talk: [
      'Once the slab seam is open, shoulder Quarry halt footings one by one until both stall sockets are full.',
      "That old stall's been napping for years. A couple of footings should wake it right up.",
    ],
  },
  cradle: {
    bark: 'The wagon cradle needs rails from the forge rack!',
    talk: [
      "Fetch rails from the forge rack and fit them into the wagon's cradle in the stall.",
      'Eight rails go in the cradle — two pairs of hands fill it in no time.',
    ],
  },
  turn: {
    bark: 'Turntable lined up? Use the garage post to roll the wagon out!',
    talk: [
      'Once the turntable bridge is turned, install the upgrade at the garage post to send the wagon onto line 2.',
      "Best toy in the yard, that turntable. Don't tell the engines — they think it's serious business.",
    ],
  },
  steel: {
    bark: "Steel's in the bay! Fit the electric engine at the garage post.",
    talk: [
      "Ring Island's steel is in the bay! Open the garage post and install the electric engine on line 2.",
      'Electric gives her proper legs. Hang onto your hat when line 2 gets going.',
    ],
  },
  trade: {
    talk: [
      'Bring a trade line onto the table at the garage post — you can fit it Quick or Strong.',
      'Quick likes to race, Strong likes to haul. I mostly just like polishing the brass.',
    ],
  },
  idle: {
    idle: true,
    talk: ['Roundhouse is humming along nicely. Give the turntable a pat if you pass it.'],
  },
};

// ---------------------------------------------------------------- Ring Island: Hooter (upgraded)
export type HooterStage = 'meet' | 'steel-feed' | 'steel-home' | 'high-gorge' | 'idle';

/** Which stage Hooter at Ring Island is in, from accepted state. */
export function hooterStage(w: ReadWorld): HooterStage {
  if (aperture(w).joined < 0) return 'meet';
  const st = steel(w);
  if (st.lit < 0) return 'steel-feed';
  if (line(w, LINE2).boiler < 2) return 'steel-home';
  if (!legDone(w, STACK_LEG)) return 'high-gorge';
  return 'idle';
}

// Draft stage lines for the owner's edit (docs/brainstorms/guide-lines-drafts.md); HOOTER lines stay untouched.
export const HOOTER_STAGE_LINES: Record<HooterStage, GuideLines> = {
  meet: {
    talk: ['Eyes up! Finish the crossing and strike the rivet to join the ring!', HOOTER[0]],
  },
  'steel-feed': {
    talk: ['Steel works is dark! Carry the kit from the yard into the shed to light it!', HOOTER[1]],
  },
  'steel-home': {
    talk: ["Steel's rolling! Line 2 carries it Home to the Roundhouse for the electric engine!", HOOTER[2]],
  },
  'high-gorge': {
    talk: [
      'Eyes up! The High Gorge line starts off the west platform — follow the railhead to the next frame!',
      HOOTER[0],
    ],
  },
  idle: {
    idle: true,
    talk: HOOTER,
  },
};
