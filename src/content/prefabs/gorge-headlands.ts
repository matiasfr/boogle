// Sections through the existing stack box, in units of its placement scale.
// The whole old rim remains ground. Below it, recessed beds separate the
// shoulders. At the north stair and the south portal the wall stays plumb.
import { definePrefab, type ColliderDef } from '../../prefab/types.ts';

type Section = readonly [along: number, recess: number, brow: number, crest?: number];
const north: Section[] = [
  [-0.5, 0, 0.12],
  [-0.43, 0.08, 0.04],
  [-0.32, 0.11, 0.02],
  [-0.23, 0.018, 0.24, 0.33],
  [-0.16, 0.008, 0.25, 0.26],
  [-0.08, 0.085, 0.08],
  [0, 0, 0.17],
  [0.185, 0, 0.18],
  [0.25, 0.095, 0.05],
  [0.33, 0.115, 0.02],
  [0.43, 0.008, 0.22, 0.24],
  [0.5, 0, 0.2],
];
const south: Section[] = [
  [-0.5, 0, 0.08],
  [-0.42, 0.03, 0.16],
  [-0.33, 0.105, 0.06],
  [-0.19, 0.09, 0.04],
  [-0.08, 0.004, 0.26, 0.34],
  [0, 0.008, 0.22, 0.29],
  [0.09, 0.084, 0.03],
  [0.17, 0, 0.2],
  [0.25, 0, 0.21],
  [0.34, 0.09, 0.02, 0.18],
  [0.45, 0.045, 0.1],
  [0.5, 0, 0.12],
];

function bank(side: number, sections: Section[]): ColliderDef {
  const vertices: number[] = [],
    indices: number[] = [];
  const face = side / 2;
  const triangle = (a: number, b: number, c: number) => indices.push(a, side > 0 ? b : c, side > 0 ? c : b);
  for (const [along, recess, brow, crest = 0] of sections) {
    const peak = Math.round(crest * 100);
    vertices.push(
      face,
      -0.5,
      along,
      (side * (500 - Math.round(recess * 1000))) / 1000,
      brow,
      along,
      (side * (250 + peak)) / 500,
      (40 + peak) / 100,
      along,
      (side * (1250 + peak)) / 2500,
      0.5,
      along,
      -face,
      0.5,
      along,
      -face,
      -0.5,
      along,
    );
  }
  for (let i = 0; i + 1 < sections.length; i++) {
    for (let edge = 0; edge < 6; edge++) {
      const a = i * 6 + edge,
        b = i * 6 + ((edge + 1) % 6);
      triangle(a, b, a + 6);
      triangle(a + 6, b, b + 6);
    }
  }
  for (const end of [0, (sections.length - 1) * 6]) {
    for (const [a, b, c] of [
      [0, 1, 5],
      [1, 4, 5],
      [1, 2, 4],
      [2, 3, 4],
    ] as const)
      triangle(end + a, end + (end ? b : c), end + (end ? c : b));
  }
  return { shape: 'trimesh', at: [0, 0, 0], vertices, indices };
}

export const prefabs = [
  definePrefab({ key: 'greybox.gorge-north', scope: 'place', visual: { none: true }, colliders: [bank(-1, north)] }),
  definePrefab({ key: 'greybox.gorge-south', scope: 'place', visual: { none: true }, colliders: [bank(1, south)] }),
];
