import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import { isSeedStage } from '../src/sim/railway-seeds.ts';
import * as haltYardSeeds from '../dev/look/halt-yard-seed.ts';

mock.module('../dev/look/halt-yard-seed.ts', {
  exports: {
    ...haltYardSeeds,
    q6GiftSeed: async (phase: string) => ({ tick: 12, data: { phase } }),
  },
});
mock.module('../server/src/seeds/build.ts', {
  exports: { buildSeedDoc: async (stage: string) => ({ tick: 1, data: { stage } }) },
});
const { buildRailSeedDoc, customRailSeeds } = await import('../dev/look/rail-seed.ts');

test('the custom railway seed table covers each look-only stage', () => {
  assert.deepEqual(Object.keys(customRailSeeds).sort(), [
    'camp-guest',
    'gorge-spare-staked',
    'gorge-splash-board',
    'gorge-steel-half',
    'incline-gift',
    'pier-gift',
    'q3-yard-recovery',
    'q6-gift-aboard',
    'q6-gift-landed',
    'q6-gift-queued',
    'quarry-guest',
    'quarry-pier-gift',
    'quarry-stone',
    'ring-bellhouse',
    'ring-lookout',
    'ring-spare-staked',
    'ring-stone-half',
    'ring-stone-thanks',
    'stack-gift',
  ]);
  for (const stage of Object.keys(customRailSeeds)) {
    assert.equal(isSeedStage(stage), false, stage);
    assert.equal(typeof customRailSeeds[stage], 'function', stage);
  }
});

test('unknown railway seeds retain their error, including inherited object keys', async () => {
  for (const stage of ['missing-stage', 'constructor', '__proto__']) {
    await assert.rejects(buildRailSeedDoc(stage), {
      name: 'Error',
      message: `Unknown railway seed: ${stage}`,
    });
  }
});

test('railway seed dispatch selects the custom builder and the shared catalog fallback', async () => {
  assert.deepEqual(await buildRailSeedDoc('q6-gift-landed'), { tick: 12, data: { phase: 'landed' } });
  assert.deepEqual(await buildRailSeedDoc('awake'), { tick: 1, data: { stage: 'awake' } });
});
