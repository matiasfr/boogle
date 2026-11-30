// The auto-paver stations of ?proto=place (Death Stranding's auto-pavers): an open frame with four amber posts and a log
// on its board, so it reads as a place something goes, and a short roller feeder toward the track. What you carry stacks
// in it piece by piece; when the frame has what it needs, those same logs roll into the machine's cradle
// (.look/previz/visible-materials/board.md, shots 1-3). Local.
import * as THREE from 'three/webgpu';
import { campFrameKnees } from './camp-stack-view.ts';
import { paintCampBillWear } from './camp-bill-wear.ts';
import { mountCampPennants } from './camp-pennants.ts';
import { fitInstanceBounds } from '../../render/instance-bounds.ts';
import { guardInstances } from '../../render/draw-count.ts';
import { material } from '../../render/materials.ts';
import { type Body } from '../../physics/engine.ts';
import { GROUP } from '../../physics/physics.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { flat } from '../../render/flat.ts';
import { GOLD_ROPE, createRope } from '../../render/gold-rope.ts';
import { paintTwoLines, signBoard, type SignBoard } from '../../render/sign-board.ts';
import { drawRewardGlyph, type RewardKind } from './reward-glyph.ts';
import { H, addStatic } from '../../place/land.ts';
import { LOOK, STEEL, addBlob, boxPaint, lookBox, paint, setBlob } from '../../place/look.ts';
import { dustRing } from '../../render/particle-effects.ts';
import { placeSound } from '../../render/place-sfx.ts';
import { reducedMotion } from '../../constants.ts';
import { packDrawn, packLoaded, packSolid, packStep, type PackState } from './frame-pack.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kitBatch, stationKit } from '../../place/look-kit.ts';
import { GOODS, noStock, type Goods, type Station, type Stock } from '../../place/layout.ts';
import { RAIL_SIZE, logStackMesh, setStackLog, stackSlot } from '../../place/pieces.ts';
import { addFoot } from '../../place/sites.ts';
import { CAMP_PAD } from '../../place/works-landing.ts';
import {
  FRAME_D,
  FRAME_W,
  PER_ROW,
  RAIL_OUT,
  SPAN,
  stationColliders,
  stationStockCollider,
  type FrameAt,
} from '../../place/spatial-station.ts';
export { frameBesideLine, type FrameAt } from '../../place/spatial-station.ts';

export type StationRun = ReturnType<typeof buildStation>;
/** A reward a bill board shows: `ready` once it waits to be claimed (reward-glyph.ts). */
export type RewardMark = { kind: RewardKind; ready: boolean };
/** Seconds a finished frame takes to fold away, and how far from its middle counts as on it (frame, feeder, bearers). */
const PACK_S = 1,
  /** After a load finds a stretch laid and clear: seconds a friend's avatar arriving on it still stands it up. */
  PACK_SETTLE_S = 3,
  PACK_CLEAR = Math.hypot(FRAME_D / 2 + SPAN + 0.6, FRAME_W / 2 + 0.6);
/** The bill's paint: ink on paper, like the village's boards (src/place/signs.ts). */
const BILL_LOOK = { ground: '#fff3d6', ink: '#2a1c10', rim: '#2a1c10' };
const stoneGeo = new THREE.DodecahedronGeometry(0.22, 0),
  stoneMat = material('stone');
stoneGeo.computeBoundingBox();
const stoneFoot = -stoneGeo.boundingBox!.min.y;
/** The bill's two lines; with marks, the title across the top and below it the marks side by side, each about twice
 * the title's height, with the count (if any) to their left (owner's review, 18 November: the stacked marks were too
 * small to read where a player reads the count). */
function paintMarked(b: Pick<SignBoard, 'g' | 'cw' | 'ch'>, big: string, small: string, marks: readonly RewardMark[]) {
  if (!marks.length) return paintTwoLines(b, big, small, BILL_LOOK);
  const { g, cw, ch } = b;
  g.clearRect(0, 0, cw, ch);
  g.fillStyle = BILL_LOOK.ground;
  g.fillRect(0, 0, cw, ch);
  g.strokeStyle = BILL_LOOK.rim;
  g.lineWidth = ch * 0.04;
  g.strokeRect(ch * 0.04, ch * 0.04, cw - ch * 0.08, ch - ch * 0.08);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = BILL_LOOK.ink;
  g.font = `900 ${ch * 0.28}px Figtree, system-ui, sans-serif`;
  g.fillText(big, cw / 2, ch * 0.22, cw * 0.88);
  // The marks' row: square cells as tall as the band below the title, from the right; the count fills what is left.
  const size = ch * 0.58,
    gap = ch * 0.04,
    row = ch * 0.66,
    inset = ch * 0.1,
    span = marks.length * size + (marks.length - 1) * gap;
  const left = small ? cw - inset - span : (cw - span) / 2;
  marks.forEach((m, k) => drawRewardGlyph(g, m.kind, left + size / 2 + k * (size + gap), row, size, m.ready));
  if (small) {
    g.font = `900 ${ch * 0.2}px Figtree, system-ui, sans-serif`;
    g.fillText(small, (inset + left - gap) / 2, row, left - gap - inset);
  }
}
/** Two saddles across the frame's top at its post pairs, in the frame's own space (+z along the line). */
function saddles(g: THREE.Group) {
  const wood = flat('#8a6236'),
    rope = flat(GOLD_ROPE, 0.7);
  const tied: THREE.Mesh[] = [];
  const loose: ReturnType<typeof createRope>[] = [];
  const ring = new THREE.TorusGeometry(0.34, 0.065, 6, 18);
  const a = new THREE.Vector3(),
    b = new THREE.Vector3();
  for (const sz of [-1, 1]) {
    const z = (sz * FRAME_W) / 2;
    const part = (w: number, h: number, d: number, px: number, py: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood);
      m.position.set(px, py, z);
      m.castShadow = true;
      g.add(m);
    };
    // A crossbar on the posts with two cheeks: a U the beam's underside (1.41 m) sits in.
    part(FRAME_D + 0.3, 0.2, 0.3, 0, 1.31);
    for (const sx of [-1, 1]) part(0.14, 0.34, 0.3, sx * 0.42, 1.55);
    for (const sx of [-1, 1]) {
      // A loose lashing hangs off each cheek, waiting.
      const r = createRope(g, rope, 6, 0.055);
      r.set(a.set(sx * 0.42, 1.72, z), b.set(sx * 0.7, 0.85, z + sz * 0.16), 0.08);
      loose.push(r);
    }
    const t = new THREE.Mesh(ring, rope);
    t.position.set(0, 1.7, z);
    t.castShadow = true;
    t.visible = false;
    g.add(t);
    tied.push(t);
  }
  return {
    tie(on: boolean) {
      for (const t of tied) t.visible = on;
      for (const r of loose) r.visible = !on;
    },
  };
}
/** Seconds the intake's gate takes to swing shut, and its plane just outside the walk-up board (frame space). */
const SHUT_S = 0.45,
  GATE_X = FRAME_D / 2 + 0.3;
/** One leaf of the intake's gate: a plank frame with an X brace, hinged at its post (the group's origin) and reaching
 * `-side` along the frame's width to the middle. Merged into one mesh. */
function gateLeaf(side: number, wood: THREE.Material) {
  const leaf = FRAME_W / 2 - 0.04,
    lo = 0.22,
    hi = 1.18,
    t = 0.08;
  const parts: THREE.BufferGeometry[] = [];
  const board = (h: number, d: number, y: number, z: number, tilt = 0) =>
    parts.push(new THREE.BoxGeometry(t, h, d).rotateX(tilt).translate(0, y, -side * z));
  board(0.14, leaf, lo, leaf / 2);
  board(0.14, leaf, hi, leaf / 2);
  board(hi - lo + 0.14, 0.12, (lo + hi) / 2, 0.06);
  board(hi - lo + 0.14, 0.12, (lo + hi) / 2, leaf - 0.06);
  const dz = leaf - 0.12,
    dy = hi - lo,
    tilt = Math.atan2(dy, dz);
  for (const sign of [-1, 1]) board(0.11, Math.hypot(dz, dy), (lo + hi) / 2, leaf / 2, sign * side * tilt);
  const mesh = new THREE.Mesh(mergeGeometries(parts)!, wood);
  for (const p of parts) p.dispose();
  mesh.castShadow = true;
  return mesh;
}
export function buildStation(spec0: Station, place: FrameAt, owner: OwnedView) {
  const { x, z, yaw, lx, lz } = place;
  const y = place.y ?? H(x, z);
  const at = new THREE.Vector3(x, y + 0.12, z);

  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  const add = (w: number, h: number, d: number, color: string, px: number, py: number, pz: number) => {
    const m = new THREE.Mesh(lookBox(w, h, d), boxPaint(color, w, h, d));
    m.position.set(px, py, pz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const away = lx * Math.cos(yaw) - lz * Math.sin(yaw) > 0 ? 1 : -1; // the track's on the frame's -away side
  // The two contact blobs under the frame and its feeder, as [handle, x, z, w, d, yaw]: a packed-up frame lifts them.
  const blobs: [number, number, number, number, number, number][] = [];
  if (LOOK.contact) {
    const fx = x - lx * (FRAME_D / 2 + SPAN / 2),
      fz = z - lz * (FRAME_D / 2 + SPAN / 2);
    blobs.push([addBlob(x, y, z, FRAME_D + 1.4, FRAME_W + 1.4, yaw, owner), x, z, FRAME_D + 1.4, FRAME_W + 1.4, yaw]);
    blobs.push([addBlob(fx, y, fz, SPAN + 1, 1.5, yaw + Math.PI / 2, owner), fx, fz, SPAN + 1, 1.5, yaw + Math.PI / 2]);
  }
  let foldKit: ((height: number) => void) | null = null;
  if (LOOK.kit)
    foldKit = stationKit(
      g,
      away,
      FRAME_D,
      FRAME_W,
      SPAN,
      spec0.id === 'T3' && new URLSearchParams(location.search).get('corner') === '1',
      owner,
    );
  else {
    // In the frame's own space: +z along the line, +x across it.
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        add(0.34, 1.25, 0.34, '#7f5630', (sx * FRAME_D) / 2, 0.62, (sz * FRAME_W) / 2);
        add(0.42, 0.28, 0.42, '#f2a51a', (sx * FRAME_D) / 2, 1.38, (sz * FRAME_W) / 2);
      }
    for (const sx of [-1, 1]) add(0.14, 0.4, FRAME_W, '#8a6236', (sx * FRAME_D) / 2, 0.36, 0);
    add(FRAME_D, 0.4, 0.14, '#8a6236', 0, 0.36, -FRAME_W / 2);
    add(FRAME_D, 0.4, 0.14, '#8a6236', 0, 0.36, FRAME_W / 2);
    add(FRAME_D, 0.1, FRAME_W, '#6e4c2a', 0, 0.06, 0);
    // The board with a log on it, on the side away from the track, where you walk up.
    add(0.08, 0.55, 1.1, '#efe0ba', away * (FRAME_D / 2 + 0.1), 0.42, 0);
    const pict = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.75, 8).rotateX(Math.PI / 2), flat('#3a2a1a'));
    pict.position.set(away * (FRAME_D / 2 + 0.15), 0.42, 0);
    g.add(pict);
    // Rollers from the frame toward the track.
    const feeder = new THREE.Group();
    const bed = new THREE.Mesh(new THREE.BoxGeometry(SPAN, 0.08, 0.9), flat('#4a4d55'));
    bed.position.y = 0.5;
    bed.castShadow = true;
    feeder.add(bed);
    const rollers = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.86, 8).rotateX(Math.PI / 2),
      flat('#a9adb5', 0.5),
      Math.round(SPAN / 0.3),
    );
    const o = new THREE.Object3D();
    for (let k = 0; k < rollers.count; k++) {
      o.position.set((k + 0.5) * 0.3 - SPAN / 2, 0.58, 0);
      o.updateMatrix();
      rollers.setMatrixAt(k, o.matrix);
    }
    fitInstanceBounds(rollers);
    feeder.add(rollers);
    feeder.position.set(-away * (FRAME_D / 2 + SPAN / 2), 0, 0);
    for (const dx of [-SPAN / 2 + 0.2, SPAN / 2 - 0.2]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.7), flat('#3a3d44'));
      leg.position.set(dx, 0.25, 0);
      feeder.add(leg);
    }
    g.add(feeder);
  }
  // The intake's gate (finished-deposits, decisions-rail 2026-11-17): two X-braced plank leaves across the walk-up
  // face, over the board and its log, once the frame stops taking. Hidden while it takes; it swings shut from folded
  // back against the frame's flanks, and its shut pose is the read (the X across the opening, no colour or motion
  // needed). It is part of the frame, so it folds with it. No collider.
  const gateWood = flat('#6e4a28');
  const leaves = [-1, 1].map((side) => {
    const hinge = new THREE.Group();
    hinge.position.set(away * GATE_X, 0, (side * FRAME_W) / 2);
    hinge.add(gateLeaf(side, gateWood));
    hinge.visible = false;
    g.add(hinge);
    return { hinge, open: side * away * (Math.PI / 2) };
  });
  if (spec0.id === 'T1') g.add(campFrameKnees(FRAME_D, FRAME_W));
  owner.add(g);
  // The empty frame is low rails and four posts, not a head-high solid block. In particular, T3 must not
  // trap the player or collapse the camera just as the first path opens. Stock gets its own body below.
  const turn = new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
  const solids = stationColliders(place, y, !!spec0.rails);
  // Every solid of the empty frame, and the bearers' meshes: a packed-up frame gives them back (settle, below).
  const frameBodies: Body[] = [];
  const bearers: THREE.Mesh[] = [];
  for (const solid of solids.frame)
    frameBodies.push(addStatic(solid.shape, solid.position, turn, GROUP.SCENERY, owner));
  let unfoot = addFoot(x, z, yaw, FRAME_D / 2 + 0.3, FRAME_W / 2 + 0.3, owner);
  frameBodies.push(
    addStatic(
      solids.feeder.shape,
      solids.feeder.position,
      new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, solids.feeder.yaw),
      GROUP.SCENERY,
      owner,
    ),
  );
  // The rails' bearers, beside the frame on the far side, for stations that ask for rails.
  const railAt = new THREE.Vector3(x + lx * RAIL_OUT, y, z + lz * RAIL_OUT);
  if (solids.rails) {
    frameBodies.push(
      addStatic(
        solids.rails.shape,
        solids.rails.position,
        new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, solids.rails.yaw),
        GROUP.SCENERY,
        owner,
      ),
    );
    for (const off of [-0.9, 0.9]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 0.2), flat('#8a6236'));
      b.position.set(railAt.x + Math.sin(yaw) * off, y + 0.1, railAt.z + Math.cos(yaw) * off);
      b.rotation.y = yaw;
      b.castShadow = true;
      owner.add(b);
      bearers.push(b);
    }
  }

  const logs = logStackMesh(Math.max(1, 56), owner);
  const rails = LOOK.kit
    ? kitBatch('rail', STEEL, Math.max(1, spec0.rails), owner)
    : new THREE.InstancedMesh(
        new THREE.BoxGeometry(RAIL_SIZE.x, RAIL_SIZE.y, RAIL_SIZE.z),
        LOOK.mats ? paint(STEEL) : flat('#4c5058', 0.6),
        Math.max(1, spec0.rails),
      );
  rails.castShadow = true;
  rails.count = 0;
  owner.add(rails);
  // Stone in a low heap beside the frame; the great beam, when it comes, across the frame's top.
  const stones = spec0.stone ? new THREE.InstancedMesh(stoneGeo, stoneMat, spec0.stone) : null;
  guardInstances(logs, `station ${spec0.id} logs`);
  guardInstances(rails, `station ${spec0.id} rails`);
  if (stones) guardInstances(stones, `station ${spec0.id} stone`);
  if (stones) {
    stones.castShadow = true;
    stones.count = 0;
    owner.add(stones);
  }
  const beam = spec0.beam
    ? new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 5.6, 8).rotateX(Math.PI / 2), flat('#7a5430'))
    : null;
  if (beam) {
    beam.castShadow = true;
    beam.position.set(x, y + 1.7, z);
    beam.rotation.y = yaw;
    beam.visible = false;
    owner.add(beam);
  }
  // The great beam pass (C1): two empty timber saddles on the frame's top with loose gold lashings, a beam-shaped gap
  // from the moment the station opens; the lashings tie round the beam when it lands. Local, from accepted state.
  const lashings = beam ? saddles(g) : null;

  // The bill: a painted board on two posts at the frame's far end, facing along the line, so it reads over the low
  // frame as you walk up beside the track past the depot rack (owner, 9 November: signs in the world before hovering
  // text). Both faces carry it.
  const campBill = spec0.id === 'T1';
  const width = campBill ? 3.4 : 2.2;
  const bill = signBoard(owner, { w: width, h: width / 2, px: 512, foot: campBill ? 0.25 : 1.5, posts: 'two' });
  const billEnd = FRAME_W / 2 + 0.8;
  // T3's full log pile hid the missing beam row. Keep the existing bill beside the pile,
  // on the source side, without moving the receiver, feeder or standing envelope.
  const billOut = spec0.id === 'T3' ? 4 : 0;
  let bx = x + Math.sin(yaw) * billEnd + lx * billOut,
    bz = z + Math.cos(yaw) * billEnd + lz * billOut,
    byaw = yaw;
  // Put the first bill beside the approach, close enough to read from the landing pad.
  if (campBill) {
    bx = THREE.MathUtils.lerp(CAMP_PAD.x, x - Math.sin(yaw) * billEnd, 0.25) + 1.6;
    bz = THREE.MathUtils.lerp(CAMP_PAD.z, z - Math.cos(yaw) * billEnd, 0.25);
    byaw = Math.atan2(CAMP_PAD.x - bx, CAMP_PAD.z - bz);
  }
  // The forge's bill stands beside its train-facing receiver, clear of the stock and the east wall.
  if (spec0.id === 'F1') {
    bx = x - 1.8;
    bz = z - 2.4;
    byaw = Math.PI / 2;
  }
  bill.mesh.position.set(bx, campBill ? H(bx, bz) : (place.y ?? H(bx, bz)), bz);
  bill.mesh.rotation.y = byaw;
  if (campBill) {
    // The arrival crane passes the landing board before the hand-off. Read the same
    // painted bill across the works there, with the same updates and visibility.
    const worksBill = bill.mesh.clone(false);
    worksBill.position.set(x + 6.35, H(x + 6.35, z - 2), z - 2);
    worksBill.scale.setScalar(0.85);
    worksBill.rotation.y = 0;
    owner.root.add(worksBill);
    bill.mesh.attach(worksBill);
    mountCampPennants(owner, bill.mesh, width, 0.25 + width / 2 + 0.06);
  }
  let painted = '';

  const slot = new THREE.Vector3();
  const logSlot = (n: number, out = slot) => stackSlot(n, PER_ROW, at, yaw, out);
  const railSlot = (n: number, out = slot) => {
    const across = (n % 8) - 3.5,
      row = Math.floor(n / 8);
    return out.set(railAt.x + lx * across * 0.17, y + 0.28 + row * 0.18, railAt.z + lz * across * 0.17);
  };
  const stoneSlots: THREE.Vector3[] = [];
  for (let n = 0; n < (spec0.stone ?? 0); n++) {
    // Six grounded stones support the two upper stones of the bill's small pile.
    const upper = n >= 6,
      across = (upper ? n - 6 - 0.5 : (n % 3) - 1) * 0.38,
      along = upper ? 0 : (Math.floor(n / 3) - 0.5) * 0.38;
    const px = railAt.x + lx * across - lz * along,
      pz = railAt.z + lz * across + lx * along;
    let py = H(px, pz) + stoneFoot;
    if (upper) {
      const first = n - 6;
      py = Math.max(...[first, first + 1, first + 3, first + 4].map((k) => stoneSlots[k]!.y)) + 0.28;
    }
    stoneSlots.push(new THREE.Vector3(px, py, pz));
  }
  const stoneAt = (n: number, out = slot) => out.copy(stoneSlots[n] ?? railAt);
  const railM = new THREE.Matrix4(),
    railQ = new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw),
    one = new THREE.Vector3(1, 1, 1);
  let stockBody: Body | null = null;
  let stockRows = 0;
  // Packing up (settle, below): standing, folding flat, or gone; and whether this tab saw the stretch being laid.
  let pack: PackState = 'up',
    foldAt = 0,
    laidAt = 0,
    loadedLaid = false,
    sawWork = false;
  // The intake's gate (shut, below): the pose last asked for, whether one was, and when its swing started (-1 none).
  let gateShut = false,
    shutSeen = false,
    gateAt = -1;
  /** The frame, its feeder and the bearers pressed toward the ground: 1 standing, 0 not drawn. */
  const stand = (height: number) => {
    foldKit?.(height);
    g.visible = height > 0;
    g.scale.y = Math.max(height, 0.001);
    for (const b of bearers) {
      b.visible = height > 0;
      b.scale.y = Math.max(height, 0.001);
    }
  };
  // Slots are fixed for this station; only a count change needs new instance data.
  let drawnLogs = -1,
    drawnRails = -1,
    drawnStones = -1;
  const run = {
    spec: spec0, // the forge's frame takes its next bill here
    at,
    x,
    z,
    y,
    yaw,
    /** Where a log leaves the rollers for the machine. */
    feederEnd: new THREE.Vector3(x - lx * (FRAME_D / 2 + SPAN), y + 0.7, z - lz * (FRAME_D / 2 + SPAN)),
    feederStart: new THREE.Vector3(x - lx * (FRAME_D / 2), y + 0.7, z - lz * (FRAME_D / 2)),
    have: noStock(), // landed
    coming: noStock(), // in the air
    shown: noStock(), // standing in the frame (the machine takes them down)
    logSlot,
    railSlot,
    stoneAt,
    drawStock(n: Stock) {
      logs.count = Math.max(0, Math.min(logs.instanceMatrix.count, n.logs));
      rails.count = Math.max(0, Math.min(rails.instanceMatrix.count, n.rails));
      if (stones) stones.count = Math.max(0, Math.min(stones.instanceMatrix.count, n.stone));
      const rows = Math.ceil(logs.count / PER_ROW);
      if (rows !== stockRows) {
        if (stockBody) {
          owner.removeBody(stockBody);
        }
        stockBody = null;
        stockRows = rows;
        if (rows) {
          // Read the same slot spacing as the visible logs; keep the pile solid only while it exists.
          const radius = stackSlot(0, PER_ROW, at, yaw, slot).y - at.y;
          const top = stackSlot((rows - 1) * PER_ROW, PER_ROW, at, yaw, slot).y + radius;
          const solid = stationStockCollider(place, y, top);
          stockBody = addStatic(solid.shape, solid.position, turn, GROUP.SCENERY, owner);
        }
      }
      run.shown.logs = n.logs;
      run.shown.rails = n.rails;
      run.shown.stone = n.stone;
      run.shown.beam = n.beam;
      logs.visible = logs.count > 0;
      if (logs.count !== drawnLogs) {
        drawnLogs = logs.count;
        for (let k = 0; k < logs.count; k++) setStackLog(logs, k, logSlot(k), yaw);
        logs.instanceMatrix.needsUpdate = true;
        if (logs.instanceColor) logs.instanceColor.needsUpdate = true;
      }
      if (rails.count !== drawnRails) {
        drawnRails = rails.count;
        for (let k = 0; k < rails.count; k++) rails.setMatrixAt(k, railM.compose(railSlot(k), railQ, one));
        rails.instanceMatrix.needsUpdate = true;
        fitInstanceBounds(rails);
      }
      if (stones && stones.count !== drawnStones) {
        drawnStones = stones.count;
        for (let k = 0; k < stones.count; k++) stones.setMatrixAt(k, railM.compose(stoneAt(k), railQ, one));
        stones.instanceMatrix.needsUpdate = true;
        fitInstanceBounds(stones);
      }
      if (beam) beam.visible = n.beam > 0;
      lashings?.tie(n.beam > 0);
    },
    /** The sign over it; off when it's not its turn or it's done. `marks`: the rewards this station grants, painted
     * in a slot on the board's right (forge-made rewards, step 2), and `goods: false` drops the goods line (a lit forge's
     * board, still showing what waits). */
    setTag(on: boolean, status?: string, marks: readonly RewardMark[] = [], goods = true) {
      bill.mesh.visible = on;
      if (!on) return;
      const parts = goods
        ? GOODS.filter((g) => run.need(g) > 0).map(
            (g) => `${g === 'beam' ? 'great beam' : g} ${run.have[g]}/${run.need(g)}`,
          )
        : [];
      const big = run.spec.label,
        small = [status, parts.join('  ')].filter(Boolean).join(' · ');
      const key = [big, small, ...marks.map((m) => `${m.kind}${+m.ready}`)].join('|');
      if (key === painted) return;
      painted = key;
      if (campBill && !marks.length) paintTwoLines(bill, big, small, { ...BILL_LOOK, smallScale: 0.36 });
      else paintMarked(bill, big, small, marks);
      if (campBill) paintCampBillWear(bill);
      bill.painted();
    },
    /** Called every frame after drawStock with where the stretch is. A laid stretch's frame packs up (owner, 14
     * November: the boxes "should either go away once that area is built"; level-pacing-1114, D1): it folds flat in
     * about a second with a puff, then draws nothing and is no longer solid. It never goes from under anyone: while
     * `occupied` it stays solid and drawn on every tab, whatever that tab watched. A join or a reload that finds it
     * clear skips the fold and opens the ground (colliders, footprint) at once; `remote` alone can stand it back up
     * for a few seconds. Local, from accepted completions. */
    settle(state: 'open' | 'working' | 'laid', occupied: () => boolean, remote: () => boolean) {
      if (state === 'working') sawWork = true;
      const now = performance.now();
      if (state !== 'laid') laidAt = 0;
      else if (!laidAt) laidAt = now;
      const fold = pack === 'folding' ? Math.min(1, (now - foldAt) / (PACK_S * 1000)) : 0;
      const was = pack;
      pack = packStep(pack, {
        laid: state === 'laid',
        sawWork,
        occupied,
        remote,
        fold,
        settled: now - laidAt >= PACK_SETTLE_S * 1000,
        reducedMotion,
      });
      // Solid, and in the footprints, until it is gone: nobody standing on it is dropped, whatever this tab watched
      // (frame-pack.ts), and the cleared ground is then free for the little guys and for a saved return pose
      // (arrival.ts reads `feet`).
      const wasSolid = packSolid(was, loadedLaid);
      loadedLaid = packLoaded(loadedLaid, pack);
      const solid = packSolid(pack, loadedLaid);
      if (solid !== wasSolid) {
        if (solid) {
          for (const body of frameBodies) owner.addBody(body);
          unfoot = addFoot(x, z, yaw, FRAME_D / 2 + 0.3, FRAME_W / 2 + 0.3, owner);
        } else {
          for (const body of frameBodies) owner.removeBody(body);
          if (stockBody) owner.removeBody(stockBody);
          stockBody = null;
          stockRows = 0;
          unfoot();
        }
      }
      if (packDrawn(pack) !== packDrawn(was)) {
        if (packDrawn(pack)) for (const [k, bx, bz, w, d, turned] of blobs) setBlob(k, bx, y, bz, w, d, turned, owner);
        else for (const [k] of blobs) setBlob(k, 0, -999, 0, 0.01, 0.01, 0, owner);
      }
      if (pack === 'up') {
        if (was !== 'up') {
          rails.visible = true;
          if (stones) stones.visible = true;
          stand(1);
        }
        return;
      }
      // Whatever a late deposit drew, a finished frame shows no stock.
      logs.visible = rails.visible = false;
      if (stones) stones.visible = false;
      if (beam) beam.visible = false;
      if (pack === 'folding' && was !== 'folding') {
        foldAt = now;
        placeSound('cartStop', x, z);
        dustRing(x, y + 0.2, z, 14, 2.4, 0.4);
      }
      if (pack === 'folding') stand(1 - fold * fold);
      else if (pack !== was) stand(packDrawn(pack) ? 1 : 0);
    },
    /** Whether a point (a player's body) is on or in the frame, its feeder or its bearers: the fold waits for it. */
    holds(p: { x: number; y: number; z: number }) {
      return p.y > y - 0.6 && p.y < y + 3 && Math.hypot(p.x - x, p.z - z) < PACK_CLEAR;
    },
    /** Called every frame with whether the frame has stopped taking, from accepted state only (its bill funded or
     * laid, or full behind a gate as the confirmed world has it): its gate swings shut, or opens away. The first call,
     * a reload or reduced motion shows the pose at once. Local. */
    shut(on: boolean) {
      const now = performance.now();
      if (shutSeen && on === gateShut) {
        if (gateAt < 0) return;
        const u = Math.min(1, (now - gateAt) / (SHUT_S * 1000));
        // Out-back: the leaves swing past closed by a touch and settle on their stops.
        const e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
        for (const leaf of leaves) leaf.hinge.rotation.y = leaf.open * (1 - e);
        if (u >= 1) gateAt = -1;
        return;
      }
      const animate = shutSeen && on && !reducedMotion;
      shutSeen = true;
      gateShut = on;
      gateAt = animate ? now : -1;
      for (const leaf of leaves) {
        leaf.hinge.visible = on;
        leaf.hinge.rotation.y = animate ? leaf.open : 0;
      }
    },
    packed: () => pack === 'gone',
    need: (kind: Goods) => run.spec[kind] ?? 0,
    full: () => GOODS.every((g) => run.have[g] >= run.need(g)),
    wants: (kind: Goods) => run.need(kind) - run.have[kind] - run.coming[kind],
  };
  run.setTag(false);
  return run;
}
