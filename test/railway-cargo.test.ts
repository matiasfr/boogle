import test from 'node:test';
import assert from 'node:assert/strict';
import { act, advance, restore, line, train, invariant } from './helpers/rail.ts';
import { railwayAtGarage } from '../src/sim/railway-seed-garage.ts';
import { CARGO_SLOT, LINE2, RAIL_HALTS } from '../src/sim/railway-lines.ts';
import { TRAIN_PHASE } from '../src/sim/railway-train.ts';
import { WORKS } from '../src/sim/railway-works-layout.ts';
import { upgradePool } from '../src/sim/railway-queries-works.ts';
import { legKitTrains } from '../src/sim/railway-queries-route.ts';
import { pickupCarrier } from '../src/sim/railway-queries-trade.ts';
import { TRADE } from '../src/sim/railway-trade-layout.ts';
import { LINE_SLOTS } from '../src/sim/railway-trains.ts';

for (const site of [0, 1])
  test(`commission at table ${site} survives restart and hands over only Village stone`, () => {
    const s = railwayAtGarage('quay-garage');
    const revision = line(s.w, LINE2).rev,
      pool = upgradePool(s.w);
    const install = (site: number, rev: number) =>
      act(s, 'a', 'rail.install', { site, line: LINE2, part: 7, revision: rev });
    const passenger = LINE_SLOTS[LINE2]![0]!;
    const home = TRADE.yards.find((y) => y.goods === 'stone' && y.home === 0)!;
    const quota = legKitTrains(s.w, LINE2);
    assert.equal(install(site, revision + 1), 0);
    assert.equal(install(site, revision), 1);
    assert.equal(install(1 - site, revision), 0);
    assert.equal(upgradePool(s.w), pool - 2);
    s.w = restore(s.w);
    assert.equal(line(s.w, LINE2).rev, revision);
    advance(s, WORKS.upgradeTicks + WORKS.rollTicks - 1);
    assert.equal(train(s.w, CARGO_SLOT).phase, TRAIN_PHASE.SHED);
    assert.equal(pickupCarrier(s.w, passenger, home), true);
    for (let i = 0; train(s.w, CARGO_SLOT).phase === TRAIN_PHASE.SHED; i++) {
      assert.ok(i < 12000);
      advance(s, 1);
    }
    assert.equal(train(s.w, CARGO_SLOT).boiler, line(s.w, LINE2).boiler);
    assert.equal(legKitTrains(s.w, LINE2), quota);
    assert.equal(pickupCarrier(s.w, passenger, home), false);
    for (const yard of TRADE.yards) assert.equal(pickupCarrier(s.w, CARGO_SLOT, yard), yard === home);
    assert.equal(
      act(s, 'a', 'rail.call', {
        id: RAIL_HALTS.findIndex((h) => h.line === LINE2 && h.stop === 1),
        dir: 1,
        train: CARGO_SLOT,
      }),
      0,
    );
    assert.equal(invariant(s.w), null);
  });
