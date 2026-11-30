import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './helpers/rail-tune.ts';
import { buildSeedWorld } from '../../test/helpers/rail.ts';
import { HALL, SOUTH_POST } from '../../src/place/home-station.ts';
import { homeStand } from '../../src/sim/home-departure.ts';
import { train } from '../../src/sim/railway-rows.ts';
import { TRAIN_PHASE } from '../../src/sim/railway-train.ts';
import { RAIL_TRAINS } from '../../src/sim/railway-lines.ts';
import { railwayCheck } from '../../src/sim/railway-check.ts';
import { runningLine as lineFor } from '../../src/sim/railway-queries-trains.ts';

test('measure populated host at Home', async (t) => {
  const seed = buildSeedWorld('wall-closed');
  for (const enabled of [false, true]) {
    let clock = () => 0;
    const f = await fixture(t, {
      positions: () => [
        { pid: 'watcher', x: 1000 + SOUTH_POST.x + (enabled ? 0 : 20), y: HALL.floor, z: SOUTH_POST.z, at: clock() },
      ],
    });
    clock = f.now;
    f.host.sync.world.tick = seed.t;
    const w = f.host.rules.railway.world();
    w.load(seed.w.snapshot(), railwayCheck);
    f.host.rules.railway.touchAll();
    const client = f.join('watcher');
    const samples: number[] = [],
      errors: number[] = [];
    const first = new Map<number, number>();
    let misses = 0,
      wrong = 0;
    for (let i = 0; i < 10400; i++) {
      const standing = RAIL_TRAINS.flatMap((tr, s) => (!tr.cargo && homeStand(w, s) ? [s] : []));
      const estimates = standing.map((s) => client.mirror.seats.visit(lineFor(w, s)));
      const start = performance.now();
      f.host.step(0.1);
      const elapsed = performance.now() - start;
      if (i >= 400) samples.push(elapsed);
      const tick = f.host.sync.world.tick;
      assert.equal(tick, seed.t + i + 1);
      for (const [j, s] of standing.entries()) {
        if (train(w, s).phase !== TRAIN_PHASE.RUN || ![0, 1].includes(lineFor(w, s)) || i < 400) continue;
        const v = estimates[j];
        if (!v) misses++;
        else if (v.slot !== s) wrong++;
        else errors.push(first.get(v.visit)! - tick);
      }
      const step = f.host.sync.roomStep();
      f.host.replication.commit(step);
      f.host.replication.flush(step, (_, p) => client.hear(p));
      for (const line of [0, 1]) {
        const v = client.mirror.seats.visit(line);
        if (v && !first.has(v.visit)) first.set(v.visit, v.due);
      }
      f.advanceTime(100);
    }
    samples.sort((a, b) => a - b);
    console.log({
      enabled,
      quantiles: [0.5, 0.95, 0.99, 1].map((q) => samples[Math.ceil(q * samples.length) - 1]),
      overFrame: samples.filter((v) => v > 16.67).length,
      overTick: samples.filter((v) => v > 100).length,
      misses,
      wrong,
      errors,
    });
  }
});
