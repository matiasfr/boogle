import * as THREE from 'three/webgpu';
import { ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
import { material } from '../src/render/materials.ts';
import spec from '../assets/src/engine-cargo.json' with { type: 'json' };
import type { Figure } from './car-previz.ts';
import type { CodePreview } from './code-preview.ts';
import type { KitPart } from './engine-previz.ts';

/** Inspection assembly. Keep the quantized mesh transform inside each placement holder. */
export async function cargoStage(
  kit: KitPart,
  figure: Figure,
  view: string | null,
  cargo: THREE.Group,
  livery: string | null,
): Promise<CodePreview> {
  const group = new THREE.Group();
  const paint = material('paintedToy').clone();
  paint.color.set(0xffffff);
  paint.vertexColors = true;
  const steel = material('steel').clone();
  steel.color.set('#292e37');
  const seat = view === 'seated';
  const occupied = seat || view === 'standing';
  const rider = occupied ? figure(seat, '#ffc23d') : undefined;
  const key = Object.hasOwn(spec.liveries, livery ?? '') ? (livery as keyof typeof spec.liveries) : 'boogle';
  const colors = spec.liveries[key];
  const body = paint.clone(),
    stripe = paint.clone(),
    glass = paint.clone();
  body.vertexColors = stripe.vertexColors = false;
  body.color.set('#' + colors[0]);
  stripe.color.set('#' + colors[1]);
  glass.transparent = true;
  glass.opacity = 0.65;
  glass.depthWrite = false;
  cargo.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    part.material =
      part.name === 'paint_body'
        ? body
        : part.name === 'paint_stripe'
          ? stripe
          : part.name === 'cab_glass'
            ? glass
            : paint;
    if (occupied && part.name === (seat ? 'door_left' : 'door_right')) part.visible = false;
  });
  group.add(cargo);
  if (view === 'pair') {
    cargo.position.x = -2.4;
    const steam = new THREE.Group();
    steam.position.set(2.4, 0, 2.45);
    group.add(steam);
    async function add(asset: string, node: string, finish: THREE.Material) {
      const part = await kit(asset, node);
      part.traverse((o) => {
        if (o instanceof THREE.Mesh) o.material = finish;
      });
      steam.add(part);
      return part;
    }
    for (const node of ['engine_body', 'engine_stool', 'engine_boiler', 'engine_lashing', 'engine_rods'])
      await add('engine', node, paint);
    for (const side of [-1, 1]) {
      (await add('engine', 'engine_door', paint)).scale.x = side;
      for (const axle of [-1, 1]) {
        const wheel = await add('place-kit', 'wheel', steel);
        wheel.scale.set(1, ENGINE_WHEELS.r, ENGINE_WHEELS.r);
        wheel.position.set(side * 0.5, ENGINE_WHEELS.r + 0.15, axle * ENGINE_WHEELS.z);
      }
    }
  }
  if (rider) {
    // Played seated anchor in car-previz: stool top + 0.63 - capsule radius - seated drop.
    const at = seat ? spec.driver : spec.standing;
    rider.group.position.set(at.x, seat ? spec.driver.seat - 0.37 : spec.floor, at.z);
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
      body.dispose();
      stripe.dispose();
      glass.dispose();
    },
  };
}
