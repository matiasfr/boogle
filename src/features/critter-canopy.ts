import * as THREE from 'three/webgpu';
import { wildlifeSiteAlarms } from '../place/wildlife-alarms.ts';
import { reducedMotion } from '../constants.ts';
import { CANOPY_TRUNKS } from '../content/levels/leg3.ts';
import { railwayGlideOpen } from '../entities/railway/glide.ts';
import { AREA_CENTRES, FREE_MORE, MOUNT_NEAR } from '../entities/route-greybox/leg2-layout.ts';
import { defineKind, spawn } from '../entity/entity.ts';
import { onGraphicsChange } from '../graphics-settings.ts';
import { platformById } from '../physics/platforms.ts';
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
import { skyNow } from '../render/sky.ts';
import { ROW_LINE } from '../sim/railway-route.ts';
import { WORLD_LINES } from '../sim/railway-world-lines.ts';

const engines = wildlifeEngineIds(ROW_LINE.bay);
const halt = WORLD_LINES.find((line) => line.id === 'bay')!.halts.find((stop) => stop.name === 'Canopy Town')!;
const haltX = halt.x / 100,
  haltY = halt.y / 100,
  haltZ = halt.z / 100;
const mothers = CANOPY_TRUNKS.filter(([id]) => id === 'mother-2' || id === 'mother-0').reverse();
type Kind = 'drift' | 'perch' | 'flock';
function population(kind: Kind, count: number, colour: string) {
  const pool = wildlifePool(kind === 'drift' ? 'swarm' : 'flock', count, colour, !reducedMotion);
  pool.mesh.name = 'canopy-' + kind;
  const animals = Array.from({ length: count }, (_, i) => {
    const [, tx, tz, width] = mothers[i % mothers.length]!;
    const phase = i * 2.4;
    const row = Math.floor(i / mothers.length);
    let x = tx + Math.sin(phase) * 3.8;
    let z = tz - width / 2 - 0.34 * 0.8;
    let y = 15 + row * 1.8;
    if (kind === 'drift') {
      x = tx - 12 + 4 * Math.sin(phase);
      z = tz - 10 + 3 * Math.cos(phase);
      y = 16 + (row % 6) * 1.25;
    } else if (kind === 'flock') {
      x = -1060 + 6 * Math.sin(i * 1.37);
      z = -327 + 4 * Math.cos(i * 1.91);
      y = 24 + (i % 4) * 1.4;
    }
    return { x, y, z, phase, lift: 0 };
  });
  return {
    kind,
    pool,
    animals,
    cue:
      kind === 'drift'
        ? undefined
        : wildlifeSiteAlarms('canopy-' + kind, kind === 'perch' ? 'scuttle' : 'flock', kind === 'perch' ? 12 : 18),
  };
}

defineKind('canopy-wildlife', { update: 1 });
defineKind('canopy-wildlife-zone', { update: 3 });
function mount() {
  const mesh = new THREE.Group();
  const groups = [
    population('drift', 40, '#ffce59'),
    population('perch', 12, '#f3b079'),
    population('flock', 16, '#503d49'),
  ];
  for (const { pool } of groups) mesh.add(pool.mesh);
  let low = reducedWildlife();
  const off = onGraphicsChange(() => {
    low = reducedWildlife();
  });
  let clock = 0;
  return spawn({
    kind: 'canopy-wildlife',
    mesh,
    update({ dt }) {
      const friends = sampleWildlifeFriends();
      if (!reducedMotion) clock += dt;
      const body = me.entered && me.body;
      const wake = body && railwayGlideOpen() && Math.hypot(body.velocity.x, body.velocity.z) > 3;
      let arriving = false;
      for (const id of engines) {
        const train = platformById(id)?.body;
        if (!train) continue;
        const dx = haltX - train.position.x;
        const dz = haltZ - train.position.z;
        if (
          Math.hypot(dx, haltY - train.position.y, dz) < 40 &&
          train.velocity.x * dx + train.velocity.z * dz > Math.hypot(dx, dz)
        ) {
          arriving = true;
          break;
        }
      }
      for (const { kind, pool, animals, cue } of groups) {
        const perch = kind === 'perch';
        const scale = kind === 'drift' ? 0.45 : perch ? 0.8 : 1.1;
        const count = kind === 'drift' && skyNow.day < 0.35 ? 0 : animals.length / (low ? 2 : 1);
        pool.begin();
        pool.mesh.castShadow = kind !== 'drift' && !low;
        for (let i = 0; i < count; i++) {
          const p = animals[i]!;
          const near = body && Math.hypot(body.position.x - p.x, body.position.y - p.y, body.position.z - p.z) < 10;
          const alarm =
            (kind === 'flock'
              ? wildlifeRunnerNear(friends, p, 10)
              : wildlifeFriendNear(friends, p, 10, perch ? 'visit' : 'run')) ||
            (kind === 'perch' ? near : kind === 'flock' ? arriving : (wake && near) || (arriving && i % 2 === 0));
          if (!reducedMotion) p.lift = THREE.MathUtils.clamp(p.lift + dt * (alarm ? 2 : -0.7), 0, 1);
          const a = clock * (kind === 'flock' ? 0.85 : 1.35) + p.phase;
          const radius = kind === 'flock' ? 3 + 3 * p.lift : 1 + p.lift;
          const x = p.x + (perch ? 0 : Math.cos(a) * radius);
          const z = p.z + (perch ? -Math.sin(Math.PI * p.lift) * 0.7 : Math.sin(a) * radius);
          const y = p.y + (perch ? 1.6 * p.lift : 0.6 * Math.sin(2 * a) + 4 * p.lift);
          const yaw = perch ? 0 : -a / 2;
          const wingSpan = perch ? 0.45 + 0.55 * Math.sin(Math.PI * p.lift) : 1;
          if (alarm && !reducedMotion) cue?.mark(perch ? i % mothers.length : 0, { x, z });
          pool.push(x, y, z, 0, Math.sin(yaw), 0, Math.cos(yaw), scale * wingSpan, scale, scale);
        }
        cue?.finish();
        pool.end();
      }
    },
    dispose() {
      off();
      for (const { pool } of groups) {
        pool.mesh.dispose();
        pool.mesh.geometry.dispose();
        (pool.mesh.material as THREE.Material).dispose();
      }
    },
  });
}
const centre = AREA_CENTRES.canopy;
wildlifeZone('canopy-wildlife-zone', centre.x, centre.z, MOUNT_NEAR, MOUNT_NEAR + FREE_MORE, mount);
