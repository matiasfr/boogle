import spec from '../assets/src/engine-diesel.json' with { type: 'json' };
import * as THREE from 'three/webgpu';
import { ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
import { material } from '../src/render/materials.ts';
import type { Figure } from './car-previz.ts';
import type { KitPart } from './engine-previz.ts';

/** The assembled diesel at the viewer only. Every mesh keeps its GLB decode transform. */
export async function dieselStage(view: string | null, kit: KitPart, figure: Figure) {
  const group = new THREE.Group();
  const paint = material('paintedToy').clone();
  paint.color.setHex(0xffffff);
  paint.vertexColors = true;
  const iron = material('paintedToy').clone();
  iron.color.set('#303139');
  const occupants: ReturnType<Figure>[] = [];
  const cab = view === 'standing' || view === 'seated';
  async function steam(x: number) {
    const train = new THREE.Group();
    train.position.x = x;
    group.add(train);
    const nodes = ['engine_body', 'engine_stool'];
    nodes.push('engine_boiler', 'engine_rods', 'engine_lashing');
    for (const name of nodes) train.add(await kit('engine', name));
    for (const side of [-1, 1]) {
      const door = await kit('engine', 'engine_door');
      door.scale.x = side;
      train.add(door);
    }
    train.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = paint;
    });
    const wheel = await kit('place-kit', 'wheel');
    wheel.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = iron;
    });
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        const copy = wheel.clone();
        copy.position.set(side * 0.5, ENGINE_WHEELS.r + 0.15, end * ENGINE_WHEELS.z);
        copy.scale.set(1, ENGINE_WHEELS.r, ENGINE_WHEELS.r);
        train.add(copy);
      }
  }
  const diesel = new THREE.Group();
  const livery = new URLSearchParams(location.search).get('livery') ?? 'coast';
  const [bodyColor, stripeColor] =
    Object.entries(spec.liveries).find(([name]) => name === livery)?.[1] ?? spec.liveries.coast;
  const bodyPaint = paint.clone();
  bodyPaint.vertexColors = false;
  bodyPaint.color.set(bodyColor!);
  const stripePaint = bodyPaint.clone();
  stripePaint.color.set(stripeColor!);
  const glazing = paint.clone();
  glazing.transparent = true;
  glazing.opacity = 0.57;
  glazing.depthWrite = false;
  for (const name of [
    'paint_body',
    'paint_stripe',
    'diesel_fittings',
    'cab_glazing',
    'cab_door_right',
    'cab_door_left',
    'bogie_front',
    'bogie_rear',
  ]) {
    const part = await kit('engine-diesel', name);
    const finish =
      name === 'paint_body'
        ? bodyPaint
        : name === 'paint_stripe'
          ? stripePaint
          : name === 'cab_glazing'
            ? glazing
            : paint;
    part.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = finish;
    });
    if (cab && name === (view === 'seated' ? 'cab_door_right' : 'cab_door_left')) {
      part.position.z -= spec.cab.doorZ[1]! - spec.cab.doorZ[0]!;
      part.position.x += view === 'seated' ? 0.16 : -0.16;
    }
    diesel.add(part);
  }
  group.add(diesel);
  if (view === 'compare') {
    diesel.position.x = 3.15;
    await steam(-3.15);
  }
  if (cab) {
    const seated = view === 'seated';
    const occupant = figure(seated, '#3d9bff');
    // Played pose group offset from its capsule, as in the car previz.
    occupant.group.position.set(
      seated ? spec.cab.seat[0]! : spec.cab.standing[0]!,
      seated ? spec.cab.seat[1]! + 0.63 - 1 : spec.cab.floor,
      seated ? spec.cab.seat[2]! : spec.cab.standing[2]!,
    );
    group.add(occupant.group);
    occupants.push(occupant);
  }
  return {
    group,
    buddy: undefined,
    seek() {},
    advance() {},
    dispose() {
      for (const occupant of occupants) occupant.dispose();
      paint.dispose();
      iron.dispose();
      glazing.dispose();
      stripePaint.dispose();
      bodyPaint.dispose();
    },
  };
}
