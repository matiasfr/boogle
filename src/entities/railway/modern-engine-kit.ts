import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import cargoUrl from '../../../assets/built/engine-cargo.glb?url';
import bulletUrl from '../../../assets/built/engine-bullet.glb?url';
import dieselUrl from '../../../assets/built/engine-diesel.glb?url';
import electricUrl from '../../../assets/built/engine-electric.glb?url';
import { assetUrl, registerAsset } from '../../render/asset-manifest.ts';
import { material } from '../../render/materials.ts';
import diesel from '../../../assets/src/engine-diesel.json' with { type: 'json' };

import { CAB_FACES, splitCabGeometry, type CabFace } from './cab-geometry.ts';
import { MODERN_ENGINES, type ModernEra } from './engine.ts';

const urls = { cargo: cargoUrl, diesel: dieselUrl, electric: electricUrl, bullet: bulletUrl };
const names = {
  cargo: {
    pane: 'cab_glass',
    body: 'paint_body',
    stripe: 'paint_stripe',
    fittings: 'chassis',
    door: 'door_',
    trucks: ['front_truck', 'rear_truck'],
  },
  diesel: {
    pane: 'cab_glazing',
    body: 'paint_body',
    stripe: 'paint_stripe',
    fittings: 'diesel_fittings',
    door: 'cab_door_',
    trucks: ['bogie_front', 'bogie_rear'],
  },
  bullet: {
    pane: 'canopy',
    body: 'shell',
    stripe: '',
    fittings: 'interior',
    door: 'door_',
    trucks: ['bogie_1', 'bogie_0'],
  },
  electric: {
    pane: 'electric_glass',
    body: 'electric_body',
    stripe: 'electric_accent',
    fittings: 'electric_equipment',
    door: 'electric_door_',
    trucks: ['electric_bogie_front', 'electric_bogie_rear'],
  },
} as const;
async function loadEngine(era: ModernEra) {
  const spec = MODERN_ENGINES[era],
    n = names[era];
  registerAsset({ id: spec.asset, url: urls[era], kind: 'model', priority: 'first' });
  const kit = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(assetUrl(spec.asset));
  const paint = material('paintedToy').clone();
  paint.color.setHex(0xffffff);
  paint.vertexColors = true;
  const body = paint.clone();
  body.vertexColors = false;
  body.color.set(era === 'diesel' ? diesel.liveries.coast[0]! : '#e2e6ed');
  const stripe = body.clone();
  stripe.color.set(era === 'diesel' ? diesel.liveries.coast[1]! : '#be202d');
  const glass = paint.clone();
  glass.transparent = true;
  glass.opacity = 0.57;
  glass.depthWrite = false;
  kit.scene.updateMatrixWorld(true);
  // Each truck turns about its kingpin. Its wheelsets roll about level axle pivots,
  // independently of the quantized GLB meshes' scales and origins.
  for (const [index, name] of n.trucks.entries()) {
    const truck = new THREE.Group();
    truck.name = 'pivot_' + name;
    truck.position.z = spec.pivots[index === 0 ? 1 : 0];
    kit.scene.add(truck);
    truck.attach(kit.scene.getObjectByName(name)!);
    for (let i = 1; i <= (era === 'cargo' ? 3 : 2); i++) {
      const mesh = kit.scene.getObjectByName(name + '_axle_' + i)!;
      const axle = new THREE.Group();
      axle.name = 'wheel_pivot';
      const bounds = new THREE.Box3().setFromObject(mesh, true);
      bounds.getCenter(axle.position);
      axle.userData.radius = (bounds.max.y - bounds.min.y) / 2;
      truck.worldToLocal(axle.position);
      truck.add(axle);
      axle.attach(mesh);
    }
  }
  const repaint = era === 'diesel' || era === 'electric';
  const panels: THREE.Mesh[] = [];
  kit.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.material =
      (repaint && o.name === n.body) || o.name === 'electric_cab_roof'
        ? body
        : repaint && o.name === n.stripe
          ? stripe
          : o.name === n.pane
            ? glass
            : paint;
    o.castShadow = o.receiveShadow = true;
    if (([n.body, n.stripe, n.fittings, n.pane] as string[]).includes(o.name)) panels.push(o);
  });

  for (const mesh of panels) {
    const split = splitCabGeometry(mesh.geometry, spec.cab, mesh.matrixWorld);
    mesh.geometry = split.rest;
    for (const face of CAB_FACES) {
      if (!split.faces[face].index!.count) continue;
      const panel = new THREE.Mesh(split.faces[face], mesh.material);
      panel.name = 'cab_panel_' + face;
      panel.castShadow = panel.receiveShadow = true;
      mesh.add(panel);
    }
  }

  return kit.scene;
}
const [dieselScene, electricScene, bulletScene, cargoScene] = await Promise.all([
  loadEngine('diesel'),
  loadEngine('electric'),
  loadEngine('bullet'),
  loadEngine('cargo'),
]);
const scenes = { cargo: cargoScene, diesel: dieselScene, electric: electricScene, bullet: bulletScene };
export function engineBody(era: ModernEra) {
  const root = scenes[era].clone(),
    n = names[era];
  const doors = [n.door + 'right', n.door + 'left'].map((name) => {
    const mesh = root.getObjectByName(name)!;
    return { mesh, x: mesh.position.x, z: mesh.position.z, held: 0, open: 0 };
  });
  const bogies = n.trucks.map((name) => {
    const mesh = root.getObjectByName('pivot_' + name)!;
    return { mesh, rest: mesh.quaternion.clone(), rear: { x: 0, z: 0 }, front: { x: 0, z: 0 } };
  });
  const faces = Object.fromEntries(
    CAB_FACES.map((f) => [f, root.getObjectsByProperty('name', 'cab_panel_' + f)]),
  ) as Record<CabFace, THREE.Object3D[]>;
  const roof = root.getObjectByName('electric_cab_roof');
  if (roof) faces.roof.push(roof);
  for (const [k, side] of ['right', 'left'].entries()) faces[side as CabFace].push(doors[k]!.mesh);
  const axles = root
    .getObjectsByProperty('name', 'wheel_pivot')
    .map((mesh) => ({ mesh, radius: Number(mesh.userData.radius) }));
  return { root, doors, bogies, axles, faces };
}
