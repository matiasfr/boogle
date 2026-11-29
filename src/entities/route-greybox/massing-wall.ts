import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import south from '../../../content/built/levels/wall-south.json' with { type: 'json' };
import north from '../../../content/built/levels/wall-north.json' with { type: 'json' };
import { definitions } from '../../prefab/catalogue.ts';
import { material } from '../../render/materials.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import { landformViews, leg2Placements } from './leg2-draw.ts';
import { coastalArea } from './massing-saltpan.ts';

const canopyWall = (id: string) => id === 'wall-cn' || id === 'wall-cs';
export const chalkArea = (id: string) =>
  canopyWall(id) ? 'canopy' : id.startsWith('wall-s') ? 'wall-south' : 'wall-north';

/** Both distances use the same oriented triangles and chalk colours as the resident solid. */
export function chalkGeometry(id: string) {
  const canopy = canopyWall(id);
  const cliff = canopy
    ? definitions['greybox.canopy-lands']!.colliders[id === 'wall-cn' ? 1 : 2]!
    : definitions[`greybox.${id}`]!.colliders[0]!;
  if (cliff.shape !== 'trimesh') throw new Error('White Wall needs its solid chalk beds');
  const palette = canopy
    ? ['#d3d1c1', '#c9c5bb', '#c8c4b9', '#c9c5bb', '#aea99f']
    : ['#d4d2c0', '#cecabc', '#c9c5bb', '#d7d3c7', '#c6c2b6', '#a8a499', '#96948c'];
  const tints = palette.map((tint) => new THREE.Color(tint));
  const vertices: number[] = [],
    colours: number[] = [];
  const perSection = 3 + 6 * (tints.length - 1);
  for (const [i, index] of cliff.indices.entries()) {
    const offset = 3 * index;
    vertices.push(cliff.vertices[offset]!, cliff.vertices[offset + 1]!, cliff.vertices[offset + 2]!);
    const inSection = i % perSection;
    // The cap triangle comes first, then two triangles per side course.
    const bed = inSection < 3 ? 0 : 1 + Math.floor((inSection - 3) / 6);
    const tint = tints[bed]!;
    colours.push(tint.r, tint.g, tint.b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geo.computeVertexNormals();
  return geo;
}

const nearRoots = new Map<string, THREE.Group>();
for (const [prefab, lands] of Object.entries({
  'greybox.canopy-lands': ['wall-cn', 'wall-cs'],
  'greybox.wall-s2': ['wall-s2'],
  'greybox.wall-s1': ['wall-s1'],
  'greybox.wall-n2': ['wall-n2'],
  'greybox.wall-n1': ['wall-n1'],
})) {
  landformViews.set(prefab, (owner, root) => {
    for (const id of lands) {
      const geometry = chalkGeometry(id);
      const mesh = new THREE.Mesh(
        owner.geometry(geometry),
        material('stone', { colour: '#ffffff', vertexColours: true, sidedness: 'double' }),
      );
      mesh.name = 'White Wall ' + id;
      root.add(mesh);
      geometry.dispose();
      nearRoots.set(id, root);
      owner.cleanup(() => nearRoots.delete(id));
    }
  });
}

function wallArea(id: 'wall-south' | 'wall-north', level: unknown) {
  const area = coastalArea(id, level);
  const shore = leg2Placements(level).find((p) => p.params?.firstBed !== undefined)!;
  const bank = definitions[shore.prefab]!.colliders[0]!;
  if (bank.shape !== 'trimesh') throw new Error('Missing White Wall shore');
  const count = (bank.vertices.length / 3 - 1) / 7;
  const point = (i: number) => new THREE.Vector3().fromArray(bank.vertices, 3 * i);
  const centre = point(2 * count);
  // Sample either half of the exact diagonal shared by the two side triangles.
  function bedSurface(top: number, bottom: number) {
    const a = point(top),
      b = point(top + 1),
      c = point(bottom),
      d = point(bottom + 1);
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
  }
  const first = Number(shore.params!.firstBed),
    last = Number(shore.params!.lastBed);
  return {
    ...area,
    async extras(owner: OwnedView) {
      const kit = await terrainKitGeometry();
      if (!owner.alive) return;
      const piece = kit.get('face_10')!;
      const bounds = piece.boundingBox!;
      const courses: THREE.BufferGeometry[] = [];
      const crestVertices: number[] = [],
        crestColours: number[] = [];
      const chalk = new THREE.Color('#c9c5bb');
      const relativeTint = (hex: string) => {
        const tint = new THREE.Color(hex);
        return [tint.r / chalk.r, tint.g / chalk.g, tint.b / chalk.b];
      };
      const pale = relativeTint('#ded9c8'),
        grass = relativeTint('#8c9379');
      const triangle = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, tint: number[]) => {
        for (const p of [a, b, c]) {
          crestVertices.push(p.x, p.y, p.z);
          crestColours.push(...tint);
        }
      };
      for (let i = first; i < last; i++) {
        const lip = 5 * count + 1 + i;
        const bed = bedSurface(lip, lip + count);
        const geo = piece.clone();
        const pos = geo.getAttribute('position');
        for (let j = 0; j < pos.count; j++) {
          const u = (pos.getX(j) - bounds.min.x) / (bounds.max.x - bounds.min.x);
          const v = (pos.getY(j) - bounds.min.y) / (bounds.max.y - bounds.min.y);
          const depth = (pos.getZ(j) - bounds.min.z) / (bounds.max.z - bounds.min.z);
          const p = bed(u, 0.08 + 0.89 * v, -0.3 + 0.58 * depth);
          pos.setXYZ(j, p.x, p.y, p.z);
        }
        geo.computeVertexNormals();
        courses.push(geo);
        if ((i - first) % 4 === 0) continue;
        const brow = bedSurface(i, 2 * count + 1 + i);
        const a = brow(0.05, 0.99, 0.09),
          b = brow(0.88, 0.99, 0.09),
          c = brow(0.8, 0.94, 0.09),
          d = brow(0.11, 0.9, 0.09);
        triangle(a, b, c, pale);
        triangle(a, c, d, pale);
        if ((i - first) % 4 !== 2) continue;
        // Barycentric roots stay on the rolled standing triangle behind the edge.
        for (const t of [0.46, 0.49, 0.52]) {
          const root = point(i)
            .lerp(point(i + 1), t)
            .lerp(centre, 0.04);
          const foot = point(i)
            .lerp(point(i + 1), t + 0.012)
            .lerp(centre, 0.04);
          triangle(root, foot, foot.clone().add(new THREE.Vector3(0.23, 0.8, 0.12)), grass);
        }
      }
      const crest = new THREE.BufferGeometry();
      crest.setAttribute('position', new THREE.Float32BufferAttribute(crestVertices, 3));
      crest.setAttribute('color', new THREE.Float32BufferAttribute(crestColours, 3));
      crest.setIndex(Array.from({ length: crestVertices.length / 3 }, (_, i) => i));
      crest.computeVertexNormals();
      courses.push(crest);
      const geometry = mergeGeometries(courses);
      const faces = new THREE.Mesh(
        geometry,
        material('stone', { colour: '#c9c5bb', sidedness: 'double', vertexColours: true }),
      );
      faces.name = 'White Wall chalk foot';
      const root = nearRoots.get(shore.id)!;
      const update = () => {
        faces.visible = root.visible;
      };
      update();
      owner.add(faces);
      geometry.dispose();
      for (const geo of courses) geo.dispose();
      return { update };
    },
  };
}
export const wallAreas = [wallArea('wall-south', south), wallArea('wall-north', north)];
