import * as THREE from 'three/webgpu';
import { float, instanceIndex, positionGeometry, positionLocal, sin, time, vec3 } from 'three/tsl';
import { addPart, mergeParts } from '../render/geometry-parts.ts';
import { createPool, type Pool } from '../render/instances.ts';
import { patchNode } from '../render/material-patch.ts';
import { despawn, spawn, type GameEntity } from '../entity/entity.ts';
import { autoRung, graphicsInitial } from '../graphics-settings.ts';
import { onStart } from '../loop.ts';
import { me } from '../player/state.ts';
import { resident } from '../render/lod-level.ts';
import { lapSlots } from '../sim/railway-lap.ts';
import { RAIL_TRAINS } from '../sim/railway-lines.ts';

import { ball } from '../entities/ball/state.ts';
import { remotes, type Remote } from '../netplay/net.ts';

type Point3 = { x: number; y: number; z: number };
type WildlifeVisit = {
  point: Remote['target'];
  run: boolean;
  swim: boolean;
  dive: boolean;
  x: number;
  y: number;
  z: number;
  blockedThrough: number;
};
const visits = new WeakMap<NonNullable<Remote['avatar']>, WildlifeVisit>();
const frameVisits: WildlifeVisit[] = [];

/** Refresh once at the start of a wildlife update. Queries share this list until the next update. */
export function sampleWildlifeFriends(): readonly WildlifeVisit[] {
  frameVisits.length = 0;
  for (const friend of remotes.values()) {
    const pose = friend.pose;
    if (!friend.avatar || !pose) continue;
    const { a, b } = pose;
    const seconds = (b.time - a.time) / 1000;
    const dx = b.p[0]! - a.p[0]!,
      dy = b.p[1]! - a.p[1]!,
      dz = b.p[2]! - a.p[2]!;
    const distance = Math.hypot(dx, dy, dz);
    const p = friend.target;
    let visit = visits.get(friend.avatar);
    if (!visit) {
      visit = { point: p, run: false, swim: false, dive: false, x: p.x, y: p.y, z: p.z, blockedThrough: b.time };
      visits.set(friend.avatar, visit);
    }
    const jumped = Math.hypot(p.x - visit.x, p.y - visit.y, p.z - visit.z) > 8;
    visit.x = p.x;
    visit.y = p.y;
    visit.z = p.z;
    if (jumped || distance > 8 || distance > seconds * 60 || seconds > 0.5) visit.blockedThrough = b.time;
    if (seconds <= 0 || b.time <= visit.blockedThrough) continue;
    if (visit.blockedThrough !== -Infinity) {
      if (!distance) continue;
      visit.blockedThrough = -Infinity;
    }
    visit.point = p;
    visit.run = pose.over <= 100 && sampledSpeed(Math.hypot(dx, dz), seconds) >= 3;
    visit.swim = friend.state === 2;
    visit.dive = pose.over <= 100 && dy < -1.2 * seconds;
    frameVisits.push(visit);
  }
  return frameVisits;
}

export function wildlifeFriendNear(
  friends: readonly WildlifeVisit[],
  point: Point3,
  radius: number,
  mode: 'run' | 'swim' | 'visit' | 'dive' = 'run',
  accepts?: (p: Point3) => boolean,
) {
  for (const visit of friends) {
    if (mode !== 'visit' && !visit[mode]) continue;
    const p = visit.point;
    if (Math.hypot(p.x - point.x, p.y - point.y, p.z - point.z) < radius && (!accepts || accepts(p))) return p;
  }
}

export function wildlifeRunnerNear(friends: readonly WildlifeVisit[], point: Point3, radius: number) {
  const body = me.entered && me.body;
  if (
    body &&
    Math.hypot(body.velocity.x, body.velocity.z) >= 3 &&
    Math.hypot(body.position.x - point.x, body.position.y - point.y, body.position.z - point.z) < radius
  )
    return body.position;
  return wildlifeFriendNear(friends, point, radius);
}

function ballNear(x: number, y: number, z: number, radius: number) {
  const p = ball.pose.p;
  return !ball.held && Math.hypot(x - p.x, y - p.y, z - p.z) < radius;
}
export function ballSplashNear(x: number, y: number, z: number, radius: number) {
  return ball.pose.v.y < -1.2 && ball.pose.p.y < y + 0.7 && ballNear(x, y, z, radius);
}
export function ballMovingNear(x: number, y: number, z: number, radius: number) {
  const v = ball.pose.v;
  return Math.hypot(v.x, v.y, v.z) > 0.6 && ballNear(x, y, z, radius);
}
export function approachingTrain(
  body: { position: Point3; velocity: { x: number; z: number } },
  parked: Point3 & { ux: number; uz: number },
  range: number,
) {
  const dx = body.position.x - parked.x,
    dz = body.position.z - parked.z;
  const along = dx * parked.ux + dz * parked.uz;
  const speed = body.velocity.x * parked.ux + body.velocity.z * parked.uz;
  return (
    Math.abs(along) < range &&
    Math.abs(dx * parked.uz - dz * parked.ux) < 8 &&
    Math.abs(speed) > 0.1 &&
    along * speed < 0
  );
}
/**
 * Signed metres per second from displacement and the time between those two samples.
 * For a physics body, read its pose velocity directly. At 120 FPS, differencing 60 Hz
 * body positions over one render frame alternates between zero and twice the body's speed.
 */
export function sampledSpeed(distance: number, dt: number) {
  return dt > 0 ? distance / dt : 0;
}

export function turnWildlifeHeading(current: number, target: number, rate: number, dt: number) {
  const delta = target - current;
  return current + Math.atan2(Math.sin(delta), Math.cos(delta)) * -Math.expm1(-rate * dt);
}

export function wildlifeEngineIds(line?: number) {
  const slots = line === undefined ? RAIL_TRAINS.keys() : lapSlots(line, true);
  const ids = Array.from(slots, (slot) => `railway:train${slot}-0`);
  return line === undefined ? ['railway:T1:loco', ...ids] : ids;
}

export function reducedWildlife() {
  const rung = graphicsInitial('detail', ['auto', 'full', 'sea', 'shadows', 'lowest'], 'auto');
  return rung === 'auto' ? autoRung() > 0 : rung !== 'full';
}

export function wings() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0, 0.09, 0.34, -0.12, 0, -0.23, 0.12, 0, -0.23, 0, -0.07, 0.3, 0.12, 0, -0.23, -0.12, 0, -0.23, -0.08, 0.04,
        0.12, -0.78, 0.16, -0.13, -0.14, 0.02, -0.23, 0.08, 0.04, 0.12, 0.14, 0.02, -0.23, 0.78, 0.16, -0.13,
      ],
      3,
    ),
  );
  geometry.computeVertexNormals();
  return geometry;
}

export function placeSchoolFish(
  pool: Pool,
  water: { surfaceAt(x: number, z: number): number },
  x: number,
  z: number,
  depth: number,
  halfYaw: number,
  width: number,
  height: number,
  length: number,
) {
  pool.push(x, water.surfaceAt(x, z) - depth, z, 0, Math.sin(halfYaw), 0, Math.cos(halfYaw), width, height, length);
}

export function staggeredSchool(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 14);
    const along = ((i % 14) - 6.5) * 1.2 + (row % 2) * 0.6 + 0.66 * Math.sin(i * 2.37);
    return {
      along,
      side: (row - 1.5) * 0.9 + 0.68 * Math.cos(i * 1.79) + 0.45 * Math.sin(along * 0.46),
      depth: 0.085 + 0.018 * Math.sin(i * 1.31),
      width: 1.02 + 0.13 * Math.sin(i * 2.17),
      height: 0.42 + 0.065 * Math.cos(i * 1.83),
      length: 1.48 + 0.25 * Math.sin(i * 2.71),
    };
  });
}

export function sardinePool(count: number, animated: boolean) {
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
  if (animated)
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

export function wildlifePool(kind: 'school' | 'flock' | 'swarm', count: number, color: string, animated = true) {
  const aquatic = kind === 'school',
    bird = kind === 'flock';
  const material = new THREE.MeshStandardNodeMaterial({
    color,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const beat = sin(time.mul(bird ? 7 : aquatic ? 13 : 22).add(float(instanceIndex).mul(1.7)));
  if (animated)
    patchNode(material, 'positionNode', (prev) =>
      (prev ?? positionLocal).add(
        aquatic
          ? vec3(beat.mul(positionGeometry.z.min(0)).mul(0.28), 0, 0)
          : vec3(0, beat.mul(positionGeometry.x.abs()).mul(bird ? 0.32 : 0.18), 0),
      ),
    );
  const geometry = aquatic ? new THREE.ConeGeometry(0.12, 0.56, 5).rotateX(Math.PI / 2) : wings();
  return createPool(geometry, material, count);
}

export function wildlifeZone(
  kind: string,
  x: number,
  z: number,
  enter: number,
  leave: number,
  mount: () => GameEntity,
) {
  onStart(() => {
    let active: GameEntity | null = null;
    spawn({
      kind,
      update() {
        const p = me.body?.position;
        const near = p && resident(Math.hypot(p.x - x, p.z - z), !!active, enter, leave);
        if (near && !active) active = mount();
        else if (!near && active) {
          despawn(active);
          active = null;
        }
      },
    });
  });
}
