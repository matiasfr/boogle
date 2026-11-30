import * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';
import type { Interactable } from '../../player/hands.ts';
import { handPosition, me } from '../../player/state.ts';
import { launch } from '../../player/throw.ts';
import { chargeOf } from '../../player/throw-curve.ts';
import { dustRing } from '../../render/particle-effects.ts';
import { knock } from '../../render/fanfare.ts';
import { clank } from '../../render/machine-sfx.ts';
import { reducedMotion } from '../../constants.ts';
import { ringTossSync as sync } from './ring-toss-sync.ts';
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
  owner.cleanup(() => sync.enable(false));
  let pressed = 0;
  const velocity = new THREE.Vector3();
  const local = new THREE.Vector3();
  const { body } = sync;
  function placeHeldRing() {
    const socket = me.avatar?.userData.handSocket;
    if (!socket) {
      handPosition(ring.position);
      return;
    }
    socket.getWorldPosition(ring.position);
    // The palm grips the near rim. Peers receive this centre in the usual ring pose.
    const radius = ring.geometry.parameters.radius;
    ring.position.x -= Math.sin(me.yaw) * radius;
    ring.position.z -= Math.cos(me.yaw) * radius;
  }
  function storePose() {
    local.copy(ring.position).sub(peg).toArray(body.p);
    velocity.toArray(body.v);
  }
  function reset() {
    pressed = 0;
    ring.position.copy(peg).y += 0.64;
    velocity.set(0, 0, 0);
    storePose();
    sync.claim(0);
  }
  function ringer(i: number) {
    const p = posts[i]!;
    clank(p.x, p.z, i);
    if (!reducedMotion) dustRing(p.x, p.y + 0.2, p.z);
  }
  const pick: Interactable = {
    id: 'ring.toss.pick',
    at: ring.position,
    verb: 'Pick up ring',
    run() {
      if (body.m === 1) return;
      placeHeldRing();
      velocity.set(0, 0, 0);
      storePose();
      sync.claim(1);
    },
  };
  const toss: Interactable = {
    id: 'ring.toss.throw',
    at: ring.position,
    verb: 'Toss ring',
    run() {
      pressed = performance.now();
    },
    release() {
      if (!pressed || !sync.mine || body.m !== 1) return;
      const shot = launch(null, chargeOf(performance.now() - pressed));
      pressed = 0;
      if (!shot) return;
      ring.position.copy(shot.p);
      velocity.copy(shot.v);
      storePose();
      sync.claim(2);
      knock(0.25, 0.2);
    },
  };
  const recall: Interactable = { id: 'ring.toss.recall', at: peg, verb: 'Recall ring', run: reset };
  return {
    hide() {
      group.visible = false;
      pressed = 0;
      sync.enable(false);
    },
    update(on: boolean, dt: number, targets: Interactable[]) {
      group.visible = on;
      sync.enable(on);
      if (!on || !me.body) return;
      const hit = sync.update();
      if (hit >= 0) ringer(hit);
      ring.position.fromArray(body.p).add(peg);
      velocity.fromArray(body.v);
      if (!sync.mine) pressed = 0;
      if (body.m === 1) {
        if (!sync.mine) return;
        if (peg.distanceTo(me.body.position) > 18) reset();
        else {
          placeHeldRing();
          targets.push(toss);
        }
      } else if (body.m === 2 && sync.mine) {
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
          ringer(i);
          body.post = i;
          body.m = 3;
          velocity.set(0, 0, 0);
          break;
        }
        const floor = ground.islandH(ring.position.x, ring.position.z) + 0.065;
        if (body.m === 2 && ring.position.y <= floor) {
          ring.position.y = floor;
          body.m = 3;
          velocity.set(0, 0, 0);
        }
        if (ring.position.distanceTo(peg) > 40) reset();
      } else if (ring.position.distanceTo(me.body.position) < 3.2) targets.push(pick);
      if (sync.mine) storePose();
      if (body.m === 3 && peg.distanceTo(me.body.position) < 3.2) targets.push(recall);
    },
  };
}
