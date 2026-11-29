import * as THREE from 'three/webgpu';
import { townGreeting } from '../town/greeting.ts';
import { localTownPulls } from '../town/signal-state.ts';
import type { FrameCtx } from '../../loop.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { bell } from '../../render/machine-sfx.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { me } from '../../player/state.ts';
import { interactTarget, type Interactable } from '../../player/hands.ts';
import { ringPlotTargets } from './state.ts';
import { Plot, Till } from '../../sim/railway-components.ts';
import { plotsStaked, plotPrice } from '../../sim/railway-queries-trade.ts';
import { roomWorks } from '../../sim/railway-queries-room.ts';
import { rowHalt } from '../../sim/railway-route.ts';
import { PLOT_KIND, TRADE } from '../../sim/railway-trade-layout.ts';
import { PLOT_NAMES } from '../../place/railway-names.ts';
import { advanceHold } from '../../components/hold/view.ts';
import { net } from '../../netplay/net.ts';
import { railwayCommands, railwayWorldRead } from '../railway/state.ts';
import { fixedTelescope } from '../lookout/view.ts';
import { standWhenClear } from '../railway/frame-occupied.ts';
import type { IslandGround } from './ground.ts';
import { ringUL } from './ground.ts';
import { summitPathFoot } from './path.ts';
import { RING_HANGOUT, RING_HANGOUT_2, ringAt } from '../../sim/railway-ring-layout.ts';
import { ringToss } from './second-plot.ts';
import { freightStake } from '../town/freight-stake.ts';
import { createHangoutBuilding, yaw } from './hangout-building.ts';
import { offerLines, createChoiceCues, plotFence } from '../town/choice-plot-cues.ts';
import { townReadyCue } from '../town/town-ready-cue.ts';
import { paintBoard } from '../town/plot-board.ts';

export function createRingPlot(owner: OwnedView, ground: IslandGround) {
  const entry = ringAt(46800, -1100);
  const x = entry.x / 100,
    z = entry.z / 100;
  const cue = townReadyCue(owner, { x, y: ground.islandH(x, z), z }, yaw);
  const plots = [
    createPlot(owner, ground, 16, ringPlotTargets, cue),
    createPlot(owner, ground, 17, ringPlotTargets, cue),
  ];
  return {
    hide() {
      cue.reset();
      ringPlotTargets.length = 0;
      for (const p of plots) p.hide();
    },
    incoming(slot: number) {
      plots[slot - 16]?.incoming();
    },
    update(ctx: FrameCtx) {
      cue.reset();
      ringPlotTargets.length = 0;
      for (const p of plots) p.update(ctx);
    },
  };
}

function createPlot(
  owner: OwnedView,
  ground: IslandGround,
  slot: 16 | 17,
  targets: Interactable[],
  cue: ReturnType<typeof townReadyCue>,
) {
  const second = slot === 17,
    centre = second ? RING_HANGOUT_2 : RING_HANGOUT;
  const floor = centre.floor / 100;
  function hangoutPoint(u: number, lat: number, y: number) {
    const p = ringAt(centre.u + Math.round(100 * u), centre.lat + Math.round(100 * lat));
    return new THREE.Vector3(p.x / 100, floor + y, p.z / 100);
  }
  const site = { point: hangoutPoint, floor, yaw, deck: 6, flat: false };
  const tower = createHangoutBuilding(owner, ground, true, site, second),
    house = createHangoutBuilding(owner, ground, false, site, second);
  const stake = second ? freightStake(owner, ground, hangoutPoint, yaw, 1) : undefined;
  const toss = second ? ringToss(owner, ground, hangoutPoint) : undefined;
  const boardAt = hangoutPoint(0, 4, 0);
  let held = 0,
    progress = 0,
    active = 0,
    lastPull = -Infinity,
    rang = -Infinity;
  const release = () => {
    held = 0;
    progress = 0;
  };
  const near = (at: THREE.Vector3, radius: number) => !!me.body && at.distanceTo(me.body.position) < radius;
  // Both spare toppers occupy the left board anchor. Only the unpicked first building is enabled.
  const kinds = [PLOT_KIND.lookout, PLOT_KIND.bell];
  const boardKinds = second ? [...kinds, PLOT_KIND.ringtoss] : kinds;
  const ramp = second ? summitPathFoot() : undefined;
  const boardYaw = ramp ? Math.atan2(ramp.x - boardAt.x, ramp.z - boardAt.z) : yaw + Math.PI / 2;
  const boards = boardKinds.map((kind) => {
    const name = second ? `[Placeholder: ${PLOT_NAMES[kind]}]` : PLOT_NAMES[kind]!;
    const left = second ? kind !== PLOT_KIND.ringtoss : kind === PLOT_KIND.lookout;
    const offset = left ? -1.2 : 1.2;
    const at = second
      ? boardAt.clone().add(new THREE.Vector3(Math.cos(boardYaw) * offset, 0, -Math.sin(boardYaw) * offset))
      : hangoutPoint(offset, 4, 0);
    at.y = ground.islandH(at.x, at.z);
    const action: Interactable = {
      id: (second ? 'ring.plot.17.' : 'ring.plot.') + kind,
      verb: 'Hold to build',
      at: at.clone().add(new THREE.Vector3(0, 1, 0)),
      run: () => {
        release();
        held = kind;
      },
      release,
    };
    const record = instantiate(
      'town.choice-board',
      {
        id: action.id,
        prefab: 'town.choice-board',
        params: { kind },
        labels: { label: 'offer' },
        pos: [at.x, at.y, at.z],
        rot: [boardYaw, 0, 0],
      },
      { owner, texts: { offer: [name] }, paintLabel: paintBoard, handlers: { 'town.plot-buy': () => [action] } },
    );
    record.setEnabled(false);
    return { action, begin: action.run, record, kind, name };
  });
  const cues = createChoiceCues(
    owner,
    boards.map((b) => ({ kind: b.kind, root: b.record.root })),
  );
  const fence = plotFence(owner, hangoutPoint(0, -0.6, 0), yaw, ground.islandH);
  const scopeAt = hangoutPoint(0, 0, 6);
  const eye = scopeAt.clone().add(new THREE.Vector3(0, 2.57, 0));
  const direction = new THREE.Vector3();
  let lastAimSecond = -1;
  const focus = () => {
    const read = railwayWorldRead();
    const works = read?.ready() ? roomWorks(read.world()) : null;
    const p = works && !works.done ? works.at : rowHalt('ring', 1);
    return direction.set(p.x / 100, p.y / 100 + 1, p.z / 100);
  };
  const modal = fixedTelescope(owner, eye, () => direction);
  const look: Interactable = {
    id: 'ring.lookout',
    verb: 'Look through it',
    at: eye,
    run: () => {
      focus();
      modal.lookThrough();
    },
  };
  const scope = instantiate(
    'lookout.telescope',
    { id: look.id, prefab: 'lookout.telescope', pos: [scopeAt.x, scopeAt.y, scopeAt.z], params: { aim: 0 } },
    { owner, handlers: { 'lookout.look': () => [look] } },
  );
  const cloth = new THREE.BufferGeometry();
  cloth.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0.36, 0, 0.07, 0.15, 0.95], 3));
  const dye = new THREE.MeshBasicMaterial({ color: 0xdf6947, side: THREE.DoubleSide });
  const flag = new THREE.Mesh(cloth, dye);
  flag.position.set(-0.78, 2.5, 0);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.86, 6), dye);
  staff.position.set(flag.position.x, 1.43, 0);
  scope.root.add(flag, staff);
  owner.cleanup(() => {
    staff.geometry.dispose();
    cloth.dispose();
    dye.dispose();
  });
  scope.setEnabled(false);
  const rope = hangoutPoint(0, 0, 1.25);
  const greet = townGreeting(
    owner,
    slot,
    rope,
    () => active === PLOT_KIND.bell,
    () => {
      rang = performance.now();
      bell(rope.x, rope.z, 400, 0.07);
    },
  );
  const metal = new THREE.MeshStandardMaterial({ color: 0xe1ab46, metalness: 0.48, roughness: 0.39 });
  const fibre = new THREE.MeshStandardMaterial({ color: 0xd1a375 });
  const signal = new THREE.MeshBasicMaterial({ color: 0xffdc58 });
  const pendulum = new THREE.Group();
  pendulum.position.copy(hangoutPoint(0, 0, 5.45));
  function part(geo: THREE.BufferGeometry, mat: THREE.Material, y: number) {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    pendulum.add(m);
    owner.cleanup(() => geo.dispose());
  }
  part(new THREE.CylinderGeometry(0.44, 0.88, 1.1, 24), metal, -0.55);
  part(new THREE.SphereGeometry(0.2, 12, 8), metal, -1.22);
  part(new THREE.CylinderGeometry(0.045, 0.045, 3.25, 8), fibre, -2.9);
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 60), signal);
  wave.name = 'ring:bell-signal';
  wave.rotation.x = Math.PI / 2;
  owner.add(pendulum, wave);
  owner.cleanup(() => {
    metal.dispose();
    fibre.dispose();
    signal.dispose();
  });
  pendulum.visible = wave.visible = false;
  function ring() {
    rang = performance.now();
    bell(rope.x, rope.z, 400);
  }
  const pull: Interactable = {
    id: 'ring.bell',
    verb: 'Ring bell',
    at: rope,
    run: () => {
      const now = performance.now();
      if (active !== PLOT_KIND.bell || !near(rope, 3.2) || now - lastPull < 1500) return;
      lastPull = now;
      ring();
      for (const hear of localTownPulls) hear(slot);
      net.room?.send({ t: 'bell', id: slot });
    },
  };
  const ropeRecord = instantiate(
    'ring.bell-rope',
    { id: pull.id, prefab: 'ring.bell-rope', pos: [rope.x, rope.y, rope.z] },
    { owner, handlers: { 'ring.pull-bell': () => [pull] } },
  );
  ropeRecord.setEnabled(false);
  let lastMoney = -1,
    lastPrice = -1;
  function hide() {
    stake?.hide();
    toss?.hide();
    fence(false);
    cues(false, false, 0, 0, 0);
    active = 0;
    release();
    lastMoney = -1;
    for (const b of boards) b.record.setEnabled(false);
    tower.construction(-1);
    house.construction(-1);
    tower.preview(false);
    house.preview(false);
    modal.stepBack();
    scope.setEnabled(false);
    ropeRecord.setEnabled(false);
    pendulum.visible = wave.visible = false;
  }
  return {
    hide,
    incoming: () => {
      if (active === PLOT_KIND.bell) ring();
    },
    update(ctx: FrameCtx) {
      greet(performance.now());
      const read = railwayWorldRead();
      if (!read?.ready()) {
        hide();
        return;
      }
      const w = read.world(),
        tick = read.tick();
      const row = w.get(Plot, w.lookup(Plot, slot) ?? -1);
      const picked = w.get(Plot, w.lookup(Plot, 16)!)?.kind;
      if (!row) {
        hide();
        return;
      }
      const offered = row.at < 0 && plotsStaked(w, 1).includes(slot - 16);
      stake?.update(w, row.at < 0 && !offered);
      const money = w.get(Till, w.single(Till))!.boogles,
        price = plotPrice(w, 1, slot - 16, read.trade().pricePct ?? 50);
      const labelChanged = money !== lastMoney || price !== lastPrice;
      const body = me.body;
      for (const b of boards) {
        const shown = offered && (!second || b.kind !== picked);
        if (shown) cue.board(b.record.root.position, money >= price);
        b.record.setEnabled(shown);
        if (!shown) continue;
        if (labelChanged) b.record.relabel('label', offerLines(b.name, b.kind, money, price));
        b.action.blocked = money < price ? 'Need ' + (price - money) + ' more Boogles' : undefined;
        b.action.run = money < price ? undefined : b.begin;
        b.action.verb = held === b.kind ? 'Hold ' + Math.floor(100 * progress) + '%' : 'Hold to build';
        if (near(b.action.at, 3.2) && near(boardAt, 3.2)) targets.push(...b.record.targets());
      }
      lastMoney = offered ? money : -1;
      lastPrice = price;
      if (held) {
        if (!offered || money < price || !targets.some((t) => t === boards.find((b) => b.kind === held)?.action))
          release();
        else if ((progress = advanceHold(progress, ctx.dt, true, 1)) >= 1) {
          railwayCommands()?.buy(slot, held);
          release();
        }
      }
      const fraction = row.at >= 0 ? (tick - row.at) / TRADE.buildTicks : -1;
      // From the approach, show the default blueprint. At the boards, follow the Interact prompt.
      const focused = targets.length ? interactTarget() : null;
      const choice = held || boards.find((b) => b.action.id === focused?.id)?.kind || 0;
      fence(offered || (second && row.at < 0));
      const preview = cues(
        offered,
        money >= price,
        choice,
        row && row.at >= 0 ? row.kind : 0,
        performance.now() / 1000,
      );
      tower.preview(preview === PLOT_KIND.lookout);
      house.preview(preview === PLOT_KIND.bell || preview === PLOT_KIND.ringtoss);
      const towerOn = tower.construction(row.kind === PLOT_KIND.lookout ? fraction : -1);
      const houseOn = house.construction(
        row.kind === PLOT_KIND.bell || row.kind === PLOT_KIND.ringtoss ? fraction : -1,
      );
      active = towerOn ? PLOT_KIND.lookout : houseOn ? row.kind : 0;
      toss?.update(active === PLOT_KIND.ringtoss, ctx.dt, targets);
      if (body && active) {
        const p = ringUL(body.position.x, body.position.z);
        const inside =
          Math.abs(p.u - centre.u / 100) < 2.6 &&
          Math.abs(p.lat - centre.lat / 100) < 2.1 &&
          body.position.y >= floor &&
          body.position.y < floor + 3;
        tower.interior(inside);
        house.interior(inside);
      }
      if (towerOn) {
        const second = Math.floor(tick / 10);
        if (!scope.root.visible || second !== lastAimSecond) {
          const dest = focus();
          scope.root.rotation.y = Math.atan2(dest.x - eye.x, dest.z - eye.z);
          lastAimSecond = second;
        }
        if (!scope.root.visible) standWhenClear(scope.solids, () => scope.setEnabled(true));
        if (scope.root.visible && near(eye, 3.2) && !modal.open) targets.push(...scope.targets());
      } else modal.stepBack();
      if (!towerOn) scope.setEnabled(false);
      flag.rotation.x = Math.sin(performance.now() * 0.004) * 0.08;
      pendulum.visible = active === PLOT_KIND.bell;
      ropeRecord.setEnabled(pendulum.visible);
      if (pendulum.visible && near(rope, 3.2)) targets.push(...ropeRecord.targets());
      const age = (performance.now() - rang) / 1000;
      if (active === PLOT_KIND.bell && age < 2.4) {
        pendulum.rotation.z = Math.sin(age * 9) * Math.exp(-age * 2) * 0.4;
        wave.visible = true;
        wave.position.copy(pendulum.position);
        wave.position.y += 2 + age * 6;
        wave.scale.setScalar(1 + age * 3);
      } else {
        wave.visible = false;
        pendulum.rotation.z = 0;
      }
    },
  };
}
