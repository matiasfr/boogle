import * as THREE from 'three/webgpu';
import { positionWorld, smoothstep } from 'three/tsl';
import { kitMaterial } from '../../prefab/builders/terrain-kit.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import { railwayWorldRead } from '../railway/state.ts';
import { legDone } from '../../sim/railway-queries-route.ts';
import { RAIL_LEGS } from '../../sim/railway-route.ts';

export async function originalAbutment(owner: OwnedView) {
  const pieces = await terrainKitGeometry();
  if (!owner.alive) return;
  const stone = kitMaterial().clone();
  // The low courses darken at the same wet-line heights as the beach.
  stone.colorNode = stone.colorNode!.mul(smoothstep(0.05, 0.6, positionWorld.y).mul(0.28).add(0.72));
  owner.cleanup(() => stone.dispose());
  const faces = new THREE.InstancedMesh(pieces.get('face_6')!, stone, 2);
  faces.name = 'Original Island abutment';
  // One seaward face under each deck where it meets the landward steps.
  const yaw = Math.atan2(309, 951);
  const along = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const across = new THREE.Vector3(along.z, 0, -along.x);
  const matrix = new THREE.Matrix4().makeRotationY(yaw + Math.PI).scale(new THREE.Vector3(0.61, 0.34, 0.34));
  for (const [i, offset] of [-5.8, 5.8].entries()) {
    const foot = new THREE.Vector3(-6.19, -0.5, -135.05).addScaledVector(along, 18.7).addScaledVector(across, offset);
    faces.setMatrixAt(i, matrix.setPosition(foot));
  }
  owner.add(faces);
  const rubble = pieces.get('bank_rock')!;
  const bounds = rubble.boundingBox!;
  const size = bounds.getSize(new THREE.Vector3());
  const centre = bounds.getCenter(new THREE.Vector3());
  const seats = new THREE.InstancedMesh(rubble, stone, 2);
  seats.name = 'Original Island rubble bearing courses';
  const bearing = new THREE.Matrix4()
    .makeRotationY(yaw)
    .scale(new THREE.Vector3(4.15 / size.x, 1.05 / size.y, 2.8 / size.z));
  const pivot = new THREE.Matrix4().makeTranslation(-centre.x, -bounds.max.y, -centre.z);
  const origin = new THREE.Vector3(-6.19, 0, -135.05);
  for (const [i, offset] of [-5.8, 5.8].entries()) {
    const at = origin.clone().addScaledVector(along, 19).addScaledVector(across, offset);
    at.y = 4.55;
    seats.setMatrixAt(i, bearing.clone().setPosition(at).multiply(pivot));
  }
  owner.add(seats);

  // The final timber stops begin 18.2 m beyond the halt. These ties bear
  // against their underside, 20 cm above the formation, across both rails.
  const timber = new THREE.MeshStandardNodeMaterial({ color: '#775a46', roughness: 1 });
  const tie = new THREE.BoxGeometry(2.95, 0.1, 0.32);
  const sleepers = new THREE.InstancedMesh(tie, timber, 10);
  sleepers.name = 'Original Island buffer sleepers';
  let slot = 0;
  for (const track of [-2, 2]) {
    for (const station of [16.95, 17.64, 18.33, 18.67, 19.36]) {
      const at = origin.clone().addScaledVector(along, station).addScaledVector(across, track);
      at.y = 4.15;
      sleepers.setMatrixAt(slot++, new THREE.Matrix4().makeRotationY(yaw).setPosition(at));
    }
  }
  const causeway = RAIL_LEGS.findIndex((leg) => leg.id === 'causeway');
  function update() {
    const read = railwayWorldRead();
    const world = read?.ready() ? read.world() : null;
    sleepers.visible = !!world && legDone(world, causeway);
  }
  update();
  owner.add(sleepers);
  tie.dispose();
  owner.cleanup(() => timber.dispose());
  return { update };
}
