import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { definitions } from '../../prefab/catalogue.ts';
import { gorgePlacements } from '../../prefab/instantiate.ts';
import { kitMaterial } from '../../prefab/builders/terrain-kit.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';

/** Cross sections in world metres from the same placed triangles as the player's rock. */
export function gorgeSections(north: boolean) {
  const key = north ? 'greybox.gorge-north' : 'greybox.gorge-south';
  const p = gorgePlacements.find((placement) => placement.prefab === key)!;
  const hull = definitions[key]!.colliders![0]!;
  if (hull.shape !== 'trimesh') throw new Error('Gorge cut requires the authored rock section');
  const scale = p.scale!;
  const transform = new THREE.Matrix4().compose(
    new THREE.Vector3(...p.pos),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.rot![0]),
    new THREE.Vector3(...scale),
  );
  const point = (i: number) => new THREE.Vector3().fromArray(hull.vertices, i).applyMatrix4(transform);
  return Array.from({ length: hull.vertices.length / 21 }, (_, i) => {
    const j = i * 21;
    return {
      along: hull.vertices[j + 2]! * scale[2],
      foot: point(j),
      brow: point(j + 3),
      lip: point(j + 6),
      crest: point(j + 9),
      heel: point(j + 12),
    };
  });
}

/** Fit the kit onto each cut triangle, so courses follow the change in batter at the brow. */
export async function dressGorge(owner: OwnedView) {
  const kit = await terrainKitGeometry();
  if (!owner.alive) return;
  // The rock supplies the backing. Keep the outward kit facets and their bevels in the resident batch.
  const face = kit.get('face_6')!.clone();
  const index = face.getIndex()!,
    normals = face.getAttribute('normal'),
    exposed: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i),
      b = index.getX(i + 1),
      c = index.getX(i + 2);
    if (Math.max(normals.getZ(a), normals.getZ(b), normals.getZ(c)) > 0.05) exposed.push(a, b, c);
  }
  face.setIndex(exposed);
  const parts: THREE.BufferGeometry[] = [];
  for (const north of [true, false]) {
    const sections = gorgeSections(north);
    const direction = north ? 1 : -1;
    for (let i = 1; i < sections.length; i++) {
      const a = sections[i - 1]!,
        b = sections[i]!;
      // The stair, working deck and bore are the near cuts. Pigment carries the remote wall.
      if (b.along < (north ? -35 : 16) || a.along > (north ? 70 : 75)) continue;
      for (const [lower, upper] of [
        ['foot', 'brow'],
        ['brow', 'lip'],
      ] as const) {
        if (!north && lower === 'brow') continue;
        const geom = face.clone(),
          pos = geom.getAttribute('position');
        const normal = new THREE.Vector3(-0.5162, 0, 0.8565).multiplyScalar(direction);
        const surface = new THREE.Vector3();
        for (let j = 0; j < pos.count; j++) {
          const u = THREE.MathUtils.clamp(0.5 + (direction * pos.getX(j)) / 6, 0, 1);
          const h = THREE.MathUtils.clamp(pos.getY(j) / 14.4, 0, 1);
          if (u + h <= 1)
            surface
              .copy(a[lower])
              .multiplyScalar(1 - u - h)
              .addScaledVector(b[lower], u)
              .addScaledVector(a[upper], h);
          else
            surface
              .copy(b[upper])
              .multiplyScalar(u + h - 1)
              .addScaledVector(b[lower], 1 - h)
              .addScaledVector(a[upper], 1 - u);
          // The kit's six courses lean into the hill. Keep only a few cm of relief beside the tread.
          surface.addScaledVector(normal, 0.055 + (pos.getZ(j) + pos.getY(j) * 0.13) * 0.03);
          pos.setXYZ(j, surface.x, surface.y, surface.z);
        }
        geom.computeVertexNormals();
        parts.push(geom);
      }
    }
  }
  const geometry = mergeGeometries(parts);
  face.dispose();
  const mesh = new THREE.Mesh(geometry, kitMaterial());
  mesh.name = 'gorge:near-cut-courses';
  owner.add(mesh);
  geometry.dispose();
  for (const part of parts) part.dispose();
}
