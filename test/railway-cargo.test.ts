import test from 'node:test';
import assert from 'node:assert/strict';
import {
  act,
  advance,
  restore,
  line,
  train,
  invariant,
  rail,
  account,
  town,
  yard,
  chopTo,
  apply,
  capacityOf,
  rocks,
  haltYard,
  stopsOf,
  unaudited,
  shed,
  buildSeedWorld,
} from './helpers/rail.ts';
import { commission, untilCargo, cargoApproach } from './helpers/railway-cargo.ts';

import {
  freightAboard,
  plotsStakedOf,
  yardOpen,
  pickupCarrier,
  outwardAvailable,
} from '../src/sim/railway-queries-trade.ts';
import { Account, HaltYard, Train, Leg, Town, Yard } from '../src/sim/railway-components.ts';
import { cargoLoad, cargoArrive, spareDrop, spareDraw } from '../src/sim/railway-cargo.ts';
import { freightStop } from '../src/sim/railway-queries-trade.ts';
import { freightLoads } from '../src/sim/railway-sys-trade.ts';

import { checkTrade } from '../src/sim/railway-check-trade.ts';
import { railServing } from '../src/sim/railway-queries-trains.ts';
import { railwayAtLegs, legStagesOn } from '../src/sim/railway-seed-legs.ts';
import { steelLitOn } from '../src/sim/railway-seed-steel.ts';
import { benchPlaces, playerCarId, createSeats, sit } from '../src/sim/seats.ts';
import { CARGO_SLOT, LINE2, RAIL_HALTS, QUARRY_SIDING, RAIL_TRAINS } from '../src/sim/railway-lines.ts';
import {
  LINE_SLOTS,
  blockFree,
  cycleTicks,
  lineSpacing,
  trainStepLine,
  type TrainIO,
} from '../src/sim/railway-trains.ts';
import { TRAIN_PHASE, trainIdle, trainStopsOf, trainAlong, type RailTrain } from '../src/sim/railway-train.ts';
import { railwayAtGarage } from '../src/sim/railway-seed-garage.ts';

import { WORKS } from '../src/sim/railway-works-layout.ts';
import { upgradePool } from '../src/sim/railway-queries-works.ts';
import { legKitTrains } from '../src/sim/railway-queries-route.ts';

import { TRADE } from '../src/sim/railway-trade-layout.ts';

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
    assert.deepEqual(benchPlaces(CARGO_SLOT), []);
    assert.equal(sit(createSeats(), 'a', playerCarId(CARGO_SLOT) + '-seat0'), false);
    assert.equal(pickupCarrier(s.w, passenger, home), false);
    assert.equal(outwardAvailable(s.w, CARGO_SLOT), false);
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

test('a loading consist releases the through road and waits for the passing passenger before re-entry', () => {
  function drive(parked: boolean) {
    const stops = trainStopsOf(LINE2, true);
    const pax = LINE_SLOTS[LINE2]![0]!;
    const rows: RailTrain[] = RAIL_TRAINS.map((_, slot) => ({ ...trainIdle(slot), slot, phase: TRAIN_PHASE.SHED }));
    Object.assign(rows[pax]!, { phase: TRAIN_PHASE.STAND, track: 1, at: 2, to: 2, from: stops[2], dest: stops[2] });
    if (parked)
      Object.assign(rows[CARGO_SLOT]!, {
        phase: TRAIN_PHASE.STAND,
        track: 1,
        at: 1,
        to: 1,
        from: QUARRY_SIDING.stand,
        dest: QUARRY_SIDING.stand,
        arrived: 1000,
        depart: 1000,
        freight: 8,
      });
    const timetable = { req: 0, left0: -1, left1: -1 };
    let arrival = -1,
      returned = -1;
    const io: TrainIO = {
      row: (k) => rows[k]!,
      set: (k, patch) => Object.assign(rows[k]!, patch),
      line: () => timetable,
      setLine: (_, patch) => Object.assign(timetable, patch),
      stops: () => stops,
      awake: 0,
      headPct: 0,
      headExempt: () => true,
      service: () => () => false,
      standing: () => 'on',
      arrive(k) {
        if (rows[k]!.at !== 0) return;
        if (k === pax && arrival < 0) arrival = rows[k]!.arrived;
        if (k === CARGO_SLOT) returned = rows[k]!.arrived;
      },
    };
    if (parked) {
      assert.equal(blockFree(io.row, LINE2, stops, pax, 1, stops[0]!, 1000), true);
      assert.equal(blockFree(io.row, LINE2, stops, pax, 1, stops[0]!, 1100), false);
      assert.equal(blockFree(io.row, LINE2, stops, CARGO_SLOT, 1, stops[0]!, 1100), true);
    }
    let passed = false;
    for (let tick = 1000; tick < 1000 + 3 * cycleTicks(LINE2, stops); tick++) {
      trainStepLine(io, LINE2, tick);
      assert.equal(lineSpacing(io.row, LINE2, stops, tick), null);
      if (parked && trainAlong(rows[pax]!, LINE2, tick) <= QUARRY_SIDING.stand && !passed) {
        passed = true;
        assert.equal(rows[CARGO_SLOT]!.from, QUARRY_SIDING.stand);
        assert.equal(rows[CARGO_SLOT]!.phase, TRAIN_PHASE.STAND);
      }
      if (arrival >= 0 && (!parked || returned >= 0)) break;
    }
    assert.ok(arrival >= 0);
    if (parked) assert.ok(passed && returned > arrival);
    return arrival;
  }
  assert.equal(drive(true), drive(false));
});

test('a laden approach restores into the same turnout, stack and single Village delivery', () => {
  const s = cargoApproach(),
    control = unaudited(s);
  const before = town(s.w, 0).stone;
  let savedApproach = false,
    savedLoad = false,
    savedRejoin = false;
  untilCargo(
    s,
    () => {
      assert.equal(train(s.w, CARGO_SLOT).dest, train(control.w, CARGO_SLOT).dest);
      const row = train(s.w, CARGO_SLOT);
      assert.equal(
        lineSpacing((k) => train(s.w, k), LINE2, stopsOf(s.w, LINE2), s.t),
        null,
      );
      const at = trainAlong(row, LINE2, s.t);
      if (!savedApproach && row.dest === QUARRY_SIDING.stand && at <= QUARRY_SIDING.entry) {
        s.w = unaudited({ w: restore(s.w), t: s.t }).w;
        savedApproach = true;
      }
      if (!savedLoad && row.freight > 0 && row.phase === TRAIN_PHASE.STAND) {
        assert.equal(row.freight, TRADE.freightCap);
        assert.equal(row.stoneGivers, '');
        s.w = unaudited({ w: restore(s.w), t: s.t }).w;
        savedLoad = true;
      }
      if (!savedRejoin && row.freight && row.from === QUARRY_SIDING.stand && at < QUARRY_SIDING.clearLow) {
        s.w = unaudited({ w: restore(s.w), t: s.t }).w;
        savedRejoin = true;
      }
      if (savedLoad && !row.freight) return true;
      advance(control, 1);
      return false;
    },
    4,
    'laden return',
  );
  assert.ok(savedApproach && savedLoad && savedRejoin);
  assert.equal(s.w.hash(), control.w.hash());
  assert.ok(town(s.w, 0).stone >= before + TRADE.freightCap);
  checkTrade(s.w, s.t);
});

for (const first of ['take', 'train'] as const)
  test('the last spare timber and the reserved Quarry logs, first ' + first, () => {
    // Mixed-state unit boundary: an open stack rack, two marked Q7 logs and one unreserved log in the same bay.
    const s = unaudited(buildSeedWorld('ring-joined')),
      w = s.w;
    const car = w.mut(Train, w.lookup(Train, CARGO_SLOT)!)!;
    Object.assign(car, { phase: TRAIN_PHASE.STAND, at: 1, track: 0 });
    for (const k of LINE_SLOTS[LINE2]!) {
      if (k === CARGO_SLOT) continue;
      Object.assign(w.mut(Train, w.lookup(Train, k)!)!, { legKit: false, logs: 0, rails: 0 });
    }
    const rack = w.mut(Leg, w.lookup(Leg, 0)!)!;
    Object.assign(rack, { rackLogs: 0, rackRails: 0, logs: 0, rails: 0, start: -1 });
    const a = w.mut(Account, w.lookup(Account, 'b')!)!;
    a.quarryGift = 2;
    const bin = w.mut(HaltYard, w.lookup(HaltYard, 2)!)!;
    Object.assign(bin, { logs: 3, rails: 1 });
    a.carry = capacityOf(w, 0) - 1;
    const take = () =>
      apply(w, 'b', { op: 'rail.haltTake', epoch: a.epoch, request: a.request + 1, yard: 2, kind: 0 }, s.t).accepted;
    if (first === 'take') assert.equal(take(), 1);
    const expected = first === 'take' ? 0 : 1;
    assert.deepEqual(spareDraw(w, 1, 1), { yard: 2, bill: 1, logs: expected, rails: 1 });
    cargoLoad(w);
    cargoLoad(w);
    assert.equal(bin.logs, 2);
    assert.equal(a.quarryGift, 2);
    if (first === 'train') {
      assert.equal(take(), 1);
      assert.deepEqual([bin.logs, a.quarryGift], [1, 1]);
    }
    assert.equal(car.logs, expected);
    assert.equal(car.rails, 1);
    assert.equal(bin.rails, 0);
    assert.equal(spareDraw(w, 1, -1), undefined);
    assert.equal(spareDraw(w, 0, 1), undefined);
    const produced = rail(w).depotProduced;
    if (first === 'take') {
      const home = haltYard(w, 0).rails;
      rack.laid++;
      assert.equal(spareDrop(w, car.spareBill), -1);
      car.at = 0;
      cargoArrive(w);
      cargoArrive(w);
      assert.equal(haltYard(w, 0).rails, home + 1);
    } else {
      car.at = spareDrop(w, car.spareBill);
      const loaded = rack.loadedLogs,
        out = rail(w).spareOut;
      cargoArrive(w);
      cargoArrive(w);
      assert.equal(rack.loadedLogs, loaded + 1);
      assert.equal(rail(w).spareOut, out + 1);
      assert.deepEqual([rack.spareRackLogs, rack.spareRackRails, rack.rackLogs, rack.rackRails], [1, 1, 1, 1]);
      assert.deepEqual([rack.logs, rack.rails], [0, 0]);
    }
    assert.equal(car.spareBill, 0);
    assert.equal(rail(w).depotProduced, produced);
  });

for (const joined of [false, true])
  test('service, waits and yard deliveries on the ' + (joined ? 'joined' : 'separate') + ' lines', (t) => {
    const base = unaudited(joined ? railwayAtLegs('wall-closed') : railwayAtGarage('quay-garage'));
    if (joined) {
      steelLitOn(base);
      untilCargo(base, () => shed(base.w).steel > 0, 4, 'first steel home on the joined circuit');
    }
    untilCargo(base, () => upgradePool(base.w) >= 2, 4, 'commission affordable');
    const cycle = cycleTicks(LINE2, stopsOf(base.w, LINE2), line(base.w, LINE2).boiler);
    const compare = (installed: boolean) => {
      const s = unaudited(base);
      if (installed) commission(s);
      const sources = TRADE.yards
        .map((row, i) => ({ row, i, initial: town(s.w, row.town)[row.goods] }))
        .filter(({ i, row }) => i > 0 && yardOpen(s.w, row));
      const last = [s.t, s.t];
      const visits = [0, 0];
      const endWait = [0, 0];
      let cargoWait = 0,
        trips = 0,
        departed = false;
      const limit = 12 * cycle;
      for (let elapsed = 0; elapsed < limit; elapsed++) {
        advance(s, 1);
        const service = line(s.w, LINE2);
        [service.left0, service.left1].forEach((stamp, end) => {
          if (stamp !== s.t) return;
          endWait[end] = Math.max(endWait[end]!, s.t - last[end]!);
          last[end] = stamp;
          visits[end]!++;
        });
        const car = train(s.w, CARGO_SLOT);
        if (car.phase === TRAIN_PHASE.STAND) {
          cargoWait = Math.max(cargoWait, s.t - car.arrived);
          if (car.at === 0 && departed) {
            trips++;
            departed = false;
          }
        }
        if (car.phase === TRAIN_PHASE.RUN && car.track === 1) departed = true;
        assert.equal(
          lineSpacing((k) => train(s.w, k), LINE2, stopsOf(s.w, LINE2), s.t),
          null,
        );
        if (elapsed % 50 === 0) {
          assert.notEqual(railServing(s.w, LINE2, 1, 1, s.t), CARGO_SLOT);
          assert.notEqual(railServing(s.w, LINE2, 1, -1, s.t), CARGO_SLOT);
          assert.equal(car.riders + car.req, 0);
        }
        if (
          (!installed || trips >= 3) &&
          visits.every((n) => n >= 3) &&
          sources.every(({ row, initial }) => town(s.w, row.town)[row.goods] > initial)
        )
          break;
      }
      assert.ok(visits.every((n) => n >= 3));
      if (installed) assert.ok(trips >= 3 && cargoWait < cycle * 2);
      for (const { i, row, initial } of sources) {
        const dest = town(s.w, row.town);
        assert.ok(dest[row.goods] > initial, row.goods + ' arrived at town ' + row.town);
        assert.equal(
          yard(s.w, i).made,
          yard(s.w, i).stock + freightAboard(s.w, i) + dest[row.goods] - ('gift' in row ? dest.giftStone : 0),
        );
      }
      checkTrade(s.w, s.t);
      t.diagnostic(
        JSON.stringify({ joined, installed, cycle, passengerEndWait: endWait, cargoWait, cargoCircuits: trips }),
      );
      return Math.max(...endWait);
    };
    const without = compare(false);
    assert.ok(compare(true) <= without + cycle, 'additional passenger wait stays within one nominal circuit');
  });

for (const origin of [2, 3])
  test('commission preserves a passenger manifest from Quarry yard ' + origin, () => {
    const s = unaudited(railwayAtGarage('quay-garage'));
    const passenger = () => LINE_SLOTS[LINE2]!.find((k) => k !== CARGO_SLOT && train(s.w, k).freightOrigin === origin);
    untilCargo(s, () => passenger() !== undefined, 8, 'passenger loaded');
    const slot = passenger()!,
      before = { ...train(s.w, slot) };
    const row = TRADE.yards[origin - 1]!;
    const load = before.freight,
      delivered = town(s.w, row.town)[row.goods];
    commission(s);
    assert.deepEqual(train(s.w, slot), before);
    s.w = unaudited({ w: restore(s.w), t: s.t }).w;
    untilCargo(s, () => train(s.w, slot).freightOrigin !== origin, 4, 'passenger finishes its own trip');
    assert.equal(train(s.w, slot).at, row.home);
    assert.ok(town(s.w, row.town)[row.goods] >= delivered + load);
    checkTrade(s.w, s.t);
  });

test('one marked outward crate keeps its passenger and gives one Ring thanks after commission', () => {
  const s = unaudited(railwayAtGarage('quay-garage'));
  // Recreate the last eligible gift on an otherwise mature route, retaining the ordinary yard's source identity.
  const ring = s.w.mut(Town, s.w.lookup(Town, 1)!)!,
    source = s.w.mut(Yard, s.w.lookup(Yard, 2)!)!;
  source.made -= ring.stone;
  ring.stone = 0;
  assert.equal(ring.giftStone, 0);
  const rock = rocks(s.w).find((r) => r.left >= 2)!;
  assert.equal(act(s, 'b', 'rail.mine', { id: rock.slot }), 2);
  assert.equal(act(s, 'b', 'rail.drop', { kind: 1, n: 1, x: 100000, y: 2000, z: 3000 }), 1);
  assert.equal(act(s, 'b', 'rail.haltPut', { yard: 2, kind: 1 }), 1);
  assert.equal(account(s.w, 'b')!.quarryStoneGift, 1);
  commission(s);
  let carrier: number | undefined;
  untilCargo(
    s,
    () => {
      carrier = LINE_SLOTS[LINE2]!.find((k) => !!train(s.w, k).stoneGivers);
      return carrier !== undefined;
    },
    8,
    'gift rides on the outward passenger train',
  );
  assert.notEqual(carrier, CARGO_SLOT);
  assert.equal(train(s.w, carrier!).stoneGivers.length, 2);
  assert.equal(account(s.w, 'b')!.quarryStoneGift, 0);
  const takeOnThisStand = () => train(s.w, carrier!).freightOrigin === 4 && train(s.w, carrier!).at === 5;
  untilCargo(s, () => town(s.w, 1).giftStone === 1, 4, 'Ring received its marked crate');
  assert.equal(train(s.w, carrier!).at, 5);
  assert.equal(train(s.w, carrier!).stoneGivers, '');
  if (!takeOnThisStand()) {
    // A preceding passenger may have emptied the steel yard. Follow subsequent outward stone deliveries.
    let previous = LINE_SLOTS[LINE2]!.map((k) => train(s.w, k).freightOrigin);
    untilCargo(
      s,
      () => {
        const rows = LINE_SLOTS[LINE2]!.map((k) => train(s.w, k));
        const relay = rows.some((r, i) => previous[i] === 3 && r.at === 5 && r.freightOrigin === 4);
        previous = rows.map((r) => r.freightOrigin);
        return relay;
      },
      8,
      'Ring passenger drops stone and picks up steel on the same stand',
    );
  }
  assert.ok(account(s.w, 'b')!.workThanks & 64);
  s.w = unaudited({ w: restore(s.w), t: s.t }).w;
  untilCargo(s, () => town(s.w, 1).stone >= 16, 8, 'Ring can stake a building');
  assert.deepEqual(
    plotsStakedOf(1, 0, town(s.w, 1).stone, (k) => k === 0, true),
    [1],
  );
  assert.equal(town(s.w, 1).giftStone, 1);
  checkTrade(s.w, s.t);
});

for (const [stage, yardSlot, mark] of [
  ['q2-stocked', 1, 'campGift'],
  ['crossing-done', 2, 'quarryGift'],
] as const)
  test(stage + ' keeps its timber gifts on the original carrier before the first steel', () => {
    const s = unaudited(buildSeedWorld(stage));
    chopTo(s, 'b', 8);
    assert.ok(act(s, 'b', 'rail.haltPut', { yard: yardSlot, kind: 0 }) > 0);
    const reserved = account(s.w, 'b')![mark];
    assert.ok(reserved > 0);
    assert.equal(act(s, 'a', 'rail.install', { site: 0, line: LINE2, revision: line(s.w, LINE2).rev, part: 7 }), 0);
    assert.equal(account(s.w, 'b')![mark], reserved);
    assert.equal(train(s.w, CARGO_SLOT).phase, TRAIN_PHASE.SHED);
    assert.equal(train(s.w, CARGO_SLOT).logs, 0);
    assert.equal(invariant(s.w), null);
  });

test('the cargo patrol leaves both the busy Wall build and the joined salt delivery in service', (t) => {
  const source = unaudited(railwayAtGarage('quay-garage'));
  for (const installed of [false, true]) {
    const s = unaudited(source);
    if (installed) commission(s);
    const before = town(s.w, 4).salt;
    legStagesOn(s, 'port-reached', 'wall-deep');
    const buildTicks = s.t - source.t;
    // With the last frame gated, the original cave fleet can still lift a salt load on its way to the Quay.
    untilCargo(
      s,
      () => RAIL_TRAINS.some((_, k) => train(s.w, k).freightOrigin === 5),
      8,
      'Saltpan load before Wall join',
    );
    const saltAtJoin = town(s.w, 4).salt;
    legStagesOn(s, 'wall-deep', 'wall-closed');
    const salt = TRADE.yards[4]!;
    untilCargo(s, () => town(s.w, 4).salt >= saltAtJoin + TRADE.freightCap, 8, 'through service delivers the salt');
    assert.ok(town(s.w, 4).salt > before);
    assert.equal(yard(s.w, 4).made, yard(s.w, 4).stock + freightAboard(s.w, 4) + town(s.w, salt.town).salt);
    assert.notEqual(train(s.w, CARGO_SLOT).freightOrigin, 5);
    assert.equal(invariant(s.w), null);
    t.diagnostic(JSON.stringify({ installed, wallBuildTicks: buildTicks, salt: town(s.w, 4).salt }));
  }
});

test('Saltpan preserves the full-load call and the partial pickup on a passenger stand', () => {
  const s = unaudited(railwayAtGarage('quay-garage'));
  commission(s);
  const salt = TRADE.yards[4]!;
  let slot: number | undefined;
  untilCargo(
    s,
    () => {
      if (train(s.w, CARGO_SLOT).phase === TRAIN_PHASE.SHED) return false;
      slot = LINE_SLOTS[salt.line]!.find((k) => {
        const r = train(s.w, k);
        return r.phase !== TRAIN_PHASE.SHED && !r.freight && freightStop(s.w, k, r, salt.stop, salt.dir);
      });
      return slot !== undefined;
    },
    10,
    'full salt yard justifies an automatic passenger stop',
  );
  const phase = unaudited(s);
  const car = phase.w.mut(Train, phase.w.lookup(Train, slot!)!)!;
  const stock = phase.w.mut(Yard, phase.w.lookup(Yard, 4)!)!;
  // A second train took all but one. The existing stand may still load it.
  stock.made -= stock.stock - 1;
  stock.stock = 1;
  Object.assign(car, { phase: TRAIN_PHASE.STAND, at: salt.stop, to: salt.stop, track: 0 });
  assert.equal(freightStop(phase.w, slot!, car, salt.stop, salt.dir), false);
  freightLoads(phase.w, slot!);
  assert.deepEqual([car.freightOrigin, car.freight, stock.stock], [5, 1, 0]);
  assert.equal(stock.made, stock.stock + freightAboard(phase.w, 4) + town(phase.w, salt.town).salt);
});
