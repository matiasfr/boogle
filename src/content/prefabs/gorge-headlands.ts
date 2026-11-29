// Sections through the existing stack box, in units of its placement scale.
// The whole old rim remains ground. Below it, recessed beds separate the
// shoulders. At the north stair and the south portal the wall stays plumb.
import { definePrefab, type ColliderDef } from '../../prefab/types.ts';

// Coordinates are thousandths of the authored stack box along each local axis.
type Section = readonly [along: number, recess: number, brow: number, crest?: number];
const north: Section[] = [
  [-500, 0, 120],
  [-430, 80, 40],
  [-320, 110, 20],
  [-230, 18, 240, 330],
  [-160, 8, 250, 260],
  [-80, 85, 80],
  [0, 0, 170],
  [185, 0, 180],
  [250, 95, 50],
  [330, 115, 20],
  [430, 8, 220, 240],
  [500, 0, 200],
];
const south: Section[] = [
  [-500, 0, 80],
  [-420, 30, 160],
  [-330, 105, 60],
  [-190, 90, 40],
  [-80, 4, 260, 340],
  [0, 8, 220, 290],
  [90, 84, 30],
  [170, 0, 200],
  [250, 0, 210],
  [340, 90, 20, 180],
  [450, 45, 100],
  [500, 0, 120],
];

function bank(side: number, sections: Section[]): ColliderDef {
  const vertices: number[] = [],
    indices: number[] = [];
  const face = side * 500;
  const triangle = (a: number, b: number, c: number) => indices.push(a, side > 0 ? b : c, side > 0 ? c : b);
  const vertex = (x: number, y: number, z: number, divisor = 1) =>
    vertices.push(x / (1000 * divisor), y / 1000, z / 1000);
  for (const [i, [along, recess, brow, crest = 0]] of sections.entries()) {
    // Keep the entire raised ridge outside a returning player's capsule on the old rim.
    const margin = sections.slice(Math.max(0, i - 1), i + 2).some((s) => s[3]) ? 5 : 0;
    const lip = face + side * margin;
    vertex(face, -500, along);
    vertex(face - side * recess, brow, along);
    vertex(lip * 5 + side * crest, 460, along, 5);
    vertex(lip * 5 + side * crest, 490 + crest, along, 5);
    vertex(lip, 500, along);
    vertex(-face, 500, along);
    vertex(-face, -500, along);
  }
  for (let i = 0; i + 1 < sections.length; i++) {
    for (let edge = 0; edge < 7; edge++) {
      const a = i * 7 + edge,
        b = i * 7 + ((edge + 1) % 7);
      triangle(a, b, a + 7);
      triangle(a + 7, b, b + 7);
    }
  }
  for (const end of [0, (sections.length - 1) * 7]) {
    for (const [a, b, c] of [
      [0, 1, 6],
      [1, 5, 6],
      [1, 2, 5],
      [2, 3, 5],
      [3, 4, 5],
    ] as const)
      triangle(end + a, end + (end ? b : c), end + (end ? c : b));
  }
  return { shape: 'trimesh', at: [0, 0, 0], vertices, indices };
}

export const prefabs = [
  definePrefab({ key: 'greybox.gorge-north', scope: 'place', visual: { none: true }, colliders: [bank(-1, north)] }),
  definePrefab({ key: 'greybox.gorge-south', scope: 'place', visual: { none: true }, colliders: [bank(1, south)] }),
];
