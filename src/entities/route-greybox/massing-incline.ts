import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { definitions } from '../../prefab/catalogue.ts';

import type { OwnedView } from '../../render/owned-view.ts';
import { kitMaterial } from '../../prefab/builders/terrain-kit.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import { gorgeAt, INCLINE_BORE } from './massing.ts';
import { dressGorge } from './gorge-headlands.ts';
import type { Placement } from '../../prefab/types.ts';

/** Rock lining around the lower cut and a timber facing under the upper deck. */
export async function bellCut(owner: OwnedView, placements: readonly Placement[]) {
  const kit = await terrainKitGeometry();
  if (!owner.alive) return;
  // Dress the two bearing faces. Each course follows the batter of the backing
  // triangles from tide level to the brow; the shallow relief stays below its rim.
  const courses: THREE.BufferGeometry[] = [];
  for (const [side, bank] of definitions['greybox.bell-rock']!.colliders!.entries()) {
    if (bank.shape !== 'trimesh') continue;
    const ring = bank.vertices.length / 9;
    const point = (i: number) => new THREE.Vector3().fromArray(bank.vertices, i * 3);
    const [first, last]: [number, number] = side === 0 ? [10, 17] : [6, 9];
    for (let i = first; i <= last; i++) {
      const j = (i + 1) % ring;
      // West sections 10–17 and east 7–9 already have face_10 below the brow.
      // Finish the brow on the two west end returns, and the east southern return (6).
      const eastReturn = side === 1 && i === 6;
      const hasBrokenBrow = side === 0 && (i === first || i === last);
      for (let row = hasBrokenBrow ? 0 : ring; row <= ring; row += ring) {
        const a = point(i + row),
          b = point(j + row);
        const footA = point(i + row + ring),
          footB = point(j + row + ring);
        const shortCourse = row === 0 || eastReturn;
        const width = Math.hypot(a.x - b.x, a.z - b.z);
        const count = Math.max(1, Math.ceil(width / 10));
        const normal = new THREE.Vector3(b.z - a.z, 0, a.x - b.x).normalize();
        for (let k = 0; k < count; k++) {
          const course = kit.get(shortCourse ? 'low_face' : 'face_10')!.clone();
          const pos = course.getAttribute('position');
          const surface = new THREE.Vector3();
          for (let v = 0; v < pos.count; v++) {
            const u = THREE.MathUtils.clamp((k + 0.5 - pos.getX(v) / (shortCourse ? 5.1 : 10)) / count, 0, 1);
            const h = THREE.MathUtils.clamp(
              shortCourse ? (pos.getY(v) + 0.05) / 3.1 : 0.4 + pos.getY(v) * 0.039,
              0,
              0.98,
            );
            // Interpolate on either side of the actual wall diagonal (b to footA).
            // A single transformed plane would cut through the twist toward the toe.
            if (h >= u)
              surface
                .copy(a)
                .multiplyScalar(h - u)
                .addScaledVector(b, u)
                .addScaledVector(footA, 1 - h);
            else
              surface
                .copy(footB)
                .multiplyScalar(u - h)
                .addScaledVector(b, h)
                .addScaledVector(footA, 1 - u);
            surface.addScaledVector(normal, shortCourse ? 0.08 + pos.getZ(v) * 0.025 : 0.25 + pos.getZ(v) * 0.09);
            pos.setXYZ(v, surface.x, surface.y, surface.z);
          }
          course.computeVertexNormals();
          courses.push(course);
        }
      }
    }
  }
  const geometry = mergeGeometries(courses);
  const faces = new THREE.Mesh(geometry, kitMaterial());
  faces.name = 'bell:cut-faces';
  owner.add(faces);
  geometry.dispose();
  for (const course of courses) course.dispose();
  owner.root.name = 'bell:cut-dressing';
  boardUpperBay(owner, placements);
  for (const p of placements) {
    if (p.id === 'bell.lower-east' || p.id === 'bell.lower-west') boardPlatform(owner, p);
  }
  return { update() {} };
}

function boardUpperBay(owner: OwnedView, placements: readonly Placement[]) {
  const deck = placements.find((p) => p.id === 'bell.upper-deck')!;
  const [w, h, d] = deck.scale!;
  // The upper lip, platform fascias and boards share one timber batch.
  const platforms = placements.filter((p) => /^bell\.upper-(in|out)-[ns]-(\d+|end)$/.test(p.id));
  const boardCount = (p: Placement) => (p.id.endsWith('-end') ? 0 : Math.ceil((p.scale![2] - 1.4) / 0.55));
  const count = platforms.reduce((total, p) => total + 1 + boardCount(p), 1);
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.95 });
  const timber = new THREE.InstancedMesh(geometry, material, count);
  timber.name = 'bell:upper-lip';
  const shades = ['#9b8167', '#937c65', '#a28a70', '#97816c'];
  const frame = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
  const colour = new THREE.Color();
  let slot = 0;
  function align(p: Placement) {
    frame.position.fromArray(p.pos);
    const [yaw, pitch, roll] = p.rot!;
    frame.rotation.set(pitch, yaw, roll, 'YXZ');
    frame.updateMatrix();
  }
  function box(width: number, height: number, length: number, y: number, z: number, shade: string) {
    matrix.makeScale(width, height, length).setPosition(0, y, z).premultiply(frame.matrix);
    timber.setMatrixAt(slot, matrix);
    timber.setColorAt(slot++, colour.set(shade));
  }
  align(deck);
  box(w + 0.05, 0.42, d + 0.05, h / 2 - 0.24, 0, '#96714c');
  for (const p of platforms) {
    align(p);
    const [width, height, length] = p.scale!;
    box(width + 0.025, height + 0.025, length + 0.025, 0, 0, p.id.includes('-in-') ? '#695545' : '#796451');
    const boards = boardCount(p);
    if (!boards) continue;
    // Leave a strip of the bearer exposed where neighbouring chords overlap.
    const run = length - 1.4;
    const pitch = run / boards;
    for (let i = 0; i < boards; i++)
      box(
        width + 0.06,
        0.15,
        pitch - 0.017,
        height / 2 - 0.046,
        (i + 0.5) * pitch - run / 2,
        shades[i % shades.length]!,
      );
  }
  owner.add(timber);
  geometry.dispose();
  owner.cleanup(() => material.dispose());
}

/** One dark fascia and cross-laid boards fitted to the existing platform solid. */
function boardPlatform(owner: OwnedView, platform: Placement) {
  const [width, height, length] = platform.scale!;
  const count = Math.ceil(length / 0.38);
  const pitch = length / count;
  const shades = ['#9a8267', '#907b64', '#96816a', '#a18b71', '#947d65'];
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.95 });
  const mesh = new THREE.InstancedMesh(geometry, material, count + 1);
  mesh.position.fromArray(platform.pos);
  mesh.rotation.y = platform.rot![0];
  const matrix = new THREE.Matrix4();
  mesh.setMatrixAt(0, matrix.makeScale(width + 0.02, height - 0.02, length + 0.02));
  mesh.setColorAt(0, new THREE.Color('#665444'));
  matrix.makeScale(width + 0.04, 0.14, pitch - 0.014);
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i + 1, matrix.setPosition(0, height / 2 - 0.06, (i + 0.5) * pitch - length / 2));
    mesh.setColorAt(i + 1, new THREE.Color(shades[i % shades.length]!));
  }
  owner.add(mesh);
  geometry.dispose();
  owner.cleanup(() => material.dispose());
}

/** A skewed stone collar follows each cliff face where the straight row cuts it obliquely. */
function boreCollars(owner: OwnedView) {
  const pieces: THREE.BufferGeometry[] = [];
  const along = new THREE.Vector2(0.741, 0.672).normalize();
  for (const exit of [false, true]) {
    const outward = exit ? 1 : -1;
    // Stations at centre and slope across the row, from leg2's BORE_ENDS.
    const station = exit ? 231.9 : 67;
    const skew = exit ? 1.18 : -1.1;
    function stone(side: number, course: number) {
      const lintel = side === 0;
      const geometry = new THREE.BoxGeometry();
      const pos = geometry.getAttribute('position');
      const colors = [];
      const shade = new THREE.Color(lintel ? '#997e66' : course === 1 ? '#897362' : '#927c69');
      for (let i = 0; i < pos.count; i++) {
        const across = 0.5 - pos.getX(i);
        const up = pos.getY(i) + 0.5;
        const depth = 0.5 + outward * pos.getZ(i);
        const spread = INCLINE_BORE.half + 0.05 + depth * 1.85;
        const courseBase = 2.1 + course * 3.02;
        const bottom = course === 0 ? -1.1 : courseBase;
        const rise = depth * 1.4;
        const y = lintel
          ? INCLINE_BORE.roof + 0.05 + rise + up * 2.35
          : THREE.MathUtils.lerp(bottom, courseBase + 3, up) + ((course + up) / 3) * rise;
        const outer = spread + 3.3 - up * 0.15;
        const lateral = lintel
          ? (across * 2 - 1) * outer
          : THREE.MathUtils.lerp(side > 0 ? spread : -outer, side > 0 ? outer : -spread, across);
        // Bed the Gorge toe against the solid cut. The middle course leans out to carry the lintel.
        const reach = !exit && !lintel && course + up <= 1 ? 1.4 : 5.8;
        const face = station + skew * lateral + outward * (-1.2 + depth * reach);
        // The Gorge boarding deck ends at station 56. Leave water visible past its outer corner.
        const t = exit ? face : Math.max(57, face);
        const p = gorgeAt(along.x * t - along.y * lateral, along.y * t + along.x * lateral, y);
        pos.setXYZ(i, p.x, p.y, p.z);
        // The throat and soffit stay in shade; the mouth's outward arris catches daylight.
        const light = 0.68 + depth * 0.22 + up * 0.1;
        colors.push(shade.r * light, shade.g * light, shade.b * light);
      }
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      pieces.push(geometry);
    }
    for (const side of [-1, 1]) for (let course = 0; course < 3; course++) stone(side, course);
    stone(0, 0);
  }
  const geometry = mergeGeometries(pieces);
  const material = new THREE.MeshStandardNodeMaterial({ vertexColors: true, roughness: 1 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'incline:bore-collars';
  owner.add(mesh);
  geometry.dispose();
  for (const piece of pieces) piece.dispose();
  owner.cleanup(() => material.dispose());
}

export async function inclineShoulders(owner: OwnedView) {
  await dressGorge(owner);
  if (!owner.alive) return;
  boreCollars(owner);
  owner.root.name = 'incline:mouth-shoulders';
  return { update() {} };
}
