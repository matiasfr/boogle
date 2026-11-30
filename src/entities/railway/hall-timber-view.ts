import { HALL } from '../../place/home-station.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { createBoxBatch } from './box-batch.ts';
import { box, type WorksBox, type WorksPoint } from './works-shape.ts';

type AxisPoint = (a: number, c: number) => WorksPoint;
const FLAGS = ['#c69f74', '#d5b68d', '#ceb08a', '#be9b78'] as const;

/** Broad individual stones seated into the existing continuous walking surface. */
export function flagCourse(
  boxes: WorksBox[],
  at: AxisPoint,
  a: number,
  c: number,
  top: number,
  width: number,
  depth: number,
  count: number,
  course: number,
) {
  const step = width / count;
  for (let i = 0; i < count; i++) {
    const p = at(a, c - width / 2 + (i + 0.5) * step);
    boxes.push({
      ...box(p.x, top - 0.025, p.z, step - 0.026, 0.08, depth - 0.024, HALL.yaw),
      colour: FLAGS[(i + course) % FLAGS.length]!,
      solid: false,
    });
  }
}

export function drawHallTimber(owner: OwnedView, at: AxisPoint) {
  const { a, c, d, w, floor, height, yaw, posts } = HALL;
  const batch = createBoxBatch(owner, 2 + 8 * posts.length);
  const half = d / 2 + 0.4,
    rise = 1.25,
    eave = floor + height;
  const pitch = Math.atan2(rise, half),
    slope = Math.hypot(half, rise);
  const timber = '#916439';
  const point = (offset: number, line: number, y: number) => ({ ...at(a + offset, c + line), y });
  for (const side of [-1, 1]) {
    // Position by the upper face: both upper edges meet exactly on the ridge line.
    const h = 0.18,
      angle = side * pitch;
    const p = point((side * half) / 2 - (h / 2) * Math.sin(angle), 0, eave + rise / 2 - (h / 2) * Math.cos(angle));
    batch.box(p.x, p.y, p.z, w + 0.8, h, slope, '#c4453a', yaw, angle);
    instantiate(
      'greybox.collider',
      {
        id: side < 0 ? 'home.roof-front' : 'home.roof-back',
        prefab: 'greybox.collider',
        pos: [p.x, p.y, p.z],
        scale: [w + 0.8, h, slope],
        rot: [yaw, angle, 0],
      },
      { owner, still: true },
    ).setEnabled(true);
  }
  for (const line of posts) {
    const tie = point(0, line, eave - 0.24);
    batch.box(tie.x, tie.y, tie.z, 0.28, 0.36, d - 0.18, timber, yaw);
    batch.box(tie.x, eave + 0.36, tie.z, 0.22, 1.04, 0.24, timber, yaw);
    for (const side of [-1, 1]) {
      batch.between(point(0, line, eave + rise - 0.32), point(side * half, line, eave - 0.32), 0.25, 0.27, timber);
      const knee = point(side * (d / 2 - 0.2), line, eave - 1.16);
      batch.between(knee, point(side * (d / 2 - 1.2), line, tie.y), 0.23, 0.22, '#aa794b');
      batch.box(knee.x, knee.y + 0.08, knee.z, 0.38, 0.08, 0.09, '#d9ae78', yaw);
    }
  }
  batch.commit();
  batch.mesh.computeBoundingSphere();
  batch.mesh.frustumCulled = true;
}
