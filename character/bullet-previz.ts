import * as THREE from 'three/webgpu';
import { material } from '../src/render/materials.ts';
import { ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
import spec from '../assets/src/engine-bullet.json' with { type: 'json' };
import type { KitPart } from './engine-previz.ts';
import type { CodePreview } from './code-preview.ts';
import type { Figure } from './car-previz.ts';
import { SEATED_HIPS, PLAYER_R } from './car-previz-parts.ts';

/** Actual production meshes displayed in rail coordinates. All adjustments belong to the stage. */
export async function bulletPreviz(kit: KitPart, figure?: Figure): Promise<CodePreview> {
  const assetId = 'engine-bullet';
  const view = new URLSearchParams(location.search).get('engineView') ?? 'turntable';
  const group = new THREE.Group();
  const paint = material('paintedToy').clone();
  paint.vertexColors = true;
  paint.color.set(0xffffff);
  const iron = material('paintedToy').clone();
  iron.color.set('#353842');
  const glazing = paint.clone();
  glazing.transparent = true;
  glazing.opacity = view === 'seated' ? 0.28 : 0.59;
  glazing.depthWrite = false;
  const livery = new URLSearchParams(location.search).get('livery') ?? 'pearl';
  const palette = Object.entries(spec.liveries).find(([id]) => id === livery)?.[1] ?? Object.values(spec.liveries)[0]!;
  const regions = [spec.paintRegions.body, spec.paintRegions.stripe].map((hex, i) => ({
    source: new THREE.Color('#' + hex),
    target: new THREE.Color('#' + palette[i]),
  }));
  regions.push({
    source: new THREE.Color('#' + spec.paintRegions.bodyFacet),
    target: regions[0]!.target.clone().multiplyScalar(0.83),
  });
  const owned: THREE.BufferGeometry[] = [];
  const deck = new THREE.CylinderGeometry(6.7, 6.74, 0.18, 48);
  const stagePart = async (parent: THREE.Object3D, asset: string, part: string) => {
    const node = await kit(asset, part);
    node.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.material = part === 'canopy' ? glazing : asset === 'place-kit' ? iron : paint;
        if (asset === assetId && ['shell', 'door_left', 'door_right'].includes(part) && livery !== 'pearl') {
          const geo = o.geometry.clone();
          owned.push(geo);
          const colors = geo.getAttribute('color');
          const color = new THREE.Color();
          for (let i = 0; i < colors.count; i++) {
            color.fromBufferAttribute(colors, i);
            const region = regions.find(
              ({ source }) =>
                Math.abs(source.r - color.r) + Math.abs(source.g - color.g) + Math.abs(source.b - color.b) < 0.025,
            );
            if (region) colors.setXYZ(i, region.target.r, region.target.g, region.target.b);
          }
          o.geometry = geo;
        }
        o.userData.shared = true;
      }
    });
    parent.add(node);
    return node;
  };
  const family =
    view === 'coastliner' && figure
      ? await (await import('./diesel-stage.ts')).dieselStage(null, kit, figure)
      : undefined;
  if (family) {
    family.group.position.set(-3.0, 0, -0.9);
    group.add(family.group);
  }
  const compare = view === 'compare';
  const seated = view === 'seated';
  const cab = seated || view === 'standing';
  for (const asset of compare ? [assetId, 'engine'] : [assetId]) {
    const holder = new THREE.Group();
    group.add(holder);
    const steam = asset === 'engine';
    holder.position.z = compare ? (steam ? -6.0 : 4.3) : 0;
    holder.position.y = view === 'turntable' ? 0.18 : 0;
    if (family) holder.position.x = 3.0;
    if (view === 'turntable') {
      const table = new THREE.Mesh(deck, iron);
      table.position.set(0, -0.09, 0);
      holder.add(table);
    }
    if (!steam) {
      for (const part of ['shell', 'interior', 'canopy', 'door_left', 'bogie_0', 'bogie_1'])
        await stagePart(holder, asset, part);
      const door = await stagePart(holder, asset, 'door_right');
      if (view === 'standing') {
        door.position.x = 0.055;
        door.position.z = -1.2;
      }
      continue;
    }
    for (const part of ['engine_body', 'engine_stool', 'engine_boiler', 'engine_lashing', 'engine_rods', 'engine_door'])
      await stagePart(holder, asset, part);
    const oppositeDoor = await stagePart(holder, asset, 'engine_door');
    oppositeDoor.scale.x = -1;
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
      seated ? spec.seat[0]! : 0.36,
      seated ? spec.seat[1]! + SEATED_HIPS - PLAYER_R - 0.55 : spec.floor,
      seated ? spec.seat[2]! : (spec.door[0]! + spec.door[1]!) / 2,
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
      family?.dispose();
      owned.forEach((geo) => geo.dispose());
      glazing.dispose();
      paint.dispose();
      iron.dispose();
      deck.dispose();
    },
  };
}
