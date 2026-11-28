import * as THREE from 'three/webgpu';
import { wildlifeSiteAlarms } from '../place/wildlife-alarms.ts';
import { reducedMotion } from '../constants.ts';
import { AREA_CENTRES, FREE_MORE, MOUNT_NEAR } from '../entities/route-greybox/leg2-layout.ts';
import { defineKind, spawn } from '../entity/entity.ts';
import { onGraphicsChange } from '../graphics-settings.ts';
import { platformById } from '../physics/platforms.ts';
import { waterField } from '../physics/water-field.ts';
import {
  sampleWildlifeFriends,
  wildlifeFriendNear,
  wildlifeRunnerNear,
  reducedWildlife,
  wildlifeEngineIds,
  wildlifePool,
  wildlifeZone,
} from '../place/wildlife.ts';
import { me } from '../player/state.ts';
import { createPool } from '../render/instances.ts';
import { ROW_LINE } from '../sim/railway-route.ts';

const centre = AREA_CENTRES.bell;
const engines = [...new Set([...wildlifeEngineIds(ROW_LINE.ns), ...wildlifeEngineIds(ROW_LINE.bay)])];
// The lower cut follows the ns bed. At the eastern wall only a narrow strip remains between wall and piles.
const nz = 0.9981 / Math.hypot(0.9981, 0.0612),
  nx = -0.0612 / Math.hypot(0.9981, 0.0612);
function bellAt(n: number, e: number, y: number) {
  return { x: centre.x + n * nx + e * nz, z: centre.z + n * nz - e * nx, y };
}
const rocks = [bellAt(-34, 8.8, 0.55), bellAt(45, -8.65, 0.55), bellAt(-39, 8.8, 0.55), bellAt(51, -8.65, 0.55)];
function habitat(flying: boolean, i: number) {
  const phase = i * 2.4;
  if (!flying) {
    // The west platform stops six metres short of the adjoining deck. The last pair of
    // bents frames a pocket of water visible from the outside corner of the deck.
    if (i % 4 === 3) return bellAt(23.2 + Math.sin(phase), -7.1 + 0.08 * Math.cos(phase), 0);
    const end = i % 2 ? -1 : 1;
    const along = (end > 0 ? -20 : 31.5) - end * (Math.floor(i / 2) % 4) * 1.65;
    return bellAt(along + Math.sin(phase), end * (8.1 + 0.15 * Math.cos(phase)), 0);
  }
  const pair = Math.floor(i / 2);
  if (i % 2 === 0) {
    const rock = rocks[pair % rocks.length]!;
    return { x: rock.x, y: rock.y, z: rock.z + (Math.floor(pair / rocks.length) - 1) * 0.75 };
  }
  // Upper end of the ramp parapet and the outer ends of the timber-faced bay lip.
  if (pair < 3) {
    const n = -26 + pair * 0.8;
    return bellAt(n, -21.1, 16.9 - (pair * 0.8 * 11) / 20.4);
  }
  return bellAt(pair % 2 === 0 ? -29.8 : 0.8, -41 - Math.floor(pair / 2) * 0.95, 15.98);
}

function population(flying: boolean, count: number) {
  const kind = flying ? 'flock' : 'school';
  const pool = wildlifePool(kind, count, flying ? '#ffedbf' : '#fd955a', !reducedMotion);
  pool.mesh.name = 'critter-bell-' + kind;
  if (flying) {
    // Dark primaries keep a folded wing legible against the pale upper deck.
    const positions = pool.mesh.geometry.getAttribute('position');
    const colors = new THREE.Float32BufferAttribute(new Float32Array(positions.count * 3), 3);
    for (let j = 0; j < positions.count; j++) {
      if (Math.abs(positions.getX(j)) > 0.5) colors.setXYZ(j, 0.035, 0.06, 0.09);
      else colors.setXYZ(j, 1, 1, 1);
    }
    (pool.mesh.material as THREE.Material).vertexColors = true;
    pool.mesh.geometry.setAttribute('color', colors);
  }
  const animals = Array.from({ length: count }, (_, i) => {
    const home = habitat(flying, i);
    const restingY = flying ? home.y + 0.08 : waterField.surfaceAt(home.x, home.z) - 0.065;
    const pair = Math.floor(i / 2);
    const site = flying ? (i % 2 === 0 ? pair % rocks.length : pair < 3 ? 4 : 5 + (pair % 2)) : i % 4 === 3 ? 2 : i % 2;
    return { home, ...home, restingY, site, phase: i * 2.4, alarm: 0, lift: 0, heading: i * 2.4 };
  });
  return { flying, pool, animals, alarm: wildlifeSiteAlarms('bell-' + kind, kind) };
}

type Point = { x: number; y: number; z: number };
defineKind('bell-wildlife', { update: 1 });
defineKind('bell-wildlife-zone', { update: 3 });
function mount() {
  const mesh = new THREE.Group();
  const groups = [population(true, 18), population(false, 36)];
  for (const g of groups) mesh.add(g.pool.mesh);
  const stone = new THREE.MeshStandardNodeMaterial({ color: '#766856', flatShading: true });
  const shore = createPool(new THREE.IcosahedronGeometry(1), stone, rocks.length);
  shore.mesh.name = 'critter-bell-shore';
  shore.begin();
  for (const p of rocks) shore.push(p.x, -0.15, p.z, 0, 0, 0, 1, 1.1, 0.83, 2);
  shore.end();
  mesh.add(shore.mesh);

  let low = reducedWildlife();
  const unsubscribe = onGraphicsChange(() => {
    low = reducedWildlife();
  });
  const trains: Point[] = new Array(engines.length);
  let clock = 0;
  return spawn({
    kind: 'bell-wildlife',
    mesh,
    update({ dt }) {
      const friends = sampleWildlifeFriends();
      if (!reducedMotion) clock += dt;
      const player = me.entered && me.body ? me.body.position : null;
      const plunging = me.body && player && me.body.velocity.y < -1.2 && player.y < 2;
      let trainCount = 0;
      for (const id of engines) {
        const b = platformById(id)?.body;
        if (b && b.position.y > 0 && Math.hypot(b.velocity.x, b.velocity.z) > 0.1) trains[trainCount++] = b.position;
      }
      for (const { flying, pool, animals, alarm } of groups) {
        pool.begin();
        pool.mesh.castShadow = flying && !low;
        for (let i = 0; i < animals.length / (low ? 2 : 1); i++) {
          const p = animals[i]!;
          let source: Point | null = null;
          let nearest = flying ? 44 : 20;
          for (let j = 0; j < trainCount; j++) {
            const t = trains[j]!;
            if (!flying && t.y > 9) continue;
            const distance = Math.hypot(t.x - p.x, t.y - p.y, t.z - p.z);
            if (distance < nearest) {
              source = t;
              nearest = distance;
            }
          }
          if (
            !flying &&
            player &&
            (plunging || me.swimming) &&
            Math.hypot(player.x - p.x, player.y - p.y, player.z - p.z) < 6
          )
            source = player;
          source ??=
            (flying
              ? wildlifeRunnerNear(friends, p, 5)
              : (wildlifeFriendNear(friends, p, 6, 'swim') ?? wildlifeFriendNear(friends, p, 6, 'dive'))) ?? null;
          if (!reducedMotion && source) {
            const target = Math.atan2(p.x - source.x, p.z - source.z);
            const delta = target - p.heading;
            p.heading += Math.atan2(Math.sin(delta), Math.cos(delta)) * -Math.expm1(-7 * dt);
            p.alarm = flying ? 2 : 0.9;
          }
          p.lift = reducedMotion ? 0 : THREE.MathUtils.clamp(p.lift + dt * (p.alarm ? 2.8 : -0.9), 0, 1);
          p.alarm = Math.max(0, p.alarm - dt);
          const a = p.phase + clock;
          const dx = Math.sin(p.heading),
            dz = Math.cos(p.heading);
          // Follow the channel length; limit lateral excursions to the open water beside the bents.
          const along = (flying ? 0 : 0.8 * Math.sin(a)) + (dx * nx + dz * nz) * (flying ? 3 : 2.3) * p.lift;
          const across = flying ? 0 : 0.18 * Math.cos(a) + (dx * nz - dz * nx) * 0.22 * p.lift;
          p.x = p.home.x + nx * along + nz * across;
          p.z = p.home.z + nz * along - nx * across;
          p.y = reducedMotion
            ? p.restingY
            : flying
              ? p.home.y + 0.08 + (5.5 + 0.45 * Math.sin(a * 2)) * p.lift
              : waterField.surfaceAt(p.x, p.z) - 0.065;
          const yaw =
            (!flying && !p.alarm
              ? Math.atan2(nx * Math.cos(a) - nz * 0.225 * Math.sin(a), nz * Math.cos(a) + nx * 0.225 * Math.sin(a))
              : p.heading) / 2;
          if (p.alarm && !reducedMotion) alarm.mark(p.site, p);
          pool.push(p.x, p.y, p.z, 0, Math.sin(yaw), 0, Math.cos(yaw), 1.18, 1.18, 1.18);
        }
        alarm.finish();
        pool.end();
      }
    },
    dispose() {
      unsubscribe();
      for (const { pool } of groups) {
        pool.mesh.dispose();
        pool.mesh.geometry.dispose();
        (pool.mesh.material as THREE.Material).dispose();
      }
      shore.mesh.dispose();
      shore.mesh.geometry.dispose();
      stone.dispose();
    },
  });
}
wildlifeZone('bell-wildlife-zone', centre.x, centre.z, MOUNT_NEAR, MOUNT_NEAR + FREE_MORE, mount);
