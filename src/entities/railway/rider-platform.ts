import { LINE2_END_S, line2World, line2Y } from './line2-path.ts';
import { STACK_EAST, STACK_WEST } from '../route-greybox/stack-halts.ts';

/** Centre of the built 40 m High Gorge platform, in the halt view's centimetres. */
function gorgeDeck(lat: number) {
  const { x, z } = line2World(LINE2_END_S - 20, lat, { x: 0, z: 0 });
  return { x: x * 100, y: (line2Y(LINE2_END_S) + 0.9) * 100, z: z * 100 };
}

const eastDeck = gorgeDeck(STACK_EAST.lat);
const westDeck = gorgeDeck(STACK_WEST.lat);
export const gorgeRiderPlatform = (homeward: boolean) => (homeward ? westDeck : eastDeck);

export function riderQueuePoint(
  k: number,
  end: number,
  platform: { x: number; y: number; z: number },
  tangent: { ux: number; uz: number },
  point: { x: number; y: number; z: number; yaw: number },
) {
  const { ux, uz } = tangent,
    row = Math.floor(k / 6),
    along = -1.9 + (k % 6) * 0.85 + row * 0.12,
    across = (end ? -0.3 : 1.25) + row * (end ? 0.7 : -0.7),
    facing = end ? -1 : 1;
  point.x = platform.x / 100 + ux * along - uz * across;
  point.y = platform.y / 100;
  point.z = platform.z / 100 + uz * along + ux * across;
  point.yaw = Math.atan2(-uz * facing, ux * facing);
  return point;
}
