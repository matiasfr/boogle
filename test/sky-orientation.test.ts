import assert from 'node:assert/strict';
import test from 'node:test';
import { skyBakeOrientation } from '../src/render/water/sky-orientation.ts';

test('upper-right texel on the +Z cube face samples the same world ray as the bake', () => {
  for (const gl of [false, true]) {
    const { faceY, worldX } = skyBakeOrientation(gl);
    // +Z has s = x/z and t = -y/z. CubeTextureNode mirrors world X on WebGPU.
    const world = [0.5 * worldX, 0.5 * faceY, 1];
    const s = ((gl ? world[0]! : -world[0]!) + 1) / 2;
    const t = (1 - world[1]!) / 2;
    assert.deepEqual([s, gl ? 1 - t : t], [0.75, 0.25]);
  }
});
