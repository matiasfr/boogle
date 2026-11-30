// The load check's corpus (docs/plans/ecs-migration-railway.md, M8b), shared by the bad-world and golden shards.
// Each world is checked by the world check (railwayCheck).
import test from 'node:test';
import assert from 'node:assert/strict';
import type { World } from '../../src/ecs/index.ts';
import { buildSeedWorld, type SeedStage } from '../../src/sim/railway-seeds.ts';
import { railwayCheck } from '../../src/sim/railway-check.ts';
import { createRailwayWorld } from '../../src/sim/railway-components.ts';
import { BAD_WORLDS, BAD_PLOT_KINDS, type BadWorld } from '../fixtures/railway-bad-worlds.ts';

const message = (f: () => void) => {
  try {
    f();
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
};
/** The world check's verdict at rule tick `tick` (unknown when left out): its message, or null. */
export const worldVerdict = (w: World, tick?: number) => message(() => railwayCheck(w, tick));
/** A stage's world as the server holds it: the seed's snapshot loaded into a plain world (no check on load). */
export function stageWorld(stage: SeedStage): World {
  const w = createRailwayWorld();
  w.load(JSON.parse(JSON.stringify(buildSeedWorld(stage).w.snapshot())));
  return w;
}

export function registerBadWorlds(part: 'early' | 'late', extraStages: readonly BadWorld['stage'][] = []) {
  // One partition key for the whole corpus, including the plot-kind cases.
  const entries = [...BAD_WORLDS, ...BAD_PLOT_KINDS].filter(({ stage }) => {
    const late = stage === 'crossing-done' || stage === 'ring-joined';
    return late === (part === 'late');
  });
  // Called at module scope, outside the 5 s test timeout (as the golden shards do).
  const stages = new Set([...entries.map(({ stage }) => stage), ...extraStages]);
  const bases = new Map([...stages].map((stage) => [stage, stageWorld(stage)]));
  const broken = (entry: BadWorld) => {
    const w = bases.get(entry.stage)!.clone();
    entry.break(w);
    return w;
  };

  // Each base stage's own acceptance is the golden shards' ("seed stage X: the world check accepts it").
  for (const entry of entries)
    test(`bad world ${entry.site}: refused with "${entry.message}" by the world check`, () => {
      assert.equal(worldVerdict(broken(entry)), entry.message);
    });
  return broken;
}
