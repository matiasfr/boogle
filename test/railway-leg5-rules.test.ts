import test from 'node:test';
import assert from 'node:assert/strict';
import { LEG_TUNE, RAIL_GATES, RAIL_LEGS } from '../src/sim/railway-route.ts';
import { legsLaid, legRow, routeRow, STOCKED_LEGS } from '../src/sim/railway-queries-route.ts';
import { stopsOf } from '../src/sim/railway-queries.ts';
import { RAIL_HALTS, RAIL_LINES, trainPassesBy } from '../src/sim/railway-lines.ts';
import { fleetOf, TRAIN_PHASE, reqHas, trainRequestable } from '../src/sim/railway-train.ts';
import { LINE_SLOTS } from '../src/sim/railway-trains.ts';
import { town, train, trains, yard } from '../src/sim/railway-rows.ts';
import { freightAboard } from '../src/sim/railway-queries-trade.ts';
import { checkTrade } from '../src/sim/railway-check-trade.ts';
import { TRADE } from '../src/sim/railway-trade-layout.ts';
import { Route, Yard, YardClock } from '../src/sim/railway-components.ts';
import { laySection } from '../src/sim/railway-seed-legs.ts';
import { legRailheadHold } from '../src/sim/railway-sys-route-kit.ts';
import { act, advance, buildSeedWorld, invariant, unaudited } from './helpers/rail.ts';
import { routeRulesShard } from './helpers/railway-route-rules.ts';

routeRulesShard(4);
test('Saltpan service preserves the second Wall kit deadline after a pause at Port Quay', () => {
  const room = unaudited(buildSeedWorld('port-reached'));
  advance(room, 900);
  const resumed = room.t;
  laySection(room, 5);
  // The same v95 service lands the next 20 logs and rails at resumed + 1,288.
  advance(room, resumed + 1288 - room.t);
  const rack = legRow(room.w, 5);
  assert.deepEqual([rack.rackLogs, rack.rackRails], [20, 20]);
});

test('each outward yard preserves the next section kit deadline after a pause', async (t) => {
  const stages = {
    stone: ['gorge-open', 0],
    steel: ['incline-open', 1],
    salt: ['port-reached', 5],
  } as const;
  for (const [index, row] of TRADE.yards.entries()) {
    if (!('dir' in row) || row.dir !== 1) continue;
    await t.test(row.goods, (t) => {
      const [stage, leg] = stages[row.goods];
      const seed = buildSeedWorld(stage);
      function deadline(suppress: boolean) {
        const room = unaudited(seed);
        const id = room.w.lookup(Yard, index)!;
        function step(s: typeof room, ticks: number) {
          for (let i = 0; i < ticks; i++) {
            if (suppress) {
              const y = s.w.mut(Yard, id)!;
              y.made -= y.stock;
              y.stock = 0;
              s.w.mut(YardClock, id)!.last = s.t;
            }
            advance(s, 1);
          }
        }
        step(room, 900);
        const resume = room.t;
        laySection(room, leg, step);
        const bill = RAIL_LEGS[leg]!.sections[legRow(room.w, leg).laid]!;
        while (legRow(room.w, leg).rackLogs < bill.logs || legRow(room.w, leg).rackRails < bill.rails) {
          assert.ok(room.t < resume + 8000, 'next section kit arrived');
          step(room, 1);
        }
        return room.t - resume;
      }
      const withStock = deadline(false),
        withoutStock = deadline(true);
      t.diagnostic(`kit arrived at +${withStock} ticks with stock and +${withoutStock} without`);
      assert.ok(withStock <= withoutStock, 'outward freight delayed the next section kit');
    });
  }
});

test('cave trains relay six Wall kits through the prefix of open halts', () => {
  const k = 5,
    wall = RAIL_LEGS[k]!,
    line = wall.line,
    slots = LINE_SLOTS[line]!;
  const id = RAIL_GATES.findIndex((g) => g.id === 'deep-span'),
    op = { id };
  const s = unaudited(buildSeedWorld('canopy-reached'));
  assert.equal(act(s, 'a', 'rail.gate', op), 0);
  const port = unaudited(buildSeedWorld('cave-mid'));
  laySection(port, 4);
  laySection(port, 4);
  assert.ok(!STOCKED_LEGS.includes(k));
  const aboard = () => slots.reduce((sum, j) => sum + train(port.w, j).logs, 0);
  for (let wait = 0; aboard() === 0; wait++) {
    assert.ok(wait < 8000);
    advance(port, 1);
  }
  assert.equal(aboard(), 20);
  assert.deepEqual([legRow(port.w, k).rackLogs, legRow(port.w, k).rackRails], [0, 0]);
  for (let wait = 0; legRow(port.w, k).rackLogs === 0; wait++) {
    assert.ok(wait < 8000);
    advance(port, 1);
  }
  assert.deepEqual([legRow(port.w, k).rackLogs, legRow(port.w, k).rackRails], [20, 20]);
  for (let laid = 0; laid <= 6; laid++) {
    const { w } = port,
      r = legRow(w, k),
      stops = stopsOf(w, line);
    assert.equal(r.laid, laid);
    assert.deepEqual(
      stops,
      (laid === 6 ? [] : RAIL_LINES[line]!.halts.slice(0, 4 + laid)).map((h) => h.s),
    );
    assert.equal(fleetOf(line, legsLaid(w), stops), [2, 2, 3, 3, 4, 4, 0][laid]);
    for (let head = 1; head <= (laid === 6 ? 0 : Math.min(5, laid)); head++)
      for (const dir of [-1, 1])
        assert.equal(trainPassesBy(line, head + 3, dir, stops.length), [1, 2, 4].includes(head) && laid >= head + 2);
    for (const [kind, loaded, depot, held] of [
      ['logs', 'loadedLogs', 'rackLogs', 'heldLogs'],
      ['rails', 'loadedRails', 'rackRails', 'heldRails'],
    ] as const)
      assert.equal(
        r[loaded],
        20 * laid + r[kind] + r[held] + r[depot] + slots.reduce((n, j) => n + train(w, j)[kind], 0),
      );
    assert.equal(invariant(w), null);
    if (laid === 6) break;
    if (laid < 5) assert.equal(act(port, 'a', 'rail.gate', op), 0);
    else {
      const withoutSeeds = unaudited(port);
      const room = withoutSeeds.w.mut(Route, withoutSeeds.w.single(Route))!;
      room.grants &= ~(1 << RAIL_GATES[id]!.needs);
      // The earlier Canopy barrier used the same seeds. Keep the negative fixture's grant/gate bits consistent.
      room.gates &= ~(1 << RAIL_GATES.findIndex((g) => g.id === 'canopy'));
      assert.equal(act(withoutSeeds, 'a', 'rail.gate', op), 0);
      for (let i = 0; legRow(w, k).rackLogs === 0; i++) {
        assert.ok(i < 8000);
        advance(port, 1);
      }
      // A full rack at the shut Deep Span gate leaves the Saltpan trains free.
      const initial = town(w, 4).salt;
      for (let wait = 0; town(w, 4).salt < initial + 16; wait++) {
        assert.ok(wait < 20000, 'two Saltpan loads reach the quay at the shut gate');
        advance(port, 1);
      }
      assert.equal(town(w, 4).salt, initial + 16);
      assert.ok(act(port, 'a', 'rail.depotTake', { leg: k }) > 0);
      assert.ok(act(port, 'a', 'rail.legStock', { leg: k }) > 0);
      assert.equal(act(port, 'a', 'rail.gate', op), 1);
      assert.equal(legRow(w, k).start, -1);
      // Choose when to feed the last bill so the real Wall lay finishes during a laden run.
      const forecast = unaudited(port);
      advance(forecast, LEG_TUNE.layTicks);
      const crossing = () =>
        slots.find((j) => {
          const r = train(forecast.w, j);
          return r.freightOrigin === 5 && r.freight === 8 && r.phase === TRAIN_PHASE.RUN && r.to === 3;
        });
      for (let wait = 0; crossing() === undefined; wait++) {
        assert.ok(wait < 20000, 'Saltpan car departs before the lap joins');
        advance(forecast, 1);
      }
      const slot = crossing()!;
      // Leave time after the Saltpan dwell for the loaded car to be under way on the joining tick.
      advance(port, forecast.t - port.t - LEG_TUNE.layTicks + 40);
      laySection(port, k, (s, ticks) => {
        const joining = legRow(s.w, k).start + LEG_TUNE.layTicks === s.t + 1;
        if (joining) {
          assert.deepEqual([train(w, slot).track, train(w, slot).to, train(w, slot).freightOrigin], [0, 3, 5]);
          assert.equal(freightAboard(w, 4), 8);
        }
        advance(s, ticks);
        if (joining) {
          const r = train(w, slot);
          assert.deepEqual([r.track, r.freightOrigin, r.freight], [1, 5, 8]);
          checkTrade(w, s.t);
        }
      });
      let before = town(w, 4).salt;
      for (let wait = 0; train(w, slot).freightOrigin === 5; wait++) {
        assert.ok(wait < 12000);
        before = town(w, 4).salt;
        advance(port, 1);
      }
      assert.equal(train(w, slot).at, 12);
      assert.equal(town(w, 4).salt, before + 8);
      // A second, new load must board at the remapped stop and land on the joined line.
      const landed = town(w, 4).salt;
      let pickup = false;
      for (let wait = 0; town(w, 4).salt < landed + 16; wait++) {
        assert.ok(wait < 24000, 'unattended salt delivery on the joined fleet');
        pickup ||= trains(w).some((r) => r.at === 13 && r.track === 1 && r.freightOrigin === 5);
        advance(port, 1);
      }
      assert.ok(pickup);
      assert.equal(town(w, 4).salt, landed + 16);
      assert.equal(yard(w, 4).made, yard(w, 4).stock + freightAboard(w, 4) + town(w, 4).salt);
      continue;
    }
    laySection(port, k);
  }
  assert.ok(routeRow(port.w).gates & (1 << id));
});

test('a Kit 6 rider keeps their accepted homeward stop when Wall 5 finishes', () => {
  const wall = 5,
    line = RAIL_LEGS[wall]!.line,
    s = unaudited(buildSeedWorld('wall-mid'));
  while (legRow(s.w, wall).laid < 4) laySection(s, wall);
  const stops = stopsOf(s.w, line);
  for (let i = 0; legRow(s.w, wall).rackLogs === 0; i++) {
    assert.ok(i < 8000, 'Wall 5 kit reaches the rack');
    advance(s, 1);
  }
  assert.ok(act(s, 'a', 'rail.depotTake', { leg: wall }) > 0);
  assert.ok(act(s, 'a', 'rail.legStock', { leg: wall }) > 0);
  for (let i = 0; i < 8000; i++) {
    const slot = LINE_SLOTS[line]!.find((j) => {
      const r = train(s.w, j);
      return r.phase === TRAIN_PHASE.STAND && r.at === stops.length - 1 && r.legKit && r.track === 1;
    });
    if (slot !== undefined) {
      const resumed = unaudited(s);
      const row = () => train(resumed.w, slot);
      const boarded = row().arrived;
      const ask = trainRequestable(row(), line, stops, resumed.t);
      assert.ok(ask && !ask.requested && ask.dir === -1);
      const id = RAIL_HALTS.findIndex((h) => h.line === line && h.stop === ask.stop);
      assert.equal(act(resumed, 'a', 'rail.call', { id, dir: ask.dir, train: slot }), 1);
      assert.equal(legRailheadHold(resumed.w, slot, resumed.t), 'on', 'release the freight hold for the rider');
      laySection(resumed, wall);
      if (row().arrived === boarded && row().at === stops.length - 1) {
        assert.ok(
          reqHas(row().req, ask.stop, ask.dir, stopsOf(resumed.w, line).length),
          'the fifth lay erased the accepted request while the rider was still at the fourth head',
        );
      }
      // The normal dwell can outlast the freight hold. Ask again in a separate run, one tick before the stub moves.
      for (const take of ['rail.depotTake', 'rail.depotRailTake'] as const) {
        while (act(s, 'a', take, { leg: wall }) > 0) assert.ok(act(s, 'a', 'rail.legStock', { leg: wall }) > 0);
      }
      const start = legRow(s.w, wall).start;
      assert.ok(start >= 0);
      advance(s, start + LEG_TUNE.layTicks - 1 - s.t);
      assert.equal(train(s.w, slot).at, stops.length - 1);
      assert.equal(act(s, 'a', 'rail.call', { id, dir: ask.dir, train: slot }), 1);
      advance(s, 1);
      assert.equal(legRow(s.w, wall).laid, 5);
      for (let i = 0; train(s.w, slot).phase !== TRAIN_PHASE.STAND || train(s.w, slot).at !== ask.stop; i++) {
        assert.ok(i < 8000, 'the same train serves the requested homeward halt');
        assert.ok(reqHas(train(s.w, slot).req, ask.stop, ask.dir, stopsOf(s.w, line).length));
        advance(s, 1);
      }
      assert.equal(train(s.w, slot).track, 1);
      return;
    }
    advance(s, 1);
  }
  assert.fail('Kit 6 never stood at the fourth head');
});
