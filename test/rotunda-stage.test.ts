import test from 'node:test';
import assert from 'node:assert/strict';
import { createRailwayWorld, Leg, Shed } from '../src/sim/railway-components.ts';
import { CAVE_LEG } from '../src/sim/railway-route.ts';
import type { ReadWorld } from '../src/sim/railway-rows.ts';
import { rotundaStage } from '../src/entities/railway/rotunda-stage.ts';

test('rotunda stages require both stall footings, then the first steel landed at Home', () => {
  const w = createRailwayWorld();
  const sh = w.mut(Shed, w.single(Shed))!;
  for (const [stall, steel, stage] of [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [1, 1, 0],
    [2, 0, 1],
    [2, 1, 2],
    [2, 8, 2],
  ] as const) {
    sh.stall = stall;
    sh.steel = steel;
    assert.equal(rotundaStage(w as unknown as ReadWorld), stage, `stall=${stall}, steel=${steel}`);
    const loaded = createRailwayWorld();
    loaded.load(JSON.parse(JSON.stringify(w.snapshot())));
    assert.equal(rotundaStage(loaded as unknown as ReadWorld), stage, 'loaded stage matches live rows');
    loaded.mut(Leg, loaded.lookup(Leg, CAVE_LEG)!)!.laid = 1;
    loaded.mut(Shed, loaded.single(Shed))!.spent = steel;
    assert.equal(
      rotundaStage(loaded as unknown as ReadWorld),
      stage === 2 ? 3 : stage,
      'balance does not gate the cave shell',
    );
  }
});
