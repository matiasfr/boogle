import * as THREE from 'three/webgpu';
import { material } from '../src/render/materials.ts';
import { ENGINE_CAB, ENGINE_STOOL, ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
import type { KitPart } from './engine-previz.ts';
import type { Figure } from './car-previz.ts';
import { SEATED_HIPS, PLAYER_R } from './car-previz-parts.ts';

/** Actual production meshes displayed in rail coordinates. All adjustments belong to the stage. */
export async function bulletPreviz(kit: KitPart, figure?: Figure) {
  const view = new URLSearchParams(location.search).get('engineView') ?? 'turn';
  const group = new THREE.Group();
  const paint = material('paintedToy').clone();
  paint.vertexColors = true;
  paint.color.set(0xffffff);
  const iron = material('paintedToy').clone();
  iron.color.set('#353842');
  const deck = new THREE.CylinderGeometry(2.9, 2.95, 0.18, 48);
  const stagePart = async (parent: THREE.Object3D, asset: string, part: string) => {
    const node = await kit(asset, part);
    node.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.material = asset === 'place-kit' ? iron : paint;
        o.userData.shared = true;
      }
    });
    parent.add(node);
    return node;
  };
  const compare = view === 'compare';
  const seated = view === 'seated';
  const cab = seated || view === 'standing';
  for (const asset of compare ? ['engine-bullet', 'engine'] : ['engine-bullet']) {
    const holder = new THREE.Group();
    group.add(holder);
    const steam = asset === 'engine';
    holder.position.z = compare ? (steam ? -2.9 : 2.9) : 0;
    holder.position.y = 0.18;
    if (!compare) {
      const table = new THREE.Mesh(deck, iron);
      table.position.y = -0.09;
      holder.add(table);
    }
    await stagePart(holder, asset, 'engine_body');
    await stagePart(holder, asset, 'engine_stool');
    if (!seated) {
      const left = await stagePart(holder, asset, 'engine_door');
      left.scale.x = -1;
    }
    if (!cab || seated) await stagePart(holder, asset, 'engine_door');
    if (steam)
      for (const part of ['engine_boiler', 'engine_lashing', 'engine_rods']) await stagePart(holder, asset, part);
    for (const x of [-0.5, 0.5])
      for (const z of [-ENGINE_WHEELS.z, ENGINE_WHEELS.z]) {
        const wheel = await stagePart(holder, 'place-kit', 'wheel');
        wheel.position.set(x, ENGINE_WHEELS.r, z);
        wheel.scale.set(1, ENGINE_WHEELS.r, ENGINE_WHEELS.r);
      }
  }
  const buddy = cab ? figure?.(seated, '#81bddd') : undefined;
  if (buddy) {
    buddy.group.position.set(
      seated ? ENGINE_STOOL.x : 0.36,
      0.18 + (seated ? ENGINE_STOOL.seat + SEATED_HIPS - PLAYER_R - 0.55 : ENGINE_CAB.floor),
      ENGINE_STOOL.z,
    );
    group.add(buddy.group);
  }
  return {
    group,
    seek() {
      group.updateMatrixWorld(true);
    },
    advance() {},
    dispose() {
      buddy?.dispose();
      paint.dispose();
      iron.dispose();
      deck.dispose();
    },
  };
}
