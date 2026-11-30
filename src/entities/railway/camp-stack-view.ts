// The octagonal flue has a continuous outer profile and a recessed, dark throat under its crown.
import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { material } from '../../render/materials.ts';
import { isTouch } from '../../constants.ts';
import { autoRung, DETAIL_RUNGS, graphicsInitial, onGraphicsChange } from '../../graphics-settings.ts';
import type { OwnedView } from '../../render/owned-view.ts';

function pigment(geometry: THREE.BufferGeometry, hex: string) {
  const count = geometry.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color(hex);
  for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function assembly(parts: THREE.BufferGeometry[]) {
  const mesh = new THREE.Mesh(mergeGeometries(parts)!, material('stone', { colour: '#ffffff', vertexColours: true }));
  for (const part of parts) part.dispose();
  mesh.receiveShadow = true;
  return mesh;
}

export function mountCampStack(owner: OwnedView, seat: { x: number; y: number; z: number }) {
  const parts: THREE.BufferGeometry[] = [];
  const ring = (color: string, ...profile: [number, number][]) => {
    const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
    parts.push(pigment(new THREE.LatheGeometry(points, 8, Math.PI / 8), color));
  };
  const brick = '#a7513a',
    iron = '#41484c';
  ring(brick, [1.54, 0.96], [1.33, 4.15]);
  ring(iron, [1.33, 4.15], [1.46, 4.15], [1.46, 4.49], [1.31, 4.49]);
  ring('#ae5841', [1.31, 4.49], [1.12, 8.05]);
  ring(iron, [1.12, 8.05], [1.25, 8.05], [1.25, 8.38], [1.1, 8.38]);
  ring(brick, [1.1, 8.38], [1.02, 10.8]);
  ring(iron, [1.02, 10.8], [1.55, 10.98], [1.55, 11.35], [1.4, 11.5], [0.78, 11.5]);
  ring('#38312d', [0.78, 11.5], [0.78, 10.3], [0, 10.3]);

  // Alternate faces come last so the same draw can shed half the studs on lower Detail.
  let lowCount = 0;
  for (const parity of [0, 1]) {
    for (let face = parity; face < 8; face += 2) {
      const angle = (face * Math.PI) / 4;
      for (const [radius, height] of [
        [1.46, 4.32],
        [1.25, 8.215],
      ] as const) {
        const faceRadius = radius * Math.cos(Math.PI / 8);
        const head = new THREE.CylinderGeometry(0.115, 0.14, 0.09, 6)
          .rotateX(Math.PI / 2)
          .rotateY(angle)
          .translate(faceRadius * Math.sin(angle), height, faceRadius * Math.cos(angle));
        parts.push(pigment(head, '#797b72'));
      }
    }
    if (parity === 0) lowCount = parts.reduce((sum, part) => sum + part.index!.count, 0);
  }
  const mesh = assembly(parts);
  mesh.name = 'Camp chimney';
  mesh.position.set(seat.x, seat.y, seat.z);
  owner.add(mesh);
  const detail = () => {
    const rung = graphicsInitial('detail', ['auto', ...DETAIL_RUNGS], 'auto');
    const full = !isTouch && (rung === 'auto' ? autoRung() === 0 : rung === 'full');
    mesh.geometry.setDrawRange(0, full ? Infinity : lowCount);
    mesh.castShadow = !isTouch;
  };
  detail();
  owner.cleanup(onGraphicsChange(detail));
}

export function campFrameKnees(depth: number, width: number) {
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = (side * depth) / 2,
        z = (end * width) / 2;
      parts.push(pigment(new THREE.BoxGeometry(0.45, 0.29, 0.45).translate(x, 0.145, z), '#564539'));
      const knee = new THREE.BoxGeometry(0.18, 0.96, 0.18).rotateX(end * 0.78).translate(x, 0.64, z - end * 0.32);
      parts.push(pigment(knee, '#af7a49'));
    }
  }
  const mesh = assembly(parts);
  mesh.name = 'Camp receiving frame shoes and braces';
  return mesh;
}
