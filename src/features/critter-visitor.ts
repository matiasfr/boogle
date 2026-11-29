import * as THREE from 'three/webgpu';
import { attribute, positionGeometry, positionLocal, sin, uniform, vec3 } from 'three/tsl';
import { reducedMotion, SEA } from '../constants.ts';
import { railwayWorldRead } from '../entities/railway/state.ts';
import { defineKind, spawn } from '../entity/entity.ts';
import { crossing, spraySeconds, visitorHz, visitorOnset, visitorPose } from '../place/visitor-path.ts';
import { wildlifeZone } from '../place/wildlife.ts';
import { addPart, mergeParts } from '../render/geometry-parts.ts';
import { patchNode } from '../render/material-patch.ts';
import { playWildlifeBurst } from '../render/wildlife-sfx.ts';

defineKind('crossing-visitor-zone', { update: 3 });
defineKind('crossing-visitor', { update: 1 });

function visitorGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const matrix = new THREE.Matrix4();
  const body = new THREE.SphereGeometry(1, 12, 6);
  const vertices = body.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      span = Math.abs(x);
    vertices.setXYZ(
      i,
      x * 7.5,
      vertices.getY(i) * (0.55 - 0.33 * span),
      vertices.getZ(i) * (3.6 - 2.9 * span) - 1.7 * span,
    );
  }
  body.computeVertexNormals();
  addPart(parts, body, matrix, '#447d86');
  const tail = new THREE.ConeGeometry(0.32, 5, 8);
  tail.rotateX(-Math.PI / 2);
  addPart(parts, tail, matrix.makeTranslation(0, 0, -5.4), '#395d69');
  const bodyVertices = parts.reduce((n, g) => n + g.getAttribute('position').count, 0);
  const drop = new THREE.TetrahedronGeometry(0.19);
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5;
    addPart(parts, drop, matrix.makeTranslation(8 * Math.cos(angle), 0, 4 * Math.sin(angle)), '#e1f7ee');
  }
  const geometry = mergeParts(parts);
  const marks = new Float32Array(geometry.getAttribute('position').count);
  marks.fill(1, bodyVertices);
  geometry.setAttribute('droplet', new THREE.BufferAttribute(marks, 1));
  geometry.computeBoundingSphere();
  geometry.boundingSphere!.radius += 3;
  return { geometry, bodyVertices };
}

// Keep the room-to-page clock offset when the visitor leaves residency.
let roomTickOffset: number | undefined;

wildlifeZone('crossing-visitor-zone', crossing.x, crossing.z, 450, 450, () => {
  const { geometry, bodyVertices } = visitorGeometry();
  const material = new THREE.MeshStandardNodeMaterial({ vertexColors: true, flatShading: true });
  const beat = uniform(0),
    spray = uniform(0);
  if (!reducedMotion) {
    const drop = attribute('droplet', 'float');
    const wing = positionGeometry.x.abs();
    const lift = sin(beat.sub(wing.mul(0.32)))
      .mul(wing)
      .mul(0.13);
    patchNode(material, 'positionNode', (prev) =>
      (prev ?? positionLocal).add(
        vec3(
          drop.mul(spray).mul(positionGeometry.x).mul(0.14),
          drop.oneMinus().mul(lift).add(drop.mul(spray).mul(2.4)),
          drop.mul(spray).mul(positionGeometry.z).mul(0.14),
        ),
      ),
    );
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'crossing-visitor';
  mesh.visible = false;
  const roomOnset = visitorOnset(),
    localOnset = visitorOnset();
  let previousRoom: boolean | undefined;
  return spawn({
    kind: 'crossing-visitor',
    mesh,
    update({ elapsed }) {
      const read = railwayWorldRead();
      const room = read?.status() === 'ready';
      const localTick = elapsed * visitorHz;
      const tick = room ? read.tickNow() : localTick + (roomTickOffset ?? 0);
      if (room) roomTickOffset = tick - localTick;
      const p = visitorPose(tick, reducedMotion);
      const onset = (roomTickOffset !== undefined ? roomOnset : localOnset)(tick);
      mesh.visible = !reducedMotion || p.surfaced;
      mesh.position.set(p.x, SEA + p.height, p.z);
      if (onset && room === previousRoom && !reducedMotion)
        playWildlifeBurst('visitor', 'crossing-visitor', mesh.position, 35);
      previousRoom = room;
      mesh.rotation.y = p.yaw;
      beat.value = (p.seconds * Math.PI) / 2;
      const droplets = !reducedMotion && p.seconds < spraySeconds;
      spray.value = droplets ? Math.sin((Math.PI * p.seconds) / spraySeconds) : 0;
      geometry.setDrawRange(0, droplets ? Infinity : bodyVertices);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  });
});
