// Inspection-only assembly of the electric and A, both using the shipped wheel and cab dimensions.
import * as THREE from 'three/webgpu';
import { ENGINE_CAB, ENGINE_STOOL, ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
import { material } from '../src/render/materials.ts';
import type { KitPart } from './engine-previz.ts';
import { SEATED_HIPS, PLAYER_R } from './car-previz-parts.ts';
import type { Figure } from './car-previz.ts';
import type { CodePreview } from './code-preview.ts';

export async function electricStage(kit: KitPart, figure: Figure, view: string | null): Promise<CodePreview> {
  const group = new THREE.Group();
  const painted = material('paintedToy').clone();
  painted.color.set('white');
  painted.vertexColors = true;
  const iron = material('paintedToy').clone();
  iron.color.set('#24262c');
  const cabView = view === 'standing' || view === 'seated';
  const rider = cabView ? figure(view === 'seated', '#3d9bff') : undefined;
  async function part(id: string, node: string, target: THREE.Group, wheel = false) {
    const piece = await kit(id, node);
    piece.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = wheel ? iron : painted;
    });
    target.add(piece);
    return piece;
  }
  async function engine(id: string, x: number) {
    const body = new THREE.Group();
    body.position.x = x;
    group.add(body);
    for (const name of ['engine_body', 'engine_stool']) await part(id, name, body);
    for (const side of [-1, 1]) {
      if (!cabView || side !== -1) (await part(id, 'engine_door', body)).scale.x = side;
      for (const sign of [-1, 1]) {
        const wheel = await part('place-kit', 'wheel', body, true);
        wheel.position.set(side * 0.5, ENGINE_WHEELS.r, sign * ENGINE_WHEELS.z);
        wheel.scale.set(1, ENGINE_WHEELS.r, ENGINE_WHEELS.r);
      }
    }
    if (id === 'engine') {
      for (const name of ['engine_boiler', 'engine_rods', 'engine_lashing']) await part(id, name, body);
    }
  }
  await engine('engine-electric', view === 'pair' ? -2 : 0);
  if (view === 'pair') await engine('engine', 2);
  if (rider) {
    const seated = view === 'seated';
    // The played seated pose uses the same capsule offset as car-previz's riders.
    rider.group.position.set(
      seated ? ENGINE_STOOL.x : 0.28,
      seated ? ENGINE_STOOL.seat + SEATED_HIPS - PLAYER_R - 0.55 : ENGINE_CAB.floor,
      ENGINE_STOOL.z + (seated ? 0.13 : 0),
    );
    group.add(rider.group);
  }
  return {
    group,
    seek() {},
    advance() {},
    dispose() {
      rider?.dispose();
      painted.dispose();
      iron.dispose();
    },
  };
}
