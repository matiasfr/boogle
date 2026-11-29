import * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';
import type { IslandGround } from '../ring-island/ground.ts';
import type { ReadWorld } from '../../sim/railway-rows.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import { rules } from '../../world/game-world.ts';
import { outwardKitOwed } from '../../sim/railway-queries-trade.ts';
import { TRADE } from '../../sim/railway-trade-layout.ts';
import { accounts, town } from '../../sim/railway-rows.ts';
import { growingLines, paintBoard } from './plot-board.ts';

type Point = (u: number, lat: number, y: number) => THREE.Vector3;

export function freightStake(
  owner: OwnedView,
  ground: Pick<IslandGround, 'islandH'>,
  point: Point,
  yaw: number,
  hub: 1 | 2 | 3 | 4,
) {
  const { place, goods, field, colour } = (
    {
      1: { place: 'ring', goods: 'Stone', field: 'stone', colour: '#949ca2' },
      2: { place: 'gorge', goods: 'Steel', field: 'steel', colour: '#849bae' },
      3: { place: 'canopy', goods: 'Copper', field: 'copper', colour: '#ba744f' },
      4: { place: 'quay', goods: 'Salt', field: 'salt', colour: '#f2eddd' },
    } as const
  )[hub];
  const source = TRADE.yards.find((yard) => yard.town === hub && yard.goods === field);
  const batch = createPrefabBatch('town.plot-crate', 8, owner);
  const tint = new THREE.Color(colour);
  const crates = Array.from({ length: 8 }, (_, i) => {
    const p = point((i % 2) * 0.82 - 0.4, (Math.floor(i / 2) % 2) * 0.82, 0);
    const crate = instantiate(
      'town.plot-crate',
      {
        id: place + '.stake.' + i,
        prefab: 'town.plot-crate',
        pos: [p.x, ground.islandH(p.x, p.z) + 0.4 + Math.floor(i / 4) * 0.8, p.z],
        scale: [0.8, 0.8, 0.8],
      },
      { owner, batch: { target: batch, index: i } },
    );
    batch.mesh.setColorAt(i, tint);
    return crate;
  });
  // Stand clear of the first Canopy house on the sightline from the outward ramp.
  const p = hub === 3 ? point(-4, -4, 0) : point(-2.6, 5.4, 0);
  const board = instantiate(
    'railway.waiting-board',
    {
      id: place + '.' + goods.toLowerCase() + '.progress',
      prefab: 'railway.waiting-board',
      pos: [p.x, ground.islandH(p.x, p.z), p.z],
      rot: [hub === 3 ? yaw - 0.96 : hub === 4 ? yaw : yaw + Math.PI / 2, 0, 0],
      ...(hub === 3 ? { scale: [4.5, 2.7, 1] as [number, number, number] } : {}),
      labels: { sign: 'progress' },
    },
    { owner, texts: { progress: [''] }, paintLabel: (face, lines) => paintBoard(face, lines, 'stone') },
  );
  let label = '';
  function hide() {
    board.setEnabled(false);
    for (const c of crates) c.setEnabled(false);
  }
  hide();
  return {
    hide,
    update(w: ReadWorld, visible: boolean) {
      const t = town(w, hub);
      const count = t[field];
      if (!visible && (hub !== 1 || !t.giftStone)) {
        hide();
        return;
      }
      crates.forEach((c, i) => c.setEnabled(visible && i < Math.ceil(count / 2)));
      const names =
        hub !== 1
          ? []
          : accounts(w)
              .filter((a) => a.workThanks & 64)
              .map((a) => rules.roster.nameOf(rules.roster.indexOf(a.pid)))
              .filter(Boolean);
      const thanks = names.length ? '[Placeholder: Thanks ' + names.join(', ') + ']' : '';
      const delivered = Math.min(16, count);
      const kitOwed = !!source && 'protectKitLeg' in source && outwardKitOwed(w, source);
      const lines = visible
        ? growingLines(0, 0, delivered, 16, thanks, goods, kitOwed)
        : ['[Placeholder: Stone ' + delivered + ' / 16]', thanks];
      board.setEnabled(true);
      const nextLabel = lines.join('\n');
      if (label !== nextLabel) {
        label = nextLabel;
        board.relabel('sign', lines);
      }
    },
  };
}
