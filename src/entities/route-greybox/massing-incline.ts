import * as THREE from 'three/webgpu';
import { color, mix, normalWorldGeometry, positionWorld, smoothstep } from 'three/tsl';
import { patchNode } from '../../render/material-patch.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { kitMaterial } from '../../prefab/builders/terrain-kit.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import { gorgeAt } from './massing.ts';
import type { Placement } from '../../prefab/types.ts';

/** Rock lining around the lower cut and a timber facing under the upper deck. */
export async function bellCut(owner: OwnedView, placements: readonly Placement[]) {
  // Recessed ends of the cut face inward across the lower deck. Both lie outside the working floor.
  const rock = await rockShoulders(owner, [
    [-64.5, -876.8, 0, 2.65, 4.64],
    [-68.5, -825.7, Math.PI - 0.067, 2.65, 4.64],
  ]);
  if (!owner.alive || !rock) return;
  // The west return runs from (-72, -877) to (-76, -826). Keep the relief shallow beside the stair.
  const length = Math.hypot(4, 51);
  const widths = [11, 9, 12, 10, length - 42];
  // The opposite bank follows the straight mapped edge from (-34, -959) to (-46, -766).
  const eastLength = Math.hypot(12, 193);
  const eastCount = Math.ceil(eastLength / 14);
  const wall = new THREE.InstancedMesh(rock.pieces.get('face_10')!, rock.material, widths.length + eastCount);
  wall.name = 'bell:cut-faces';
  const pose = new THREE.Object3D();
  pose.rotation.y = Math.atan2(51, 4);
  let along = 0;
  for (const [i, width] of widths.entries()) {
    const t = (along + width / 2) / length;
    pose.position.set(-72 - 4 * t + 0.18, -0.15, -877 + 51 * t);
    pose.scale.set(width / 10, 1, 0.08);
    pose.updateMatrix();
    wall.setMatrixAt(i, pose.matrix);
    along += width;
  }
  pose.rotation.y = Math.atan2(-193, -12);
  pose.scale.set(eastLength / (eastCount * 10), 1, 0.08);
  for (let i = 0; i < eastCount; i++) {
    const t = (i + 0.5) / eastCount;
    pose.position.set(-34 - 12 * t - 0.24, -0.15, -959 + 193 * t);
    pose.updateMatrix();
    wall.setMatrixAt(widths.length + i, pose.matrix);
  }
  owner.add(wall);
  owner.root.name = 'bell:cut-dressing';
  boardUpperBay(owner, placements);
  for (const p of placements) {
    if (p.id === 'bell.lower-east' || p.id === 'bell.lower-west') boardPlatform(owner, p);
  }
  return { update() {} };
}

function boardUpperBay(owner: OwnedView, placements: readonly Placement[]) {
  const deck = placements.find((p) => p.id === 'bell.upper-deck')!;
  const [w, h, d] = deck.scale!;
  // The upper lip, platform fascias and boards share one timber batch.
  const platforms = placements.filter((p) => p.id.startsWith('bell.upper-in-') || p.id.startsWith('bell.upper-out-'));
  const boardCount = (p: Placement) => (p.id.endsWith('-end') ? 0 : Math.ceil((p.scale![2] - 1.4) / 0.55));
  const count = platforms.reduce((total, p) => total + 1 + boardCount(p), 1);
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.95 });
  const timber = new THREE.InstancedMesh(geometry, material, count);
  timber.name = 'bell:upper-lip';
  const shades = ['#9b8167', '#937c65', '#a28a70', '#97816c'];
  const frame = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
  const colour = new THREE.Color();
  let slot = 0;
  function align(p: Placement) {
    frame.position.fromArray(p.pos);
    const [yaw, pitch, roll] = p.rot!;
    frame.rotation.set(pitch, yaw, roll, 'YXZ');
    frame.updateMatrix();
  }
  function box(width: number, height: number, length: number, y: number, z: number, shade: string) {
    matrix.makeScale(width, height, length).setPosition(0, y, z).premultiply(frame.matrix);
    timber.setMatrixAt(slot, matrix);
    timber.setColorAt(slot++, colour.set(shade));
  }
  align(deck);
  box(w + 0.05, 0.42, d + 0.05, h / 2 - 0.24, 0, '#96714c');
  for (const p of platforms) {
    align(p);
    const [width, height, length] = p.scale!;
    box(width + 0.025, height + 0.025, length + 0.025, 0, 0, '#715d4c');
    const boards = boardCount(p);
    if (!boards) continue;
    // Leave a strip of the bearer exposed where neighbouring chords overlap.
    const run = length - 1.4;
    const pitch = run / boards;
    for (let i = 0; i < boards; i++)
      box(
        width + 0.06,
        0.15,
        pitch - 0.017,
        height / 2 - 0.046,
        (i + 0.5) * pitch - run / 2,
        shades[i % shades.length]!,
      );
  }
  owner.add(timber);
  geometry.dispose();
  owner.cleanup(() => material.dispose());
}

/** One dark fascia and cross-laid boards fitted to the existing platform solid. */
function boardPlatform(owner: OwnedView, platform: Placement) {
  const [width, height, length] = platform.scale!;
  const count = Math.ceil(length / 0.38);
  const pitch = length / count;
  const shades = ['#9a8267', '#907b64', '#96816a', '#a18b71', '#947d65'];
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.95 });
  const mesh = new THREE.InstancedMesh(geometry, material, count + 1);
  mesh.position.fromArray(platform.pos);
  mesh.rotation.y = platform.rot![0];
  const matrix = new THREE.Matrix4();
  mesh.setMatrixAt(0, matrix.makeScale(width + 0.02, height - 0.02, length + 0.02));
  mesh.setColorAt(0, new THREE.Color('#665444'));
  matrix.makeScale(width + 0.04, 0.14, pitch - 0.014);
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i + 1, matrix.setPosition(0, height / 2 - 0.06, (i + 0.5) * pitch - length / 2));
    mesh.setColorAt(i + 1, new THREE.Color(shades[i % shades.length]!));
  }
  owner.add(mesh);
  geometry.dispose();
  owner.cleanup(() => material.dispose());
}

/** Shallow courses against the existing vertical cut, outside both mouth jambs. */
async function rockShoulders(
  owner: OwnedView,
  shoulders: readonly (readonly [number, number, number, number, number])[],
) {
  const pieces = await terrainKitGeometry();
  if (!owner.alive) return;
  const material = patchNode(kitMaterial().clone(), 'colorNode', (rock) => {
    const stone = mix(rock, color('#707980'), smoothstep(1, 4, positionWorld.y).mul(0.48));
    const cap = smoothstep(9, 11, positionWorld.y).mul(smoothstep(0.6, 0.9, normalWorldGeometry.y));
    return mix(stone, color('#777c48'), cap);
  });
  owner.cleanup(() => material.dispose());
  const faces = new THREE.InstancedMesh(pieces.get('low_face')!, material, shoulders.length);
  const transform = new THREE.Object3D();
  for (const [i, [x, z, yaw, width, height]] of shoulders.entries()) {
    transform.position.set(x, -0.4, z);
    transform.rotation.y = yaw;
    transform.scale.set(width, height, 0.22);
    transform.updateMatrix();
    faces.setMatrixAt(i, transform.matrix);
  }
  owner.add(faces);
  return { pieces, material };
}

export async function inclineShoulders(owner: OwnedView) {
  const shoulders = [
    [39.7, 44.55, Math.atan2(0.5162, -0.8565)],
    [59.5, 44.55, Math.atan2(0.5162, -0.8565)],
    [171.4, 145.6, Math.atan2(0.885, 0.466)],
    [174.3, 166.2, Math.atan2(0.92, 0.39)],
  ] as const;
  await rockShoulders(
    owner,
    shoulders.map(([a, c, yaw]) => {
      const p = gorgeAt(a, c);
      return [p.x, p.z, yaw, 1.1, 4] as const;
    }),
  );
  owner.root.name = 'incline:mouth-shoulders';
  return { update() {} };
}
