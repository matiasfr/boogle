import { QUARRY_LOADER, line2World, line2Y, sidingOffset } from '../../src/entities/railway/line2-path.ts';
import { QUARRY_SIDING, TRAIN_EXTENT } from '../../src/sim/railway-lines.ts';
import { H } from '../../src/place/terrain.ts';

export function checkQuarrySiding() {
  const q = QUARRY_SIDING;
  const issues: string[] = [];
  if (q.stand - TRAIN_EXTENT.behindCm < q.clearLow || q.stand + TRAIN_EXTENT.aheadCm > q.clearHigh)
    issues.push('train fouls the turnout at its stand');
  const p = { x: 0, z: 0 };
  for (let s = q.exit / 100; s <= q.entry / 100; s++) {
    line2World(s, -4 + sidingOffset(s), p);
    if (Math.abs(H(p.x, p.z) - line2Y(s)) > 0.8) issues.push(`formation grade at ${s} m`);
  }
  // Walk from the back of the platform to the pile along the outside of the formation.
  let previous: number | undefined;
  for (let s = 174; s <= 235; s++) {
    line2World(s, -12.5, p);
    const y = H(p.x, p.z);
    if (previous !== undefined && Math.abs(y - previous) > 0.6) issues.push(`walk at ${s} m`);
    previous = y;
  }
  const pile = QUARRY_LOADER;
  for (const x of [pile.x - pile.w / 2, pile.x, pile.x + pile.w / 2])
    for (const z of [pile.z - pile.d / 2, pile.z, pile.z + pile.d / 2]) {
      if (Math.abs(pile.top - H(x, z)) > pile.h) issues.push(`pile plinth at ${x}, ${z}`);
    }
  return { name: 'Quarry siding', issues, failures: issues.length };
}
