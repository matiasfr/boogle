import assert from 'node:assert/strict';
import test from 'node:test';
import { SEA } from '../src/constants.ts';
import '../dev/sim/hooks.ts';
const { waterField: field } = await import('../src/physics/water-field.ts');
const { createCoast } = await import('../src/render/water/coast.ts');
import { createSwellProvider } from '../src/render/water/field.ts';

test('column height agrees with full samples through swell, exclusions and pond replacement', (t) => {
  const p = { x: 17, y: Infinity, z: -33 };
  const height = () => {
    const h = field.surfaceAt(p.x, p.z);
    assert.equal(field.nearby(p).height, h);
    assert.equal(field.sampleAt('test', p).height, h);
    return h;
  };
  assert.equal(height(), SEA);
  const coast = createCoast();
  assert.equal(coast.bedHeightAt(p.x, p.z), coast.sampleAt(p.x, p.z).bed);
  const swell = createSwellProvider(coast);
  t.after(field.install(swell.provider));
  swell.publish(3);
  const sea = height();
  const old = field.excludeSea('cut', () => false);
  const removeCut = field.excludeSea('cut', (at) => {
    if (at.x === p.x) field.surfaceAt(0, 0);
    return at.x === p.x;
  });
  t.after(removeCut);
  old();
  assert.equal(height(), -Infinity);
  const pond = { id: 'pool', level: SEA + 1, contains: (at: typeof p) => at.x === p.x && at.y === Infinity, bedAt: () => 0 };
  const removeOld = field.registerPond(pond);
  const removePool = field.registerPond({ ...pond, level: SEA + 2 });
  t.after(removePool);
  removeOld();
  assert.equal(height(), SEA + 2);
  assert.equal(field.nearby({ ...p, y: 0 }).height, -Infinity);
  removePool();
  assert.equal(height(), -Infinity);
  removeCut();
  assert.equal(height(), sea);
});
