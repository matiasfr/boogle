import test from 'node:test';
import assert from 'node:assert/strict';
import { railwayActionMarks } from '../src/adapters/railway-marks.ts';
import { kitMarks } from '../src/entities/railway/kit-board.ts';
import { spareDrop } from '../src/sim/railway-cargo.ts';
import { Leg, Train } from '../src/sim/railway-components.ts';
import { CARGO_SLOT, LINE2 } from '../src/sim/railway-lines.ts';
import { giftBillId } from '../src/sim/railway-queries-route.ts';
import type { ReadWorld } from '../src/sim/railway-rows.ts';
import { LINE_SLOTS } from '../src/sim/railway-trains.ts';
import { TRAIN_PHASE } from '../src/sim/railway-train.ts';
import { buildSeedWorld, rail, restore, stopsOf } from './helpers/rail.ts';

test('a spare manifest returning Home advertises no build section', () => {
  const { w, t } = buildSeedWorld('gorge-mid');
  const car = w.mut(Train, w.lookup(Train, CARGO_SLOT)!)!;
  // No passenger kit is in transit. The next bill still needs timber.
  for (const slot of LINE_SLOTS[LINE2]!) {
    if (slot !== CARGO_SLOT) Object.assign(w.mut(Train, w.lookup(Train, slot)!)!, { logs: 0, rails: 0 });
  }
  const quarry = stopsOf(w, LINE2)[1]!;
  // First Stack section's bill is stale. The third section is now open.
  Object.assign(car, {
    phase: TRAIN_PHASE.STAND,
    at: 1,
    to: 1,
    track: 0,
    from: quarry,
    dest: quarry,
    spareBill: 1,
    legKit: true,
    logs: 2,
    arrived: t,
    depart: t,
  });
  assert.equal(spareDrop(w, car.spareBill), -1);
  const view = w as ReadWorld;
  assert.equal(kitMarks(view, t).get(CARGO_SLOT), undefined);
  car.spareBill = giftBillId(w, 0);
  assert.equal(kitMarks(view, t).get(CARGO_SLOT), '3');
});

test('restore refuses rack spare logs in excess of the room delivery witness', () => {
  const { w } = buildSeedWorld('gorge-open');
  const rack = w.mut(Leg, w.lookup(Leg, 0)!)!;
  assert.ok(rack.rackLogs >= 1);
  assert.equal(rail(w).spareOut, 0);
  rack.spareRackLogs = 1;
  assert.throws(() => restore(w));
});

test('a cargo purchase does not record a longer boiler installation', () => {
  const marks = railwayActionMarks({ op: 'rail.install', site: 0, line: LINE2, part: 7, revision: 1 }, 1, true);
  assert.deepEqual(marks, [['cargo train commissioned', { by: 1, mine: true, authority: 'server' }]]);
});
