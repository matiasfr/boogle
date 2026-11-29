// Shared High Gorge coordinates. All massing construction lives in content/levels/gorge.ts.
import { RAIL_GATES, RAIL_GRANTS } from '../../sim/railway-route.ts';

/** The split's frame (docs/world/map-prototypes.html, the `gorge` terrain line; world metres). */
const G0 = { x: -103, z: -1988 },
  A = { x: 0.8565, z: 0.5162 },
  C = { x: -0.5162, z: 0.8565 };
export const gorgeAt = (a: number, c: number, y = 0) => ({
  x: G0.x + A.x * a + C.x * c,
  y,
  z: G0.z + A.z * a + C.z * c,
});
/** The halt's deck: the platforms' top, 0.9 m over the 3.0 m rails. */
export const GORGE_DECK = 3.9;
export const SPLASH_PLANK = { root: 3, tip: 7.5, c: -25.5, width: 1.2, rise: 0.5 };
export const SPLASH_RINGS = [
  [11, -21],
  [16, -19],
  [22, -17],
] as const;
/** The rim (the stacks' top in the map). */
export const GORGE_RIM = 85;
const WALL = 45;
/** The stair (answer k): four flights of 38 m rising 20.3 m (the Ring ramps' 5.4 in 10), 3 m wide, in two strips side
 * by side on the north wall (c -45 to -42 and -42 to -39; odd flights against the wall, even flights outside them: stacked on one strip, a flight's
 * last metres ran under the next one's first with a metre of headroom), a 3 m landing at each turn. */
export const STAIR = { a0: 3, a1: 41, rise: 20.3, w: 3, inner: -WALL, flights: 4 } as const;
/** The stand-in town's pad, west of the gangway on the way to the stair. */
export const TOWN_PAD = { a0: -26, a1: -4, c0: -40, c1: -14 } as const;

const metres = (p: { x: number; y: number; z: number }) => ({ x: p.x / 100, y: p.y / 100, z: p.z / 100 });
/** The pickup post on the north rim and the incline's barrier behind the south platform (the catalog's points). */
export const PICK_AT = metres(RAIL_GRANTS[0]!.at),
  GATE_AT = metres(RAIL_GATES[0]!.at);
/** The incline's bore through the south stack (docs/plans/greybox-leg2.md, step 4; call 116): the `ns` row from the
 * split's wall (s 67) to the stack's east face (s 232), 8 m clear between its dark lining's walls (`half` either side
 * of the row, each `wall` thick), its floor's top at `floor` and its roof's underside at `roof` (the rail climbs from
 * about 3.2 m at the split's mouth to 4.0 m, so the roof is at least 7 m over it), each lining slab `slab` thick; an
 * unlaid bed fills it from the floor to just under the deck (0.15 m under the row's straight grade, so 0.045 to 0.17 m
 * under the smoothed rail: leg2.ts BORE_BED). content/levels/gorge.ts and leg2.ts split the
 * stack's hidden collider round it and line it; the horizon's mesh (sickle-backdrop/view.ts) is open at its two mouths. */
export const INCLINE_BORE = { half: 4, wall: 1, floor: 2.5, roof: 11, slab: 0.5 } as const;
