import test from 'node:test';
import assert from 'node:assert/strict';
import { LEG_TUNE, RAIL_GATES, RAIL_LEGS } from '../../src/sim/railway-route.ts';
import { legsLaid, legRow, routeRow, STOCKED_LEGS } from '../../src/sim/railway-queries-route.ts';
import { stopsOf } from '../../src/sim/railway-queries.ts';
import { RAIL_HALTS, RAIL_LINES, trainPassesBy } from '../../src/sim/railway-lines.ts';
import { fleetOf, TRAIN_PHASE, reqHas, trainRequestable } from '../../src/sim/railway-train.ts';
import { LINE_SLOTS } from '../../src/sim/railway-trains.ts';
import { town, train, trains, yard } from '../../src/sim/railway-rows.ts';
import { freightAboard } from '../../src/sim/railway-queries-trade.ts';
import { checkTrade } from '../../src/sim/railway-check-trade.ts';
import { railAwayCredit } from '../../src/sim/railway-away.ts';
import { railResume } from '../../src/sim/railway-sys-away.ts';
import { TRADE } from '../../src/sim/railway-trade-layout.ts';
import { Route, Yard, YardClock } from '../../src/sim/railway-components.ts';
import { laySection, legStagesOn } from '../../src/sim/railway-seed-legs.ts';
import { legRailheadHold } from '../../src/sim/railway-sys-route-kit.ts';
import { account, act, advance, apply, buildSeedWorld, invariant, unaudited } from './rail.ts';
import { routeRulesShard } from './railway-route-rules.ts';

export function leg5RulesShard(shard: 0 | 1 | 2 | 3) {
  if (shard === 3) {
    caveRelayTest();
    return;
  }
  if (shard === 1) {
    routeRulesShard(4);
    return;
  }
  if (shard === 2) {
    test('outward yards keep their agreed kit timings after a pause', async (t) => {
      assert.deepEqual(
        TRADE.yards.filter((y) => 'dir' in y).map((y) => y.goods),
        ['stone', 'steel', 'salt', 'copper'],
      );
      const stages = {
        stone: ['gorge-open', 0],
        steel: ['incline-open', 1],
        salt: ['port-reached', 5],
        copper: ['wall-closed', 6],
      } as const;
      for (const [index, row] of TRADE.yards.entries()) {
        if (!('dir' in row) || row.dir !== 1) continue;
        await t.test(row.goods, (t) => {
          const [stage, leg] = stages[row.goods];
          function deadline(seed: ReturnType<typeof buildSeedWorld>, suppress: boolean) {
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
            if (leg === 6) {
              const untilRack = (k: number) => {
                const start = room.t;
                while (legRow(room.w, k).rackRails < 6 || legRow(room.w, k).rackLogs < 6) {
                  assert.ok(room.t < start + 8000);
                  step(room, 1);
                }
                return room.t;
              };
              const notch = untilRack(6);
              step(room, 900);
              assert.equal(act(room, 'a', 'rail.gate', { id: 4 }), 1);
              laySection(room, 6, step);
              const causeway = untilRack(7);
              return [notch, causeway];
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
          const compare = (seed: ReturnType<typeof buildSeedWorld>, label: string) => {
            const withStock = deadline(seed, false);
            const withoutStock = deadline(seed, true);
            t.diagnostic(`${label}: kit ticks ${withStock} with stock, ${withoutStock} without`);
            if (row.goods === 'salt') assert.deepEqual([withStock, withoutStock], [1391, 1285]);
            else assert.deepEqual(withStock, withoutStock, 'outward freight changed the next section kit deadline');
          };
          compare(buildSeedWorld(stage), stage);
          if (leg === 6) {
            for (const pause of ['gorge-reached', 'canopy-reached'] as const) {
              const room = unaudited(buildSeedWorld(pause));
              advance(room, 900);
              compare(legStagesOn(room, pause, 'wall-closed'), pause);
            }
          }
        });
      }
    });
    return;
  }

  test('the world check refuses a completed Wall with its deep-span barrier still shut', () => {
    const { w } = unaudited(buildSeedWorld('wall-closed'));
    const gate = RAIL_GATES.findIndex((g) => g.id === 'deep-span');
    assert.equal(legRow(w, 5).laid, RAIL_LEGS[5]!.sections.length);
    assert.ok(routeRow(w).gates & (1 << gate));
    assert.equal(invariant(w), null);
    w.mut(Route, w.single(Route))!.gates &= ~(1 << gate);
    assert.equal(invariant(w), 'railway: laid section behind closed gate');
  });

  test('Saltpan service delivers the full second Wall kit after a pause at Port Quay', () => {
    const room = unaudited(buildSeedWorld('port-reached'));
    advance(room, 900);
    const resumed = room.t;
    laySection(room, 5);
    // The automatic salt stop adds 106 ticks to the 1,288-tick kit run.
    advance(room, resumed + 1394 - room.t);
    const rack = legRow(room.w, 5);
    assert.deepEqual([rack.rackLogs, rack.rackRails], [20, 20]);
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
}

function caveRelayTest() {
  test('cave trains relay six Wall kits through the prefix of open halts', (t) => {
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
        // The earlier Canopy barrier already used the seeds. Exercise the op on this deliberately invalid world.
        const a = account(withoutSeeds.w, 'a')!;
        const action = { op: 'rail.gate', id, epoch: a.epoch, request: a.request + 1 };
        assert.equal(apply(withoutSeeds.w, 'a', action, withoutSeeds.t).accepted, 0);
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
        const joined = unaudited(port);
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
        for (const gate of [4, 5, null]) {
          const cw = joined.w;
          const initial = town(cw, 3).copper;
          if (gate === 4) assert.equal(initial, 0);
          const start = joined.t;
          let verifiedSleep = false;
          while (town(cw, 3).copper < initial + 16) {
            assert.ok(joined.t < start + 24000, 'sixteen automatic copper arrive');
            advance(joined, 1);
            if (gate === 4 && !verifiedSleep && yard(cw, 5).stock === 0 && yard(cw, 5).made === 8) {
              verifiedSleep = true;
              const asleep = unaudited(joined);
              const frozen = trains(asleep.w).map((r) => ({ ...r }));
              const wake = () => railResume(asleep.w, 36000, 999, asleep.t, railAwayCredit(36000));
              wake();
              assert.deepEqual(trains(asleep.w), frozen);
              assert.equal(town(asleep.w, 3).copper, 0);
              assert.equal(yard(asleep.w, 5).stock, 8);
              assert.equal(yard(asleep.w, 5).made, 16);
              const hash = asleep.w.hash();
              wake();
              assert.equal(asleep.w.hash(), hash);
            }
          }
          const route = gate === null ? 'open route' : `gate ${gate} shut`;
          t.diagnostic(`${route}: ${initial} to ${town(cw, 3).copper} copper in ${joined.t - start} ticks`);
          if (gate !== null) assert.equal(routeRow(cw).gates & (1 << gate), 0);
          assert.equal(yard(cw, 5).made, yard(cw, 5).stock + freightAboard(cw, 5) + town(cw, 3).copper);
          checkTrade(cw, joined.t);
          if (gate === 4) {
            assert.ok(verifiedSleep);
            assert.equal(act(joined, 'a', 'rail.gate', { id: gate }), 1);
            laySection(joined, 6);
          } else if (gate === 5) {
            assert.equal(act(joined, 'a', 'rail.grant', { id: 3 }), 1);
            assert.equal(act(joined, 'a', 'rail.gate', { id: gate }), 1);
            laySection(joined, 7);
          }
        }
        continue;
      }
      laySection(port, k);
    }
    assert.ok(routeRow(port.w).gates & (1 << id));
  });
}
