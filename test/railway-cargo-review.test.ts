import test from 'node:test';
import assert from 'node:assert/strict';
import { railwayActionMarks } from '../src/adapters/railway-marks.ts';
import { kitMarks } from '../src/entities/railway/kit-board.ts';
import { spareDrop } from '../src/sim/railway-cargo.ts';
import { Aperture, createRailwayWorld, Leg, Train } from '../src/sim/railway-components.ts';
import { CARGO_SLOT, LINE2 } from '../src/sim/railway-lines.ts';
import { giftBillId, legKitDrop, legKitFits } from '../src/sim/railway-queries-route.ts';
import { RAIL_LEGS } from '../src/sim/railway-route.ts';
import { legKitArrive } from '../src/sim/railway-sys-route-kit.ts';
import type { ReadWorld } from '../src/sim/railway-rows.ts';
import { LINE_SLOTS } from '../src/sim/railway-trains.ts';
import { TRAIN_PHASE } from '../src/sim/railway-train.ts';
import { buildSeedWorld, rail, restore, stopsOf } from './helpers/rail.ts';

test('a passenger carrying only gift rails for Stack section 1 clears its board at section 2', () => {
  const w = createRailwayWorld();
  w.mut(Aperture, w.single(Aperture))!.joined = 0;
  const slot = LINE_SLOTS[LINE2]![0]!;
  const car = w.mut(Train, w.lookup(Train, slot)!)!;
  Object.assign(car, { phase: TRAIN_PHASE.STAND, legKit: true, rails: 1, giftRails: 1, giftBill: giftBillId(w, 0) });
  const board = () => kitMarks(w as ReadWorld, 0).get(slot);
  assert.equal(board(), '1');
  w.mut(Leg, w.lookup(Leg, 0)!)!.laid = 1;
  assert.equal(legKitFits(w, LINE2, 0, car), false);
  assert.equal(board(), undefined);
  car.rails++;
  assert.equal(legKitFits(w, LINE2, 0, car), true);
  assert.equal(board(), '2');
  car.at = legKitDrop(w, LINE2, 0);
  legKitArrive(w, slot, 0);
  assert.equal(w.get(Leg, w.lookup(Leg, 0)!)!.rackRails, 1);
  assert.equal(board(), undefined);
});

test('passenger gifts target only the open bill, independently of ordinary rack stock', () => {
  const w = createRailwayWorld();
  w.mut(Aperture, w.single(Aperture))!.joined = 0;
  const leg = w.mut(Leg, w.lookup(Leg, 0)!)!;
  leg.laid = 1;
  const section = RAIL_LEGS[0]!.sections[1]!;
  leg.logs = section.logs - 1;
  leg.rackLogs = 1;
  leg.rackRails = section.rails;
  const slots = LINE_SLOTS[LINE2]!.slice(0, 2);
  for (const slot of slots) {
    const t = w.mut(Train, w.lookup(Train, slot)!)!;
    Object.assign(t, { phase: TRAIN_PHASE.STAND, legKit: true, logs: 2, gift: 2 });
  }
  const boards = () => {
    const marks = kitMarks(w as ReadWorld, 0);
    return slots.map((slot) => marks.get(slot));
  };
  assert.deepEqual(boards(), ['2', undefined]);
  leg.logs++;
  assert.deepEqual(boards(), [undefined, undefined]);
  const car = w.mut(Train, w.lookup(Train, slots[0]!)!)!;
  Object.assign(car, { rails: 1, giftRails: 1, giftBill: giftBillId(w, 0) });
  assert.deepEqual(boards(), ['2', undefined]);
  leg.rails = section.rails;
  assert.deepEqual(boards(), [undefined, undefined]);
});

test('ordinary kit advertises a later section when its current rack is full, and clears when none need it', () => {
  const w = createRailwayWorld();
  w.mut(Aperture, w.single(Aperture))!.joined = 0;
  const slot = LINE_SLOTS[LINE2]![0]!;
  Object.assign(w.mut(Train, w.lookup(Train, slot)!)!, { phase: TRAIN_PHASE.STAND, legKit: true, logs: 1 });
  const leg = w.mut(Leg, w.lookup(Leg, 0)!)!;
  leg.laid = 1;
  const board = () => kitMarks(w as ReadWorld, 0).get(slot);
  assert.equal(board(), '2');
  const sections = RAIL_LEGS[0]!.sections;
  leg.rackLogs = sections[leg.laid]!.logs;
  assert.equal(board(), '3');
  leg.laid = sections.length - 1;
  leg.rackLogs = sections[leg.laid]!.logs;
  assert.equal(board(), undefined);
});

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
