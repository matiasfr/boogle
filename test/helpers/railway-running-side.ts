import assert from 'node:assert/strict';
import { RAIL_HALTS, type RailPlatform } from '../../src/sim/railway-lines.ts';
import { railValid, type Actor } from '../../src/world/railway-server.ts';
import { laySection } from '../../src/sim/railway-seed-legs.ts';
import { act, buildSeedWorld, railTick, restore, type Seed } from './rail.ts';

type Stage = 'trains-on' | 'q6-done' | 'deck-laid' | 'leaf-raised' | 'ring-joined' | 'leg-grown';

// Build only the stages requested by each entrypoint, once per file. `leg-grown` is
// `gorge-open` with its first section laid by accepted ops (the kit is already on the rack): Ring Island is a middle
// halt from that lay, so it needs none of `gorge-mid`'s second section and kit run, most of this file's seed time. It
// runs 1,000 ticks on so the departure retained from the island's end has cleared (railway-platform-transition.test.ts
// holds that wait itself).
function growLeg(): Seed {
  const grown = buildSeedWorld('gorge-open');
  laySection(grown);
  for (const end = grown.t + 1000; grown.t < end;) railTick(grown.w, ++grown.t);
  return grown;
}

const seeds = new Map<Stage, Seed>();
export const at = (stage: Stage): Seed => {
  let s = seeds.get(stage);
  if (!s) {
    s = stage === 'leg-grown' ? growLeg() : buildSeedWorld(stage);
    seeds.set(stage, s);
  }
  return { w: restore(s.w), t: s.t };
};

export const idOf = (name: string) => {
  const id = RAIL_HALTS.findIndex((h) => h.name === name);
  assert.ok(id >= 0, name);
  return id;
};
const actorAt = (p: RailPlatform): Actor => ({
  reach: (x, z, r) => (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) <= r * r,
  height: (y, r) => Math.abs(p.y - y) <= r,
  cadence: () => true,
});
export const valid = (s: Seed, name: string, dir: -1 | 1, p: RailPlatform) =>
  railValid(s.w, { op: 'rail.call', id: idOf(name), dir, epoch: 0, request: 0 }, actorAt(p), s.t);
export const ask = (s: Seed, name: string, dir: -1 | 1, p: RailPlatform) =>
  valid(s, name, dir, p) && act(s, 'a', 'rail.call', { id: idOf(name), dir }) === 1;
