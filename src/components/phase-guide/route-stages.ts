import type { ReadWorld } from '../../sim/railway-rows.ts';
import { WORKS_STEPS, type WorksSite } from '../../sim/railway-queries-room.ts';
import type { GuideLines } from './stages.ts';

// Drafted lines for the owner's edit (docs/brainstorms/alpha-words.md); none is The Boogler's.
const line = (text: string): GuideLines => ({ talk: [text] });
export const ROUTE_LINES = {
  pick: line('Climb the stair to the north rim — the powered pick is waiting up there.'),
  inclineGate: line('Take that powered pick to the south platform and open the incline barrier.'),
  incline: line('Grab kit from the rack and feed the incline railhead to lay the line to Bell Rock.'),
  seeds: line('Head down to Bell Rock’s lower deck and grab the crystal seeds.'),
  bay: line('Build the bay cut to Bell Rock from the rack and frame at Home’s West landing.'),
  bayRailhead: line('Take kit from the bay railhead’s rack and feed the frame to reach Bell Rock.'),
  canopyGate: line('Use the crystal seeds on the Canopy barrier here — or build the cave line from West landing first.'),
  canopyOnly: line('Cave line’s through! Use the crystal seeds to open the Canopy barrier right here.'),
  canopy: line('Carry kit to the bay line’s railhead and extend it out to Canopy Town.'),
  plug: line('Use the powered pick on the sea-cave plug at West landing to open the line to Port Quay.'),
  cave: line('Feed the sea-cave railhead from its rack to lay the line through to Port Quay.'),
  cloth: line('Grab the glider cloth beside the Canopy platform — you’ll want it soon.'),
  waitWall: line('The Notch frame opens once Port Quay’s White Wall line reaches High Gorge.'),
  notchGate: line('Take that glider cloth to the Canopy buffers and open the Notch barrier.'),
  notch: line('Feed the frame right here to drive the tunnel through to Lantern Notch.'),
  lantern: line('Pick up the lantern at Lantern Notch and bring its light back here to Bell Rock.'),
  causewayGate: line('Bring that lantern up to Bell Rock’s causeway barrier and open the way.'),
  causeway: line('Feed Bell Rock’s causeway frame to lay the last stretch out.'),
  otherBranch: line('Cave trains made the quay! Finish the Canopy branch from Bell Rock to open White Wall.'),
  wall: line('Feed the White Wall line from Port Quay and follow the railheads back toward High Gorge.'),
  deep: line('Use the crystal seeds on the deep span barrier out at the last White Wall railhead.'),
  lastSpan: line('Feed the final White Wall frame to close the ring back at High Gorge!'),
  closed: {
    ...line('White Wall’s through and the ring’s closed to High Gorge! Best harbour view on the whole line.'),
    idle: true,
  },
};
export type RouteArea = 'gorge' | 'bell' | 'west' | 'canopy' | 'quay';
export type RouteStage = keyof typeof ROUTE_LINES | 'idle';
const steps = new Map(WORKS_STEPS.map((step) => [step.site, step]));

/** The board supplies the room-wide step. At the fork each station can still help a party on its own branch. */
export function routeGuideStage(area: RouteArea, w: ReadWorld, site: WorksSite): RouteStage | null {
  const done = (s: WorksSite) => steps.get(s)!.done(w);
  switch (area) {
    case 'gorge':
      if (!done('stack-4')) return null;
      if (site === 'pick') return 'pick';
      if (site === 'incline-gate') return 'inclineGate';
      return site.startsWith('incline-') ? 'incline' : 'idle';
    case 'bell':
      if (!done('incline-2')) return null;
      if (site === 'seeds') return 'seeds';
      if (!done('bay-2')) return done('bay-1') ? 'bayRailhead' : 'bay';
      if (!done('canopy-gate')) return done('cave-3') ? 'canopyOnly' : 'canopyGate';
      if (!done('canopy-3')) return 'canopy';
      if (site === 'lantern') return 'lantern';
      if (site === 'causeway-gate') return 'causewayGate';
      return site === 'causeway-1' ? 'causeway' : 'idle';
    case 'west':
      if (!done('incline-2')) return null;
      if (!done('bay-2')) return done('bay-1') ? 'bayRailhead' : 'bay';
      if (!done('plug-gate')) return 'plug';
      return done('cave-3') ? 'idle' : 'cave';
    case 'canopy':
      if (!done('canopy-3')) return null;
      if (!done('cloth')) return 'cloth';
      if (!done('plug-gate')) return 'plug';
      if (!done('cave-3')) return 'cave';
      if (!done('wall-6')) return 'waitWall';
      if (site === 'notch-gate') return 'notchGate';
      return site === 'notch-1' ? 'notch' : 'idle';
    case 'quay':
      if (!done('cave-3')) return null;
      if (!done('canopy-3')) return 'otherBranch';
      if (done('wall-6')) return 'closed';
      if (!done('wall-5')) return 'wall';
      return done('deep-gate') ? 'lastSpan' : 'deep';
  }
}
