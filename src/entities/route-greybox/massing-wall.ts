import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import south from '../../../content/built/levels/wall-south.json' with { type: 'json' };
import north from '../../../content/built/levels/wall-north.json' with { type: 'json' };
import { definitions } from '../../prefab/catalogue.ts';
import { material } from '../../render/materials.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import { leg2Placements } from './leg2-draw.ts';
import { coastalArea } from './massing-saltpan.ts';

function wallArea(id: 'wall-south' | 'wall-north', level: unknown) {
  const area = coastalArea(id, level);
  const shore = leg2Placements(level).find((p) => p.params?.firstBed !== undefined)!;
  const bank = definitions[shore.prefab]!.colliders[0]!;
  if (bank.shape !== 'trimesh') throw new Error('Missing White Wall shore');
  const count = (bank.vertices.length / 3 - 1) / 7;
  const point = (i: number) => new THREE.Vector3().fromArray(bank.vertices, 3 * i);
  const centre = point(2 * count);
  // The last two bed rings bracket the sea notch. Follow the actual diagonal
  // between neighbouring stations as the height of each chalk spur changes.
  const bays = Array.from({ length: Number(shore.params!.lastBed) - Number(shore.params!.firstBed) }, (_, k) => {
    const i = Number(shore.params!.firstBed) + k;
    const lip = 5 * count + 1 + i;
    const a = point(lip),
      b = point(lip + 1),
      c = point(lip + count),
      d = point(lip + count + 1);
    const normal = new THREE.Vector3(b.z - a.z, 0, a.x - b.x).normalize();
    if (normal.dot(a.clone().sub(centre)) < 0) normal.negate();
    return (u: number, v: number, relief: number) => {
      const p =
        v >= u
          ? a
              .clone()
              .multiplyScalar(v - u)
              .addScaledVector(b, u)
              .addScaledVector(c, 1 - v)
          : d
              .clone()
              .multiplyScalar(u - v)
              .addScaledVector(b, v)
              .addScaledVector(c, 1 - u);
      return p.addScaledVector(normal, relief);
    };
  });
  return {
    ...area,
    baseExtras(owner: OwnedView) {
      const solids = area.baseExtras(owner);
      // Broken flint seams mount synchronously with the solids. The shared
      // horizon already owns the entire wet face, even if kit loading fails.
      const positions: number[] = [];
      for (const [i, bed] of bays.entries()) {
        const v = 0.45 + 0.07 * (i % 3);
        const p = bed(0.06, v, 0.12),
          q = bed(0.89, v + 0.08, 0.12);
        const r = bed(0.74, v + 0.04, 0.16),
          s = bed(0.14, v - 0.06, 0.16);
        for (const v of [p, q, r, p, r, s]) positions.push(...v.toArray());
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.computeVertexNormals();
      const seams = new THREE.Mesh(geometry, material('stone', { colour: '#aaa69c', sidedness: 'double' }));
      owner.add(seams);
      geometry.dispose();
      return solids;
    },
    async extras(owner: OwnedView) {
      const kit = await terrainKitGeometry();
      if (!owner.alive) return;
      const piece = kit.get('face_10')!;
      const bounds = piece.boundingBox!;
      const courses = bays.map((bed) => {
        const geo = piece.clone();
        const pos = geo.getAttribute('position');
        for (let i = 0; i < pos.count; i++) {
          const u = (pos.getX(i) - bounds.min.x) / (bounds.max.x - bounds.min.x);
          const v = (pos.getY(i) - bounds.min.y) / (bounds.max.y - bounds.min.y);
          const depth = (pos.getZ(i) - bounds.min.z) / (bounds.max.z - bounds.min.z);
          const p = bed(u, 0.08 + 0.89 * v, -0.3 + 0.58 * depth);
          pos.setXYZ(i, p.x, p.y, p.z);
        }
        geo.computeVertexNormals();
        return geo;
      });
      const geometry = mergeGeometries(courses);
      const faces = new THREE.Mesh(
        geometry,
        material('stone', { colour: '#c9c5bb', sidedness: 'double', vertexColours: true }),
      );
      faces.name = 'White Wall chalk foot';
      owner.add(faces);
      geometry.dispose();
      for (const geo of courses) geo.dispose();
      return { update() {} };
    },
  };
}
export const wallAreas = [wallArea('wall-south', south), wallArea('wall-north', north)];
