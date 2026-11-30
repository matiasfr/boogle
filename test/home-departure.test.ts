import test from 'node:test';
import assert from 'node:assert/strict';
import { railwayAtTrains, buildSeedWorld, railTick } from './helpers/rail.ts';
import { directStop, projectHome, homeStand } from '../src/sim/home-departure.ts';
import { CARGO_SLOT, LINE2, RAIL_LINES, RAIL_TRAINS } from '../src/sim/railway-lines.ts';
import { train } from '../src/sim/railway-rows.ts';
import { railLinePoint } from '../src/sim/railway-line-path.ts';
import { carPath } from '../src/entities/railway/car-path.ts';
import { TRAILER } from '../src/entities/railway/cars.ts';
import { LINES, railY } from '../src/place/layout.ts';
import { runningLine } from '../src/sim/railway-queries-trains.ts';
import { TRAIN_PHASE } from '../src/sim/railway-train.ts';
import { ROW_LINE } from '../src/sim/railway-route.ts';
import { joinedCaveStop } from '../src/sim/railway-lap.ts';

test('direct trips filter closed and passing halts and follow joined cave service', () => {
  assert.equal(directStop(railwayAtTrains('boiler').w, 0, 1), null);
  const { w } = railwayAtTrains('trains-on');
  assert.deepEqual(directStop(w, 0, 1), { line: 0, stop: 1, request: false });
  assert.equal(directStop(w, 0, 0), null);
  assert.equal(directStop(w, LINE2, 99), null);
  assert.equal(directStop(w, ROW_LINE.cave, 1), null);
  assert.equal(directStop(w, LINE2, 1)?.request, true);
  const joined = buildSeedWorld('wall-closed').w;
  const stop = RAIL_LINES[ROW_LINE.cave]!.halts.findIndex((_, k) => {
    const live = joinedCaveStop(ROW_LINE.cave, k);
    return live > 0 && !!directStop(joined, LINE2, live);
  });
  assert.ok(stop >= 0);
  assert.deepEqual(
    directStop(joined, ROW_LINE.cave, stop),
    directStop(joined, LINE2, joinedCaveStop(ROW_LINE.cave, stop)),
  );
  assert.equal(directStop(joined, LINE2, 3), null);
});
test('a bounded forecast selects the actual first passenger departure without moving the live room', () => {
  const seed = railwayAtTrains('trains-on');
  const before = seed.w.hash();
  let steps = 0;
  const query = projectHome(seed.w, seed.t, (w, tick) => {
    steps++;
    railTick(w, tick);
  });
  const predicted = new Map<number, { slot: number; due: number }>();
  for (let slice = 0; slice < 1000; slice++) {
    const start = steps;
    const done = query.advance(12, (line, slot, due) => predicted.set(line, { slot, due }));
    assert.ok(steps - start <= 12);
    if (done) break;
  }
  assert.equal(predicted.size, 2);
  assert.equal(seed.w.hash(), before);
  const end = Math.max(...[...predicted.values()].map((v) => v.due));
  const seen = new Set<number>();
  for (let t = seed.t + 1; t <= end; t++) {
    const standing = RAIL_TRAINS.flatMap((_, slot) => (slot !== CARGO_SLOT && homeStand(seed.w, slot) ? [slot] : []));
    railTick(seed.w, t);
    for (const slot of standing) {
      const l = runningLine(seed.w, slot);
      if (!predicted.has(l) || seen.has(l) || train(seed.w, slot).phase !== TRAIN_PHASE.RUN) continue;
      assert.deepEqual(predicted.get(l), { slot, due: t });
      seen.add(l);
    }
  }
  assert.equal(seen.size, 2);
});

test('host deck profiles stay within five centimetres of the passenger deck along every running line', () => {
  RAIL_LINES.forEach((l, k) => {
    const y = carPath(k, k, true)?.y ?? ((s) => railY(LINES.north, s));
    for (let cm = 0; cm <= (l.path.length / 2 - 1) * 1000; cm += 200) {
      const s = cm / 100;
      const deck = 50 * (y(s - 1.1) + y(s + 1.1)) + 100 * TRAILER.top;
      assert.ok(Math.abs(railLinePoint(k, cm).y - deck) <= 5, `line ${k} at ${cm} cm`);
    }
  });
});
test('the host track sample used for early boarding supplies the deck elevation at Camp', () => {
  const camp = RAIL_LINES[0]!.halts[1]!;
  // An ordinary stationary passenger reference, independent of the rider and of either position message.
  const point = railLinePoint(0, camp.s);
  assert.ok('y' in point && typeof point.y === 'number' && Number.isFinite(point.y));
  assert.ok(Math.abs(point.y - camp.platforms[0]!.y) <= 180, 'deck and boarding platform are within reach');
});
