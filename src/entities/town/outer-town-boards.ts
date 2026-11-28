import * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { interactTarget, type Interactable } from '../../player/hands.ts';
import { me } from '../../player/state.ts';
import { Plot, Till } from '../../sim/railway-components.ts';
import { plotsStaked, plotPrice } from '../../sim/railway-queries-trade.ts';
import { TRADE } from '../../sim/railway-trade-layout.ts';
import { railwayCommands, railwayWorldRead } from '../railway/state.ts';
import { createHangoutBuilding } from '../ring-island/hangout-building.ts';
import { paintBoard } from './plot-board.ts';
import { createChoiceCues, offerLines, plotFence } from './choice-plot-cues.ts';

export function outerTownBoards(
  owner: OwnedView,
  site: { floor: number; nx: number; nz: number },
  point: (u: number, l: number, y: number) => THREE.Vector3,
  town: number,
  first: number,
  names: readonly string[],
  prefix: string,
) {
  const yaw = Math.atan2(site.nx, site.nz),
    slot = town * 16,
    centre = point(0, 0, 0);
  // The shell's box length is its local z axis, along the porch width.
  const footing = { point, yaw: yaw + Math.PI / 2, floor: site.floor, deck: 4, flat: true };
  const building = createHangoutBuilding(owner, { islandH: () => site.floor }, false, footing);
  const targets: Interactable[] = [];
  let held = 0,
    progress = 0,
    lastMoney = -1,
    lastPrice = -1;
  const release = () => {
    held = 0;
    progress = 0;
  };
  const near = (p: THREE.Vector3) => !!me.body && p.distanceTo(me.body.position) <= 3.2;
  const middle = point(0, 4, 1);
  // Placeholder building names, board text and interactions for the owner.
  const boards = names.map((name, i) => {
    const kind = first + i,
      p = point(i === 0 ? -1.2 : 1.2, 4, 0);
    const begin = () => {
      release();
      held = kind;
    };
    const action: Interactable = {
      id: prefix + kind,
      at: p.clone().add(new THREE.Vector3(0, 1, 0)),
      verb: '[Placeholder: Hold to build]',
      run: begin,
      release,
    };
    const record = instantiate(
      'town.choice-board',
      {
        id: action.id,
        prefab: 'town.choice-board',
        pos: [p.x, p.y, p.z],
        rot: [yaw, 0, 0],
        params: { kind },
        labels: { label: 'offer' },
      },
      {
        owner,
        texts: { offer: ['[Placeholder: ' + name + ']'] },
        paintLabel: paintBoard,
        handlers: { 'town.plot-buy': () => [action] },
      },
    );
    record.setEnabled(false);
    return { name, kind, begin, record, action };
  });
  const cues = createChoiceCues(
    owner,
    boards.map((b) => ({ kind: b.kind, root: b.record.root })),
  );
  const fence = plotFence(owner, point(0, -0.6, 0), yaw);

  return {
    targets,
    near,
    update(dt: number) {
      const read = railwayWorldRead();
      const w = read?.ready() ? read.world() : null;
      const row = w?.get(Plot, w.lookup(Plot, slot) ?? -1);
      const tick = read?.tick() ?? 0;
      const offered = !!(row && w && row.at < 0 && plotsStaked(w, town).includes(0));
      const money = w?.get(Till, w.single(Till))?.boogles ?? 0;
      const price = w && read ? plotPrice(w, town, 0, read.trade().pricePct ?? 50) : 0;
      targets.length = 0;
      fence(offered);
      for (const b of boards) {
        b.record.setEnabled(offered);
        if (!offered) continue;
        if (money !== lastMoney || price !== lastPrice)
          b.record.relabel('label', offerLines('[Placeholder: ' + b.name + ']', b.kind, money, price));
        b.action.run = money >= price ? b.begin : undefined;
        b.action.blocked = money < price ? 'Need ' + (price - money) + ' more Boogles' : undefined;
        b.action.verb = held === b.kind ? 'Hold ' + Math.floor(progress * 100) + '%' : '[Placeholder: Hold to build]';
        if (near(middle) && near(b.action.at)) targets.push(b.action);
      }
      lastMoney = offered ? money : -1;
      lastPrice = price;
      if (held) {
        if (!targets.some((t) => t.id === prefix + held) || money < price) release();
        else if ((progress += dt) >= 1) {
          railwayCommands()?.buy(slot, held);
          release();
        }
      }
      const focused = targets.length ? interactTarget() : null;
      const focus = held || (focused === boards[0]!.action ? first : focused === boards[1]!.action ? first + 1 : 0);
      const preview = cues(offered, money >= price, focus, row && row.at >= 0 ? row.kind : 0, performance.now() / 1000);
      building.preview(!!preview);
      const active = row && row.at >= 0 && building.construction((tick - row.at) / TRADE.buildTicks) ? row.kind : 0;
      if (!row || row.at < 0) building.construction(-1);
      const p = me.body?.position;
      if (p) {
        const dx = p.x - centre.x,
          dz = p.z - centre.z;
        building.interior(
          Math.abs(dx * site.nz - dz * site.nx) < 2.6 &&
            Math.abs(dx * site.nx + dz * site.nz) < 2.1 &&
            p.y >= site.floor &&
            p.y < site.floor + 3,
        );
      }

      return { active, preview: preview ?? 0 };
    },
  };
}
