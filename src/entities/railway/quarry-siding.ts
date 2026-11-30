import type { OwnedView } from '../../render/owned-view.ts';
import { createBoxBatch } from './box-batch.ts';
import { line2World, line2Y, sidingOffset } from './line2-path.ts';
import { QUARRY_SIDING } from '../../sim/railway-lines.ts';

const point = (s: number, lat: number) => {
  const p = line2World(s, lat, { x: 0, z: 0 });
  return { ...p, y: line2Y(s) };
};
export function quarrySiding(owner: OwnedView) {
  const rails = createBoxBatch(owner, 108);
  const blades = createBoxBatch(owner, 4);
  const start = QUARRY_SIDING.exit / 100,
    end = QUARRY_SIDING.entry / 100;
  for (let s = start; s < end; s += 2) {
    const lat = -4 + sidingOffset(s),
      next = -4 + sidingOffset(s + 2);
    const a = point(s, lat),
      b = point(s + 2, next);
    rails.box(a.x, a.y - 0.13, a.z, 2.4, 0.18, 0.32, '#675447', Math.atan2(b.x - a.x, b.z - a.z));
    for (const gauge of [-0.71, 0.71])
      rails.between(point(s, lat + gauge), point(s + 2, next + gauge), 0.09, 0.13, '#777c80');
  }
  rails.box(1123, 24.56, -3.3, 4, 0.68, 2.4, '#715744');
  rails.commit();
  let last = -1;
  return (visible: boolean, diverging: boolean) => {
    rails.mesh.visible = blades.mesh.visible = visible;
    if (last === Number(diverging)) return;
    last = Number(diverging);
    blades.begin();
    for (const [s, tip] of [
      [start, start + 6],
      [end, end - 6],
    ] as const)
      for (const gauge of [-0.71, 0.71])
        blades.between(
          point(s, -4 + gauge),
          point(tip, -4 + gauge + (diverging ? sidingOffset(tip) : 0)),
          0.08,
          0.08,
          '#bcc0bf',
          0.08,
        );
    blades.commit();
  };
}
