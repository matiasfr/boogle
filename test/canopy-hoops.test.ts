import test from 'node:test';
import assert from 'node:assert/strict';
import { createHoopPass } from '../src/entities/route-greybox/canopy-hoops.ts';

for (const fps of [30, 60, 120])
  test('Canopy glide at ' + fps + ' FPS', () => {
    const sample = createHoopPass(),
      events: [number, boolean][] = [];
    const hit = (i: number, finish: boolean) => events.push([i, finish]);
    for (let frame = 0; frame <= 2 * fps; frame++) {
      const t = frame / fps,
        x = (Math.floor(t * 60) / 60) * 12;
      sample({ x, y: 10 - x / 3, z: 3 }, t, false, hit);
    }
    sample({ x: 0, y: 10, z: 3 }, 3, false, hit);
    assert.deepEqual(events, [
      [0, false],
      [1, false],
      [2, true],
    ]);
  });
