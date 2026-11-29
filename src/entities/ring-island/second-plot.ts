import * as THREE from 'three/webgpu';
import type { ReadWorld } from '../../sim/railway-rows.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import type { Interactable } from '../../player/hands.ts';
import { handPosition, me } from '../../player/state.ts';
import { launch } from '../../player/throw.ts';
import { chargeOf } from '../../player/throw-curve.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import { dustRing } from '../../render/particle-effects.ts';
import { clank } from '../../render/machine-sfx.ts';
import { rules } from '../../world/game-world.ts';
import { accounts, town } from '../../sim/railway-rows.ts';
import { growingLines, paintBoard } from '../town/plot-board.ts';
import type { IslandGround } from './ground.ts';

type Point = (u: number, lat: number, y: number) => THREE.Vector3;

export function ringStake(owner: OwnedView, ground: IslandGround, point: Point, yaw: number) {
  const batch = createPrefabBatch('town.plot-crate', 8, owner);
  const stone = new THREE.Color('#949ca2');
  const crates = Array.from({ length: 8 }, (_, i) => {
    const p = point((i % 2) * 0.82 - 0.4, (Math.floor(i / 2) % 2) * 0.82, 0);
    const crate = instantiate(
      'town.plot-crate',
      {
        id: 'ring.stake.' + i,
        prefab: 'town.plot-crate',
        pos: [p.x, ground.islandH(p.x, p.z) + 0.4 + Math.floor(i / 4) * 0.8, p.z],
        scale: [0.8, 0.8, 0.8],
      },
      { owner, batch: { target: batch, index: i } },
    );
    batch.mesh.setColorAt(i, stone);
    return crate;
  });
  const p = point(-2.6, 5.4, 0);
  const board = instantiate(
    'railway.waiting-board',
    {
      id: 'ring.stone.progress',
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
      const t = town(w, 1);
      if (!visible && !t.giftStone) {
        hide();
        return;
      }
      crates.forEach((c, i) => c.setEnabled(visible && i < Math.ceil(t.stone / 2)));
      const names = accounts(w)
        .filter((a) => a.workThanks & 64)
        .map((a) => rules.roster.nameOf(rules.roster.indexOf(a.pid)))
        .filter(Boolean);
      const thanks = names.length ? '[Placeholder: Thanks ' + names.join(', ') + ']' : '';
      const lines = visible
        ? growingLines(0, 0, Math.min(16, t.stone), 16, thanks)
        : [
            '[Placeholder: Stone ' + Math.min(16, t.stone) + ' / 16]',
            names.length ? '[Placeholder: Thanks ' + names.join(', ') + ']' : '',
          ];
      board.setEnabled(true);
      if (label !== lines.join('\n')) {
        label = lines.join('\n');
        board.relabel('sign', lines);
      }
    },
  };
}

export function ringToss(owner: OwnedView, ground: IslandGround, point: Point) {
  const group = new THREE.Group();
  const rope = new THREE.MeshStandardMaterial({ color: 0xe3b879, roughness: 0.92 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xe8af4a, metalness: 0.5, roughness: 0.4 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.065, 8, 28), rope);
  ring.rotation.x = Math.PI / 2;
  const peg = point(1.8, 3.1, 0);
  const posts = [point(2.4, 6, 0), point(1.8, 8, 0), point(-1.2, 10, 0)];
  for (const p of posts) p.y = ground.islandH(p.x, p.z);
  for (const p of [peg, ...posts]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.19, 0.9, 14), brass);
    bollard.position.copy(p).y += 0.45;
    group.add(bollard);
  }
  group.add(ring);
  group.visible = false;
  owner.add(group);
  owner.cleanup(() => {
    rope.dispose();
    brass.dispose();
  });
  let mode: 'peg' | 'held' | 'flight' | 'rest' = 'peg',
    pressed = 0;
  const velocity = new THREE.Vector3();
  function reset() {
    mode = 'peg';
    pressed = 0;
    ring.position.copy(peg).y += 0.64;
  }
  reset();
  const pick: Interactable = {
    id: 'ring.toss.pick',
    at: ring.position,
    verb: '[Placeholder: Pick up ring]',
    run() {
      mode = 'held';
    },
  };
  const toss: Interactable = {
    id: 'ring.toss.throw',
    at: ring.position,
    verb: '[Placeholder: Toss ring]',
    run() {
      pressed = performance.now();
    },
    release() {
      if (!pressed || mode !== 'held') return;
      const shot = launch(null, chargeOf(performance.now() - pressed));
      pressed = 0;
      if (!shot) return;
      ring.position.copy(shot.p);
      velocity.copy(shot.v);
      mode = 'flight';
    },
  };
  const recall: Interactable = { id: 'ring.toss.recall', at: peg, verb: '[Placeholder: Recall rings]', run: reset };
  return {
    hide() {
      group.visible = false;
      reset();
    },
    update(on: boolean, dt: number, targets: Interactable[]) {
      group.visible = on;
      if (!on || !me.body) return;
      if (mode === 'held') {
        if (peg.distanceTo(me.body.position) > 18) reset();
        else {
          ring.position.copy(handPosition());
          targets.push(toss);
        }
      } else if (mode === 'flight') {
        const previous = ring.position.clone();
        ring.position.addScaledVector(velocity, dt);
        velocity.y -= 15 * dt;
        for (const [i, p] of posts.entries()) {
          const top = p.y + 0.9;
          if (previous.y < top || ring.position.y >= top) continue;
          const f = (previous.y - top) / (previous.y - ring.position.y);
          if (
            Math.hypot(
              previous.x + f * (ring.position.x - previous.x) - p.x,
              previous.z + f * (ring.position.z - previous.z) - p.z,
            ) > 0.23
          )
            continue;
          ring.position.copy(p).y += 0.18;
          clank(p.x, p.z, i);
          dustRing(p.x, p.y + 0.2, p.z);
          mode = 'rest';
          break;
        }
        const floor = ground.islandH(ring.position.x, ring.position.z) + 0.065;
        if (mode === 'flight' && ring.position.y <= floor) {
          ring.position.y = floor;
          mode = 'rest';
        }
        if (ring.position.distanceTo(peg) > 40) reset();
      } else if (ring.position.distanceTo(me.body.position) < 3.2) targets.push(pick);
      if (mode === 'rest' && peg.distanceTo(me.body.position) < 3.2) targets.push(recall);
    },
  };
}
