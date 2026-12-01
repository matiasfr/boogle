// Home's terminus station in greybox (docs/plans/home-station.md): the hall, the buffer stops, the
// apron, a kerb outline of the island (its deck drops in with the trains, as halts do: ./halts-view.ts), the stubs, the
// spur, the stall roads and, once line 2 has its first stretch, the cart's leg. The rotunda's bays and its table are
// the Roundhouse's (./roundhouse-view.ts, ./rotunda-view.ts). Its track that is not a line (the buffer stubs, the
// spur, a stall road for each bay and the cart's leg) is yard track in the lines' own pieces (./yard-track.ts). Local
// view over the station's data rows.
import type { OwnedView } from '../../render/owned-view.ts';
import type { RailwayAdapter } from '../../adapters/railway-session.ts';
import { line2Completed, line2Trains } from '../../sim/railway-queries-line2.ts';
import { drawWorksBoxes } from './works-box-view.ts';
import { box, type WorksBox, type WorksPoint } from './works-shape.ts';
import { createTill } from './till-view.ts';
import { worksFace } from './works-board.ts';
import { drawHallTimber, flagCourse } from './hall-timber-view.ts';

const STONE = '#c8c0b0',
  KERB = '#ddd6c6',
  BRICK = '#a6614a',
  POST = '#5c4530',
  RAIL = '#4c5058',
  BUFFER = '#a33a2c',
  BRASS = '#e6a33e',
  PLANK = '#b98a52';

export async function createHomeStation(adapter: RailwayAdapter, owner: OwnedView) {
  const [{ H }, layout, home, { addFoot }, { layHomeYard }, { ROTUNDA_KIT, bayFrame }, { junctions }] =
    await Promise.all([
      import('../../place/land.ts'),
      import('../../place/layout.ts'),
      import('../../place/home-station.ts'),
      import('../../place/sites.ts'),
      import('./home-yard.ts'),
      import('../../place/rotunda.ts'),
      import('../../place/junctions.ts'),
    ]);
  const world = (p: { x: number; z: number }): WorksPoint => ({ x: p.x + layout.ORIGIN.x, z: p.z });
  const ground = (p: WorksPoint) => H(p.x, p.z);
  const at = (a: number, c: number) => world(home.axisPoint(a, c));
  const yaw = home.HALL.yaw;
  const till = createTill(adapter, owner);
  /** Local x of a box turned `yaw`, in world: across the station axis (toward road 1). */
  const across = { x: Math.cos(yaw), z: -Math.sin(yaw) };
  const boxes: WorksBox[] = [];
  const add = (b: WorksBox, colour: `#${string}`, solid = false) => boxes.push({ ...b, colour, solid });
  const kerb: WorksBox[] = [];
  const highest = (pts: WorksPoint[]) => Math.max(...pts.map(ground));

  const railAt = (road: 0 | 1, s: number) =>
    layout.railY(road ? layout.LINES.east : layout.LINES.north, Math.max(0, s));
  // Yard track (the stubs, the spur, the stall roads and the cart's leg): the lines' sleepers, tie plates and rails
  // at their gauge and heights, laid from the station's data (./home-yard.ts).
  const yard = layHomeYard(H);

  // ---------------------------------------------------------------- the buffer stops
  for (const road of [0, 1] as const) {
    const p = world(home.roadAt(road, home.BUFFERS[road])),
      y = railAt(road, 0);
    const off = (x: number, ahead: number) => ({
      x: p.x + across.x * x + Math.sin(yaw) * ahead,
      z: p.z + across.z * x + Math.cos(yaw) * ahead,
    });
    const beamAt = off(0, 0.15);
    add(box(beamAt.x, y + 0.85, beamAt.z, 2.3, 0.45, 0.3, yaw), BUFFER, true);
    for (const x of [-0.75, 0.75]) {
      const post = off(x, -0.15);
      add(box(post.x, y + 0.5, post.z, 0.26, 1.15, 0.26, yaw), RAIL, true);
      const head = off(x * 0.8, 0.45);
      add(box(head.x, y + 0.85, head.z, 0.3, 0.3, 0.3, yaw), '#2f3131');
    }
  }

  let seatTargets: ReturnType<typeof worksFace>['seatTargets'];
  // ---------------------------------------------------------------- the hall: posts, low end walls, roof, on its floor
  {
    const { a, c, w, d, height, endWall, floor, posts } = home.HALL;
    const mid = at(a, c);
    const board = world(home.HALL_BOARD);
    const towardSquare = Math.atan2(layout.SPAWN.x - home.HALL_BOARD.x, layout.SPAWN.z - home.HALL_BOARD.z);
    worksFace(owner, { ...board, y: floor }, towardSquare, true);
    const south = home.SOUTH_POST;
    const facing = Math.atan2(layout.SPAWN.x - south.x, layout.SPAWN.z - south.z);
    seatTargets = worksFace(owner, { ...world(south), y: floor }, facing, true, [], true).seatTargets;
    add(box(mid.x, floor - 0.12, mid.z, w + 0.2, 0.24, d + 0.2, yaw), STONE, true);
    const row = (d + 0.2) / 3;
    for (let k = 0; k < 3; k++) flagCourse(boxes, at, a + (k - 1) * row, c, floor, w + 0.2, row, 5, k);
    // The way in from the square: the slab's top is 0.12 m over the highest ground under the hall, so over the sand
    // at the north bays its front stands a third of a metre up, more than a walking step. Stone treads across the
    // whole open front, wall to wall, each rise a walking step; toward the south end the ground rises to meet them.
    {
      const STEP = 0.115,
        TREAD = 0.4;
      const c0 = c - w / 2 + 0.3,
        c1 = c + w / 2 - 0.3,
        edge = a - d / 2 - 0.1;
      const low = Math.min(...[c0, (c0 + c1) / 2, c1].map((cc) => ground(at(edge - TREAD, cc))));
      const n = Math.ceil((floor - low) / STEP);
      for (let k = 1; k < n; k++) {
        const top = floor - (k * (floor - low)) / n,
          tread = at(edge - (k - 0.5) * TREAD, (c0 + c1) / 2);
        add(box(tread.x, top - 0.3, tread.z, c1 - c0, 0.6, TREAD, yaw), STONE, true);
        flagCourse(boxes, at, edge - (k - 0.5) * TREAD, c, top, c1 - c0, TREAD, 5, k);
      }
    }
    // The end walls stop at 2.4 m, with a stone coping; the roof stands on the posts, the corner ones included.
    // The north wall (toward the forge) is in two lengths round the goods door, behind road 1's buffer.
    const door = home.HALL.goodsDoor;
    // On the forge side the slab is three walking rises above the sand as well.
    // Keep the threshold between the door jambs; the buffer road stays clear.
    for (let k = 1; k <= 2; k++) {
      const tread = at((door.a0 + door.a1) / 2, c - w / 2 - 0.1 - (k - 0.5) * 0.4);
      add(box(tread.x, floor - 0.115 * k - 0.15, tread.z, 0.4, 0.3, door.a1 - door.a0, yaw), '#c69f74', true);
    }
    for (const j of [-1, 1]) {
      const spans: [number, number][] =
        j < 0
          ? [
              [a - d / 2, door.a0],
              [door.a1, a + d / 2],
            ]
          : [[a - d / 2, a + d / 2]];
      for (const [a0, a1] of spans) {
        // A length that ends at a corner stops 0.2 m short of it (the wall) or 0.1 m (the coping), as the whole wall did.
        const end = (v: number, inset: number) => (v === a - d / 2 ? v + inset : v === a + d / 2 ? v - inset : v);
        const wall0 = end(a0, 0.2),
          wall1 = end(a1, 0.2),
          cope0 = end(a0, 0.1),
          cope1 = end(a1, 0.1);
        const wall = at((wall0 + wall1) / 2, c + j * (w / 2 - 0.15)),
          cope = at((cope0 + cope1) / 2, c + j * (w / 2 - 0.15));
        add(box(wall.x, floor + endWall / 2, wall.z, 0.3, endWall, wall1 - wall0, yaw), BRICK, true);
        add(box(cope.x, floor + endWall + 0.06, cope.z, 0.42, 0.12, cope1 - cope0, yaw), STONE);
      }
    }
    for (const i of [-1, 1])
      for (const x of posts) {
        const post = at(a + i * (d / 2 - 0.2), c + x);
        add(box(post.x, floor + height / 2, post.z, 0.35, height, 0.35, yaw), POST, true);
        add(box(post.x, floor + 0.15, post.z, 0.46, 0.3, 0.46, yaw), '#b49775');
      }
    for (const i of [-1, 1]) {
      const fascia = at(a + i * (d / 2 - 0.1), c);
      add(box(fascia.x, floor + height - 0.25, fascia.z, w, 0.5, 0.2, yaw), POST);
    }
    drawHallTimber(owner, at);
    // The little guys walk round the hall (src/place/sites.ts).
    addFoot(mid.x, mid.z, yaw, w / 2, d / 2, owner);
  }

  // ---------------------------------------------------------------- the island: the apron and the kerb outline
  {
    const { buffers, apron } = home.ISLAND_A;
    const foot = home.KERB_FOOT;
    const half = home.ISLAND.width / 2,
      c = home.ISLAND_C;
    const pts = [at(buffers, c - half), at(buffers, c + half), at(apron, c - half), at(apron, c + half)];
    const top = highest(pts) + 0.1;
    const mid = at((buffers + apron) / 2, c);
    add(box(mid.x, top - 0.15, mid.z, home.ISLAND.width, 0.3, home.ISLAND.apron, yaw), STONE, true);
    const course = home.ISLAND.apron / 3;
    for (let k = 0; k < 3; k++)
      flagCourse(boxes, at, buffers + (k + 0.5) * course, c, top, home.ISLAND.width, course, 3, k);
    // The kerb, from the apron's end round the island's far end: a station waiting for its trains. Kept apart: it
    // goes when the trains come and the deck and ramps drop in on its footprint (`update`, below).
    const pieces = Math.ceil((foot - apron) / 4);
    for (const j of [-1, 1])
      for (let k = 0; k < pieces; k++) {
        const a0 = apron + ((foot - apron) * k) / pieces,
          a1 = apron + ((foot - apron) * (k + 1)) / pieces;
        const p = at((a0 + a1) / 2, c + j * (half - 0.15));
        // Inset the decoration 2 cm on each side of the later platform's footprint.
        kerb.push({ ...box(p.x, ground(p) + 0.1, p.z, 0.26, 0.24, a1 - a0 - 0.05, yaw), colour: KERB, solid: false });
      }
    const end = at(foot - 0.15, c);
    kerb.push({
      ...box(end.x, ground(end) + 0.1, end.z, home.ISLAND.width - 0.04, 0.24, 0.26, yaw),
      colour: KERB,
      solid: false,
    });
  }

  // ---------------------------------------------------------------- the board crossing over road 2
  // Planks along the road, level with the rail heads, with a gap at each rail for the wheels: the short way from the
  // island to the stall, drawn on the ground. No collider: a train runs through it and a player walks the rails anyway.
  {
    const { s, len, c0, c1 } = home.CROSSING;
    const a = s - home.ROAD2_S,
      top = railAt(1, s) + 0.22,
      rails = [home.ROAD_GAP - 0.5, home.ROAD_GAP + 0.5];
    const edges = [c0 + 0.05, rails[0]! - 0.09, rails[0]! + 0.09, rails[1]! - 0.09, rails[1]! + 0.09, c1];
    for (let k = 0; k < edges.length; k += 2) {
      // Each run of the crossing is planks about 0.3 m wide, a finger apart.
      const from = edges[k]!,
        to = edges[k + 1]!,
        n = Math.max(1, Math.round((to - from) / 0.3));
      for (let i = 0; i < n; i++) {
        const mid = at(a, from + ((to - from) * (i + 0.5)) / n);
        add(box(mid.x, top - 0.04, mid.z, (to - from) / n - 0.03, 0.08, len, yaw), PLANK);
      }
    }
    // A bright post at each far corner, so the crossing reads from the deck and from the stall.
    for (const da of [-len / 2, len / 2]) {
      const post = at(a + da, c1 + 0.12);
      add(box(post.x, ground(post) + 0.45, post.z, 0.14, 0.9, 0.14, yaw), BRASS);
    }
  }

  // ---------------------------------------------------------------- the spur and the stall roads
  // The points levers' boxes (src/place/junctions.ts `stand`); each lever's arm throws with its blades
  // (./turnout-blades.ts).
  const stands = new Map(junctions().map((j) => [j.id, j.stand!]));
  const stand = (id: string) => stands.get(id)!;
  const j1 = stand('J1');
  add(box(j1.x, ground(j1) + 0.18, j1.z, 0.5, 0.36, 0.79, yaw), POST, true);
  // Each bay's road is yard track (./home-yard.ts); the bays are the Roundhouse's to draw. The little guys walk round
  // the arc the rotunda stands in from arrival, built or a ruin (five bays: the site's second stage), by footprints.
  for (const bay of home.ROTUNDA_HOME.order.slice(0, home.ROTUNDA_HOME.stages[2])) {
    const f = bayFrame(home.ROTUNDA_HOME, bay),
      mid = world(f.centre);
    const wide = (ROTUNDA_KIT.doorR + ROTUNDA_KIT.depth / 2) * Math.sin((ROTUNDA_KIT.bayDeg * Math.PI) / 360);
    addFoot(mid.x, mid.z, f.yaw, wide, ROTUNDA_KIT.depth / 2, owner);
  }
  const statics = await drawWorksBoxes(owner, [...boxes, ...kerb]);
  statics.castShadow = true;

  // ---------------------------------------------------------------- the cart's leg, laid with line 2's first stretch
  // Its track is the yard's later part (./home-yard.ts); its two levers stand here.
  const yardTrack = await yard.draw(owner);
  const legMesh = await drawWorksBoxes(
    owner,
    [stand('J3'), stand('J2')].map((p): WorksBox => ({
      ...box(p.x, ground(p) + 0.18, p.z, 0.5, 0.36, 0.79, yaw),
      colour: POST,
      solid: false,
    })),
  );
  legMesh.castShadow = true;
  const legLaid = () => line2Completed(adapter.read.world()) >= 1;
  const showLeg = () => {
    const laid = legLaid();
    legMesh.visible = laid;
    yardTrack.showLater(laid);
  };
  // The island's kerb outline stands until the trains come: the deck and its ramps (./halts-view.ts) drop in on the
  // same footprint, the island's full width, so the kerb's faces shared the deck base's planes and fought along the
  // foot of the platform wall, and its end stood up through the ramps' feet. Its boxes are the batch's last.
  const update = () => {
    till.update();
    showLeg();
    statics.count = line2Trains(adapter.read.world()) ? boxes.length : boxes.length + kerb.length;
  };
  update();
  return { update, targets: () => [...till.targets(), ...seatTargets()] };
}
