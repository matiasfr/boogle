import * as THREE from 'three/webgpu';
import { ENGINE_CAB, ENGINE_STOOL, ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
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
  async function engine(id: string, x: number) {
    const train = new THREE.Group();
    train.position.x = x;
    group.add(train);
    const nodes = ['engine_body', 'engine_stool'];
    if (id === 'engine') nodes.push('engine_boiler', 'engine_rods', 'engine_lashing');
    for (const name of nodes) train.add(await kit(id, name));
    for (const side of [-1, 1]) {
      if (cab && side === (view === 'seated' ? -1 : 1)) continue;
      const door = await kit(id, 'engine_door');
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
  await engine('engine-diesel', view === 'compare' ? 2.15 : 0);
  if (view === 'compare') await engine('engine', -2.15);
  if (cab) {
    const seated = view === 'seated';
    const occupant = figure(seated, '#3d9bff');
    // Played pose group offset from its capsule, as in the car previz.
    occupant.group.position.set(
      seated ? ENGINE_STOOL.x : 0.38,
      seated ? ENGINE_STOOL.seat + 0.63 - 1 : ENGINE_CAB.floor,
      ENGINE_STOOL.z,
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
    },
  };
}
