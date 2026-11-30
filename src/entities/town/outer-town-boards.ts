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
import { freightStake } from './freight-stake.ts';
import type { townReadyCue } from './town-ready-cue.ts';
import { legDone } from '../../sim/railway-queries-route.ts';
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
  plot?: { second: boolean; entrance?: ReturnType<typeof townReadyCue> },
) {
  const yaw = Math.atan2(site.nx, site.nz),
    index = plot?.second ? 1 : 0,
    slot = town * 16 + index,
    centre = point(0, 0, 0);
  // The shell's box length is its local z axis, along the porch width.
  const footing = { point, yaw: yaw + Math.PI / 2, floor: site.floor, deck: 4, flat: true };
  const building = createHangoutBuilding(owner, { islandH: () => site.floor }, false, footing);
  const hub = plot?.second && (town === 3 || town === 4) ? town : undefined;
  const kinds = hub && TRADE.plots[hub][1].choices;
  const stake = hub && freightStake(owner, { islandH: () => site.floor }, point, yaw, hub);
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
    const kind = kinds?.[i] ?? first + i,
      side = (kinds ? i < kinds.length - 1 : i === 0) ? -1 : 1,
      p = point(side * 1.2, 4, 0);
    const labelSize = hub === 4 ? { w: 3.2, h: 3.3, faceX: side * 0.6 } : undefined;
    const begin = () => {
      release();
      held = kind;
    };
    const action: Interactable = {
      id: prefix + kind,
      at: p.clone().add(new THREE.Vector3(0, 1, 0)),
      verb: 'Hold to build',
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
        params: labelSize ? { kind, faceHeight: labelSize.h } : { kind },
        labels: { label: 'offer' },
      },
      {
        owner,
        texts: { offer: [name] },
        labelSize,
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
      const offered = !!(row && w && row.at < 0 && plotsStaked(w, town).includes(index));
      const money = w?.get(Till, w.single(Till))?.boogles ?? 0;
      const price = w && read ? plotPrice(w, town, index, read.trade().pricePct ?? 50) : 0;
      const affordable = money >= price;
      targets.length = 0;
      const growing = !!(stake && w && row && row.at < 0 && !offered && legDone(w, town === 3 ? 5 : 4));
      if (w && growing) stake?.update(w, true);
      else stake?.hide();
      fence(offered || growing);
      const picked = plot?.second ? w?.get(Plot, w.lookup(Plot, town * 16) ?? -1)?.kind : undefined;
      for (const b of boards) {
        const visible = offered && b.kind !== picked;
        const revealed = visible && !b.record.root.visible;
        b.record.setEnabled(visible);
        if (!visible) continue;
        plot?.entrance?.board(b.action.at, affordable);
        if (revealed || money !== lastMoney || price !== lastPrice)
          b.record.relabel('label', offerLines(b.name, b.kind, money, price));
        b.action.run = affordable ? b.begin : undefined;
        b.action.blocked = money < price ? 'Need ' + (price - money) + ' more Boogles' : undefined;
        b.action.verb = held === b.kind ? 'Hold ' + Math.floor(progress * 100) + '%' : 'Hold to build';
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
      const focus = held || boards.find((b) => b.action === focused)?.kind || 0;
      const preview = cues(offered, affordable, focus, row && row.at >= 0 ? row.kind : 0, performance.now() / 1000);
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

      return { active, preview };
    },
  };
}
