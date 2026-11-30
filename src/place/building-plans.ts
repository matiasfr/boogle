// Shared construction plans with explicit ground height, no world or game lifecycle.
import * as THREE from 'three/webgpu';
import { boxAt, place, type Box } from '../render/box-plan.ts';
import { FOOTING_H, SHED_TOP, YARD, shedCentre, shedPosts, yardHulls } from './yard-shape.ts';
// ---------------------------------------------------------------- the plan of a building
export type Hull = { dx: number; dy: number; dz: number; hx: number; hy: number; hz: number; room?: boolean };
export type Plan = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  scaffold: Box[];
  pieces: Box[];
  FRAME: number; // pieces[0..FRAME) are the frame, up to WALLS the walls, up to ROOFED the roof, the rest the chimney or top
  WALLS: number;
  ROOFED: number;
  hulls: Hull[];
  /** What you're moved out of if it goes up around you, when that isn't `hulls[0]` (a hollow building's whole footprint). */
  keepOut?: Hull;
  poles: Hull[]; // the scaffold's corner poles and walkway: solid while they stand
  hw: number;
  hd: number;
  smoke: { x: number; y: number; z: number } | null;
  top: { x: number; y: number; z: number };
};
type Parter = (
  dx: number,
  dy: number,
  dz: number,
  w: number,
  h: number,
  d: number,
  color: string,
  tilt?: THREE.Euler,
) => Box;
function parter(x: number, y: number, z: number, yaw: number, palette?: Box['palette']): Parter {
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  return (dx, dy, dz, w, h, d, color, tilt) => {
    const b = boxAt(x + dx * cos + dz * sin, y, z - dx * sin + dz * cos, place(0, dy, 0, w, h, d, yaw, tilt), color);
    b.y = y;
    b.palette = palette;
    return b;
  };
}
const POLE = '#c9a86a',
  PLANK = '#a9824f';
function poles(part: Parter, w: number, d: number, top: number, every: number) {
  const out: Box[] = [];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) out.push(part((sx * (w + 1.4)) / 2, 0, (sz * (d + 1.4)) / 2, 0.22, top, 0.22, POLE));
  for (let y = every; y < top - 0.5; y += every)
    for (const s of [-1, 1]) {
      out.push(part(0, y, (s * (d + 1.4)) / 2, w + 1.6, 0.14, 0.14, POLE));
      out.push(part((s * (w + 1.4)) / 2, y, 0, 0.14, 0.14, d + 1.6, POLE));
    }
  // A walkway along the front, where the little guys hammer.
  out.push(part(0, every + 0.14, (d + 1.4) / 2, w + 1.4, 0.08, 0.7, PLANK));
  for (const box of out) box.palette = 'timber';
  return out;
}
/** The solid part of `poles`. */
function poleHulls(w: number, d: number, top: number, every: number): Hull[] {
  const out: Hull[] = [];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      out.push({ dx: (sx * (w + 1.4)) / 2, dy: top / 2, dz: (sz * (d + 1.4)) / 2, hx: 0.13, hy: top / 2, hz: 0.13 });
  out.push({ dx: 0, dy: every + 0.18, dz: (d + 1.4) / 2, hx: (w + 1.4) / 2, hy: 0.06, hz: 0.35 });
  return out;
}
export type HouseSpec = {
  x: number;
  z: number;
  yaw?: number;
  w: number;
  d: number;
  high: number; // to the wall tops
  rise: number;
  wall: string;
  post: string;
  roof: string;
  /** Authored Local surface roles; tinted walls can deliberately remain outside the palette study. */
  wallPalette?: Box['palette'];
  postPalette?: Box['palette'];
  /** A gap in the +z wall. */
  westDoor?: { z: number; w: number; rows: number };
  door?: { w: number; rows: number; x?: number };
  /** The forge's stands open. */
  closed?: boolean;
  windows?: string;
  chimney?: { dx: number; dz: number; n: number; a: string; b: string };
  rowH?: number;
  poleTop?: number;
  /** How high its slab stands; a building you walk into has a low one. */
  floor?: number;
};
const FLOOR = 0.5;
/** The forge's build, for any house: a frame, walls by rows, a roof by boards, then a chimney, in that order. */
export function housePlan(s: HouseSpec, ground: number): Plan {
  const { x, z, w, d, high, rise, wall, post, roof } = s;
  const floor = s.floor ?? FLOOR;
  const yaw = s.yaw ?? 0,
    y = ground,
    part = parter(x, y, z, yaw, s.postPalette ?? 'timber'),
    wallPart = parter(x, y, z, yaw, s.wallPalette),
    roofPart = parter(x, y, z, yaw, 'roofs'),
    stonePart = parter(x, y, z, yaw, 'stone'),
    detailPart = parter(x, y, z, yaw),
    timberPart = parter(x, y, z, yaw, 'timber');
  const pieces: Box[] = [];
  const postsZ = Math.max(1, Math.round(w / 5)),
    postsX = Math.max(1, Math.round(d / 4));
  for (let k = 0; k <= postsZ; k++) {
    const px = -w / 2 + (k * w) / postsZ;
    pieces.push(part(px, floor, -d / 2, 0.42, high - floor, 0.42, post));
    if (!s.door || Math.abs(px - (s.door.x ?? 0)) > s.door.w / 2)
      pieces.push(part(px, floor, d / 2, 0.42, high - floor, 0.42, post));
  }
  if (s.door)
    for (const sx of [-1, 1])
      pieces.push(part((s.door.x ?? 0) + (sx * s.door.w) / 2 + sx * 0.2, floor, d / 2, 0.42, high - floor, 0.42, post));
  for (let k = 1; k < postsX; k++)
    for (const sx of [-1, 1]) {
      const pz = -d / 2 + (k * d) / postsX;
      if (sx > 0 || !s.westDoor || Math.abs(pz - s.westDoor.z) > s.westDoor.w / 2)
        pieces.push(part((sx * w) / 2, floor, pz, 0.42, high - floor, 0.42, post));
    }
  if (s.westDoor)
    for (const side of [-1, 1])
      pieces.push(part(-w / 2, floor, s.westDoor.z + side * (s.westDoor.w / 2 + 0.2), 0.42, high - floor, 0.42, post));
  for (const sz of [-1, 1]) pieces.push(part(0, high, (sz * d) / 2, w + 0.5, 0.36, 0.42, post));
  for (const sx of [-1, 1]) pieces.push(part((sx * w) / 2, high, 0, 0.42, 0.36, d - 0.42, post));
  const FRAME = pieces.length;
  // Walls, a row at a time, going round.
  const rowH = s.rowH ?? 0.82,
    rows = Math.round((high - floor) / rowH),
    h = (high - floor) / rows;
  const boardsW = Math.max(2, Math.round(w / 2.5)),
    boardsD = Math.max(1, Math.round(d / 4));
  for (let row = 0; row < rows; row++) {
    const yy = floor + row * h;
    const off = s.floor === undefined ? (row % 2) * 0.3 : 0; // courses overlap, so it reads as built; a room has to be shut
    for (let k = 0; k < boardsW; k++) {
      const bw = w / boardsW;
      const left = -w / 2 + k * bw + (k === 0 ? 0 : off);
      const right = -w / 2 + (k + 1) * bw + (k + 1 === boardsW ? 0 : off);
      pieces.push(wallPart((left + right) / 2, yy, -d / 2, right - left, h, 0.18, wall));
    }
    for (let k = 0; k < boardsD; k++) {
      const bd = d / boardsD;
      for (const sx of [-1, 1]) {
        let start = -d / 2 + k * bd;
        const end = start + bd;
        if (sx < 0 && s.westDoor && row < s.westDoor.rows) {
          const left = s.westDoor.z - s.westDoor.w / 2,
            right = left + s.westDoor.w;
          if (start < left)
            pieces.push(
              wallPart(-w / 2, yy, (start + Math.min(left, end)) / 2, 0.18, h, Math.min(left, end) - start, wall),
            );
          start = Math.max(start, right);
        }
        if (end > start) pieces.push(wallPart((sx * w) / 2, yy, (start + end) / 2, 0.18, h, end - start, wall));
      }
    }
    const gap = s.door && row < s.door.rows ? s.door.w : 0;
    if (gap) {
      for (const sx of [-1, 1]) {
        const edge = (s.door?.x ?? 0) + (sx * gap) / 2;
        const side = w / 2 - sx * edge;
        pieces.push(wallPart(edge + (sx * side) / 2, yy, d / 2, side, h, 0.18, wall));
      }
    } else
      for (let k = 0; k < boardsW; k++) {
        const bw = w / boardsW;
        pieces.push(wallPart(-w / 2 + (k + 0.5) * bw, yy, d / 2, bw, h, 0.18, wall));
      }
  }
  if (s.windows) {
    const wy = floor + (high - floor) * 0.42;
    for (const sx of [-1, 1]) {
      pieces.push(detailPart(sx * (w / 2 + 0.04), wy, 0, 0.14, 1, Math.min(1.3, d * 0.3), s.windows));
      pieces.push(part(sx * (w / 2 + 0.08), wy - 0.08, 0, 0.14, 0.08, Math.min(1.6, d * 0.34), post));
      if (w > 5) {
        pieces.push(detailPart(sx * w * 0.27, wy, d / 2 + 0.04, 1.1, 1, 0.14, s.windows));
        pieces.push(part(sx * w * 0.27, wy - 0.08, d / 2 + 0.08, 1.4, 0.08, 0.14, post));
      }
    }
  }
  if (s.door && s.closed !== false)
    pieces.push(timberPart(s.door.x ?? 0, floor, d / 2 - 0.02, s.door.w, s.door.rows * h, 0.1, '#5c3a20'));
  const WALLS = pieces.length;
  // Gable ends, then boards up each slope, then the ridge.
  const eave = d / 2 + 0.5,
    slope = Math.hypot(rise, eave),
    tilt = Math.atan2(rise, eave);
  // The roof's base plane is high + .36 + rise - abs(z) * rise / eave.
  // Start under the beam and tuck .01 into the roof, below its .16 thickness.
  // Keep three pieces per end and the existing roof-phase indices for construction/cutaways.
  // Cover the .42-deep eave beams, not just the wall centre lines; otherwise an
  // oblique view can see past the gable's vertical edge into the building.
  const gableDepth = d + 0.43,
    gableRise = (rise * gableDepth) / (2 * eave),
    shoulder = high + 0.36 + rise - gableRise + 0.01;
  for (const sx of [-1, 1]) {
    pieces.push(wallPart((sx * w) / 2, high + 0.3, 0, 0.16, shoulder - high - 0.3, gableDepth, wall));
    for (let k = 0; k < 2; k++) {
      const b = wallPart(
        (sx * w) / 2,
        shoulder + (k * gableRise) / 2,
        0,
        0.16,
        gableRise / 2,
        gableDepth * (1 - k / 2),
        wall,
      );
      b.taper = k === 0 ? 0.5 : 1;
      pieces.push(b);
    }
  }
  const boards = Math.max(3, Math.round((w + 0.8) / 1.7));
  for (let k = 0; k < boards; k++) {
    const dx = -w / 2 - 0.4 + ((k + 0.5) * (w + 0.8)) / boards;
    for (const sz of [-1, 1])
      pieces.push(
        roofPart(
          dx,
          high + 0.36 + rise / 2,
          (sz * eave) / 2,
          (w + 0.8) / boards,
          0.16,
          slope,
          roof,
          new THREE.Euler(sz * tilt, 0, 0),
        ),
      );
  }
  pieces.push(part(0, high + 0.3 + rise, 0, w + 1, 0.26, 0.44, post));
  const ROOFED = pieces.length;
  let smoke: Plan['smoke'] = null;
  if (s.chimney) {
    const c = s.chimney;
    const start = Math.max(floor, high - 1.4);
    for (let k = 0; k < c.n; k++) pieces.push(detailPart(c.dx, start + k, c.dz, 1.15, 1, 1.15, k % 2 ? c.a : c.b));
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw);
    smoke = { x: x + c.dx * cos + c.dz * sin, y: y + start + c.n, z: z - c.dx * sin + c.dz * cos };
  }
  return {
    x,
    y,
    z,
    yaw,
    scaffold: [
      stonePart(0, -1, 0, w + 1.6, floor + 1, d + 1.6, '#b2ad9f'),
      ...poles(part, w, d, s.poleTop ?? high + rise + 0.8, 1.8),
    ],
    pieces,
    FRAME,
    WALLS,
    ROOFED,
    hulls: [
      { dx: 0, dy: high / 2, dz: 0, hx: w / 2 + 0.1, hy: high / 2, hz: d / 2 + 0.1 },
      { dx: 0, dy: high + rise * 0.3, dz: 0, hx: w / 2, hy: rise * 0.3, hz: (d / 2) * 0.7 },
      { dx: 0, dy: floor / 2, dz: 0, hx: w / 2 + 0.8, hy: floor / 2, hz: d / 2 + 0.8 },
    ],
    poles: poleHulls(w, d, s.poleTop ?? high + rise + 0.8, 1.8),
    hw: w / 2 + 0.8,
    hd: d / 2 + 0.8,
    smoke,
    top: { x, y: y + high + rise, z },
  };
}
export type TowerSpec = {
  x: number;
  z: number;
  w: number;
  high: number;
  course: number;
  a: string;
  b: string;
  palette?: Box['palette'];
  /** Stacked on top: each a block `w` wide and `h` high. */
  tops: { w: number; h: number; color: string; palette?: Box['palette'] }[];
};
/** A landmark: posts in lengths, courses going round, then what crowns it. */
export function towerPlan(s: TowerSpec, ground: number): Plan {
  const { x, z, w, high, course, a, b } = s;
  const y = ground,
    part = parter(x, y, z, 0, s.palette);
  const pieces: Box[] = [];
  const lengths = Math.ceil(high / 6);
  for (let k = 0; k < lengths; k++)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        pieces.push(part((sx * w) / 2, FLOOR + k * 6, (sz * w) / 2, 0.5, Math.min(6, high - FLOOR - k * 6), 0.5, b));
  const FRAME = pieces.length;
  const rows = Math.round((high - FLOOR) / course);
  for (let row = 0; row < rows; row++) {
    const yy = FLOOR + row * course,
      c = row % 2 ? a : b;
    pieces.push(part(0, yy, -w / 2, w + 0.2, course, 0.3, c));
    pieces.push(part(w / 2, yy, 0, 0.3, course, w + 0.2, c));
    pieces.push(part(0, yy, w / 2, w + 0.2, course, 0.3, c));
    pieces.push(part(-w / 2, yy, 0, 0.3, course, w + 0.2, c));
  }
  const WALLS = pieces.length;
  let yy = high;
  for (const t of s.tops) {
    const box = part(0, yy, 0, t.w, t.h, t.w, t.color);
    box.palette = t.palette;
    pieces.push(box);
    yy += t.h;
  }
  return {
    x,
    y,
    z,
    yaw: 0,
    scaffold: [
      parter(x, y, z, 0, 'stone')(0, -1, 0, w + 2.4, FLOOR + 1, w + 2.4, '#b2ad9f'),
      ...poles(part, w, w, high + 2, 2.6),
    ],
    pieces,
    FRAME,
    WALLS,
    ROOFED: pieces.length,
    hulls: [{ dx: 0, dy: yy / 2, dz: 0, hx: w / 2 + 0.2, hy: yy / 2, hz: w / 2 + 0.2 }],
    poles: poleHulls(w, w, high + 2, 2.6),
    hw: w / 2 + 1,
    hd: w / 2 + 1,
    smoke: null,
    top: { x, y: y + yy, z },
  };
}
export type BlockSpec = {
  x: number;
  z: number;
  y?: number;
  yaw?: number;
  w: number;
  h: number;
  d: number;
  color: string;
  palette?: Box['palette'];
};
/** Something plain and solid that drops in whole, in a few pieces: a log stack, a quarry face, a kiln's stack. */
export function blockPlan(s: BlockSpec, ground: number, lifts = 1, top?: string): Plan {
  const yaw = s.yaw ?? 0,
    y = ground,
    part = parter(s.x, y, s.z, yaw, s.palette);
  const pieces: Box[] = [];
  const rowH = s.h / lifts,
    y0 = s.y ?? 0;
  for (let k = 0; k < lifts; k++) pieces.push(part(0, y0 + k * rowH, 0, s.w, rowH, s.d, s.color));
  if (top) pieces.push(parter(s.x, y, s.z, yaw)(0, y0 + s.h, 0, s.w + 0.6, 0.5, s.d + 0.6, top));
  return {
    x: s.x,
    y,
    z: s.z,
    yaw,
    scaffold: [],
    pieces,
    FRAME: 0,
    WALLS: pieces.length,
    ROOFED: pieces.length,
    hulls: [{ dx: 0, dy: y0 + s.h / 2, dz: 0, hx: s.w / 2, hy: s.h / 2, hz: s.d / 2 }],
    poles: [],
    hw: s.w / 2 + 0.4,
    hd: s.d / 2 + 0.4,
    smoke: null,
    top: { x: s.x, y: y + y0 + s.h, z: s.z },
  };
}
/** The Round's loader yard (yard-shape.ts): a frame of posts and beams, the shed's back wall by rows, a flat board
 * roof, then its timber stack and the footings, the house's beat with no door, window or chimney. */
export function yardPlan(s: { x: number; z: number; yaw: number }, ground: number): Plan {
  const { x, z, yaw } = s,
    y = ground,
    { shed, floor, stack, footing } = YARD,
    post = '#7f5630',
    timber = parter(x, y, z, yaw, 'timber'),
    roofPart = parter(x, y, z, yaw, 'roofs'),
    stonePart = parter(x, y, z, yaw, 'stone'),
    iron = parter(x, y, z, yaw);
  const width = shed.x1 - shed.x0,
    depth = shed.z1 - shed.z0,
    { x: cx, z: cz } = shedCentre;
  const pieces: Box[] = [];
  for (const [px, pz] of shedPosts()) pieces.push(timber(px, floor, pz, shed.post, shed.high - floor, shed.post, post));
  for (const px of [shed.x0, shed.x1])
    pieces.push(timber(px, shed.high, cz, shed.post, shed.beam, depth + shed.post, post));
  for (const pz of [shed.z0, shed.z1])
    pieces.push(timber(cx, shed.high, pz, width + shed.post, shed.beam, shed.post, post));
  const FRAME = pieces.length;
  const rows = 4,
    h = (shed.high - floor) / rows;
  for (let row = 0; row < rows; row++)
    for (const side of [-1, 1])
      pieces.push(timber(cx + (side * width) / 4, floor + row * h, shed.z0, width / 2, h, 0.18, PLANK));
  const WALLS = pieces.length;
  const boards = 4,
    roofD = depth + 2 * shed.eave;
  for (let k = 0; k < boards; k++)
    pieces.push(
      roofPart(
        cx,
        shed.high + shed.beam,
        cz - roofD / 2 + ((k + 0.5) * roofD) / boards,
        width + 2 * shed.eave,
        shed.board,
        roofD / boards + 0.02,
        k % 2 ? '#8a5a3a' : '#94603e',
      ),
    );
  const ROOFED = pieces.length;
  for (let k = 0; k < 3; k++)
    pieces.push(timber(stack.dx, floor + (k * stack.h) / 3, stack.dz, stack.w, stack.h / 3, stack.d, '#ab6b34'));
  for (const [fx, layer, fz] of YARD.footings) {
    const base = floor + layer * FOOTING_H;
    pieces.push(stonePart(fx, base, fz, footing.w, footing.body, footing.w, '#d6cfbf'));
    pieces.push(iron(fx, base + 0.24, fz, footing.w + 0.02, 0.08, footing.w + 0.02, '#494d4e'));
    for (const side of [-1, 1])
      pieces.push(stonePart(fx + side * 0.27, base + footing.body, fz, 0.26, footing.shoulder, footing.w, '#d6cfbf'));
  }
  const top = SHED_TOP,
    poleTop = top + 0.8;
  return {
    x,
    y,
    z,
    yaw,
    scaffold: [
      stonePart(0, -1, 0, YARD.w + 1.6, floor + 1, YARD.d + 1.6, '#b2ad9f'),
      ...poles(timber, YARD.w, YARD.d, poleTop, 1.8),
    ],
    pieces,
    FRAME,
    WALLS,
    ROOFED,
    hulls: yardHulls(),
    // Open sides: a shed going up round you moves you off the whole plot, like an open room shell.
    keepOut: { dx: 0, dy: top / 2, dz: 0, hx: YARD.w / 2 + 0.1, hy: top / 2, hz: YARD.d / 2 + 0.1 },
    poles: poleHulls(YARD.w, YARD.d, poleTop, 1.8),
    hw: YARD.w / 2 + 0.8,
    hd: YARD.d / 2 + 0.8,
    smoke: null,
    top: { x, y: y + YARD.jib.top, z },
  };
}
