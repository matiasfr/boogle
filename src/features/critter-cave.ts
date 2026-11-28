import * as THREE from 'three/webgpu';
import { wildlifeSiteAlarms } from '../place/wildlife-alarms.ts';
import { positionLocal, positionGeometry, sin, time, instanceIndex, float, vec3 } from 'three/tsl';
import { reducedMotion } from '../constants.ts';
import { rowWorld, rowY } from '../entities/railway/row-path.ts';
import { defineKind, spawn } from '../entity/entity.ts';
import { onGraphicsChange } from '../graphics-settings.ts';
import { platformById } from '../physics/platforms.ts';
import {
  sampleWildlifeFriends,
  wildlifeFriendNear,
  wildlifeZone,
  wildlifeEngineIds,
  reducedWildlife,
} from '../place/wildlife.ts';
import { me } from '../player/state.ts';
import { createPool } from '../render/instances.ts';
import { ROW_LINE } from '../sim/railway-route.ts';
import { RAIL_LINES } from '../sim/railway-lines.ts';
import { WORLD_LINES } from '../sim/railway-world-lines.ts';

const line = ROW_LINE.cave;
const route = WORLD_LINES.find((r) => r.id === 'cave')!;
const halt = route.halts.find((h) => h.name === 'Saltpan Halt')!;
const engines = wildlifeEngineIds(RAIL_LINES[line]!.joins!.line);
const mouthS = route.ends.find((e) => e.at === 'start')!.sCm / 100;
const mouth = { ...rowWorld(line, mouthS, 0, { x: 0, z: 0 }), y: rowY(line, mouthS) };
const flat = { x: halt.x / 100, y: halt.y / 100, z: halt.z / 100 };

// The two roof spans follow the straight authored chords, including at the row's smoothed bend.
function hoodSpan(chord: number, start: number, end: number, ceiling: number) {
  const a = route.pts[chord]!,
    b = route.pts[chord + 1]!;
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const ux = dx / length,
    uz = dz / length;
  return (p: { x: number; y: number; z: number }) => {
    const x = p.x - a[0] / 100,
      z = p.z - a[1] / 100;
    const along = x * ux + z * uz;
    return p.y >= -2 && p.y < ceiling && along >= start && along <= end && Math.abs(x * uz - z * ux) < 6.5;
  };
}
const underEntrance = hoodSpan(0, 45, 65.3, 11);
const underReturn = hoodSpan(1, 0, 14.7, 10.97);

function arriving(at: typeof mouth) {
  for (const id of engines) {
    const b = platformById(id)?.body;
    if (!b) continue;
    const dx = at.x - b.position.x,
      dz = at.z - b.position.z;
    if (Math.hypot(dx, at.y - b.position.y, dz) < 30 && dx * b.velocity.x + dz * b.velocity.z > Math.hypot(dx, dz))
      return true;
  }
  return false;
}

function insideHood(p: { x: number; y: number; z: number }) {
  return underEntrance(p) || underReturn(p);
}
function crabGeometry() {
  const shell = new THREE.OctahedronGeometry(1).scale(0.34, 0.14, 0.23).translate(0, 0.16, 0);
  const vertices = Array.from(shell.getAttribute('position').array);
  shell.dispose();
  for (const side of [-1, 1]) {
    for (const z of [-0.15, -0.04, 0.07, 0.18]) {
      vertices.push(side * 0.14, 0.15, z, side * 0.36, 0.12, z + 0.07, side * 0.51, 0, z + 0.11);
    }
    vertices.push(side * 0.15, 0.14, 0.15, side * 0.36, 0.24, 0.35, side * 0.37, 0.13, 0.21);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function habitat(mote: boolean, i: number) {
  const phase = 2.4 * i;
  if (mote) {
    // Two straight reaches, clear of the overlapping roofs at the elbow.
    const s = mouthS + (i % 2 ? 16 : -6) + (Math.floor(i / 2) % 7);
    return {
      ...rowWorld(line, s, 3.6 * Math.sin(phase), { x: 0, z: 0 }),
      y: 9.65 + 0.6 * Math.cos(phase),
      phase,
      wake: 0,
    };
  }
  // The eastern shore strip lies 0.035 m above the flat. Keep the full retreat on its starting surface.
  const shore = i % 2 === 1;
  return {
    x: flat.x + (shore ? 132 : 26) + 3 * Math.sin(phase),
    y: shore ? 3.035 : 3,
    z: flat.z + 9 * Math.cos(phase),
    phase,
    wake: 0,
  };
}

defineKind('cave-glow-motes', { update: 1 });
defineKind('cave-glow-motes-zone', { update: 3 });
defineKind('saltpan-skitter-crabs', { update: 1 });
defineKind('saltpan-skitter-crabs-zone', { update: 3 });
for (const mote of [true, false]) {
  const at = mote ? mouth : flat;
  const kind = mote ? 'cave-glow-motes' : 'saltpan-skitter-crabs';
  wildlifeZone(kind + '-zone', at.x, at.z, mote ? 85 : 200, mote ? 105 : 220, () => {
    const material = mote
      ? new THREE.MeshBasicNodeMaterial({
          color: '#b7ffe1',
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      : new THREE.MeshStandardNodeMaterial({ color: '#aa4d32', side: THREE.DoubleSide, flatShading: true });
    if (!mote && !reducedMotion) {
      const legs = positionGeometry.x.abs().sub(0.35).max(0);
      material.positionNode = positionLocal.add(
        vec3(
          0,
          sin(time.mul(13).add(float(instanceIndex)).add(positionGeometry.z.mul(22)))
            .add(1)
            .mul(legs)
            .mul(0.15),
          0,
        ),
      );
    }
    const count = mote ? 40 : 20;
    const geometry = mote ? new THREE.IcosahedronGeometry(0.085) : crabGeometry();
    const pool = createPool(geometry, material, count);
    pool.mesh.name = kind;
    const animals = Array.from({ length: count }, (_, i) => habitat(mote, i));
    const color = new THREE.Color();
    if (mote) pool.mesh.setColorAt(0, color);
    let low = reducedWildlife();
    const off = onGraphicsChange(() => {
      low = reducedWildlife();
    });
    const cue = mote ? undefined : wildlifeSiteAlarms(kind, 'scuttle', 12);
    let clock = 0;
    return spawn({
      kind,
      mesh: pool.mesh,
      update({ dt }) {
        const friends = sampleWildlifeFriends();
        if (!reducedMotion) clock += dt;
        const train = arriving(at);
        const b = me.entered && me.body;
        const runner = mote && b && Math.hypot(b.velocity.x, b.velocity.z) > 3 && insideHood(b.position);
        pool.begin();
        for (let i = 0; i < count / (low ? 2 : 1); i++) {
          const p = animals[i]!;
          const near =
            b &&
            (!mote || runner) &&
            Math.hypot(b.position.x - p.x, b.position.y - p.y, b.position.z - p.z) < (mote ? 8 : 5);
          const friend = wildlifeFriendNear(
            friends,
            p,
            mote ? 8 : 5,
            mote ? 'run' : 'visit',
            mote ? insideHood : undefined,
          );
          const alarm = near || friend || (train && (mote || i % 2 === 0));
          if (!reducedMotion) p.wake = THREE.MathUtils.clamp(p.wake + dt * (alarm ? 3 : -0.8), 0, 1);
          const a = clock + p.phase + p.wake * 3;
          const r = 0.24 + 0.48 * p.wake;
          const scale = mote ? 1 + p.wake : 1;
          const x = p.x + (mote ? r * Math.cos(a) : 1.8 * p.wake);
          if (!reducedMotion && alarm) cue?.mark(i % 2, { x, z: p.z });
          pool.push(
            x,
            p.y + (mote ? (0.24 + 0.24 * p.wake) * Math.sin(a) : 0),
            p.z + (mote ? 0.25 * Math.sin(a) : 0),
            0,
            0,
            0,
            1,
            scale,
            scale,
            scale,
          );
          if (mote) pool.mesh.setColorAt(i, color.setScalar(3 + p.wake * 7));
        }
        if (pool.mesh.instanceColor) pool.mesh.instanceColor.needsUpdate = true;
        cue?.finish();
        pool.end();
      },
      dispose() {
        off();
        pool.mesh.dispose();
        geometry.dispose();
        material.dispose();
      },
    });
  });
}
