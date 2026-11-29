import * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';
import type { IslandGround } from '../ring-island/ground.ts';
import type { ReadWorld } from '../../sim/railway-rows.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import { rules } from '../../world/game-world.ts';
import { accounts, town } from '../../sim/railway-rows.ts';
import { growingLines, paintBoard } from './plot-board.ts';

type Point = (u: number, lat: number, y: number) => THREE.Vector3;

export function freightStake(
  owner: OwnedView,
  ground: Pick<IslandGround, 'islandH'>,
  point: Point,
  yaw: number,
  hub: 1 | 2,
) {
  const steel = hub === 2;
  const batch = createPrefabBatch('town.plot-crate', 8, owner);
  const tint = new THREE.Color(steel ? '#849bae' : '#949ca2');
  const crates = Array.from({ length: 8 }, (_, i) => {
    const p = point((i % 2) * 0.82 - 0.4, (Math.floor(i / 2) % 2) * 0.82, 0);
    const crate = instantiate(
      'town.plot-crate',
      {
        id: (steel ? 'gorge.stake.' : 'ring.stake.') + i,
        prefab: 'town.plot-crate',
        pos: [p.x, ground.islandH(p.x, p.z) + 0.4 + Math.floor(i / 4) * 0.8, p.z],
        scale: [0.8, 0.8, 0.8],
      },
      { owner, batch: { target: batch, index: i } },
    );
    batch.mesh.setColorAt(i, tint);
    return crate;
  });
  const p = point(-2.6, 5.4, 0);
  const board = instantiate(
    'railway.waiting-board',
    {
      id: steel ? 'gorge.steel.progress' : 'ring.stone.progress',
      prefab: 'railway.waiting-board',
      pos: [p.x, ground.islandH(p.x, p.z), p.z],
      rot: [yaw + Math.PI / 2, 0, 0],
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
      const count = steel ? t.steel : t.stone;
      if (!visible && (steel || !t.giftStone)) {
        hide();
        return;
      }
      crates.forEach((c, i) => c.setEnabled(visible && i < Math.ceil(count / 2)));
      const names = steel
        ? []
        : accounts(w)
            .filter((a) => a.workThanks & 64)
            .map((a) => rules.roster.nameOf(rules.roster.indexOf(a.pid)))
            .filter(Boolean);
      const thanks = names.length ? '[Placeholder: Thanks ' + names.join(', ') + ']' : '';
      const delivered = Math.min(16, count);
      const lines = visible
        ? growingLines(0, 0, delivered, 16, thanks, steel ? 'Steel' : 'Stone')
        : ['[Placeholder: Stone ' + delivered + ' / 16]', thanks];
      board.setEnabled(true);
      if (label !== lines.join('\n')) {
        label = lines.join('\n');
        board.relabel('sign', lines);
      }
    },
  };
}
