import assert from 'node:assert/strict';
import test from 'node:test';
import { legRow } from '../src/sim/railway-queries-route.ts';
import { train } from '../src/sim/railway-rows.ts';
import { LINE_SLOTS } from '../src/sim/railway-trains.ts';
import { invariant } from './helpers/rail.ts';
import { BAY, CUT, bayMidSteel, bringBay, fitStrong, until } from './helpers/railway-leg3-hold.ts';

test('a train carrying one Canopy bill tops up at West landing when it adopts Strong', { timeout: 300000 }, () => {
  const s = bayMidSteel();
  bringBay(s);
  const slot = LINE_SLOTS[BAY]![0]!;
  const row = () => train(s.w, slot);
  until(
    s,
    () => legRow(s.w, CUT).rackLogs === 20 && row().legKit && row().logs === 20 && row().track === 0 && row().at === 0,
    'a standard train carries its first Canopy bill while the last bay section waits',
  );
  fitStrong(s);
  until(s, () => row().boiler === 5 && row().logs === 40 && row().rails === 40, 'top up the existing bill');
  assert.equal(row().at, 0);
  assert.equal(invariant(s.w), null);
});
