import * as THREE from 'three/webgpu';
import { color, vertexColor } from 'three/tsl';
import notch from '../../../content/built/levels/notch.json' with { type: 'json' };
import original from '../../../content/built/levels/original.json' with { type: 'json' };
import { coastalArea } from './massing-saltpan.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { kitMaterial } from '../../prefab/builders/terrain-kit.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';

const notchArea = coastalArea('notch', notch);
const feet = notchArea.build().filter((p) => p.id.startsWith('notch.foot-'));

async function limestoneFeet(owner: OwnedView) {
  const shoulders = await (await import('./notch-shoulders.ts')).notchShoulders(owner);
  const face = (await terrainKitGeometry()).get('face_6')!;
  if (!owner.alive) return;
  const stone = kitMaterial().clone();
  stone.colorNode = color('#b6ad98').mul(vertexColor().r);
  owner.cleanup(() => stone.dispose());
  const courses = new THREE.InstancedMesh(face, stone, feet.length);
  courses.name = 'Notch battered limestone feet';
  const bounds = face.boundingBox!;
  const size = bounds.getSize(new THREE.Vector3());
  const centre = bounds.getCenter(new THREE.Vector3());
  for (const [index, foot] of feet.entries()) {
    const [width, height, depth] = foot.scale!;
    const [yaw, pitch] = foot.rot!;
    const frame = new THREE.Object3D();
    frame.position.fromArray(foot.pos);
    frame.rotation.set(pitch, yaw, 0, 'YXZ');
    frame.translateZ(depth / 2 + 0.04);
    frame.scale.set(width / size.x, height / size.y, 0.16 / size.z);
    frame.updateMatrix();
    courses.setMatrixAt(
      index,
      frame.matrix.multiply(new THREE.Matrix4().makeTranslation(-centre.x, -centre.y, -centre.z)),
    );
  }
  owner.add(courses);
  return shoulders;
}

export const notchAreas = [
  {
    ...notchArea,
    extras: limestoneFeet,
  },
  {
    ...coastalArea('original', original),
    extras: async (owner: OwnedView) => (await import('./original-abutment.ts')).originalAbutment(owner),
  },
];
