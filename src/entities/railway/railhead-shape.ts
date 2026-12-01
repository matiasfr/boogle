// The railhead's numbers (ring-island-build1, R4b), pure: what stands where as the gap is footed, in metres out from the
// pier head (`u`, src/sim/railway-ring-layout.ts) and metres east of the down track (`lat`). No three.js, no rows: the
// view (./railhead-view.ts), the lookout's buoys and the tests read the same functions.
import { RING_BUOYS, RING_HEAD, RING_S_HEAD, RING_WALK, ringAt, ringDeckY } from '../../sim/railway-ring-layout.ts';
import type { RailPlatform } from '../../sim/railway-lines.ts';
import { HAUL, type RailheadHaul } from '../../sim/railway-ring-haul.ts';

/** Bents 7..13 (index 0..6) stand at u 140, 160 ... 260; bent index j carries the deck from u 120 + 20 j to 140 + 20 j. */
export const BENTS = 7;
export const bentU = (j: number) => 140 + 20 * j;
export const spanFrom = (j: number) => 120 + 20 * j;
export const spanTo = (j: number) => 140 + 20 * j;
/** Footings set (0..14) to railheads (0..7): a bent's second footing moves the railhead on. */
export const headOf = (set: number) => Math.max(0, Math.min(BENTS, Math.floor(set / 2)));
/** The railhead's end, metres out (RING_HEAD[k].u). */
export const headU = (k: number) => RING_HEAD[Math.max(0, Math.min(BENTS, k))]!.u / 100;
/** The formation (lat -5.8 to +1.8; centre -2) and the side platform and walkway east of it (lat +1.8 to +6.3). */
export const DECK = { lat0: -5.8, lat1: 1.8, mid: -2 } as const;
export const SIDE = { lat0: 1.8, lat1: 6.3 } as const;
/** The railhead platform: 25 m behind the end, 0.9 m over the deck. */
export const PLATFORM = { len: 25, up: 0.9 } as const;
export function deckProfile() {
  const hx = (SIDE.lat1 - SIDE.lat0) / 2,
    hz = PLATFORM.len / 2;
  const grade = 0.04,
    pitch = Math.atan(grade),
    hy = 0.05;
  const centre = grade * hz + hy + 0.01;
  return {
    spec: { hx, hz, top: 0.5 },
    surface: {
      kind: 'box' as const,
      hx,
      hy,
      hz: hz / Math.cos(pitch),
      offset: { x: 0, y: centre, z: 0 },
      rotation: { x: Math.sin(pitch / 2), y: 0, z: 0, w: Math.cos(pitch / 2) },
    },
    topAt: (_x: number, z: number) => centre + hy / Math.cos(pitch) - grade * z,
  };
}
/** How many bents' spans must be drawn now: from `moved + after`, every one the haul is heading for, stood and decked
 * at once. The bent and span animation runs from this tab's own receipt, which can be a second or more behind the
 * game clock the haul runs on; forcing them before the deck's 1 s told and travel means it never rolls onto a span this
 * tab has not drawn. */
export const spansDue = (a: RailheadHaul, clock: number) =>
  a.moved >= 0 && clock >= a.moved + HAUL.after ? Math.min(BENTS, a.set >> 1) : 0;
/** Where the platform stands with the railhead at `u`, and what is walkway behind it. */
export const platformSpan = (u: number) => [u - PLATFORM.len, u] as const;
export const walkwaySpan = (u: number) => [RING_WALK(0).u0 / 100, u] as const;
/** The platform's middle as the deck carries it, its end at `end` m: RING_HEAD[k].platform's place (12.5 m back, lat
 * +4.05, deck + 90 cm) at any u, so at a head it is RING_HEAD[k].platform exactly. Where the far crowd stands while the
 * trains' stop waits for the haul to settle (riders-view.ts; docs/plans/railhead-reroute.md, step 3). */
export function deckPlatform(end: number): RailPlatform {
  const u = Math.round(end * 100) - 1250;
  return { ...ringAt(u, 405), y: ringDeckY(u) + 90, reach: 1260 };
}
/** Fixtures along the railhead (metres out from the end, lat): the rack (RING_HEAD.rack), the jib's foot, the buffer's
 * face, and the stub's crossover (the up track eases onto the down track between merge - 20 and merge). */
export const RACK_BACK = 18,
  JIB_BACK = 3,
  BUFFER_BACK = 1.8,
  MERGE_BACK = (RING_S_HEAD + RING_HEAD[0]!.u - RING_HEAD[0]!.mergeCm) / 100,
  CROSS_LEN = 20;
export const crossoverSpan = (u: number) => [u - MERGE_BACK - CROSS_LEN, u - MERGE_BACK] as const;
/** Where the railhead view takes the two inner rails (the down track's west, the up track's east) over from Q7's deck
 * (ring-deck.ts): on its rail joint (3 m lengths from u 0) before the first head's crossover (u 64 to 84), so its
 * blades' cuts at the first three heads are this view's. */
export const INNER_FROM = Math.floor(crossoverSpan(headU(0))[0] / 3) * 3;
export function leanClock(clock: number, target: number, dt: number) {
  if (clock < 0 || Math.abs(target - clock) > 3) return target;
  return clock + dt * 10 + Math.max(-0.02, Math.min(0.02, (target - clock) * 0.05));
}
/** How far the drawn deck reaches with `stood` bents standing (0..7): Q7's deck ends at u 120. */
export const deckEnd = (stood: number) => (stood > 0 ? spanTo(stood - 1) : 120);
/** The farthest a train's nose stands at railhead k (RING_HEAD: 3.8 m short of the end) while the gap is open. */
export const noseU = (k: number) => headU(k) - 16 + 11.24;
/** The buoy line (call 16): buoy `i` (0..6) is lifted from the start, at a railhead, or on the rivet. */
export function buoyLifted(i: number, head: number, joined: boolean) {
  const b = RING_BUOYS[i]!;
  return 'start' in b ? true : 'head' in b ? head >= b.head : joined;
}
/** Bent 13's extras (the hook pile and pad, the take-off rail, the joint's west platform and its plank crossing) stand
 * once the thirteenth bent's deck is down. */
export const extrasOn = (stood: number) => stood >= BENTS;
