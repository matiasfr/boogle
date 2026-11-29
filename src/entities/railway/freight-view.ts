// Cosmetic/Local: yard piles and their boards follow the adapter's mirror, never accumulate stock.
import { Color } from 'three/webgpu';
import type { RailwayAdapter } from '../../adapters/railway-session.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import type { SignBoard } from '../../render/sign-board.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import { Yard } from '../../sim/railway-components.ts';
import { TRADE } from '../../sim/railway-trade-layout.ts';
import { ringJoined } from '../../sim/railway-queries.ts';
import { toWorld } from '../../place/layout.ts';
import { ringAt, RING_STEEL_YARD } from '../../sim/railway-ring-layout.ts';
import { legDone } from '../../sim/railway-queries-route.ts';
import { gorgeAt, rowSide } from '../../sim/railway-route.ts';
import { H } from '../../place/terrain.ts';

// Designer ruling, 16 November: Place-local pile and board anchors, clear of the halt decks and rear ramps.
// A2's 0.78 m crates and 0.84 m pitch, in two layers of four.
const CENTRES = [
  { x: 12.2, z: -143.64, board: { x: 13.8, z: -143.64, yaw: 0 } },
  { x: 74.98, z: 28.57, board: { x: 76.58, z: 28.48, yaw: 0.054 } },
  { x: 75.14, z: 31.57, board: { x: 76.74, z: 31.48, yaw: 0.054 } },
] as const;
const TINT = { wood: '#a8703a', stone: '#8f959c', steel: '#849bae', salt: '#f2eddd', copper: '#ba744f' };
const copperPile = gorgeAt(-20, -19, 3.9),
  copperBoard = gorgeAt(-20, -17.5, 3.9);
const saltPile = rowSide('cave', 73900, 1080, 0, 0),
  saltBoard = rowSide('cave', 74080, 1080, 0, 0);
const ringPile = ringAt(44550, 1100),
  ringBoard = ringAt(44700, 1080);

function paintCount({ g, cw, ch }: Pick<SignBoard, 'g' | 'cw' | 'ch'>, lines: readonly string[], stone: boolean) {
  g.fillStyle = '#493522';
  g.fillRect(0, 0, cw, ch);
  g.strokeStyle = '#edcf8c';
  g.lineWidth = ch * 0.045;
  g.strokeRect(ch * 0.05, ch * 0.05, cw - ch * 0.1, ch * 0.9);
  g.fillStyle = stone ? '#a9b9c1' : '#eac28a';
  if (stone) {
    g.beginPath();
    g.moveTo(cw * 0.12, ch * 0.7);
    g.lineTo(cw * 0.14, ch * 0.35);
    g.lineTo(cw * 0.29, ch * 0.25);
    g.lineTo(cw * 0.36, ch * 0.7);
    g.closePath();
    g.fill();
  } else {
    for (const [x, y] of [
      [0.17, 0.63],
      [0.31, 0.63],
      [0.24, 0.39],
    ]) {
      g.beginPath();
      g.arc(cw * x!, ch * y!, ch * 0.13, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = '#fff5dc';
  g.font = `900 ${ch * 0.6}px Figtree, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(lines[0]!, cw * 0.69, ch * 0.53, cw * 0.49);
}

export function createFreight(adapter: RailwayAdapter, owner: OwnedView) {
  const yards = TRADE.yards.map((yard, slot) => {
    const copper = yard.goods === 'copper';
    const salt = yard.goods === 'salt';
    const pile = salt ? saltPile : ringPile,
      sign = salt ? saltBoard : ringBoard;
    const centre = CENTRES[slot];
    const x = copper ? copperPile.x : centre ? toWorld(centre.x) : pile.x / 100;
    const z = copper ? copperPile.z : centre ? centre.z : pile.z / 100;
    const bx = copper ? copperBoard.x : centre ? toWorld(centre.board.x) : sign.x / 100;
    const bz = copper ? copperBoard.z : centre ? centre.board.z : sign.z / 100;
    const floor = centre ? H : () => (copper ? copperPile.y : salt ? 3.02 : RING_STEEL_YARD.y / 100);
    const batch = createPrefabBatch('town.plot-crate', 8, owner);
    batch.mesh.name = `freight:yard${slot}`;
    batch.mesh.castShadow = batch.mesh.receiveShadow = true;
    const tint = new Color(TINT[yard.goods]);
    const crates = Array.from({ length: 8 }, (_, i) => {
      const cx = x + (i % 2 ? 0.42 : -0.42),
        cz = z + (Math.floor(i / 2) % 2 ? 0.42 : -0.42);
      const crate = instantiate(
        'town.plot-crate',
        {
          id: `freight:yard${slot}:crate${i}`,
          prefab: 'town.plot-crate',
          pos: [cx, floor(cx, cz) + 0.39 + Math.floor(i / 4) * 0.78, cz],
          scale: [0.78, 0.78, 0.78],
        },
        { owner, batch: { target: batch, index: i } },
      );
      batch.mesh.setColorAt(i, tint);
      return crate;
    });
    batch.mesh.instanceColor!.needsUpdate = true;
    const board = instantiate(
      'railway.waiting-board',
      {
        id: `freight:yard${slot}:board`,
        prefab: 'railway.waiting-board',
        pos: [bx, floor(bx, bz), bz],
        rot: [centre?.board.yaw ?? -Math.PI / 2, 0, 0],
        labels: { sign: 'count' },
      },
      { owner, texts: { count: ['0'] }, paintLabel: (sign, lines) => paintCount(sign, lines, yard.goods !== 'wood') },
    );
    board.root.name = `freight:yard${slot}:board`;
    return { slot, crates, board, count: -1, shown: false };
  });
  return {
    update() {
      const w = adapter.read.world();
      for (const yard of yards) {
        const id = w.lookup(Yard, yard.slot),
          row =
            id === undefined ||
            (yard.slot === 2 && !ringJoined(w)) ||
            (yard.slot === 3 && !legDone(w, 0)) ||
            (yard.slot === 4 && !legDone(w, 4)) ||
            (yard.slot === 5 && !legDone(w, 5))
              ? undefined
              : w.get(Yard, id);
        const count = row && Number.isFinite(row.stock) ? Math.max(0, Math.floor(row.stock)) : 0;
        if (count === yard.count && !!row === yard.shown) continue;
        yard.count = count;
        yard.shown = !!row;
        yard.board.setEnabled(!!row);
        yard.board.relabel('sign', [String(count)]);
        // The true count stays on the board even above eight; no crate goes outside the fixed 2 x 2 x 2 layout.
        yard.crates.forEach((crate, i) => crate.setEnabled(!!row && i < Math.min(8, count)));
      }
    },
  };
}
