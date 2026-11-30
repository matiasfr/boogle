// The kit's number, in three places (docs/plans/greybox-route.md, leg 1 step 4b; the step 4 design review's answer
// j: "why a kit train passes the rack"): each kit car carries a board with the number of the section its kit is
// for (`S` for the steel works' kit), and each frame's sign and rack plate carry the same number at the same size
// (paintPlate's badge). A train whose board does not match the rack's plate runs past it. Local views of accepted
// state: the number is worked out from the rows each frame, never kept. Greybox, placeholder marks (not The
// Boogler's); the kit's flight from the car to the rack is train-view.ts's, counted here so the rack's view
// (route-greybox/leg-view.ts) draws a unit only once it has landed.
import type * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';
import { signBoard, type SignBoard } from '../../render/sign-board.ts';
import { RAIL_LINES } from '../../sim/railway-lines.ts';
import { spareDrop } from '../../sim/railway-cargo.ts';
import { LINE_SLOTS } from '../../sim/railway-trains.ts';
import { TRAIN_PHASE, trainAlong } from '../../sim/railway-train.ts';
import { RAIL_LEGS } from '../../sim/railway-route.ts';
import { trainStops } from '../../sim/railway-queries-trains.ts';
import { giftUnload } from '../../sim/railway-queries-gift.ts';
import {
  NONE,
  heldKit,
  legKitDrop,
  legKitHalt,
  legKitRoom,
  legRow,
  legsServed,
  legYard,
} from '../../sim/railway-queries-route.ts';
import { aperture, train, type ReadWorld } from '../../sim/railway-rows.ts';

export const PLATE_LOOK = { ground: '#fff3d6', ink: '#2a1c10' };
/** The steel works' kit's mark, on its car's board and its yard's plate. */
export const STEEL_MARK = 'S';
/** A plate's badge: this much of the face's height wide, tall, and its mark's size. A kit car's board is one badge,
 * at the plates' metres (KIT_BOARD), so the number is the same size on the car, the rack and the frame's sign. */
const BADGE = { w: 0.5, h: 0.72, mark: 0.56 };
const PLATE_H = 0.8;
const KIT_BOARD = { w: BADGE.w * PLATE_H + 0.1, h: BADGE.h * PLATE_H + 0.06, mark: BADGE.mark * PLATE_H };

/** A sign's lines, largest first where `size` says so (fractions of the face's height), with the kit's mark in a
 * dark square at the left when `badge` is given. */
export function paintPlate(
  sign: Pick<SignBoard, 'g' | 'cw' | 'ch' | 'painted'>,
  lines: readonly { t: string; size: number }[],
  badge = '',
) {
  const { g, cw, ch } = sign;
  g.clearRect(0, 0, cw, ch);
  g.fillStyle = PLATE_LOOK.ground;
  g.fillRect(0, 0, cw, ch);
  g.strokeStyle = PLATE_LOOK.ink;
  g.lineWidth = ch * 0.03;
  g.strokeRect(ch * 0.03, ch * 0.03, cw - ch * 0.06, ch - ch * 0.06);
  g.fillStyle = PLATE_LOOK.ink;
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  const left = badge ? ch * 0.62 : 0;
  if (badge) {
    g.fillRect(ch * 0.1, ch * 0.14, ch * BADGE.w, ch * BADGE.h);
    g.fillStyle = PLATE_LOOK.ground;
    g.font = `900 ${ch * BADGE.mark}px Figtree, system-ui, sans-serif`;
    g.fillText(badge, ch * 0.35, ch * 0.53);
    g.fillStyle = PLATE_LOOK.ink;
  }
  const total = lines.reduce((n, l) => n + l.size * 1.25, 0);
  let y = (ch * (1 - total)) / 2;
  for (const l of lines) {
    g.font = `900 ${ch * l.size}px Figtree, system-ui, sans-serif`;
    y += ch * l.size * 0.625;
    g.fillText(l.t, left + (cw - left) / 2, y, (cw - left) * 0.88);
    y += ch * l.size * 0.625;
  }
  sign.painted();
}

/** Each train's kit mark by RAIL_TRAINS slot, from the rows alone (a reload and a late joiner read the same): none
 * before the rivet, in the shed or with no logs or rails aboard; `S` for the steel works' kit (cargo that is not a
 * leg's: `Train.legKit` unset); else the number of the section its leg kit is for. Each line's marks are for the open
 * leg its trains serve (legsServed: line 2's stack, then the incline's kit it brings to High Gorge; the `ns` line's
 * incline; the `bay` line's bay cut). That leg's sections are filled in order: first by what is fed, on the rack and
 * lifted onto backs, and (for a yard leg seen from the line that brings it) by its yard and its own line's trains,
 * then by each of this line's carriers in the order it will reach its drop (a train outbound is ahead of one
 * homeward). A carrier's number is the first section its logs or rails still fill, so the train whose number is the
 * rack's plate's is the one that will unload there. Kit no section lacks (it goes home) carries no mark. */
export function kitMarks(w: ReadWorld, tick: number): Map<number, string> {
  const out = new Map<number, string>();
  if (aperture(w).joined < 0) return out;
  RAIL_LINES.forEach((_l, line) => lineMarks(w, tick, line, out));
  return out;
}
function lineMarks(w: ReadWorld, tick: number, line: number, out: Map<number, string>) {
  const k = legsServed(w, line)[0] ?? -1,
    carriers: { slot: number; eta: number }[] = [];
  const rackS = k < 0 ? 0 : (trainStops(w, line)[legKitDrop(w, line, k)] ?? 0);
  let reservedLogs = 0;
  let reservedRails = 0;
  for (const slot of LINE_SLOTS[line]!) {
    const t = train(w, slot);
    if (t.phase === TRAIN_PHASE.SHED || t.logs + t.rails <= 0) continue;
    if (t.spareBill) {
      if (spareDrop(w, t.spareBill) < 0) continue;
      const dest = (t.spareBill - 1) % RAIL_LEGS.length;
      const { rack } = legKitRoom(w, line, dest);
      const logs = Math.min(t.logs, rack.logs);
      const rails = Math.min(t.rails, rack.rails);
      if (logs || rails) {
        out.set(slot, String(legRow(w, dest).laid + 1));
        // Only this bill can take the spares. Returning stock cannot displace a passenger's kit board.
        if (dest === k) {
          reservedLogs = logs;
          reservedRails = rails;
        }
      }
      continue;
    }
    if (!t.legKit) {
      out.set(slot, STEEL_MARK);
      continue;
    }
    const along = trainAlong(t, line, tick);
    carriers.push({ slot, eta: t.track ? along + rackS : Math.max(0, rackS - along) });
  }
  if (k < 0 || !carriers.length) return;
  const leg = RAIL_LEGS[k]!,
    row = legRow(w, k),
    lack = leg.sections.map((s, j) => (j < row.laid ? { logs: 0, rails: 0 } : { logs: s.logs, rails: s.rails }));
  /** Returns the first section that takes any of these units, or lack.length if none does. */
  const fill = (key: 'logs' | 'rails', n: number, from: number) => {
    let first = lack.length;
    for (let j = from; j < lack.length && n > 0; j++) {
      const d = Math.min(n, lack[j]![key]);
      if (d) first = Math.min(first, j);
      lack[j]![key] -= d;
      n -= d;
    }
    return first;
  };
  const held = heldKit(w, k);
  fill('logs', row.logs + row.rackLogs + held.logs + reservedLogs, row.laid);
  fill('rails', row.rails + row.rackRails + held.rails + reservedRails, row.laid);
  // Gifts pour into the open bill, even when the rack is full. Only ordinary kit carries forward to later sections.
  function allocationFor(carrierLine: number) {
    const atHome = legKitDrop(w, carrierLine, k) === legKitHalt(carrierLine, w);
    const { rack, yard } = legKitRoom(w, carrierLine, k);
    const logsFrom = !atHome && rack.logs + yard.logs > 0 ? row.laid : row.laid + 1;
    const railsFrom = !atHome && rack.rails + yard.rails > 0 ? row.laid : row.laid + 1;
    const earlierGifts = { logs: 0, rails: 0 };
    return (slot: number) => {
      const t = train(w, slot);
      const gift = atHome ? NONE : giftUnload(w, carrierLine, k, t, earlierGifts);
      earlierGifts.logs += gift.logs;
      earlierGifts.rails += gift.rails;
      const current = lack[row.laid]!;
      current.logs = Math.max(0, current.logs - gift.logs);
      current.rails = Math.max(0, current.rails - gift.rails);
      const logs = fill('logs', t.logs - t.gift, logsFrom);
      const rails = fill('rails', t.rails - t.giftRails, railsFrom);
      return gift.logs || gift.rails ? row.laid : Math.min(logs, rails);
    };
  }
  // A yard leg's kit this line brings (line 2's to High Gorge) is behind its yard and its own line's trains.
  if (leg.line !== line) {
    const yard = legYard(w, k);
    fill('logs', yard.logs, row.laid);
    fill('rails', yard.rails, row.laid);
    const allocate = allocationFor(leg.line);
    for (const slot of LINE_SLOTS[leg.line]!) {
      if (train(w, slot).legKit) allocate(slot);
    }
  }
  carriers.sort((a, b) => a.eta - b.eta || a.slot - b.slot);
  const allocate = allocationFor(line);
  for (const { slot } of carriers) {
    const j = allocate(slot);
    if (j < lack.length) out.set(slot, String(j + 1));
  }
}
/** A kit car's board: one badge on a post at the car's rear end, over the load, its two faces to the platforms
 * either side. `parent` is the car's frame (origin on the rails, z along the car), `top` its deck. Hidden until
 * `set` gives it a mark. */
export function createKitBoard(owner: OwnedView, parent: THREE.Object3D, top: number, hz: number) {
  const px = 128;
  const sign = signBoard(owner, { w: KIT_BOARD.w, h: KIT_BOARD.h, px, foot: 1.5, posts: 'one', wood: '#5d6063' });
  sign.mesh.name = 'railway:kit-board';
  sign.mesh.position.set(0, top, -hz + 0.12);
  sign.mesh.rotation.y = Math.PI / 2;
  sign.mesh.visible = false;
  parent.add(sign.mesh);
  owner.cleanup(() => sign.mesh.removeFromParent());
  let shown = '';
  return {
    /** The mark it shows ('' for none). */
    mark: () => shown,
    set(mark: string) {
      if (mark === shown) return;
      shown = mark;
      sign.mesh.visible = !!mark;
      if (!mark) return;
      const { g, cw, ch } = sign;
      g.fillStyle = PLATE_LOOK.ink;
      g.fillRect(0, 0, cw, ch);
      g.fillStyle = PLATE_LOOK.ground;
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.font = `900 ${(ch * KIT_BOARD.mark) / KIT_BOARD.h}px Figtree, system-ui, sans-serif`;
      g.fillText(mark, cw / 2, ch * 0.54);
      sign.painted();
    },
  };
}

/** The leg kit in the air between a car and its rack (train-view.ts counts it up as a train unloads and down as
 * each crate lands; the rack's view draws its accepted count less this). Local presentation, cleared on a restore. */
export const legKitFlight = RAIL_LEGS.map(() => ({ logs: 0, rails: 0, poured: [] as (() => boolean)[] }));
