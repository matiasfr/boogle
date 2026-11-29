// Verify the cave row and flood the compiled island colliders.
import { readFileSync, writeFileSync } from 'node:fs';
import { QUAY_CRANE, fenderAt } from '../../src/place/quay-crane.ts';
import { QUAY_HANGOUT, QUAY_BOARD_2, QUAY_HANGOUT_2, quayHangoutAt } from '../../src/sim/railway-route.ts';
import { ORIGIN } from '../../src/place/layout.ts';
import { inside, layout, parseMapPage, type XZ } from '../../src/sickle/map-data.ts';
import { quayRampOutline } from '../../src/sickle/quay-ramp-mouth.ts';
import { consistOf } from '../../src/entities/railway/cars.ts';
import { ENGINE_BOILER, ENGINE_CAB } from '../../src/entities/railway/engine.ts';
import { HEAD_BACK_CM, RAIL_LEGS, legFrame, legRack, rowPoint, rowSide } from '../../src/sim/railway-route.ts';
import { WORLD_LINES } from '../../src/sim/railway-world-lines.ts';
import prefabInput from '../../content/built/prefabs.json' with { type: 'json' };
import { loadPrefabArtifact, loadLevelArtifact } from '../../src/prefab/validate.ts';
import { heightAt, resolvePlacedColliders, reserveVolume, volumesOverlap } from './prefab-colliders.ts';
import { flood } from './flood.ts';
import { MOVER } from './mover.ts';
import type { Reserve } from '../../src/content/levels/leg2.ts';

export function shoreDistance(p: XZ, outline: XZ[]) {
  const distances = outline.map(([x, z], i) => {
    const q = outline[(i + 1) % outline.length]!,
      dx = q[0] - x,
      dz = q[1] - z;
    const t = Math.max(0, Math.min(1, ((p[0] - x) * dx + (p[1] - z) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(p[0] - x - t * dx, p[1] - z - t * dz);
  });
  return Math.min(...distances) * (inside(p, outline) ? 1 : -1);
}

function bake() {
  const map = layout(
    parseMapPage(readFileSync(new URL('../../docs/world/map-prototypes.html', import.meta.url), 'utf8')),
    'sickle',
    'A',
  );
  const round = (v: number) => Math.round(v * 100) / 100;
  const land = (id: string) => {
    const outline = map.land.find((l) => l.id === id)!.outline;
    const ring = (id === 'port-top' ? quayRampOutline(outline) : outline).map(([x, z]) => ({
      x: round(x + ORIGIN.x),
      z: round(z + ORIGIN.z),
    }));
    const centre = {
      x: round(ring.reduce((n, p) => n + p.x, 0) / ring.length),
      z: round(ring.reduce((n, p) => n + p.z, 0) / ring.length),
    };
    const beach = ring.map((a, i) => {
      const b = ring[(i + 1) % ring.length]!,
        dx = b.x - a.x,
        dz = b.z - a.z,
        length = Math.hypot(dx, dz);
      const mx = (a.x + b.x) / 2,
        mz = (a.z + b.z) / 2;
      const outward = Math.sign(dz * (mx - centre.x) - dx * (mz - centre.z));
      const nx = (outward * dz) / length,
        nz = (-outward * dx) / length;
      return {
        x: round(mx + nx * 4),
        z: round(mz + nz * 4),
        yaw: Math.round(Math.atan2(nx, nz) * 1e5) / 1e5,
        w: round(length + 2),
      };
    });
    return { ring, centre, beach: id === 'port-top' ? [] : beach };
  };
  const stop = WORLD_LINES.find((l) => l.id === 'cave')!.stops[1]!;
  const salt = [-580, 580].map((lat) =>
    [-2000, 0, 2000].map((offset) => {
      const p = rowSide('cave', stop + offset, lat, 0, 0);
      return { x: p.x / 100, z: p.z / 100 };
    }),
  );
  const saltBed = Array.from({ length: 27 }, (_, i) => {
    const p = rowPoint('cave', 62500 + i * 1000);
    return { x: p.x / 100, z: p.z / 100, y: round(Math.max(3.03, p.y / 100 - 0.15)) };
  });
  const quayBed = Array.from({ length: 11 }, (_, i) => {
    const p = rowPoint('cave', 124680 + i * 500);
    return { x: p.x / 100, z: p.z / 100, y: round(p.y / 100 - 0.15) };
  });
  return {
    saltBed,
    quayBed,
    saltLand: land('salt-land'),
    portIsle: land('port-isle'),
    portTop: land('port-top'),
    salt,
  };
}

function bakedBlocks(write: boolean) {
  const { saltLand, portIsle, portTop, salt, saltBed, quayBed } = bake();
  const shore = ({ centre, beach }: typeof saltLand) => ({ centre, beach });
  const outline = ({ centre, ring }: typeof saltLand) => ({ centre, ring });
  // Two shallow drainage mouths on the eastern and south-eastern arcs, clear of the railway.
  const saltRing = (distance: number) =>
    saltLand.ring.map(({ x, z }, i) => {
      const dx = x - saltLand.centre.x,
        dz = z - saltLand.centre.z;
      const cut = Math.max(0, 1 - Math.min(Math.abs(i - 3), Math.abs(i - 10)) / 2);
      const shift = (distance - cut * 10) / Math.hypot(dx, dz);
      return { x: Math.round((x + dx * shift) * 100) / 100, z: Math.round((z + dz * shift) * 100) / 100 };
    });
  const files = [
    [
      new URL('../../src/content/levels/leg4.ts', import.meta.url),
      { saltLand: { centre: saltLand.centre }, portIsle: shore(portIsle), salt, saltBed, quayBed },
    ],
    [
      new URL('../../src/content/prefabs/leg4-lands.ts', import.meta.url),
      {
        saltLand: { centre: saltLand.centre, ring: saltRing(-5), toe: saltRing(8) },
        portIsle: outline(portIsle),
        portTop: outline(portTop),
      },
    ],
  ] as const;
  return files
    .map(([path, data]) => {
      const source = readFileSync(path, 'utf8');
      const block =
        '// <baked>\n// prettier-ignore\nconst shores = ' + JSON.stringify(data, null, 1) + ';\n// </baked>';
      const result = source.replace(/\/\/ <baked>[\s\S]*?\/\/ <\/baked>/, block);
      if (write) writeFileSync(path, result);
      return source.replaceAll('\r\n', '\n') === result.replaceAll('\r\n', '\n');
    })
    .every(Boolean);
}
if (import.meta.main && process.argv.includes('--bake')) bakedBlocks(true);

export function colliderFlood(
  colliders: readonly Pick<ReturnType<typeof resolvePlacedColliders>['colliders'][number], 'volume'>[],
  centre: { x: number; z: number },
  n: number,
) {
  const cell = 1,
    h = new Float32Array(n * n).fill(-1.5);
  const ix = (x: number) => Math.round((x - centre.x) / cell) + (n - 1) / 2;
  const iz = (z: number) => Math.round((z - centre.z) / cell) + (n - 1) / 2;
  for (const c of colliders) {
    const tris = c.volume.triangles;
    for (const tri of tris) {
      const face = [tri];
      for (let i = Math.max(0, ix(tri.x0) - 1); i <= Math.min(n - 1, ix(tri.x1) + 1); i++)
        for (let j = Math.max(0, iz(tri.z0) - 1); j <= Math.min(n - 1, iz(tri.z1) + 1); j++) {
          const y = heightAt(face, { x: centre.x + (i - (n - 1) / 2) * cell, z: centre.z + (j - (n - 1) / 2) * cell });
          if (y !== null && y > h[i * n + j]!) h[i * n + j] = y;
        }
    }
  }
  const node = (p: { x: number; z: number }) => ix(p.x) * n + iz(p.z);
  const reach = (p: { x: number; z: number }, swim = false) => flood({ n, cell, h }, MOVER, [node(p)], { swim });
  return { node, reach, h };
}

function coastalReach(check: (message: string, passed: boolean) => void, id: 'saltpan' | 'quay') {
  const defs = loadPrefabArtifact(prefabInput);
  const level = loadLevelArtifact(
    JSON.parse(
      readFileSync(
        id === 'quay'
          ? new URL('../../content/built/levels/quay.json', import.meta.url)
          : new URL('../../content/built/levels/saltpan.json', import.meta.url),
        'utf8',
      ),
    ),
    defs.prefabs,
  );
  const { colliders } = resolvePlacedColliders(level, defs.prefabs);
  const salt = id === 'saltpan',
    s = salt ? 73900 : 122180;
  const at = (cm: number, lat: number) => {
    const p = rowSide('cave', cm, lat, 0, 0);
    return { x: p.x / 100, z: p.z / 100 };
  };
  const outside = at(s, 580),
    home = at(s, -580);
  const centre = salt ? { x: 550, z: 700 } : { x: 70, z: 970 };
  const { node, reach, h } = colliderFlood(colliders, centre, 451);
  const seen = reach(outside);
  for (const [name, p] of Object.entries(
    salt
      ? { home, flats: { x: 575, z: 720 } }
      : {
          home,
          slab: at(s - 2200, 0),
          apron: at(s, -1600),
          crossing: at(s + 2900, 0),
          foot: { x: 109, z: 982 },
          head: { x: 10, z: 996 },
          top: { x: 0, z: 1000 },
        },
  ))
    check(id + ' on foot from outward platform to ' + name, !!seen[node(p)]);
  for (const [name, p] of Object.entries(
    salt
      ? { east: { x: 760, z: 700 }, west: { x: 340, z: 700 } }
      : { east: { x: 220, z: 970 }, north: { x: 70, z: 820 } },
  )) {
    check(
      id + ' swimmer from ' + name + ' reaches both platforms',
      h[node(p)]! < 0 && !!reach(p, true)[node(home)] && !!reach(p, true)[node(outside)],
    );
  }
  if (salt) {
    for (const cm of [73900, 74080]) {
      const p = at(cm, 1080);
      check(
        'Saltpan outward freight on reachable island floor at ' + cm,
        !!seen[node(p)] && Math.abs(h[node(p)]! - 3.02) < 0.1,
      );
    }
  }
  if (!salt) {
    // Follow the marked walk itself. The metre-grid flood can go around a lip or jump over it.
    const faces = colliders.flatMap((c) => c.volume.triangles);
    const floor = (x: number, z: number) => heightAt(faces, { x, z }) ?? -Infinity;
    const walk = (from: XZ, to: XZ) => {
      const dx = to[0] - from[0],
        dz = to[1] - from[1];
      const length = Math.hypot(dx, dz),
        steps = Math.ceil(length / 0.1);
      let previous = floor(...from);
      for (let i = 1; i <= steps; i++) {
        const next = floor(from[0] + (dx * i) / steps, from[1] + (dz * i) / steps);
        if (!Number.isFinite(next) || Math.abs(next - previous) > (MOVER.walkSlope * length) / steps) return false;
        previous = next;
      }
      return true;
    };
    check(
      'Quay walks from ramp foot through head onto the 55 m top without jumping',
      walk([109, 982], [10, 996]) && walk([10, 996], [0, 1000]) && Math.abs(floor(0, 1000) - 55) < 0.01,
    );
    const withoutRamp = colliderFlood(
      colliders.filter((c) => !['quay.high-port-ramp', 'quay.high-port-parapet'].includes(c.placement.id)),
      { x: 70, z: 970 },
      451,
    );
    check(
      'Quay has no climb to the top bypassing the ramp',
      !withoutRamp.reach(outside)[withoutRamp.node({ x: 0, z: 1000 })],
    );
    const front = level.placements.find((p) => p.id === 'quay.yard-front')!;
    const ring = level.placements.find((p) => p.id === 'quay.yard-ring')!;
    const yaw = front.rot![0];
    // Quay's +a is along the track and +b points out to sea. The ring is at (0, -39).
    const yardAt = (a: number, b: number) => ({
      x: ring.pos[0] + a * Math.sin(yaw) + (b + 39) * Math.cos(yaw),
      z: ring.pos[2] + a * Math.cos(yaw) - (b + 39) * Math.sin(yaw),
    });
    const post = node(yardAt(7.2, -33));
    // Sample the actual compiled apron on the approach and across the complete plot footprints.
    const flat = (a: number, b: number) => {
      const k = node(yardAt(a, b));
      return !!seen[k] && Math.abs(h[k]! - 3.02) < 0.05;
    };
    const rectangle = (a: number, end: number, b: number, side: number) => {
      for (let i = a; i <= end; i += 0.25) for (let j = b; j <= side; j += 0.25) if (!flat(i, j)) return false;
      return true;
    };
    check(
      'Quay shell and twin boards on reachable level apron',
      rectangle(39.8, 44.2, -44.7, -39.3) && flat(38, -43.2) && flat(38, -40.8),
    );
    check(
      'Quay ramp foot to boards across 13.93 m of apron',
      Array.from({ length: 27 }, (_, i) => {
        const k = node(yardAt(25 + i / 2, -37 - (5 * i) / 26));
        return !!seen[k] && Math.abs(h[k]! - 3.02) <= (i < 3 ? 0.3 : 0.05);
      }).every(Boolean),
    );
    check('Quay 14 m buoy lane and 4 m of runout on apron', rectangle(45, 63, -47, -42));
    let water = 64;
    while (water < 180 && h[node(yardAt(water, -44.5))]! > 0) water += 0.5;
    check(
      `Quay straight roll beyond lane end at a=59 leaves apron at 64; dry ground sampled up to a=${water}`,
      water > 64,
    );
    check('quay on foot from outward platform to the Roundhouse post', !!seen[post] && Math.abs(h[post]! - 3.9) < 0.1);
    // A gentler slope and no jump here distinguish the ramp from stepping up the yard's vertical edge.
    const ramp = colliderFlood(colliders, yardAt(23.5, -37), 13);
    const foot = ramp.node(yardAt(26, -37));
    const deck = ramp.node(yardAt(20, -37));
    const apron = flood({ n: 13, cell: 1, h: ramp.h }, { ...MOVER, walkSlope: 0.5, jumpHeight: 0 }, [foot]);
    check(
      'quay on foot from the apron up the yard ramp',
      Math.abs(ramp.h[foot]! - 3.02) < 0.1 && Math.abs(ramp.h[deck]! - 3.9) < 0.1 && !!apron[deck],
    );

    // Sample the catalog every 10 cm. Subtract half a sample as well as the formation half-width.
    const gap = (r: Pick<Reserve, 'x' | 'z' | 'yaw' | 'w' | 'd'>) => {
      let nearest = Infinity;
      for (let cm = s; cm <= s + 30000; cm += 10) {
        const p = rowPoint('cave', cm),
          x = p.x / 100 - r.x,
          z = p.z / 100 - r.z;
        const across = Math.abs(x * Math.cos(r.yaw) - z * Math.sin(r.yaw)) - r.w / 2;
        const along = Math.abs(x * Math.sin(r.yaw) + z * Math.cos(r.yaw)) - r.d / 2;
        nearest = Math.min(nearest, Math.hypot(Math.max(0, across), Math.max(0, along)));
      }
      return nearest - 3.8 - 0.05;
    };
    for (const r of (level.analysis as unknown as { reserves: Reserve[] }).reserves) {
      const intruders = colliders.filter((c) => volumesOverlap(c.volume, reserveVolume(r)));
      check('Port Quay ' + r.id + ' reserve clear', intruders.length === 0);
      const clearance = gap(r);
      check(`Port Quay ${r.id} reserve clears Wall formation by ${clearance.toFixed(2)} m`, clearance > 0);
    }
    const centre = yardAt(42, -55),
      board = yardAt(38, -55),
      rampFoot = yardAt(25, -37);
    check(
      'Quay second shed and its boards match the shared anchors',
      Math.hypot(centre.x - QUAY_HANGOUT_2.x, centre.z - QUAY_HANGOUT_2.z) < 0.05 &&
        Math.hypot(board.x - QUAY_BOARD_2.x, board.z - QUAY_BOARD_2.z) < 0.05,
    );
    check(
      'Quay second shed and both board approaches on reachable level apron',
      rectangle(39.8, 44.2, -57.7, -52.3) && rectangle(37.5, 38.5, -57.2, -52.8),
    );
    check(
      'Port Quay sheds clear by 7.6m and Plot 2 is 22.2m from the ramp foot',
      Math.hypot(centre.x - QUAY_HANGOUT.x, centre.z - QUAY_HANGOUT.z) - 5.4 >= 7.59 &&
        Math.abs(Math.hypot(board.x - rampFoot.x, board.z - rampFoot.z) - 22.2) < 0.1,
    );
    const arc = Math.abs(fenderAt(QUAY_CRANE.limit).x) + QUAY_CRANE.radius;
    check(
      'Quay complete fender sweep, three hanging bells and jib fit the eight-metre court',
      arc < 4 && QUAY_CRANE.bellAngles.every((a) => Math.abs(fenderAt(a).x) + 0.45 < 4) && rectangle(45, 53, -59, -51),
    );
    check('Quay spare lane, both curbs and four-metre runout on the compiled apron', rectangle(45, 63, -60, -55));
    const townReserve = (level.analysis as unknown as { reserves: Reserve[] }).reserves.find((r) => r.id === 'town')!;
    const margin = (a: number, b: number) => {
      const p = yardAt(a, b),
        dx = p.x - townReserve.x,
        dz = p.z - townReserve.z;
      return Math.min(
        townReserve.w / 2 - Math.abs(dx * Math.cos(townReserve.yaw) - dz * Math.sin(townReserve.yaw)),
        townReserve.d / 2 - Math.abs(dx * Math.sin(townReserve.yaw) + dz * Math.cos(townReserve.yaw)),
      );
    };
    check(
      'Quay crane and playable spare lane stay four metres inside the town reserve',
      [
        [45, -59.99],
        [59, -59.99],
        [59, -51],
        [45, -51],
      ].every(([a, b]) => margin(a!, b!) >= 3.98),
    );
    // Cinders end before a=34.4, b=-43.5, including chip width and scatter.
    const growingBoard = quayHangoutAt(13 - 2.6, 5.4, 0);
    const cinders = yardAt(34.4, -43.5);
    const laneEdge = quayHangoutAt(2.5 + 2.45 + 0.07, -3, 0);
    const shedCorner = quayHangoutAt(13 - 2.7, -2.2, 0);
    check(
      'Second plot growing board and shed clear cinders and Offer 1 curb',
      rectangle(36.5, 38, -56.5, -51.3) &&
        Math.hypot(growingBoard.x - cinders.x, growingBoard.z - cinders.z) - 1 > 4.2 &&
        Math.hypot(shedCorner.x - laneEdge.x, shedCorner.z - laneEdge.z) > 5.3,
    );
    const shore: XZ[] = bake().portIsle.ring.map((p) => [p.x, p.z]);
    const corners = [
      [45, -60],
      [45, -51],
      [63, -60],
      [63, -51],
    ];
    const beachGap = Math.min(
      ...corners.map(([a, b]) => {
        const p = yardAt(a!, b!);
        return shoreDistance([p.x, p.z], shore);
      }),
    );
    check('Spare lane runout and full crane sweep stay inland of the beach', beachGap > 0);
    const boxGap = (p: typeof front) =>
      gap({
        x: p.pos[0],
        z: p.pos[2],
        yaw: p.rot![0],
        w: p.scale![0],
        d: p.scale![2],
      });
    const yardClearance = Math.min(
      ...level.placements.filter((p) => p.id.startsWith('quay.yard-') && p !== ring).map(boxGap),
    );
    check(`Port Quay yard clears Wall formation by ${yardClearance.toFixed(2)} m`, yardClearance >= 3.9);
    const landing = level.placements.find((p) => p.id === 'quay.ramp-landing')!;
    const clearance = boxGap(landing);
    check(`Port Quay ramp foot and landing clear Wall formation by ${clearance.toFixed(2)} m`, clearance >= 1);
  }
}

export function checkLeg4() {
  const leg = RAIL_LEGS.find((l) => l.id === 'cave')!,
    row = WORLD_LINES.find((l) => l.id === leg.row)!;
  const entries: { message: string; passed: boolean }[] = [];
  const check = (message: string, passed: boolean) => entries.push({ message, passed });
  check('Baked island outlines and Saltpan chords match the map and railway', bakedBlocks(false));
  coastalReach(check, 'saltpan');
  coastalReach(check, 'quay');
  const rack = legRack(leg, 0),
    frame = legFrame(leg, 0);
  const carry = Math.hypot(rack.x - frame.x, rack.z - frame.z) / 100;
  check(`West landing cave rack to plug frame ${carry.toFixed(2)} m`, carry < 7);
  for (const [k, section] of leg.sections.slice(0, -1).entries()) {
    const s = section.toCm - HEAD_BACK_CM;
    const y = rowPoint('cave', s).y;
    check(
      `Cave head ${k + 1} platform level at ${y / 100} m`,
      [-2000, -1000, 1000, 2000].every((offset) => rowPoint('cave', s + offset).y === y),
    );
  }
  const map = layout(
    parseMapPage(readFileSync(new URL('../../docs/world/map-prototypes.html', import.meta.url), 'utf8')),
    'sickle',
    'A',
  );
  for (const [index, isle, minimum] of [
    [1, 'salt-land', 0],
    [2, 'port-isle', 10],
  ] as const) {
    const h = row.halts[index]!;
    let outline = map.land.find((l) => l.id === isle)!.outline;
    if (isle === 'salt-land') {
      const bank = loadPrefabArtifact(prefabInput).prefabs['greybox.salt-land']!.colliders[0]!;
      if (bank.shape !== 'trimesh') throw new Error('Saltpan needs its bank mesh');
      outline = Array.from({ length: (bank.vertices.length / 3 - 1) / 2 }, (_, i) => [
        bank.vertices[i * 3]! - ORIGIN.x,
        bank.vertices[i * 3 + 2]! - ORIGIN.z,
      ]);
    }
    const distance = shoreDistance([h.x / 100 - ORIGIN.x, h.z / 100 - ORIGIN.z], outline);
    check(`${h.name} stop ${distance.toFixed(2)} m inside the shore`, distance > minimum);
  }
  const crossover = row.ends.find((e) => e.at === 'start')!.sCm / 100;
  const consist = consistOf({ line: leg.line, steel: false, wagon: false });
  const side = 6.5 - (2 + Math.max(...consist.map((c) => c.spec.hx)));
  const trainTop = Math.max(
    ENGINE_CAB.roofTop,
    ENGINE_BOILER.chimney.y,
    ENGINE_BOILER.top,
    ...consist.map((c) => c.spec.top),
  );
  const overhead = 7 - trainTop;
  check(
    `Planned hood over crossover at ${crossover} m: ${side.toFixed(2)} m side, ${overhead.toFixed(3)} m overhead`,
    crossover - 10 >= 45 && crossover + 10 <= 80 && side > 0 && overhead > 0,
  );
  return { level: 'route leg 4', entries, failures: entries.filter((e) => !e.passed).length };
}
