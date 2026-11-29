import type { XZ } from './map-data.ts';

// Map coordinates of the east rim where the Quay ramp meets the 55 m top.
export const QUAY_RAMP_MOUTH: XZ[] = [
  [-989.12, 993.05],
  [-990.3, 993.92],
  [-989.62, 998.77],
  [-986.56, 998.34],
];

/** Cut only the rim above the final three metres of ramp. The tapered cheek
 * keeps the cap triangles visible from the land prism's centre. */
export function quayRampOutline(outline: XZ[]) {
  const lip = outline.findIndex(([x, z]) => Math.abs(x + 987.59) < 0.1 && Math.abs(z - 994.77) < 0.1);
  if (lip < 0) throw new Error('High Port ramp no longer meets its authored cliff edge');
  return outline.toSpliced(lip, 1, ...QUAY_RAMP_MOUTH);
}
