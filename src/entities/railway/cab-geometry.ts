import * as THREE from 'three/webgpu';
import type { ENGINE_CAB } from './engine.ts';

export const CAB_FACES = ['roof', 'back', 'front', 'left', 'right'] as const;
export type CabFace = (typeof CAB_FACES)[number];
type Split = { rest: THREE.BufferGeometry; faces: Record<CabFace, THREE.BufferGeometry>; shell: THREE.BufferGeometry };
export function splitCabGeometry(g: THREE.BufferGeometry, c: typeof ENGINE_CAB, transform?: THREE.Matrix4): Split {
  const pos = g.getAttribute('position'),
    index = g.index!;
  const root = Array.from({ length: pos.count }, (_, i) => i);
  const find = (i: number): number => {
    while (root[i] !== i) i = root[i] = root[root[i]!]!;
    return i;
  };
  for (let i = 0; i < index.count; i += 3) {
    const a = find(index.getX(i));
    for (const k of [1, 2]) root[find(index.getX(i + k))] = a;
  }
  const boxes = new Map<number, THREE.Box3>();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const r = find(i);
    let b = boxes.get(r);
    if (!b) boxes.set(r, (b = new THREE.Box3()));
    b.expandByPoint(v.fromBufferAttribute(pos, i));
  }
  const mid = new THREE.Vector3();
  const faceOf = new Map<number, CabFace | null>();
  for (const [r, b] of boxes) {
    b.getCenter(mid);
    let face: CabFace | null = null;
    if (transform) mid.applyMatrix4(transform);
    const inCab = mid.z > c.zBack - 0.15 && mid.z < c.zFront + 0.15 && mid.y > c.floor;
    if (inCab && mid.y > c.roofUnder - 0.02) face = 'roof';
    else if (inCab && Math.abs(mid.x) > c.hx - c.wall - 0.03) face = mid.x > 0 ? 'right' : 'left';
    else if (inCab && mid.z < c.zBack + c.wall + 0.03) face = 'back';
    else if (inCab && mid.z > c.zFront - c.wall - 0.03) face = 'front';
    faceOf.set(r, face);
  }
  const lists = { rest: [] as number[], shell: [] as number[] } as Record<CabFace | 'rest' | 'shell', number[]>;
  for (const f of CAB_FACES) lists[f] = [];
  for (let i = 0; i < index.count; i += 3) {
    const face = faceOf.get(find(index.getX(i))) ?? null;
    const tri = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    lists[face ?? 'rest'].push(...tri);
    if (face) lists.shell.push(...tri);
  }
  const part = (list: number[]) => {
    const out = new THREE.BufferGeometry();
    for (const name of Object.keys(g.attributes)) out.setAttribute(name, g.getAttribute(name));
    out.setIndex(list);
    return out;
  };
  const faces = Object.fromEntries(CAB_FACES.map((f) => [f, part(lists[f])])) as Record<CabFace, THREE.BufferGeometry>;
  return { rest: part(lists.rest), faces, shell: part(lists.shell) };
}
