import * as THREE from 'three/webgpu';
import { float, instanceIndex, positionGeometry, positionLocal, sin, time, vec3 } from 'three/tsl';
import { BALL_R, reducedMotion } from '../constants.ts';
import { ball } from '../entities/ball/state.ts';
import { defineKind, spawn } from '../entity/entity.ts';
import { onGraphicsChange } from '../graphics-settings.ts';
import { platformById } from '../physics/platforms.ts';
import { waterField } from '../physics/water-field.ts';
import { reducedWildlife, wildlifeEngineIds, wildlifeZone } from '../place/wildlife.ts';
import { me } from '../player/state.ts';
import { addPart, mergeParts } from '../render/geometry-parts.ts';
import { createPool } from '../render/instances.ts';
import { RAIL_LINES } from '../sim/railway-lines.ts';
import { QUAY_HANGOUT, ROW_LINE } from '../sim/railway-route.ts';
import { WORLD_LINES } from '../sim/railway-world-lines.ts';

const halt = WORLD_LINES.find((r) => r.id === 'cave')!.halts.find((h) => h.name === 'Port Quay')!;
const hx = halt.x / 100,
  hz = halt.z / 100;
const engines = wildlifeEngineIds(RAIL_LINES[ROW_LINE.cave]!.joins!.line);
// The freight slab's along axis points outbound. Its positive lateral faces open water.
const ux = -QUAY_HANGOUT.nx,
  uz = -QUAY_HANGOUT.nz;
function at(along: number, lateral: number) {
  return { x: hx + ux * along + uz * lateral, z: hz + uz * along - ux * lateral };
}

function approaching() {
  for (const id of engines) {
    const b = platformById(id)?.body;
    if (!b) continue;
    const dx = hx - b.position.x,
      dz = hz - b.position.z;
    if (
      Math.hypot(dx, halt.y / 100 - b.position.y, dz) < 54 &&
      b.velocity.x * dx + b.velocity.z * dz > Math.hypot(dx, dz)
    )
      return true;
  }
  return false;
}

function pelicanPool(count: number) {
  const parts: THREE.BufferGeometry[] = [];
  const bone = new THREE.OctahedronGeometry(1);
  function part(x: number, y: number, z: number, w: number, h: number, d: number, colour: string) {
    addPart(parts, bone, new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z), colour);
  }
  part(0, 0.31, 0, 0.43, 0.31, 0.65, '#fff4da');
  part(0, 0.58, 0.4, 0.2, 0.34, 0.22, '#fff8e4');
  part(0, 0.65, 0.76, 0.16, 0.14, 0.41, '#db982e');
  for (const sign of [-1, 1]) {
    part(sign * 0.52, 0.39, -0.12, 0.62, 0.09, 0.32, '#f3e6c9');
    part(sign * 1.04, 0.38, -0.24, 0.36, 0.045, 0.17, '#665651');
  }
  const geometry = mergeParts(parts);
  for (const piece of parts) piece.dispose();
  bone.dispose();
  const material = new THREE.MeshStandardNodeMaterial({ vertexColors: true, flatShading: true });
  if (!reducedMotion)
    material.positionNode = positionLocal.add(
      vec3(
        0,
        sin(time.mul(3).add(float(instanceIndex)))
          .mul(positionGeometry.x.abs().sub(0.43).max(0))
          .mul(0.24),
        0,
      ),
    );
  return createPool(geometry, material, count);
}

function sardinePool(count: number) {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.OctahedronGeometry(1);
  addPart(parts, body, new THREE.Matrix4().makeScale(0.12, 0.11, 0.26), '#a3c9ce');
  addPart(parts, body, new THREE.Matrix4().makeScale(0.084, 0.035, 0.2).setPosition(0, 0.08, 0), '#598890');
  const tail = new THREE.BufferGeometry();
  tail.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, -0.19, -0.1, 0.015, -0.36, 0.1, 0.015, -0.36], 3),
  );
  tail.computeVertexNormals();
  addPart(parts, tail, new THREE.Matrix4(), '#789da4');
  const geometry = mergeParts(parts);
  for (const part of parts) part.dispose();
  body.dispose();
  tail.dispose();
  const material = new THREE.MeshStandardNodeMaterial({
    vertexColors: true,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  if (!reducedMotion)
    material.positionNode = positionLocal.add(
      vec3(
        sin(time.mul(13).add(float(instanceIndex)))
          .mul(positionGeometry.z.min(0))
          .mul(0.18),
        0,
        0,
      ),
    );
  return createPool(geometry, material, count);
}

defineKind('quay-wildlife', { update: 1 });
defineKind('quay-wildlife-zone', { update: 3 });
wildlifeZone('quay-wildlife-zone', hx, hz, 135, 160, () => {
  const birds = Array.from({ length: 8 }, (_, i) => ({ ...at(-24 + i * 1.65, 17.35), wake: 0, hold: 0 }));
  const school = at(-21, 32);
  const fish = Array.from({ length: 56 }, (_, i) => ({
    x: school.x + ((i % 8) - 3.5) * 0.59 + 0.18 * Math.sin(i * 2.4),
    z: school.z + (Math.floor(i / 8) - 3) * 0.52 + 0.24 * Math.cos(i * 1.7),
  }));
  const pelicans = pelicanPool(birds.length);
  const sardines = sardinePool(fish.length);
  const mesh = new THREE.Group();
  pelicans.mesh.name = 'harbour-pelicans';
  sardines.mesh.name = 'basin-sardines';
  mesh.add(pelicans.mesh, sardines.mesh);
  const gleam = new THREE.Color();
  sardines.mesh.setColorAt(0, gleam);
  let low = reducedWildlife();
  const off = onGraphicsChange(() => {
    low = reducedWildlife();
  });
  let clock = 0,
    split = 0,
    flash = 0;
  return spawn({
    kind: 'quay-wildlife',
    mesh,
    update({ dt }) {
      if (!reducedMotion) clock += dt;
      const body = me.entered && me.body;
      const p = body && body.position;
      const edge = p ? (p.x - hx) * uz - (p.z - hz) * ux : 0;
      const along = p ? (p.x - hx) * ux + (p.z - hz) * uz : 0;
      const onWall = p && edge >= 12 && edge <= 18.5 && Math.abs(along) <= 26.5 && p.y >= 2.96 && p.y <= 5.5;
      const running = onWall && body && Math.hypot(body.velocity.x, body.velocity.z) > 3;
      const train = approaching();
      pelicans.begin();
      pelicans.mesh.castShadow = !low;
      for (let i = 0; i < birds.length / (low ? 2 : 1); i++) {
        const bird = birds[i]!;
        const near = onWall && p && Math.hypot(p.x - bird.x, p.z - bird.z) < 5;
        if (!reducedMotion) {
          if (train || (near && (running || bird.wake > 0))) bird.hold = 2.2;
          else bird.hold = Math.max(0, bird.hold - dt);
          bird.wake = THREE.MathUtils.clamp(bird.wake + dt * (bird.hold ? 1.15 : -0.55), 0, 1);
        }
        const w = bird.wake,
          a = clock * 0.65 + i * 1.3;
        const lateral = w * (5 + 2 * Math.sin(a)),
          drift = w * 1.8 * Math.cos(a);
        const front = 1 - w + w * Math.cos(a),
          sideways = -w * Math.sin(a);
        const yaw = Math.atan2(uz * front + ux * sideways, -ux * front + uz * sideways);
        pelicans.push(
          bird.x + uz * lateral + ux * drift,
          2.96 + w * (2.2 + 0.45 * Math.cos(a)),
          bird.z - ux * lateral + uz * drift,
          0,
          Math.sin(yaw / 2),
          0,
          Math.cos(yaw / 2),
          0.48 + 0.52 * w,
          1,
          1,
        );
      }
      pelicans.end();
      const surface = waterField.surfaceAt(school.x, school.z);
      const inSchool = p && Math.hypot(p.x - school.x, p.z - school.z) < 5 && Math.abs(p.y - surface) < 1.4;
      const bp = ball.pose.p;
      const splash =
        !ball.held &&
        ball.pose.v.y < -1 &&
        Math.abs(bp.y - surface) < BALL_R + 0.18 &&
        Math.hypot(bp.x - school.x, bp.z - school.z) < 5;
      if (!reducedMotion) {
        if (splash || (inSchool && body && (body.velocity.y < -1.2 || split > 0))) flash = 1.1;
        else flash = Math.max(0, flash - dt);
        split = THREE.MathUtils.clamp(split + dt * (flash ? 3 : -0.8), 0, 1);
      }
      sardines.begin();
      for (let i = 0; i < fish.length / (low ? 2 : 1); i++) {
        const home = fish[i]!,
          a = clock * 0.9 + i * 0.016;
        const side = i % 8 < 4 ? -1 : 1;
        const x = home.x + 0.8 * Math.sin(a) + side * 2.8 * split,
          z = home.z + 0.65 * Math.cos(a);
        const yaw = Math.atan2(0.8 * Math.cos(a) + side * split, -0.65 * Math.sin(a)) / 2;
        sardines.push(x, waterField.surfaceAt(x, z) - 0.065, z, 0, Math.sin(yaw), 0, Math.cos(yaw), 0.78, 0.36, 1.3);
        sardines.mesh.setColorAt(i, gleam.setScalar(0.7 + 0.18 * Math.cos(a) + 1.6 * split));
      }
      sardines.mesh.instanceColor!.needsUpdate = true;
      sardines.end();
    },
    dispose() {
      off();
      for (const pool of [pelicans, sardines]) {
        pool.mesh.dispose();
        pool.mesh.geometry.dispose();
        (pool.mesh.material as THREE.Material).dispose();
      }
    },
  });
});
