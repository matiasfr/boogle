// Isolated cab and era comparisons on the character stage.
import { dieselStage } from './diesel-stage.ts';
import spec from '../assets/src/engine-electric.json' with { type: 'json' };
import * as THREE from 'three/webgpu';
import { ENGINE_WHEELS } from '../src/entities/railway/engine.ts';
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
  const electric = new THREE.Group();
  electric.position.x = view === 'diesel' ? -2.7 : view === 'pair' ? -2 : 0;
  group.add(electric);
  const owned: THREE.BufferGeometry[] = [];
  const swatches = Object.values(spec.paintRegions).map((hex) => new THREE.Color('#' + hex));
  const key = new URLSearchParams(location.search).get('livery') ?? 'Silver';
  const livery = Object.entries(spec.liveries).find(([id]) => id === key)?.[1] ?? spec.liveries.Silver;
  const finish = livery.map((hex) => new THREE.Color('#' + hex));
  const glass = painted.clone();
  glass.transparent = true;
  glass.opacity = 0.55;
  glass.depthWrite = false;
  const doors = ['left', 'right'].map((s) => 'door_' + s);
  for (const node of [
    'equipment',
    'body',
    'cab_roof',
    'accent',
    'glass',
    'lights',
    'pantograph',
    'bogie_front',
    'bogie_rear',
    ...doors,
  ]) {
    if (cabView && node === 'door_left') continue;
    const piece = await part('engine-electric', 'electric_' + node, electric);
    if (node === 'glass')
      piece.traverse((o) => {
        if (o instanceof THREE.Mesh) o.material = glass;
      });
    if (livery === spec.liveries.Silver || !(node === 'body' || node === 'accent' || doors.includes(node))) continue;
    piece.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const g = o.geometry.clone();
      owned.push(g);
      const colors = g.getAttribute('color');
      for (let i = 0; i < colors.count; i++) {
        const index = swatches.findIndex(
          (c) =>
            Math.abs(c.r - colors.getX(i)) + Math.abs(c.g - colors.getY(i)) + Math.abs(c.b - colors.getZ(i)) < 0.035,
        );
        const next = finish[index];
        if (next) colors.setXYZ(i, next.r, next.g, next.b);
      }
      o.geometry = g;
    });
  }
  const diesel = view === 'diesel' ? await dieselStage('turn', kit, figure) : undefined;
  if (diesel) {
    diesel.group.position.x = 2.7;
    group.add(diesel.group);
  }
  if (view === 'pair') {
    const steam = new THREE.Group();
    steam.position.x = 2;
    group.add(steam);
    for (const name of ['body', 'stool', 'rods', 'boiler', 'lashing']) await part('engine', 'engine_' + name, steam);
    for (const side of [-1, 1]) {
      (await part('engine', 'engine_door', steam)).scale.x = side;
      for (const end of [-1, 1]) {
        const wheel = await part('place-kit', 'wheel', steam, true);
        wheel.position.set(side * 0.5, ENGINE_WHEELS.r + 0.15, end * ENGINE_WHEELS.z);
        wheel.scale.set(1, ENGINE_WHEELS.r, ENGINE_WHEELS.r);
      }
    }
  }
  if (rider) {
    const seated = view === 'seated';
    // The played seated pose uses the same capsule offset as car-previz's riders.
    rider.group.position.set(
      seated ? spec.seat[0]! : 0.28,
      seated ? spec.seat[1]! + SEATED_HIPS - PLAYER_R - 0.55 : spec.floor,
      seated ? spec.seat[2]! + 0.13 : 1.85,
    );
    group.add(rider.group);
  }
  return {
    group,
    seek() {},
    advance() {},
    dispose() {
      diesel?.dispose();
      rider?.dispose();
      glass.dispose();
      painted.dispose();
      iron.dispose();
      owned.forEach((g) => g.dispose());
    },
  };
}
