import * as THREE from 'three/webgpu';
import { compiled } from '../../prefab/catalogue.ts';
import type { Placement } from '../../prefab/types.ts';
import { kitMaterial } from '../../prefab/builders/terrain-kit.ts';
import { material } from '../../render/materials.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import { westMassing } from './massing-west.ts';

// Each bed follows its own solid, with a shared mitre where the chords turn.
// Shallow fractures run along the beds, with darker stone on the underside.
export function hoodRock(owner: OwnedView) {
  const positions: number[] = [];
  const colours: number[] = [];
  function face(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, tone: string, light: number) {
    const colour = new THREE.Color(tone).multiplyScalar(light);
    for (const v of [a, b, c]) {
      positions.push(v.x, v.y, v.z);
      colours.push(colour.r, colour.g, colour.b);
    }
  }
  const beds = westMassing().filter((piece) => piece.id.startsWith('west.hood-'));
  for (const p of beds) {
    if (!p.scale) continue;
    const [width, height, length] = p.scale;
    const wall = p.id.endsWith('-sea') || p.id.endsWith('-cliff');
    const yaw = p.rot![0];
    const incoming = p.id.startsWith('west.hood-in-');
    const partner = p.id.endsWith('-lip')
      ? undefined
      : beds.find((bed) => bed.id === p.id.replace(incoming ? '-in-' : '-out-', incoming ? '-out-' : '-in-'));
    const transform = new THREE.Matrix4().makeRotationY(yaw).setPosition(...p.pos);
    const half = width / 2;
    const top = height / 2;
    const bevel = Math.min(0.34, half * 0.24, top * 0.3);
    const bays = Math.ceil(length / 4.5);
    const rings: THREE.Vector3[][] = [];
    for (let bay = 0; bay <= bays; bay++) {
      const z = (bay / bays - 0.5) * length;
      const joint = partner && bay === (incoming ? bays : 0) ? partner : undefined;
      const chip = bevel * (0.65 + 0.35 * Math.cos((joint ? 0 : bay) * 2.7 + half));
      const section: [number, number][] = [
        [-half + chip, -top],
        [half - chip, -top],
        [half, -top + chip],
        [half, -top + height * 0.34],
        [half - chip * 0.24, -top + height * 0.37],
        [half, top - chip],
        [half - chip, top],
        [-half + chip, top],
        [-half, top - chip],
        [-half + chip * 0.24, -top + height * 0.37],
        [-half, -top + height * 0.34],
        [-half, -top + chip],
      ];
      const end = bay === 0 ? 1 : bay === bays ? -1 : 0;
      rings.push(
        section.map(([x, y]) => {
          if (joint) {
            // Intersect the two chord lines at this lateral offset. Both ends then
            // have the same section, including the small height change at the elbow.
            const other = joint.rot![0];
            const dx = joint.pos[0] - p.pos[0] + x * (Math.cos(other) - Math.cos(yaw));
            const dz = joint.pos[2] - p.pos[2] - x * (Math.sin(other) - Math.sin(yaw));
            const along = (dx * Math.cos(other) - dz * Math.sin(other)) / Math.sin(yaw - other);
            return new THREE.Vector3(x, y + (joint.pos[1] - p.pos[1]) / 2, along).applyMatrix4(transform);
          }
          const breakBack = bevel * (0.55 + 0.45 * Math.sin(x * 0.83 + y * 0.47));
          return new THREE.Vector3(x, y, z + end * breakBack).applyMatrix4(transform);
        }),
      );
    }
    for (const [bay, ring] of rings.entries()) {
      const next = rings[bay + 1];
      const centre = new THREE.Vector3(0, 0, (bay / bays - 0.5) * length).applyMatrix4(transform);
      for (const [i, a] of ring.entries()) {
        const j = (i + 1) % ring.length;
        const b = ring[j]!;
        if (next) {
          const tone = i === 0 ? '#846752' : wall && (i < 4 || i >= 10) ? '#90735c' : '#bf9977';
          const light = 0.95 + 0.05 * Math.sin(i * 3.1 + bay * 2.4);
          face(a, b, next[j]!, tone, light);
          face(a, next[j]!, next[i]!, tone, light);
        }
        if ((bay === 0 || bay === bays) && !(partner && bay === (incoming ? bays : 0))) {
          if (bay === 0) face(centre, b, a, '#b49779', 1);
          else face(centre, a, b, '#b49779', 1);
        }
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.computeVertexNormals();
  const vault = new THREE.Mesh(geometry, material('stone', { colour: '#ffffff', vertexColours: true }));
  vault.name = 'West sea cave bedded vault';
  owner.add(vault);
  geometry.dispose();
}

export async function hoodLining(owner: OwnedView) {
  const pieces = await terrainKitGeometry();
  if (!owner.alive) return;
  const faces: THREE.Matrix4[] = [];
  for (const p of westMassing()) {
    if (!p.id.startsWith('west.hood-') || !(p.id.endsWith('-sea') || p.id.endsWith('-cliff')) || !p.scale) continue;
    const [width, height, length] = p.scale;
    const transform = new THREE.Matrix4().makeRotationY(p.rot![0]).setPosition(...p.pos);
    const side = p.id.endsWith('-sea') ? -1 : 1;
    const count = Math.ceil(length / 6);
    for (let i = 0; i < count; i++) {
      const relief = new THREE.Matrix4()
        .makeTranslation(-side * (width / 2 + 0.12), -height / 2, ((i + 0.5) / count - 0.5) * length)
        .multiply(new THREE.Matrix4().makeRotationY((-side * Math.PI) / 2))
        .scale(new THREE.Vector3(length / count / 6, 0.78, 0.08));
      faces.push(transform.clone().multiply(relief));
    }
  }
  const lining = new THREE.InstancedMesh(pieces.get('face_6')!, kitMaterial(), faces.length);
  faces.forEach((matrix, i) => lining.setMatrixAt(i, matrix));
  lining.name = 'West sea cave wet feet';
  owner.add(lining);
  return { update() {} };
}

function saltBoardingEdge(owner: OwnedView, deck: Placement) {
  const [width, height, length] = deck.scale!;
  // Leave a joint at the chord ends where the next ramp or deck turns.
  const run = length - 0.12;
  const count = Math.max(1, Math.round(run / 1.25));
  const pitch = run / count;
  const geometry = new THREE.BoxGeometry();
  const blocks = new THREE.InstancedMesh(geometry, material('stone', { colour: '#b8ab92' }), count);
  blocks.name = deck.id + ':coping';
  blocks.position.fromArray(deck.pos);
  const [yaw, tilt] = deck.rot!;
  blocks.rotation.set(tilt, yaw, 0, 'YXZ');
  const side = deck.id.startsWith('saltpan.platform-0-') || deck.id.endsWith('step-0') ? -1 : 1;
  const matrix = new THREE.Matrix4().makeScale(0.32, 0.16, pitch - 0.035);
  for (let i = 0; i < count; i++)
    blocks.setMatrixAt(
      i,
      matrix.setPosition(side * (width / 2 - 0.16), height / 2 - 0.055, (i + 0.5) * pitch - run / 2),
    );
  owner.add(blocks);
  geometry.dispose();
}

export async function saltShore(owner: OwnedView, deck: readonly Placement[]) {
  const pieces = await terrainKitGeometry();
  if (!owner.alive) return;
  for (const platform of deck) saltBoardingEdge(owner, platform);
  const prism = compiled.prefabs['greybox.salt-land']!.colliders[0]!;
  if (prism.shape !== 'trimesh') throw new Error('Saltpan needs its land outline');
  // landPrism stores the top ring, bottom ring and centre in world coordinates.
  const vertices = prism.vertices;
  const count = (vertices.length / 3 - 1) / 2;
  const centre = new THREE.Vector3().fromArray(vertices, vertices.length - 3);
  const positions: number[] = [],
    grass: number[] = [];
  const rockCount = Math.ceil(count / 8);
  const rocks = new THREE.InstancedMesh(pieces.get('bank_rock')!, kitMaterial(), rockCount);
  const rim = (i: number) => new THREE.Vector3().fromArray(vertices, (i % count) * 3).setY(3.035);
  for (let i = 0; i < count; i++) {
    const a = rim(i),
      b = rim(i + 1);
    const inner = (v: THREE.Vector3) => v.clone().lerp(centre, 0.34).setY(a.y);
    for (const point of [a, b, inner(b), a, inner(b), inner(a)]) positions.push(point.x, point.y, point.z);
    if (i % 8 !== 0) continue;
    const p = a.clone().lerp(b, 0.5);
    const yaw = Math.atan2(a.z - b.z, b.x - a.x);
    rocks.setMatrixAt(
      i / 8,
      new THREE.Matrix4()
        .makeRotationY(yaw)
        .scale(new THREE.Vector3(1.4, 0.32, 0.7))
        .setPosition(p),
    );
    for (const offset of [-0.45, 0.35, 0.8]) {
      const x = p.x + offset;
      grass.push(x, p.y, p.z, x + 0.17, p.y, p.z + 0.12, x + 0.32, p.y + 0.62, p.z);
    }
  }
  const strip = (xyz: number[], colour: `#${string}`, name: string) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material('stone', { colour, sidedness: 'double' }));
    mesh.name = name;
    owner.add(mesh);
    geometry.dispose();
  };
  strip(positions, '#c5c1ae', 'Saltpan salt band');
  strip(grass, '#8c9379', 'Saltpan edge grass');
  rocks.name = 'Saltpan shore rocks';
  owner.add(rocks);
  return { update() {} };
}
