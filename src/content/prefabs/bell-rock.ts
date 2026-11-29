// Each section runs from the walkable rim to the brow, then to the submerged toe.
// The brow can tuck under an existing walkable rim. Both cut faces retreat inside the old
// vertical wall, so a swimmer in the previous cut remains in open water.
import { definePrefab, type ColliderDef } from '../../prefab/types.ts';

type Section = readonly [x: number, z: number, browX?: number, browHeight?: number, toeX?: number];
const west: Section[] = [
  [-65, -751],
  [-99, -757],
  [-142, -774],
  [-158, -806],
  [-183, -839],
  [-180, -874],
  [-141, -896],
  [-122, -930],
  [-87, -941],
  [-53, -949],
  [-57, -877],
  [-72, -877, -75, 12, -72],
  [-82, -871.9, -84, 12, -79],
  [-84, -856.6, -87, 13, -81],
  [-74, -851.5, -78, 12, -75],
  [-74.8, -841.3, -75.8, 13, -74.8],
  [-75.2, -836.2, -76.2, 13, -75.2],
  [-76, -826, -83, 10, -78],
  [-61, -825],
];
const east: Section[] = [
  [84, -850],
  [53, -820],
  [32, -796],
  [19, -756],
  [-33, -772],
  [-46, -766],
  [-43, -814.25, -33, 11, -38],
  [-41.8, -833.55, -40.8, 13, -41.8],
  [-41.2, -843.2, -40.2, 13, -41.2],
  [-40, -862.5, -28, 12, -33],
  [-38.8, -881.8, -34, 10, -37],
  [-34, -959],
  [-25, -962],
  [21, -948],
  [28, -902],
  [55, -880],
];

// Upward-facing triangles on the two concave walkable rims.
const westCap = [
  0, 18, 17, 2, 1, 0, 5, 4, 3, 8, 7, 6, 10, 9, 8, 15, 14, 13,
  2, 0, 17, 5, 3, 2, 10, 8, 6, 16, 15, 13, 2, 17, 16, 6, 5, 2,
  11, 10, 6, 2, 16, 13, 12, 11, 6, 2, 13, 12, 12, 6, 2,
];
const eastCap = [
  0, 15, 14, 4, 3, 2, 6, 5, 4, 9, 8, 7, 12, 11, 10, 14, 13, 12,
  1, 0, 14, 4, 2, 1, 7, 6, 4, 10, 9, 7, 14, 12, 10, 4, 1, 14,
  10, 7, 4, 4, 14, 10,
];

function bank(sections: Section[], cap: number[]): ColliderDef {
  const count = sections.length;
  const indices = [...cap];
  const vertices = [
    ...sections.flatMap(([x, z]) => [x, 14, z]),
    ...sections.flatMap(([x, z, brow = x, y = 9]) => [brow, y, z]),
    ...sections.flatMap(([x, z, , , toe = x]) => [toe, -10, z]),
  ];
  for (const start of [0, count]) {
    for (let i = 0; i < count; i++) {
      const a = start + i,
        b = start + ((i + 1) % count);
      indices.push(a, b, a + count, b, b + count, a + count);
    }
  }
  return { shape: 'trimesh', at: [0, 0, 0], vertices, indices };
}

export const prefabs = [
  definePrefab({
    key: 'greybox.bell-rock',
    visual: { none: true },
    scope: 'place',
    colliders: [bank(west, westCap), bank(east, eastCap)],
  }),
];
