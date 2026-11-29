import { createStore } from '../../../server/src/store.ts';
import { SERVER_ID } from '../../../src/net/ids.ts';
import { gorgeStop } from '../../../src/sim/railway-lap.ts';
import { LINE2, RAIL_LINES } from '../../../src/sim/railway-lines.ts';
import { railTrainsOf, trainStops } from '../../../src/sim/railway-queries-trains.ts';
import { waitingFor } from '../../../src/sim/railway-queries-trade.ts';
import { lineRoute } from '../../../src/sim/railway-trade-layout.ts';
import { advance } from '../../../src/sim/railway-seed-route.ts';
import { buildSeedWorld } from '../../../src/sim/railway-seeds.ts';
import { TRAIN_PHASE, trainArrives } from '../../../src/sim/railway-train.ts';
import { cycleTicks } from '../../../src/sim/railway-trains.ts';
import { railwayRoomId } from '../../../src/world/railway-namespace.ts';
import { sleep } from '../lib.ts';
import { seedDoc } from '../ring-mid-seed.ts';
import type { Proof } from './run.ts';

export async function prepare(dataDir: string, room: string, variant?: string) {
  const seed = buildSeedWorld('gorge-reached');
  const stops = trainStops(seed.w, LINE2);
  const cycle = cycleTicks(LINE2, stops);
  const empty = variant === 'empty';
  const route = lineRoute(LINE2);
  const attempts: { arrival: number; waiting: number; riders: number; lead: number }[][] = [[], [], []];
  const limit = 3 * cycle;
  for (let i = 0; i < limit; i++, advance(seed, 1)) {
    const arriving = railTrainsOf(seed.w, LINE2).find(
      (r) =>
        r.phase === TRAIN_PHASE.RUN &&
        r.to === gorgeStop &&
        r.track === 0 &&
        (trainArrives(r, LINE2) - seed.t === 300 || (empty && trainArrives(r, LINE2) - seed.t === 1)),
    );
    if (!arriving) continue;
    const waiting = waitingFor(seed.w, route, gorgeStop, -1);
    const arrival = trainArrives(arriving, LINE2);
    const lead = arrival - seed.t;
    attempts[Math.floor(i / cycle)]!.push({ arrival, waiting, riders: arriving.riders, lead });
    if (lead !== 300 || arriving.riders !== 4 || (empty && waiting !== 0)) continue;
    const doc = await seedDoc(seed);
    const store = createStore({ dataDir, maxRooms: 2 });
    await store.init();
    const result = await store.write(railwayRoomId(room), {
      ...doc,
      writerId: SERVER_ID,
      updatedAt: new Date().toISOString(),
    });
    if (result.status !== 200) throw new Error('High Gorge seed refused: ' + result.status);
    console.log('Gorge seed', seed.t, 'arrival', trainArrives(arriving, LINE2), 'waiting', waiting);
    return;
  }
  if (empty) console.log('EMPTY PLATFORM ATTEMPTS', JSON.stringify(attempts));
  throw new Error(
    empty ? 'No eligible empty-platform staging save in three cycles' : 'No four-rider arrival in three cycles',
  );
}

export async function run({ onBoth, until, pair }: Proof) {
  const stop = RAIL_LINES[LINE2]!.halts[gorgeStop]!.s / 100;
  await onBoth(`
    const { inspectRailway, railReady, railAt } = await import('/dev/look/rail-read.ts');
    const { line2World, line2Y } = await import('/src/entities/railway/line2-path.ts');
    const { trainArrives } = await import('/src/sim/railway-train.ts');
    const { me } = await import('/src/player/player.ts');
    const { teleport } = await import('/src/physics/engine.ts');
    if (!await railReady()) throw new Error('Railway seed did not mount');
    const second = location.search.includes('player=2');
    const s = ${stop};
    const t = line2World(s - 3.55, 0, {x: 0, z: 0});
    const p = line2World(s + (second ? -7 : 7), second ? 11 : 6.4, {x: 0, z: 0});
    const y = line2Y(s);
    teleport(me.body, p.x, y + 3, p.z);
    window.__debugCam.set([p.x, y + (second ? 5 : 3.8), p.z], [t.x, y + 0.7, t.z], 53);
    let slot;
    window.__routeShuffle = () => {
      const rows = inspectRailway().line2View.trains;
      if (slot === undefined) {
        const found = rows.findIndex(r => r.line === ${LINE2} && r.phase === 1 && r.to === ${gorgeStop} && r.riders === 4);
        if (found < 0) return null;
        slot = found;
      }
      const r = rows[slot];
      return {
        tick: window.boogle.sync.world.tick, railTick: railAt(), riders: r.riders,
        slot, phase: r.phase, at: r.at, arrived: r.arrived,
        until: trainArrives(r, ${LINE2}) - railAt(),
      };
    };
  `);
  const read = 'window.__routeShuffle()';
  await until(read + '?.until < 10', 45000);
  await pair('High Gorge · four riders before arrival', 'four-aboard', read);
  await until(read + '?.phase === 0', 6000);
  for (const [i, delay] of [220, 450, 450, 650].entries()) {
    await sleep(delay);
    await pair('High Gorge · exit sample ' + (i + 1), 'exit-' + i, read);
  }
}
