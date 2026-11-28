import * as THREE from 'three/webgpu';
import { wildlifeSiteAlarms } from '../place/wildlife-alarms.ts';
import { reducedMotion } from '../constants.ts';
import { consistOf } from '../entities/railway/cars.ts';
import { railwayWorldRead } from '../entities/railway/state.ts';
import { rowAt, rowWorld, rowY } from '../entities/railway/row-path.ts';
import { defineKind, spawn } from '../entity/entity.ts';
import { onGraphicsChange } from '../graphics-settings.ts';
import { waterField } from '../physics/water-field.ts';
import { platformById } from '../physics/platforms.ts';
import {
  sampleWildlifeFriends,
  wildlifeFriendNear,
  wildlifeRunnerNear,
  placeSchoolFish,
  reducedWildlife,
  sardinePool,
  staggeredSchool,
  wildlifeEngineIds,
  wildlifePool,
  wildlifeZone,
} from '../place/wildlife.ts';
import { me } from '../player/state.ts';
import { createPool } from '../render/instances.ts';
import { readableUnlit } from '../render/readable-unlit.ts';
import { routeRow } from '../sim/railway-queries-route.ts';
import { RAIL_GRANTS, ROW_LINE } from '../sim/railway-route.ts';
import { WORLD_LINES } from '../sim/railway-world-lines.ts';

const lanternIndex = RAIL_GRANTS.findIndex((g) => g.id === 'lantern');
const lantern = RAIL_GRANTS[lanternIndex]!.at;
const lx = lantern.x / 100,
  lz = lantern.z / 100,
  ly = lantern.y / 100;
const lanternPost = { x: lx, y: ly, z: lz };
const bay = WORLD_LINES.find((r) => r.id === 'bay')!;
const ns = WORLD_LINES.find((r) => r.id === 'ns')!;

function passage(line: number, station: number, follow: boolean) {
  const frame = rowAt(line, station, { x: 0, z: 0, ux: 0, uz: 0 });
  const y = rowY(line, station);
  const ids = wildlifeEngineIds(line);
  let escort = '';
  return () => {
    let next = '',
      offset = 0;
    for (const id of ids) {
      const b = platformById(id)?.body;
      if (!b) continue;
      const dx = b.position.x - frame.x,
        dz = b.position.z - frame.z;
      const along = dx * frame.ux + dz * frame.uz,
        speed = b.velocity.x * frame.ux + b.velocity.z * frame.uz;
      if (
        Math.abs(along) > 55 ||
        Math.abs(dx * frame.uz - dz * frame.ux) > 8 ||
        Math.abs(b.position.y - y) > 6 ||
        Math.abs(speed) < 1
      )
        continue;
      if (id !== escort && along * speed >= 0) continue;
      next = id;
      offset = along;
      if (id === escort) break;
    }
    escort = follow ? next : '';
    return next ? offset : undefined;
  };
}

defineKind('notch-wildlife-zone', { update: 3 });
defineKind('notch-wildlife', { update: 1 });
defineKind('causeway-wildlife-zone', { update: 3 });
defineKind('causeway-wildlife', { update: 1 });

wildlifeZone('notch-wildlife-zone', lx, lz, 160, 180, () => {
  const moths = createPool(
    new THREE.IcosahedronGeometry(0.105),
    readableUnlit(
      new THREE.MeshBasicNodeMaterial({
        color: '#ffba52',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
    40,
  );
  const birds = wildlifePool('flock', 16, '#333942', !reducedMotion);
  moths.mesh.name = 'lantern-moths';
  birds.mesh.name = 'arch-swifts';
  const mesh = new THREE.Group();
  mesh.add(moths.mesh, birds.mesh);
  // The stopping marker locates the player flatbed. Track the nose car at its own parked station.
  const front = consistOf({ line: ROW_LINE.bay, wagon: false, steel: false })[0]!.offset;
  const train = passage(ROW_LINE.bay, bay.stops[3]! / 100 + front, true);
  const wings = wildlifeSiteAlarms('notch-swifts', 'flock');
  let drift: number | undefined;
  let low = reducedWildlife(),
    clock = 0,
    swirl = 0,
    flight = 0;
  const flanks = [-1, 1].map((sign) => ({
    sign,
    point: { x: lx, y: 21, z: -1000 + 14 * sign },
    wheel: 0,
    alarm: false,
  }));
  const off = onGraphicsChange(() => {
    low = reducedWildlife();
  });
  return spawn({
    kind: 'notch-wildlife',
    mesh,
    update({ dt }) {
      const friends = sampleWildlifeFriends();
      const read = railwayWorldRead();
      const collected = read?.whole() && !!(routeRow(read.world()).grants & (1 << lanternIndex));
      const destination = collected ? 10 : 0;
      drift =
        drift === undefined || reducedMotion
          ? destination
          : drift + THREE.MathUtils.clamp(destination - drift, -6 * dt, 6 * dt);
      if (!reducedMotion) {
        clock += dt;
        const p = me.body?.position;
        const near =
          !collected &&
          ((p && Math.hypot(p.x - lx, p.z - lz, p.y - ly) < 7) || wildlifeFriendNear(friends, lanternPost, 7, 'visit'));
        swirl = THREE.MathUtils.clamp(swirl + dt * (near ? 1.6 : -0.6), 0, 1);
        const along = train();
        for (const flank of flanks) {
          flank.alarm = along !== undefined || !!wildlifeRunnerNear(friends, flank.point, 8);
          flank.wheel = THREE.MathUtils.clamp(flank.wheel + dt * (flank.alarm ? 1.2 : -0.4), 0, 1);
        }
        const target = THREE.MathUtils.clamp(along ?? 0, -24, 24);
        flight += THREE.MathUtils.clamp(target - flight, -18 * dt, 18 * dt);
      }
      moths.begin();
      for (let i = 0; i < 40 / (low ? 2 : 1); i++) {
        const a = clock * (0.7 + (i % 5) * 0.08) + i * 2.4,
          r = 1.15 + (i % 4) * 0.14 + swirl * 0.9;
        const opening = i % 4 === 3;
        moths.push(
          lx + r * Math.cos(a),
          ly + 4 + (i % 7) * 0.48 + 0.65 * Math.sin(a * 2),
          lz - (opening ? 10 : drift) + r * Math.sin(a),
          0,
          0,
          0,
          1,
          1,
          1,
          1,
        );
      }
      moths.end();
      birds.mesh.castShadow = !low;
      birds.begin();
      for (let i = 0; i < 16 / (low ? 2 : 1); i++) {
        const a = clock * 0.9 + i * 2.4,
          { sign: flank, wheel, alarm } = flanks[i % 2]!;
        const rx = 3 + wheel * 12,
          rz = 1 + wheel * 9;
        const yaw = Math.atan2(-rx * Math.sin(a), rz * Math.cos(a)) / 2;
        if (alarm)
          wings.mark(flank, {
            x: lx - flight + rx * Math.cos(a),
            z: -1000 + flank * (14 - 12 * wheel) + rz * Math.sin(a),
          });
        birds.push(
          lx - flight + rx * Math.cos(a),
          21 + (i % 4) + 2 * Math.sin(a),
          -1000 + flank * (14 - 12 * wheel) + rz * Math.sin(a),
          0,
          Math.sin(yaw),
          0,
          Math.cos(yaw),
          1.4,
          1,
          1,
        );
      }
      wings.finish();
      birds.end();
    },
    dispose() {
      off();
      for (const pool of [birds, moths]) {
        pool.mesh.dispose();
        pool.mesh.geometry.dispose();
        (pool.mesh.material as THREE.Material).dispose();
      }
    },
  });
});

// Halfway between two 20 m bents on the open span beyond Bell Rock.
const station = ns.stops[1]! / 100 + 16.8 + 250;
const home = rowWorld(ROW_LINE.ns, station, 12, { x: 0, z: 0 });
const dir = rowAt(ROW_LINE.ns, station, { x: 0, z: 0, ux: 0, uz: 0 });
wildlifeZone('causeway-wildlife-zone', home.x, home.z, 120, 145, () => {
  const school = staggeredSchool(56),
    fish = sardinePool(school.length, !reducedMotion);
  fish.mesh.name = 'causeway-mullet';
  const plip = wildlifeSiteAlarms('causeway-mullet', 'school');
  const train = passage(ROW_LINE.ns, station, false);
  let low = reducedWildlife(),
    clock = 0,
    scatter = 0;
  const off = onGraphicsChange(() => {
    low = reducedWildlife();
  });
  return spawn({
    kind: 'causeway-wildlife',
    mesh: fish.mesh,
    update({ dt }) {
      if (!reducedMotion) {
        clock += dt;
        scatter = THREE.MathUtils.clamp(scatter + dt * (train() === undefined ? -0.55 : 1.8), 0, 1);
      }
      fish.begin();
      for (let i = 0; i < school.length / (low ? 2 : 1); i++) {
        const f = school[i]!,
          phase = clock * 0.8 + i * 0.08;
        const along = f.along + Math.sin(phase),
          side = f.side + Math.cos(phase) + (i % 2 ? 4.8 : 0.45) * scatter;
        const x = home.x + dir.ux * along - dir.uz * side,
          z = home.z + dir.uz * along + dir.ux * side;
        const yaw =
          (Math.atan2(dir.ux, dir.uz) - 0.13 * Math.sin(clock * 0.28) + 0.065 * Math.sin(phase + i * 1.7)) / 2;
        if (scatter > 0) plip.mark(0, { x, z });
        placeSchoolFish(fish, waterField, x, z, f.depth, yaw, f.width, f.height, f.length);
      }
      plip.finish();
      fish.end();
    },
    dispose() {
      off();
      fish.mesh.dispose();
      fish.mesh.geometry.dispose();
      (fish.mesh.material as THREE.Material).dispose();
    },
  });
});
