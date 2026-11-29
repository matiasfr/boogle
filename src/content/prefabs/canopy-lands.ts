import { definePrefab } from '../../prefab/types.ts';
import { CANOPY_CENTRES, CANOPY_TOPS, LAND_BASE, landPoints, type CanopyLand } from '../levels/leg3.ts';

import { landPrism } from '../../prefab/authoring.ts';

// Keep the toe behind the chalk kit and the full walkable rim. Between them, pull
// the cleft ends back towards the centre of their own star-shaped cap.
function landSolid(id: CanopyLand) {
  const ring = landPoints(id);
  const [cx, cz] = CANOPY_CENTRES[id];
  const mesh = landPrism(ring, CANOPY_TOPS[id], cx, cz, LAND_BASE);
  if (id === 'canopy-isle') return mesh;

  const n = ring.length;
  const brow = mesh.vertices.length / 3;
  for (const { x, z } of ring) {
    const distanceIntoEnd = id === 'wall-cn' ? z + 425 : -205 - z;
    const percent = Math.max(0, Math.min(9, Math.round(distanceIntoEnd / 8)));
    const inset = (v: number, centre: number) =>
      (Math.round(v * 100) * (100 - percent) + Math.round(centre * 100) * percent) / 10000;
    mesh.vertices.push(inset(x, cx), 76, inset(z, cz));
  }
  const toe = brow + n;
  for (const { x, z } of ring) mesh.vertices.push(x, 38, z);

  // Keep the full occupied rim and the cleft kit contacts. On the open-water
  // flanks two different brows roll away below that cap, over a recessed foot.
  const lip = toe + n;
  for (const [i, { x, z }] of ring.entries()) {
    const intoCleft = id === 'wall-cn' ? z + 425 : -205 - z;
    const sea = Math.max(0, Math.min(5, Math.floor(-intoCleft / 16)));
    const back = Math.max(0, Math.min(sea, Math.floor((25 - x + cx) / 15)));
    const inset = (v: number, centre: number, percent: number) =>
      (Math.round(v * 100) * (100 - percent) + Math.round(centre * 100) * percent) / 10000;
    if (back) {
      const shoulder = back + (id === 'wall-cs' ? 2 : 0);
      mesh.vertices[3 * (brow + i)] = inset(x, cx, shoulder);
      mesh.vertices[3 * (brow + i) + 2] = inset(z, cz, shoulder);
    }
    const cut = id === 'wall-cn' ? sea : Math.floor(1.4 * sea);
    mesh.vertices[3 * (n + i)] = inset(x, cx, cut);
    mesh.vertices[3 * (n + i) + 2] = inset(z, cz, cut);
    mesh.vertices.push(x, 15 + back, z);
  }

  // Retain each original cap triangle and wind each side like the original prism.
  const indices: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    indices.push(...mesh.indices.slice(i * 9, i * 9 + 3));
    for (const [upper, lower] of [
      [0, brow],
      [brow, toe],
      [toe, lip],
      [lip, n],
    ] as const)
      indices.push(upper + i, upper + j, lower + i, upper + j, lower + j, lower + i);
  }
  return { ...mesh, indices };
}

export const prefabs = [
  definePrefab({
    key: 'greybox.canopy-lands',
    visual: { none: true },
    // The horizon reads the two chalk meshes in this order.
    colliders: [landSolid('canopy-isle'), landSolid('wall-cn'), landSolid('wall-cs')],
    scope: 'place',
  }),
];
