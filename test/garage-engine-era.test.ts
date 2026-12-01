import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { glbNodes } from '../dev/assets/manifest.ts';
import { partsOf } from '../src/entities/railway/garage-data.ts';
import { roomFacts } from '../src/entities/railway/garage-state.ts';
import { railwayAtSteel } from '../src/sim/railway-seed-steel.ts';
import type { ReadWorld } from '../src/sim/railway-rows.ts';

test('the garage offers the electric whole-body fit when Ring steel comes home', () => {
  const s = railwayAtSteel('steel-home');
  const parts = partsOf(roomFacts(s.w as unknown as ReadWorld, s.t));
  const card = (id: string) => parts.find((p) => p.id === id)!;
  assert.equal(card('boiler').name, 'Boiler');
  assert.equal(card('blast').name, 'Coastliner diesel');
  assert.equal(card('long').name, 'Electric engine');
  assert.equal(card('long').desc, 'Runs at 25 m/s and brings the steel car.');
  assert.equal(card('long').standing, 'ready');
  assert.equal(card('big').name, 'Bullet engine');
  assert.equal(card('big').standing, 'later');
});

test('each garage body has two independently rolling wheelsets on each steering truck', () => {
  for (const [asset, trucks] of [
    [new URL('../assets/built/engine-diesel.glb', import.meta.url), ['bogie_front', 'bogie_rear']],
    [new URL('../assets/built/engine-electric.glb', import.meta.url), ['electric_bogie_front', 'electric_bogie_rear']],
    [new URL('../assets/built/engine-bullet.glb', import.meta.url), ['bogie_1', 'bogie_0']],
  ] as const) {
    const nodes = glbNodes(readFileSync(asset));
    for (const truck of trucks) {
      assert.ok(nodes.includes(truck));
      for (const axle of [1, 2]) assert.ok(nodes.includes(truck + '_axle_' + axle));
    }
  }
});
