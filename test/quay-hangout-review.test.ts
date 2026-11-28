import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three/webgpu';
import { sourceModule } from '../dev/level/source.ts';
import { createBuoyAlley } from '../src/entities/route-greybox/buoy-alley.ts';
import { FIXED } from '../src/constants.ts';

test('the same 60 Hz walk rolls the buoy ball the same distance on both displays', () => {
  function roll(hz: number) {
    const model = createBuoyAlley();
    const body = { position: new THREE.Vector3(), interpolatedPosition: new THREE.Vector3() };
    const { createQuayToys } = sourceModule<typeof import('../src/entities/route-greybox/quay-town-toys.ts')>(
      readFileSync('src/entities/route-greybox/quay-town-toys.ts', 'utf8'),
      {
        THREE,
        createBuoyAlley: () => model,
        me: { body },
        remotes: new Map(),
        inputState: {},
        createGhostOutlines: () => ({ mesh: {}, box() {}, commit() {} }),
        performance,
        thump() {},
        bell() {},
      },
    );
    const root = new THREE.Group();
    const owner = { add: (...objects: THREE.Object3D[]) => root.add(...objects), cleanup() {} };
    const toy = createQuayToys(
      owner as unknown as Parameters<typeof createQuayToys>[0],
      (x, z, y) => new THREE.Vector3(x, y, z),
      0,
    );
    // Walk at 5 m/s from one metre behind the tee. Rapier publishes body.position only on fixed steps.
    for (let frame = 0; frame < hz / 2; frame++) {
      const time = frame / hz;
      body.position.set(2.5, 0.45, -2 - Math.floor(time / FIXED) * FIXED * 5);
      body.interpolatedPosition.set(2.5, 0.45, -2 - (time - FIXED) * 5);
      toy.update(13, 0, Infinity, 1 / hz);
    }
    return model.ball.z;
  }
  const sixty = roll(60);
  const highRefresh = roll(120);
  assert.ok(sixty > 1.5);
  assert.ok(Math.abs(highRefresh - sixty) < 0.2, `ball z at 60 Hz: ${sixty}, at 120 Hz: ${highRefresh}`);
});
