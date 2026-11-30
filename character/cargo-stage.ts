import * as THREE from 'three/webgpu';
import { ENGINE_CAB, ENGINE_STOOL, ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
import { material } from '../src/render/materials.ts';
import type { Figure } from './car-previz.ts';
import type { CodePreview } from './code-preview.ts';
import type { KitPart } from './engine-previz.ts';

/** Inspection assembly. Keep the quantized mesh transform inside each placement holder. */
export async function cargoStage(kit: KitPart, figure: Figure, view: string | null): Promise<CodePreview> {
  const group = new THREE.Group();
  const paint = material('paintedToy').clone();
  paint.color.set(0xffffff);
  paint.vertexColors = true;
  const steel = material('steel').clone();
  steel.color.set('#292e37');
  const seat = view === 'seated';
  const occupied = seat || view === 'standing';
  const rider = occupied ? figure(seat, '#ffc23d') : undefined;
  async function engine(id: string, x: number) {
    const holder = new THREE.Group();
    holder.position.x = x;
    if (id === 'engine') holder.rotation.y = Math.PI;
    group.add(holder);
    async function add(asset: string, node: string, finish: THREE.Material) {
      const part = await kit(asset, node);
      part.traverse((o) => {
        if (o instanceof THREE.Mesh) o.material = finish;
      });
      holder.add(part);
      return part;
    }
    const parts = ['engine_body', 'engine_stool'];
    if (id === 'engine') parts.push('engine_boiler', 'engine_lashing', 'engine_rods');
    for (const node of parts) await add(id, node, paint);
    for (const side of [-1, 1]) {
      if (!(occupied && side === (seat ? -1 : 1))) (await add(id, 'engine_door', paint)).scale.x = side;
      for (const axle of [-1, 1]) {
        const wheel = await add('place-kit', 'wheel', steel);
        wheel.scale.set(1, ENGINE_WHEELS.r, ENGINE_WHEELS.r);
        wheel.position.set(side * 0.5, ENGINE_WHEELS.r + 0.15, axle * ENGINE_WHEELS.z);
      }
    }
  }
  await engine('engine-cargo', view === 'pair' ? -2 : 0);
  if (view === 'pair') await engine('engine', 2);
  if (rider) {
    // Played seated anchor in car-previz: stool top + 0.63 - capsule radius - seated drop.
    rider.group.position.set(
      seat ? ENGINE_STOOL.x : 0.36,
      seat ? ENGINE_STOOL.seat - 0.37 : ENGINE_CAB.floor,
      seat ? ENGINE_STOOL.z : (ENGINE_CAB.door.z[0] + ENGINE_CAB.door.z[1]) / 2,
    );
    rider.group.rotation.y = Math.PI;
    group.add(rider.group);
  }
  let time = 0;
  function seek(t: number) {
    time = t;
    if (view === 'turn') group.rotation.y = (t * Math.PI) / 4;
  }
  return {
    group,
    seek,
    advance: (dt) => seek(time + dt),
    dispose() {
      rider?.dispose();
      paint.dispose();
      steel.dispose();
    },
  };
}
