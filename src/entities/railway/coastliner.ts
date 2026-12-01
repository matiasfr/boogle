import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import url from '../../../assets/built/engine-diesel.glb?url';
import { assetUrl, registerAsset } from '../../render/asset-manifest.ts';
import { material } from '../../render/materials.ts';
import diesel from '../../../assets/src/engine-diesel.json' with { type: 'json' };

import { CAB_FACES, splitCabGeometry, type CabFace } from './cab-geometry.ts';
import { DIESEL_ENGINE } from './engine.ts';

registerAsset({ id: 'engine-diesel', url, kind: 'model', priority: 'first' });
const kit = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(assetUrl('engine-diesel'));
const paint = material('paintedToy').clone();
paint.color.setHex(0xffffff);
paint.vertexColors = true;
const body = paint.clone();
body.vertexColors = false;
body.color.set(diesel.liveries.coast[0]!);
const stripe = body.clone();
stripe.color.set(diesel.liveries.coast[1]!);
const glass = paint.clone();
glass.transparent = true;
glass.opacity = 0.57;
glass.depthWrite = false;
kit.scene.updateMatrixWorld(true);
const panels: THREE.Mesh[] = [];
kit.scene.traverse((o) => {
  if (!(o instanceof THREE.Mesh)) return;
  o.material =
    o.name === 'paint_body' ? body : o.name === 'paint_stripe' ? stripe : o.name === 'cab_glazing' ? glass : paint;
  o.castShadow = o.receiveShadow = true;
  if (['paint_body', 'paint_stripe', 'diesel_fittings', 'cab_glazing'].includes(o.name)) panels.push(o);
});

for (const mesh of panels) {
  const split = splitCabGeometry(mesh.geometry, DIESEL_ENGINE.cab, mesh.matrixWorld);
  mesh.geometry = split.rest;
  for (const face of CAB_FACES) {
    if (!split.faces[face].index!.count) continue;
    const panel = new THREE.Mesh(split.faces[face], mesh.material);
    panel.name = 'cab_panel_' + face;
    panel.castShadow = panel.receiveShadow = true;
    mesh.add(panel);
  }
}

export function coastliner() {
  const root = kit.scene.clone();
  const doors = ['cab_door_right', 'cab_door_left'].map((name) => {
    const mesh = root.getObjectByName(name)!;
    return { mesh, x: mesh.position.x, z: mesh.position.z, held: 0, open: 0 };
  });
  const bogies = ['bogie_front', 'bogie_rear'].map((name) => {
    const mesh = root.getObjectByName(name)!;
    return { mesh, rest: mesh.quaternion.clone(), rear: { x: 0, z: 0 }, front: { x: 0, z: 0 } };
  });
  const faces = Object.fromEntries(
    CAB_FACES.map((f) => [f, root.getObjectsByProperty('name', 'cab_panel_' + f)]),
  ) as Record<CabFace, THREE.Object3D[]>;
  for (const [k, side] of ['right', 'left'].entries()) faces[side as CabFace].push(doors[k]!.mesh);
  return { root, doors, bogies, faces };
}
