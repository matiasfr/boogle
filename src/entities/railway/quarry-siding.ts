import type { OwnedView } from '../../render/owned-view.ts';
import { createBoxBatch } from './box-batch.ts';
import { line2World, line2Y, sidingOffset, QUARRY_LOADER } from './line2-path.ts';
import type { addStatic } from '../../place/land.ts';
import { QUARRY_SIDING } from '../../sim/railway-lines.ts';

const point = (s: number, lat: number) => {
  const p = line2World(s, lat, { x: 0, z: 0 });
  return { ...p, y: line2Y(s) };
};
export function quarrySiding(owner: OwnedView, solid: typeof addStatic) {
  const start = QUARRY_SIDING.exit / 100,
    end = QUARRY_SIDING.entry / 100;
  const rails = createBoxBatch(owner, 3 * Math.ceil((end - start) / 2) + 1);
  const blades = createBoxBatch(owner, 4);
  for (let s = start; s < end; s += 2) {
    const lat = -4 + sidingOffset(s),
      next = -4 + sidingOffset(s + 2);
    const a = point(s, lat),
      b = point(s + 2, next);
    rails.box(a.x, a.y - 0.13, a.z, 2.4, 0.18, 0.32, '#675447', Math.atan2(b.x - a.x, b.z - a.z));
    for (const gauge of [-0.71, 0.71])
      rails.between(point(s, lat + gauge), point(s + 2, next + gauge), 0.09, 0.13, '#777c80');
  }
  const p = QUARRY_LOADER;
  const centre = { x: p.x, y: p.top - p.h / 2, z: p.z };
  rails.box(p.x, centre.y, p.z, p.w, p.h, p.d, '#715744');
  let plinth: ReturnType<typeof addStatic> | null = null;
  rails.commit();
  let last = -1;
  return (visible: boolean, entering: boolean, leaving: boolean) => {
    rails.mesh.visible = blades.mesh.visible = visible;
    if (visible && !plinth)
      plinth = solid({ kind: 'box', hx: p.w / 2, hy: p.h / 2, hz: p.d / 2 }, centre, undefined, undefined, owner);
    if (!visible && plinth) {
      owner.removeBody(plinth);
      plinth = null;
    }
    const points = Number(entering) + 2 * Number(leaving);
    if (last === points) return;
    last = points;
    blades.begin();
    for (const [s, tip, diverging] of [
      [start, start + 6, leaving],
      [end, end - 6, entering],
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
