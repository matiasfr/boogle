import * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';
import type { Interactable } from '../../player/hands.ts';
import { handPosition, me } from '../../player/state.ts';
import { launch } from '../../player/throw.ts';
import { chargeOf } from '../../player/throw-curve.ts';
import { dustRing } from '../../render/particle-effects.ts';
import { clank } from '../../render/machine-sfx.ts';
import type { IslandGround } from './ground.ts';

type Point = (u: number, lat: number, y: number) => THREE.Vector3;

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
