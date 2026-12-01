import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as THREE from 'three/webgpu';
import { sourceModule } from '../dev/level/source.ts';
import { RING_HALT } from '../src/sim/railway-ring-layout.ts';

test('only distant viewers see the current works plume, including across a site change', () => {
  const root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera();
  const { createWorksSignal } = sourceModule<{
    createWorksSignal(owner: object, island: object): (work: object, forge: boolean, dt: number) => void;
  }>(fs.readFileSync('src/entities/railway/works-signal.ts', 'utf8'), {
    THREE, camera, RING_HALT, GOLD_ROPE: '#d9a438', H: () => 0, reducedMotion: false,
    material: () => new THREE.MeshBasicMaterial(), STEAM: new THREE.Color(),
    PLUME: { thick: 33, height: 62, rise: 11, lean: 8 },
  });
  const update = createWorksSignal({ add: root.add.bind(root), cleanup() {} }, { islandH: () => 0 });
  const mesh = root.children.find((child) => child instanceof THREE.InstancedMesh)!;
  const work = { site: 'T1', at: { x: 0, y: 0, z: 0 }, done: false };
  camera.position.x = 100;
  update(work, false, 1);
  assert.equal(mesh.count, 33);
  camera.position.x = 10;
  update(work, false, 1);
  assert.equal(mesh.count, 0);
  update({ ...work, site: 'T2', at: { x: 2000, y: 0, z: 0 } }, false, 0.1);
  assert.equal(mesh.count, 0);
});
