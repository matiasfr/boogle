import * as THREE from 'three/webgpu';
import { reducedMotion } from '../constants.ts';
import { rowAt, rowWorld, rowY } from '../entities/railway/row-path.ts';
import { defineKind, spawn } from '../entity/entity.ts';
import { onGraphicsChange } from '../graphics-settings.ts';
import { platformById } from '../physics/platforms.ts';
import { waterField } from '../physics/water-field.ts';
import { reducedWildlife, sardinePool, wildlifeEngineIds, wildlifePool, wildlifeZone } from '../place/wildlife.ts';
import { RAIL_LINES } from '../sim/railway-lines.ts';
import { ROW_LINE, WALL_ISLETS } from '../sim/railway-route.ts';
import { WORLD_LINES } from '../sim/railway-world-lines.ts';

const line = ROW_LINE.cave;
const route = WORLD_LINES.find((r) => r.id === 'cave')!;
const fleet = wildlifeEngineIds(RAIL_LINES[line]!.joins!.line);
const canopy = route.stops[3]! / 100;
const last = WALL_ISLETS['wall-n1'] / 100;
// Along-row stations nearest the mapped shore and the distance to its face.
// The two central islets rise out of Canopy's 12 m terrace.
const shores = [
  ['s2', WALL_ISLETS['wall-s2'] / 100 - 60, 40],
  ['s1', WALL_ISLETS['wall-s1'] / 100 + 98, 62],
  ['cs', canopy + 35, 115],
  ['cn', canopy + 409, 189],
  ['n2', WALL_ISLETS['wall-n2'] / 100 + 30, 63],
  ['n1', last, 22],
] as const;

defineKind('wall-wildlife-s2', { update: 1 });
defineKind('wall-wildlife-s2-zone', { update: 3 });
defineKind('wall-wildlife-s1', { update: 1 });
defineKind('wall-wildlife-s1-zone', { update: 3 });
defineKind('wall-wildlife-cs', { update: 1 });
defineKind('wall-wildlife-cs-zone', { update: 3 });
defineKind('wall-wildlife-cn', { update: 1 });
defineKind('wall-wildlife-cn-zone', { update: 3 });
defineKind('wall-wildlife-n2', { update: 1 });
defineKind('wall-wildlife-n2-zone', { update: 3 });
defineKind('wall-wildlife-n1', { update: 1 });
defineKind('wall-wildlife-n1-zone', { update: 3 });
defineKind('wall-wildlife-deep', { update: 1 });
defineKind('wall-wildlife-deep-zone', { update: 3 });

function habitat(id: string, s: number, offset: number, fish: boolean) {
  const { x, z, ux, uz } = rowAt(line, s, { x: 0, z: 0, ux: 0, uz: 0 });
  const y = rowY(line, s);
  const rowYaw = Math.atan2(ux, uz);
  const home = rowWorld(line, s, offset, { x: 0, z: 0 });
  const kind = 'wall-wildlife-' + id;
  wildlifeZone(kind + '-zone', x, z, Math.abs(offset) + 95, Math.abs(offset) + 115, () => {
    const count = fish ? 56 : 16;
    const pool = fish ? sardinePool(count, !reducedMotion) : wildlifePool('flock', count, '#e5dcc4', !reducedMotion);
    pool.mesh.name = fish ? 'deep-span-fish' : 'chalk-gulls';
    const school = fish
      ? Array.from({ length: count }, (_, i) => {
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
        })
      : undefined;
    let low = reducedWildlife();
    const off = onGraphicsChange(() => {
      low = reducedWildlife();
    });
    let clock = 0,
      wake = 0,
      flight = 0,
      heading = 0;
    let escort = '';
    return spawn({
      kind,
      mesh: pool.mesh,
      update({ dt }) {
        if (!reducedMotion) {
          clock += dt;
          let approaching = false;
          let nextEscort = '';
          let target = 0;
          for (const id of fleet) {
            const body = platformById(id)?.body;
            if (!body) continue;
            const dx = x - body.position.x,
              dz = z - body.position.z;
            const along = ux * dx + uz * dz;
            const speed = ux * body.velocity.x + uz * body.velocity.z;
            if (
              Math.abs(along) < 55 &&
              Math.abs(dx * uz - dz * ux) < (fish ? 12 : 8) &&
              Math.abs(y - body.position.y) < 6 &&
              (speed * Math.sign(along) > 1 || (!fish && id === escort && Math.abs(speed) > 1))
            ) {
              approaching = true;
              if (!fish) {
                nextEscort = id;
                target = THREE.MathUtils.clamp(-along, -36, 36);
              }
              if (!escort || id === escort || fish) break;
            }
          }
          escort = nextEscort;
          if (!fish && dt > 0) {
            // Intercept the locomotive, follow it across this chalk face, then glide home.
            const rate = escort ? 36 : 8;
            const step = THREE.MathUtils.clamp(target - flight, -rate * dt, rate * dt);
            flight += step;
            const lean = THREE.MathUtils.clamp(step / (dt * 8), -1, 1);
            heading += (lean - heading) * (1 - Math.exp(-4 * dt));
          }
          wake = THREE.MathUtils.clamp(wake + dt * (approaching ? 1.8 : -0.55), 0, 1);
        }
        const schoolYaw = rowYaw - 0.13 * Math.sin(clock * 0.28) - wake * 1.1;
        pool.begin();
        pool.mesh.castShadow = !fish && !low;
        for (let i = 0; i < count / (low ? 2 : 1); i++) {
          const phase = clock * (fish ? 0.8 : 0.45) + i * (fish ? 0.08 : 2.4);
          const member = school?.[i];
          const along = member ? member.along + Math.sin(phase) : 4 * Math.sin(phase) + flight;
          const side = member ? member.side + Math.cos(phase) + wake * 4 : 1.8 * Math.cos(phase) + wake * 2;
          const px = home.x + ux * along - uz * side,
            pz = home.z + uz * along + ux * side;
          const py = member
            ? waterField.surfaceAt(px, pz) - member.depth
            : 18 + (i % 5) + 0.8 * Math.sin(phase) + wake * 3;
          const front = Math.cos(phase) + heading * 2;
          const across = -Math.sin(phase);
          const yaw =
            (member
              ? schoolYaw + 0.065 * Math.sin(phase + i * 1.7)
              : Math.atan2(ux * front - uz * across, uz * front + ux * across)) / 2;
          pool.push(
            px,
            py,
            pz,
            0,
            Math.sin(yaw),
            0,
            Math.cos(yaw),
            member?.width ?? 1.35,
            member?.height ?? 1,
            member?.length ?? 1,
          );
        }
        pool.end();
      },
      dispose() {
        off();
        pool.mesh.dispose();
        pool.mesh.geometry.dispose();
        (pool.mesh.material as THREE.Material).dispose();
      },
    });
  });
}

for (const [id, s, distance] of shores) habitat(id, s, 7 - distance, false);
habitat('deep', (last + route.stops[4]! / 100) / 2, 12, true);
