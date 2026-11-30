// Horizon silhouettes from the same map as the walkable planning greybox.
import * as THREE from 'three/webgpu';
import {
  attribute,
  cameraPosition,
  color,
  mix,
  mx_noise_float,
  mx_worley_noise_vec2,
  normalGeometry,
  positionGeometry,
  positionWorld,
  smoothstep,
  vertexColor,
  vertexStage,
} from 'three/tsl';
import html from '../../../docs/world/map-prototypes.html?raw';
import { layout, parseMapPage, type XZ } from '../../sickle/map-data.ts';
import { QUAY_RAMP_MOUTH, quayRampOutline } from '../../sickle/quay-ramp-mouth.ts';
import { rockLayers } from '../../place/ground-material.ts';
import { definitions } from '../../prefab/catalogue.ts';
import { chalkArea, chalkGeometry } from '../route-greybox/massing-wall.ts';
import { routeAreas } from '../route-greybox/state.ts';
import { gorgeSections } from '../route-greybox/gorge-headlands.ts';
import { addPart, mergeParts } from '../../render/geometry-parts.ts';
import { freezeInPlace } from '../../render/instances.ts';
import { WORLD_LINES } from '../../sim/railway-world-lines.ts';
import { INCLINE_BORE } from '../route-greybox/massing.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import { kitMaterial } from '../../prefab/builders/terrain-kit.ts';

// The map's Place-local origin. Ring Island and the Original Island already render in the live world.
const ORIGIN_X = 1000;
const CLIFF = '#9c988f',
  WALK = '#a9b48c',
  DARK = '#2c3038',
  CROWN = '#5d6a66';

/** The incline's bore through the south stack (docs/plans/greybox-leg2.md, step 4): its walls are open where the `ns`
 * row passes, between the bore's lining (route-greybox/massing.ts INCLINE_BORE; the row is straight there), so a rider
 * sees out of each mouth and a train is seen going in. Map coordinates (world x less ORIGIN_X). */
const BORE = (() => {
  const r = WORLD_LINES.find((l) => l.id === 'ns')!,
    [p, q] = [r.pts[0]!, r.pts[4]!],
    len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return {
    land: 'stack-s',
    o: [p[0] / 100 - ORIGIN_X, p[1] / 100] as XZ,
    u: [(q[0] - p[0]) / len, (q[1] - p[1]) / len] as XZ,
    half: INCLINE_BORE.half,
    y0: INCLINE_BORE.floor,
    y1: INCLINE_BORE.roof,
  };
})();
/** The stretch [u0, u1] of the wall from `a` to `b` that lies within the bore's half-width of its row, or null. */
function boreHole(a: XZ, b: XZ): [number, number] | null {
  const off = (p: XZ) => (p[0] - BORE.o[0]) * BORE.u[1] - (p[1] - BORE.o[1]) * BORE.u[0],
    da = off(a),
    db = off(b);
  if (da === db) return null;
  const ua = (BORE.half - da) / (db - da),
    ub = (-BORE.half - da) / (db - da),
    u0 = Math.max(0, Math.min(ua, ub)),
    u1 = Math.min(1, Math.max(ua, ub));
  return u1 > u0 ? [u0, u1] : null;
}

export function createBackdrop() {
  const map = layout(parseMapPage(html), 'sickle', 'A');
  const parts: THREE.BufferGeometry[] = [];
  let saltFlat: THREE.Mesh | undefined;
  const chalkParts = new Map<THREE.BufferGeometry, string>();
  const sandstone = new Set<THREE.BufferGeometry>();
  const bellWalls: THREE.BufferGeometry[] = [];
  const stackPieces = new Map<string, THREE.Matrix4[]>();
  const matrix = new THREE.Matrix4();
  const add = (geo: THREE.BufferGeometry, tint: string) => {
    addPart(parts, geo, matrix.identity(), tint);
    geo.dispose();
  };
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, tint = DARK, yaw = 0) =>
    add(new THREE.BoxGeometry(w, h, d).rotateY(yaw).translate(x + ORIGIN_X, y, z), tint);
  const crown = (x: number, y: number, z: number, rx: number, ry: number, rz: number, tint = CROWN) =>
    add(new THREE.IcosahedronGeometry(1, 0).scale(rx, ry, rz).translate(x + ORIGIN_X, y, z), tint);

  // Flat tops and battered cliffs; the shared layout preserves the Gorge's clipped gap. No shelves or seabed grid.
  for (const land of map.land) {
    if (land.existing || land.id === 'home-land' || land.id === 'ring-land') continue;
    if (land.id === 'bell-w' || land.id === 'bell-e') {
      // Keep both distance tiers on the physical surface, including the wet recess under the west deck.
      const bank = definitions['greybox.bell-rock']!.colliders![land.id === 'bell-w' ? 0 : 1]!;
      if (bank.shape !== 'trimesh') throw new Error('Bell bank needs its landform triangles');
      const n = bank.vertices.length / 9;
      // Collinear stations along the rim need no top triangles.
      const firstWall = bank.indices.findIndex((i) => i >= n);
      const split = firstWall - (firstWall % 3);
      for (const [indices, tint] of [
        [bank.indices.slice(0, split), WALK],
        [bank.indices.slice(split), CLIFF],
      ] as const) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(bank.vertices, 3));
        geo.setIndex([...indices]);
        const flat = geo.toNonIndexed();
        flat.computeVertexNormals();
        if (tint === CLIFF) {
          // The broad backing stays visible through breaks in the kit. Sample its beds at the
          // same height as the resident courses, including at the waterline on long triangles.
          addPart(bellWalls, flat, matrix.identity(), '#eeeeee');
          flat.dispose();
        } else add(flat, tint);
        geo.dispose();
      }
      continue;
    }
    const top = land.horizon ? 10 : (land.top ?? 10);
    const outline = land.id === 'port-top' ? quayRampOutline(land.outline) : land.outline;
    const vertices: number[] = [];
    const chalk = land.module === 'chalk';
    const stack = land.id === 'stack-n' || land.id === 'stack-s';
    // Place the kit inside the original shoreline. The straight edge of each
    // cut still owns the stair clearance and the two ends of the rail bore.
    const course = (a: XZ, b: XZ, piece: string, width: number, y: number, heightScale: number) => {
      const dx = b[0] - a[0],
        dz = b[1] - a[1];
      const length = Math.hypot(dx, dz);
      if (length < 1) return;
      const count = Math.ceil(length / width);
      const facing = (a[0] - land.c![0]) * -dz + (a[1] - land.c![1]) * dx >= 0 ? 1 : -1;
      const yaw = Math.atan2(-dz * facing, dx * facing);
      const batch = stackPieces.get(piece) ?? [];
      stackPieces.set(piece, batch);
      for (let k = 0; k < count; k++) {
        const t = (k + 0.5) / count;
        batch.push(
          new THREE.Matrix4()
            .makeRotationY(yaw)
            .scale(
              new THREE.Vector3(
                length / ((piece === 'rim_cap' ? 4 : piece === 'low_face' ? 5 : 10) * count),
                heightScale,
                0.5,
              ),
            )
            .setPosition(a[0] + dx * t + ORIGIN_X, y, a[1] + dz * t),
        );
      }
    };
    const triangle = (a: XZ, ay: number, b: XZ, by: number, c: XZ, cy: number) =>
      vertices.push(a[0] + ORIGIN_X, ay, a[1], b[0] + ORIGIN_X, by, b[1], c[0] + ORIGIN_X, cy, c[1]);
    const geometry = () => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geo.computeVertexNormals();
      return geo;
    };
    const cap = (ring: XZ[], y: number) => {
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(
        ring.map(([x, z]) => new THREE.Vector2(x, z)),
        [],
      ))
        triangle(ring[a!]!, y, ring[b!]!, y, ring[c!]!, y);
    };
    const quad = (a: XZ, b: XZ, y0: number, y1: number) => {
      triangle(a, y1, a, y0, b, y1);
      triangle(b, y1, a, y0, b, y0);
    };
    const at = (a: XZ, b: XZ, u: number): XZ => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    if (chalk) {
      const geo = chalkGeometry(land.id);
      parts.push(geo);
      chalkParts.set(geo, chalkArea(land.id));
      continue;
    }
    if (land.id === 'salt-land') {
      const bank = definitions['greybox.salt-land']!.colliders![0]!;
      if (bank.shape !== 'trimesh') throw new Error('Saltpan needs its bank mesh');
      const mesh = (surface: 'crust' | 'bank') => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(bank.vertices, 3));
        // landPrism emits one cap triangle followed by the two beach triangles per segment.
        geo.setIndex(bank.indices.filter((_, i) => surface === (i % 9 < 3 ? 'crust' : 'bank')));
        geo.computeVertexNormals();
        return geo;
      };
      // Salt crystallises at the edges of shallow pans. The shore band covers the outer rim.
      const p = positionWorld.xz;
      const damp = mx_noise_float(p.mul(0.045));
      const cells = mx_worley_noise_vec2(p.mul(0.31).add(damp.mul(0.42)));
      const crust = smoothstep(0.015, 0.1, cells.y.sub(cells.x)).oneMinus();
      const bed = mix(color('#998d82'), color('#c0b4a3'), smoothstep(-0.5, 0.45, damp));
      const salt = new THREE.MeshStandardNodeMaterial({ roughness: 1, side: THREE.DoubleSide });
      // Let single seams dissolve into the broad salt colour at a rider’s grazing angle.
      const near = smoothstep(12, 42, cameraPosition.xz.distance(p)).oneMinus();
      salt.colorNode = mix(bed, color('#d3c8b6'), crust.mul(near).mul(0.52));
      saltFlat = new THREE.Mesh(mesh('crust'), salt);
      saltFlat.name = 'Saltpan crust';
      add(mesh('bank'), '#c2b4a1');
      const beach = parts.at(-1)!;
      const wet = new THREE.Color('#776e61');
      for (let i = 0; i < beach.attributes.position!.count; i++) {
        if (beach.attributes.position!.getY(i) < 0) beach.attributes.color!.setXYZ(i, wet.r, wet.g, wet.b);
      }
      continue;
    }
    cap(outline, top);
    add(geometry(), stack ? '#725940' : land.horizon ? '#7d8a84' : WALK);
    vertices.length = 0;
    // A few blades rooted in the north cap, leaving the pickup plinth and the way off the stair clear.
    if (land.id === 'stack-n') {
      for (const [x, z] of [
        [-1068, -2034],
        [-1070, -2035],
        [-1077, -2038],
        [-1082, -2040],
      ] as const) {
        for (const lean of [-0.4, 0, 0.35])
          triangle([x + lean - 0.15, z], top, [x + lean + 0.15, z], top, [x + 2 * lean, z - 0.2], top + 0.65);
      }
      add(geometry(), '#777c48');
      vertices.length = 0;
    }
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i]!,
        b = outline[(i + 1) % outline.length]!,
        hole = land.id === BORE.land ? boreHole(a, b) : null;
      // The north-east arc of the Port bank faces the roundhouse yard.
      if (land.id === 'port-top' && a[0] > land.c![0] && a[1] < land.c![1]) {
        const foot = 3;
        // Bring the battered upper courses clear of the vertical backing face.
        const outer = (p: XZ): XZ => [p[0] + (p[0] - land.c![0]) * 0.016, p[1] + (p[1] - land.c![1]) * 0.016];
        // Leave the ramp mouth open. The battered course projects towards the
        // ramp, so trim its two neighbouring ends as well as the cap.
        const startsAtMouth = QUAY_RAMP_MOUTH.includes(a);
        const endsAtMouth = QUAY_RAMP_MOUTH.includes(b);
        if (!(startsAtMouth && endsAtMouth)) {
          const trim = 3 / Math.hypot(b[0] - a[0], b[1] - a[1]);
          const start = startsAtMouth ? at(a, b, trim) : a;
          const end = endsAtMouth ? at(b, a, trim) : b;
          course(outer(start), outer(end), 'face_10', 48, foot, (top - foot) / 14.4);
          course(start, end, 'rim_cap', 36, top, 1.4);
        }
      }
      if (stack) {
        // The clip makes one long straight cut per stack. Dress those train-facing cuts and the
        // approaching south stack's eastern waterline. The other edges use the bedded backing face.
        const cut = Math.hypot(b[0] - a[0], b[1] - a[1]) > 100;
        const waterline = land.id === 'stack-s' && (a[0] + b[0]) / 2 > -1030;
        if (cut) {
          // Draw the two exposed faces of each section directly from the resident solid.
          const north = land.id === 'stack-n';
          const sections = gorgeSections(north);
          const xz = (v: THREE.Vector3): XZ => [v.x - ORIGIN_X, v.z];
          // Sample the horizon's sandstone pigments up each face without changing its plane.
          const facet = (left: THREE.Vector3, peak: THREE.Vector3, right: THREE.Vector3) => {
            const slices = Math.max(1, Math.ceil(Math.abs(peak.y - left.y) / 4));
            let a = left,
              b = right;
            for (let k = 1; k <= slices; k++) {
              const c = left.clone().lerp(peak, k / slices),
                d = right.clone().lerp(peak, k / slices);
              triangle(xz(a), a.y, xz(c), c.y, xz(b), b.y);
              if (k < slices) triangle(xz(b), b.y, xz(c), c.y, xz(d), d.y);
              a = c;
              b = d;
            }
          };
          const strip = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => {
            facet(a, b, c);
            facet(d, c, b);
          };
          const wet = (low: THREE.Vector3, high: THREE.Vector3) =>
            xz(low.clone().lerp(high, (-1 - low.y) / (high.y - low.y)));
          for (let k = 1; k < sections.length; k++) {
            const p = sections[k - 1]!,
              q = sections[k]!;
            strip(p.foot, p.brow, q.foot, q.brow);
            strip(p.brow, p.lip, q.brow, q.lip);
            strip(p.lip, p.crest, q.lip, q.crest);
            strip(p.crest, p.heel, q.crest, q.heel);
            strip(p.heel, p.foot.clone().setY(top), q.heel, q.foot.clone().setY(top));
            if (north && (q.along < -35 || p.along > 70))
              course(wet(p.foot, p.brow), wet(q.foot, q.brow), 'low_face', 60, -1, 1.4);
            if (k % 2) course(xz(p.heel), xz(q.heel), 'rim_cap', 60, top, 1);
          }
          // The mouth below the south shoulder retains the original lining opening.
          const foot = sections[0]!.foot.y;
          if (hole) {
            const left = at(a, b, hole[0]),
              right = at(a, b, hole[1]);
            quad(a, left, -10, foot);
            quad(right, b, -10, foot);
            course(a, left, 'low_face', 65, -1, 1.4);
            course(right, b, 'low_face', 65, -1, 1.4);
            quad(left, right, BORE.y1, foot);
            quad(left, right, -10, BORE.y0);
          }
          // Join the surviving map arcs at either end of the physical cut.
          const first = xz(sections[0]!.foot),
            last = xz(sections.at(-1)!.foot);
          if (north) {
            quad(a, last, -10, top);
            quad(first, b, -10, top);
          } else {
            quad(last, b, foot, top);
          }
          continue;
        }
        const wall = (p: XZ, q: XZ, foot: number) => {
          if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6) return;
          const inset = (v: XZ): XZ => [v[0] + (land.c![0] - v[0]) * 0.012, v[1] + (land.c![1] - v[1]) * 0.012];
          const backP = inset(p),
            backQ = inset(q);
          quad(backP, backQ, -10, top);
          if (hole) {
            quad(p, backP, -10, top);
            quad(backQ, q, -10, top);
          }
          if (waterline && hole) course(p, q, 'face_10', 85, foot, (top - foot) / 14.4);
          else if (waterline) course(p, q, 'low_face', 60, -1, 2);
        };
        if (hole) {
          const p = at(a, b, hole[0]),
            q = at(a, b, hole[1]);
          wall(a, p, -2);
          wall(q, b, -2);
          quad(p, q, BORE.y1, top);
          quad(p, q, -10, BORE.y0);
        } else wall(a, b, -2);
        if (waterline) course(a, b, 'rim_cap', 85, top, 1);
        continue;
      }
      quad(a, b, -10, top);
    }
    add(geometry(), land.tint ?? '#ffffff');
    if (stack || !land.tint || land.id === 'port-top') sandstone.add(parts.at(-1)!);
    if (land.horizon) {
      // A coarse inland ridge, behind the low coast and city's skyline.
      const coast = outline.slice(0, 9);
      for (const [x, z] of coast)
        crown(x - 450, (land.top ?? 220) * 0.35, z, 600, (land.top ?? 220) * 0.65, 650, '#7d8a84');
    }
  }

  // Broad crown masses, rather than the walkable forest's hundreds of individual trees and trunks.
  for (const t of map.terrain) {
    if (t.kind !== 'forest' || !t.c || !t.r) continue;
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI * 2) / 12;
      const x = t.c[0] + Math.cos(angle) * t.r[0] * 0.65;
      const z = t.c[1] + Math.sin(angle) * t.r[1] * 0.65;
      const y = (t.h ?? 72) - 25 + Math.sin(i * 2.4) * 9;
      box(x, 28, z, 12, 32, 12);
      if (t.land === 'canopy-isle') {
        crown(x, y + 5, z, 34, 19, 29, '#657663');
        crown(x + 23, y + 4, z + 10 * Math.sin(angle), 23, 15, 21, '#a1ad83');
      } else crown(x, y, z, t.r[0] * 0.22, 28, t.r[1] * 0.22);
    }
    for (const [x, z] of t.mothers ?? []) {
      const h = t.motherH ?? 150;
      box(x, (h - 30) / 2, z, 10, h - 30, 10);
      if (t.land === 'canopy-isle') {
        crown(x - 11, h - 28, z, 35, 21, 33);
        crown(x + 24, h - 28, z + 10, 29, 19, 25, '#a1ad83');
      } else crown(x, h - 36, z, 45, 36, 45);
    }
  }
  for (const lm of map.landmarks) {
    if (!lm.at) continue;
    const [x, z] = lm.at,
      base = lm.base ?? 0,
      h = lm.h ?? 20;
    if (lm.kind === 'arch') {
      const angle = ((lm.bearing ?? 0) * Math.PI) / 180,
        span = lm.span ?? 30;
      for (const sign of [-1, 1])
        box(
          x + Math.cos(angle) * (span / 2 + 11) * sign,
          base + h / 2,
          z + Math.sin(angle) * (span / 2 + 11) * sign,
          22,
          h,
          26,
          '#bdb5a2',
          -angle,
        );
      box(x, base + h + 7, z, span + 44, 14, 26, '#bdb5a2', -angle);
      if (lm.lantern) box(x, base + h + 18, z, 5, 8, 5);
    } else if (lm.kind === 'pinnacle') {
      box(x, base + h / 2, z, 22, h, 18, '#876b50');
      sandstone.add(parts.at(-1)!);
      // Wrap the fixed summit footprint. Shallow relief leaves the platform clear at the foot.
      const faces = stackPieces.get('face_10') ?? [];
      stackPieces.set('face_10', faces);
      for (let side = 0; side < 4; side++) {
        const yaw = (side * Math.PI) / 2;
        const width = side % 2 === 0 ? 22 : 18;
        const offset = (side % 2 === 0 ? 9 : 11) + 0.42;
        faces.push(
          new THREE.Matrix4()
            .makeRotationY(yaw)
            .scale(new THREE.Vector3(width / 10, h / 14.4, 0.18))
            .setPosition(x + ORIGIN_X + Math.sin(yaw) * offset, base, z + Math.cos(yaw) * offset),
        );
      }
    }
  }
  const city = map.option.backdrop;
  if (city) {
    for (const [x, z, h] of city.towers) box(x, 10 + h / 2, z, 22, h, 18, '#474b54');
    const [x, z, h] = city.lighthouse;
    box(x, 10 + h / 2, z, 8, h, 8, '#eeeae2');
  }
  const material = new THREE.MeshStandardNodeMaterial({
    roughness: 0.95,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const playableVertices = parts.reduce((n, part) => n + part.attributes.position!.count, 0);
  // The map's harbour props are skyline silhouettes. The playable apron and track replace them up close.
  for (const lm of map.landmarks) {
    if (lm.kind !== 'crane' || !lm.at) continue;
    const [x, z] = lm.at,
      base = lm.base ?? 0,
      h = lm.h ?? 20;
    const quay = map.places.find((p) => p.id === 'quay')?.at ?? [x + 1, z];
    const angle = Math.atan2(quay[1] - z, quay[0] - x),
      jib = lm.jib ?? h * 0.9;
    const w = Math.max(2, h / 18);
    box(x, base + h / 2, z, w, h, w);
    box(x + Math.cos(angle) * jib * 0.35, base + h, z + Math.sin(angle) * jib * 0.35, jib, w, w, DARK, -angle);
    box(x + Math.cos(angle) * jib * 0.8, base + h * 0.78, z + Math.sin(angle) * jib * 0.8, 0.8, h * 0.45, 0.8);
  }
  const harbour = map.option.harbour;
  if (harbour) {
    for (const path of [harbour.breakwater, harbour.quay])
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1]!,
          b = path[i]!;
        box(
          (a[0] + b[0]) / 2,
          1.5,
          (a[1] + b[1]) / 2,
          Math.hypot(b[0] - a[0], b[1] - a[1]),
          5,
          10,
          CLIFF,
          -Math.atan2(b[1] - a[1], b[0] - a[0]),
        );
      }
    for (const [x, z, w, d, h] of harbour.warehouses) box(x, 3 + h / 2, z, w, h, d);
  }
  const geometry = mergeParts(parts);
  const rock = new Float32Array(geometry.attributes.position!.count);
  const chalkRanges: { area: string; start: number; positions: Float32Array; resident: boolean }[] = [];
  let offset = 0;
  for (const part of parts) {
    const end = offset + part.attributes.position!.count;
    const chalk = chalkParts.get(part);
    if (chalk)
      chalkRanges.push({
        area: chalk,
        start: offset * 3,
        positions: part.getAttribute('position').array as Float32Array,
        resident: false,
      });
    if (sandstone.has(part)) rock.fill(1, offset, end);
    offset = end;
  }
  geometry.setAttribute('sandstone', new THREE.BufferAttribute(rock, 1));
  // Only the kit pigment survives this viewing distance. Sample at vertices to avoid subpixel bed seams.
  const { layered } = rockLayers(positionGeometry);
  material.colorNode = vertexStage(
    mix(vertexColor().rgb, layered.mul(normalGeometry.y.abs().mul(0.18).add(1)), attribute('sandstone', 'float')),
  );
  for (const part of parts) part.dispose();
  const horizon = new THREE.Mesh(geometry, material);
  const bell = new THREE.Mesh(mergeParts(bellWalls), kitMaterial());
  bell.name = 'bell:bank-backing';
  horizon.add(bell);
  for (const wall of bellWalls) wall.dispose();
  horizon.name = 'Sickle Isles horizon';
  // Keep the single shadowless horizon draw. Only upload a cape's range on a
  // residency change, after the near owner has joined the scene. A placement
  // waiting for a player to clear is then hidden at both distances.
  const far = geometry.getAttribute('position') as THREE.BufferAttribute;
  horizon.onBeforeRender = () => {
    for (const range of chalkRanges) {
      const resident = routeAreas.get(range.area)?.mounted === true;
      if (resident === range.resident) continue;
      range.resident = resident;
      if (resident) far.array.fill(0, range.start, range.start + range.positions.length);
      else far.array.set(range.positions, range.start);
      far.addUpdateRange(range.start, range.positions.length);
      far.needsUpdate = true;
    }
  };
  if (saltFlat) horizon.add(saltFlat);
  freezeInPlace(horizon);
  void terrainKitGeometry()
    .then((pieces) => {
      for (const [name, matrices] of stackPieces) {
        const mesh = new THREE.InstancedMesh(pieces.get(name)!, kitMaterial(), matrices.length);
        matrices.forEach((transform, i) => mesh.setMatrixAt(i, transform));
        horizon.add(mesh);
      }
    })
    .catch((error: unknown) => console.warn('[high-gorge] cliff kit load failed', error));
  return { horizon, playableVertices };
}
