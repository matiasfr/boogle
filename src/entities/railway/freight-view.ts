// Cosmetic/Local: yard piles and their boards follow the adapter's mirror, never accumulate stock.
import { Color } from 'three/webgpu';
import type { RailwayAdapter } from '../../adapters/railway-session.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import type { SignBoard } from '../../render/sign-board.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import { Yard } from '../../sim/railway-components.ts';
import { CARGO_SLOT } from '../../sim/railway-lines.ts';
import { train } from '../../sim/railway-rows.ts';
import { TRAIN_PHASE } from '../../sim/railway-train.ts';
import { TRADE } from '../../sim/railway-trade-layout.ts';
import { ringJoined } from '../../sim/railway-queries.ts';
import { toWorld } from '../../place/layout.ts';
import { ringAt, RING_STEEL_YARD } from '../../sim/railway-ring-layout.ts';
import { legDone } from '../../sim/railway-queries-route.ts';
import { gorgeAt, rowSide } from '../../sim/railway-route.ts';
import { H } from '../../place/terrain.ts';
import { QUARRY_LOADER } from './line2-path.ts';

// Designer ruling, 16 November: Place-local pile and board anchors, clear of the halt decks and rear ramps.
// A2's 0.78 m crates and 0.84 m pitch, in two layers of four.
const CENTRES = [
  { x: 12.2, z: -143.64, board: { x: 13.8, z: -143.64, yaw: 0 } },
  { x: 74.98, z: 28.57, board: { x: 76.58, z: 28.48, yaw: 0.054 } },
  { x: 75.14, z: 31.57, board: { x: 76.74, z: 31.48, yaw: 0.054 } },
] as const;
const TINT = { wood: '#a8703a', stone: '#8f959c', steel: '#849bae', salt: '#f2eddd', copper: '#ba744f' };
const metres = ({ x, z }: { x: number; z: number }) => ({ x: x / 100, z: z / 100 });
const sites = [
  ...CENTRES.map((c) => ({
    pile: { x: toWorld(c.x), z: c.z },
    board: { x: toWorld(c.board.x), z: c.board.z },
    yaw: c.board.yaw,
    floor: H,
  })),
  {
    pile: metres(ringAt(44550, 1100)),
    board: metres(ringAt(44700, 1080)),
    yaw: -Math.PI / 2,
    floor: () => RING_STEEL_YARD.y / 100,
  },
  {
    pile: metres(rowSide('cave', 73900, 1080, 0, 0)),
    board: metres(rowSide('cave', 74080, 1080, 0, 0)),
    yaw: -Math.PI / 2,
    floor: () => 3.02,
  },
  { pile: gorgeAt(-20, -19), board: gorgeAt(-20, -17.5), yaw: -Math.PI / 2, floor: () => 3.9 },
];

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
  const locations = TRADE.yards.map((yard, slot) => ({ yard, slot, site: sites[slot]!, siding: false }));
  locations.push({
    yard: TRADE.yards[1]!,
    slot: 1,
    siding: true,
    site: {
      pile: QUARRY_LOADER,
      board: { x: QUARRY_LOADER.x + 2.3, z: QUARRY_LOADER.z },
      yaw: 0.054,
      floor: () => QUARRY_LOADER.top,
    },
  });
  const yards = locations.map(({ yard, slot, site, siding }) => {
    const { pile, board: sign, yaw, floor } = site;
    const name = `freight:yard${slot}${siding ? ':siding' : ''}`;
    const batch = createPrefabBatch('town.plot-crate', 8, owner);
    batch.mesh.name = name;
    batch.mesh.castShadow = batch.mesh.receiveShadow = true;
    const tint = new Color(TINT[yard.goods]);
    const crates = Array.from({ length: 8 }, (_, i) => {
      const cx = pile.x + (i % 2 ? 0.42 : -0.42),
        cz = pile.z + (Math.floor(i / 2) % 2 ? 0.42 : -0.42);
      const crate = instantiate(
        'town.plot-crate',
        {
          id: `${name}:crate${i}`,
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
        id: `${name}:board`,
        prefab: 'railway.waiting-board',
        pos: [sign.x, floor(sign.x, sign.z), sign.z],
        rot: [yaw, 0, 0],
        labels: { sign: 'count' },
      },
      { owner, texts: { count: ['0'] }, paintLabel: (sign, lines) => paintCount(sign, lines, yard.goods !== 'wood') },
    );
    board.root.name = `${name}:board`;
    return { slot, crates, board, siding, count: -1, shown: false };
  });
  return {
    update() {
      const w = adapter.read.world();
      for (const yard of yards) {
        const id = w.lookup(Yard, yard.slot),
          row =
            id === undefined ||
            (yard.slot === 1 && (train(w, CARGO_SLOT).phase !== TRAIN_PHASE.SHED) !== yard.siding) ||
            (yard.slot === 2 && !ringJoined(w)) ||
            (yard.slot === 3 && !legDone(w, 0)) ||
            (yard.slot === 4 && !legDone(w, 4)) ||
            (yard.slot === 5 && !legDone(w, 5))
              ? undefined
              : w.get(Yard, id);
        const count = row && Number.isFinite(row.stock) ? Math.max(0, Math.floor(row.stock)) : 0;
        const shown = !!row;
        if (count === yard.count && shown === yard.shown) continue;
        yard.count = count;
        yard.shown = shown;
        yard.board.setEnabled(shown);
        yard.board.relabel('sign', [String(count)]);
        // The true count stays on the board even above eight; no crate goes outside the fixed 2 x 2 x 2 layout.
        yard.crates.forEach((crate, i) => crate.setEnabled(i < count));
      }
    },
  };
}
