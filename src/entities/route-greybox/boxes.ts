import * as THREE from 'three/webgpu';
import {
  attribute,
  instanceIndex,
  materialColor,
  mix,
  mx_noise_float,
  positionGeometry,
  positionWorld,
  select,
  smoothstep,
  vec3,
} from 'three/tsl';
import { patchNode } from '../../render/material-patch.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { standWhenClear } from '../railway/frame-occupied.ts';
import { massingClearance } from './massing-clearance.ts';
import { gorgeSurfaces } from './gorge-surfaces.ts';
// Static massing uses compiled placements. GreyBox/span remain only for the dynamic leg's descriptor API.
import type { OwnedView } from '../../render/owned-view.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import type { Placement } from '../../prefab/types.ts';
import { compiled } from '../../prefab/catalogue.ts';

export type GreyBox = {
  x: number;
  y: number;
  z: number;
  /** Across, up and along (its local x, y, z), metres. */
  w: number;
  h: number;
  d: number;
  yaw: number;
  /** Radians about its local x: positive lifts its +z end. */
  pitch?: number;
  colour?: string;
  solid?: boolean;
  hidden?: boolean;
};

/** A box between two points (the middle of its top face runs from `a` to `b`), `w` wide and `h` thick. */
export function span(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
  w: number,
  h: number,
  colour: string,
  solid = true,
): GreyBox {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    dy = b.y - a.y,
    run = Math.hypot(dx, dz),
    pitch = Math.atan2(dy, run);
  return {
    x: (a.x + b.x) / 2,
    // The top face passes through a and b: the centre is half a thickness down its own normal.
    y: (a.y + b.y) / 2 - (h / 2) * Math.cos(pitch),
    z: (a.z + b.z) / 2,
    w,
    h,
    d: Math.hypot(run, dy),
    yaw: Math.atan2(dx, dz),
    pitch,
    colour,
    solid,
  };
}

// Walking slabs from content/levels/gorge.ts, including the later platform extensions.
const sandstoneSlabs = new Set([
  ...[0, 1, 2, 3, 4].map((i) => `gorge.platform-n.${i}`),
  ...[
    10, 12, 14, 16, 18, 20, 21, 26, 27, 28, 29, 31, 34, 37, 40, 42, 45, 48, 135, 141, 142, 148, 149, 150, 151, 152, 153,
  ].map((i) => `gorge.massing.${i}`),
]);

/** Unit-box height runs from -0.5 to 0.5, even on a pitched flight. */
function treadMaterial(source: THREE.MeshStandardNodeMaterial, instanced: boolean) {
  const stone = source.clone();
  // Build the graph on first compilation. Geometry-only consumers can load the slabs
  // with their ordinary stone material without constructing any shader nodes.
  const setup = stone.setup;
  stone.setup = function (builder) {
    const height = instanced
      ? mix(0.5, positionGeometry.y, attribute('treadWear', 'float'))
      : attribute('treadHeight', 'float');
    patchNode(this, 'colorNode', (previous) =>
      (previous ?? materialColor).mul(mix(0.62, 1, smoothstep(0.24, 0.43, height))),
    );
    this.setup = setup;
    return setup.call(this, builder);
  };
  return stone;
}

/** Draw all visible records in one shared batch, preserving body and instance insertion order. */
export async function drawGreyBoxes(owner: OwnedView, placements: readonly Placement[]) {
  const slots = (p: Placement) => {
    const visual = compiled.prefabs[p.prefab]!.visual;
    return 'builder' in visual ? (visual.instances?.length ?? 1) : 0;
  };
  const count = placements.reduce((n, p) => n + slots(p), 0);
  const batch = createPrefabBatch('greybox.box', Math.max(1, count), owner);
  batch.mesh.count = count;
  let solids = 0,
    index = 0;
  const clearance = massingClearance(standWhenClear);
  for (const p of placements) {
    const instance = instantiate(p.prefab, p, {
      owner,
      still: true, // the area's root stays at the origin; it mounts and unmounts whole
      ...(slots(p) ? { batch: { target: batch, index } } : {}),
    });
    if (p.id === 'west.bed' && batch.mesh.instanceMatrix) {
      const bedSlot = index;
      const stone = (batch.mesh.material as THREE.MeshStandardNodeMaterial).clone();
      const setup = stone.setup;
      stone.setup = function (builder) {
        // A coarse aggregate at the crown gives way to darker compacted stone below.
        const grit = mx_noise_float(positionWorld.mul(8));
        const crown = smoothstep(-0.2, 0.38, positionGeometry.y.add(grit.mul(0.18)));
        const tone = mix(vec3(0.69, 0.62, 0.52), vec3(1.62, 1.39, 1.12), crown).mul(grit.mul(0.48).add(1));
        patchNode(this, 'colorNode', (previous) =>
          (previous ?? materialColor).mul(select(instanceIndex.equal(bedSlot), tone, vec3(1))),
        );
        this.setup = setup;
        return setup.call(this, builder);
      };
      batch.mesh.material = stone;
      owner.cleanup(() => stone.dispose());
    }
    index += slots(p);
    clearance.add(instance);
    solids += instance.solids.length;
  }
  function finishSurfaces() {
    const trimmed = gorgeSurfaces(placements);
    if (!trimmed.size) return;
    // Preserve the instance records and physics exactly. Only repaired slabs use the
    // common-space draw; unrelated boxes retain their original instanced geometry.
    const pieces: THREE.BufferGeometry[] = [];
    const origin = new THREE.Vector3().fromArray(trimmed.values().next().value!.userData.gorgeOrigin as number[]);
    const remaining = placements.reduce((n, p) => n + (trimmed.has(p.id) ? 0 : slots(p)), 0);
    const stone = batch.mesh.material as THREE.MeshStandardNodeMaterial;
    const boxGeometry = batch.mesh.geometry.clone();
    const wear = new THREE.InstancedBufferAttribute(new Float32Array(remaining), 1);
    boxGeometry.setAttribute('treadWear', wear);
    const boxMaterial = treadMaterial(stone, true);
    const untouched = new THREE.InstancedMesh(boxGeometry, boxMaterial, remaining);
    untouched.name = 'gorge:untrimmed-surfaces';
    untouched.receiveShadow = batch.mesh.receiveShadow;
    untouched.castShadow = batch.mesh.castShadow;
    let slot = 0,
      untrimmedSlot = 0;
    for (const p of placements) {
      for (let part = 0; part < slots(p); part++) {
        const matrix = new THREE.Matrix4();
        batch.mesh.getMatrixAt(slot, matrix);
        const colour = new THREE.Color();
        batch.mesh.getColorAt(slot++, colour);
        const source = trimmed.get(p.id);
        const sandstone = sandstoneSlabs.has(p.id);
        if (sandstone) colour.set('#b69b7d');
        if (!source) {
          wear.setX(untrimmedSlot, sandstone ? 1 : 0);
          untouched.setMatrixAt(untrimmedSlot, matrix);
          untouched.setColorAt(untrimmedSlot++, colour);
          continue;
        }
        const geometry = source.clone();
        const positions = geometry.getAttribute('position');
        const colours = new Float32Array(positions.count * 3);
        const heights = new Float32Array(positions.count).fill(0.5);
        const local = new THREE.Vector3();
        const inverse = matrix.invert();
        for (let i = 0; i < positions.count; i++) {
          colour.toArray(colours, i * 3);
          if (sandstone) heights[i] = local.fromBufferAttribute(positions, i).add(origin).applyMatrix4(inverse).y;
        }
        geometry.setAttribute('treadHeight', new THREE.BufferAttribute(heights, 1));
        geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
        pieces.push(geometry);
      }
    }
    untouched.computeBoundingBox();
    untouched.computeBoundingSphere();
    owner.add(untouched);
    boxGeometry.dispose();
    owner.cleanup(() => boxMaterial.dispose());
    const geometry = mergeGeometries(pieces);
    if (!geometry) throw new Error('Gorge clipped surfaces have incompatible attributes');
    const mat = treadMaterial(stone, false);
    mat.vertexColors = true;
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = 'gorge:trimmed-surfaces';
    mesh.position.copy(origin);
    mesh.receiveShadow = batch.mesh.receiveShadow;
    mesh.castShadow = batch.mesh.castShadow;
    owner.add(mesh);
    owner.cleanup(() => mat.dispose());
    batch.mesh.visible = false;
    geometry.dispose();
    for (const piece of pieces) piece.dispose();
    for (const source of trimmed.values()) source.dispose();
  }
  batch.mesh.computeBoundingBox();
  batch.mesh.computeBoundingSphere();
  // The clipped Gorge mesh copies the final instance matrices once every placement stands.
  let finished = clearance.clear;
  if (finished) finishSurfaces();
  function update() {
    if (!finished && clearance.update()) {
      finishSurfaces();
      finished = true;
    }
  }
  return { mesh: batch.mesh, solids, update };
}
