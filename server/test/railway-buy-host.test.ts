// B1's real r:edit boundary: two players, recorded refusals, persisted spending and a mid-build restart.
import test from 'node:test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createStore } from '../src/store.ts';
import { createRailwayWorldHost } from '../src/host/world-host.ts';
import { createRailwayMirror } from '../../src/world/railway-replicate.ts';
import { townPlotBoard } from '../../src/place/town-plan.ts';
import { RING_HANGOUT, RING_HANGOUT_2, RING_HANGOUT_2_BOARD, ringAt } from '../../src/sim/railway-ring-layout.ts';
import { Till, Town, Yard } from '../../src/sim/railway-components.ts';
import {
  CANOPY_BOARD,
  CANOPY_BOARD_2,
  GORGE_BOARD,
  GORGE_BOARD_2,
  QUAY_BOARD,
  QUAY_BOARD_2,
} from '../../src/sim/railway-route.ts';
import { WebSocket, createService, loadConfig } from './helpers/accounts.ts';
import { setTune } from '../../src/sim/tune.ts';
import { railwayRoomId, RAILWAY_PLAY_NS } from '../../src/world/railway-namespace.ts';
import { railwayCheck } from '../../src/sim/railway-check.ts';
import { buildSeedWorld, type SeedStage } from '../../src/sim/railway-seeds.ts';
import { account, plot, rocks, till, town, trains } from '../../src/sim/railway-rows.ts';
import { RAIL_ROCKS } from '../../src/sim/railway-works-layout.ts';
import { HALT_YARDS } from '../../src/sim/railway-yard-layout.ts';
import { plotBuilt, plotsStaked, tillRate } from '../../src/sim/railway-queries-trade.ts';
import { TRADE, TRADE_PCT } from '../../src/sim/railway-trade-layout.ts';
import { townHas, townRead } from '../../src/sim/town-facts.ts';
import { RAIL_PREDICTED } from '../../src/world/railway-predict.ts';
import { intentOf, railwayActs } from '../../src/adapters/railway-intents.ts';
import { fixture as adapterFixture } from './helpers/rail-tune.ts';

let port: ReturnType<typeof buildSeedWorld> | undefined;
const portSeed = () => (port ??= buildSeedWorld('port-reached'));

type Obj = Record<string, unknown>;
test('the Quay crane purchase survives client intent validation', () => {
  const buy = { op: 'rail.buy', id: 65, kind: 16 };
  assert.deepEqual(intentOf(buy), buy);
});

test('the Quay crane board submits its purchase', () => {
  const queued: Obj[] = [];
  const acts = railwayActs(
    (intent) => {
      queued.push(intent);
      return true;
    },
    () => portSeed().w,
  );
  assert.equal(acts.buy(65, 16), true);
  assert.equal(acts.buy(49, 17), true);
  const seesaw = { op: 'rail.buy', id: 49, kind: 17 };
  assert.deepEqual(intentOf(seesaw), seesaw);
  assert.deepEqual(queued, [{ op: 'rail.buy', id: 65, kind: 16 }, seesaw]);
});

async function fixture(stage: SeedStage) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'boogle-buy-'));
  const store = createStore({ dataDir: dir, maxRooms: 2 });
  await store.init();
  let now = 1800000000000;
  const sent: Obj[] = [];
  const create = () => {
    const h = createRailwayWorldHost({
      roomId: railwayRoomId('buy'),
      store,
      tick: false,
      now: () => now,
      pidOf: (sid) => sid,
      saveMs: 1000000000,
    });
    h.onSend((m) => sent.push(m));
    return h;
  };
  let h = create();
  const mirrors = new Map<string, ReturnType<typeof createRailwayMirror>>();
  const connect = (sid: string) => {
    const mirror = createRailwayMirror();
    mirrors.set(sid, mirror);
    h.replication.addClient(sid);
    return mirror;
  };
  await h.whenReady();
  const seed = stage === 'port-reached' ? portSeed() : buildSeedWorld(stage);
  const step = async (n: number) => {
    for (let k = 0; k < n; k++) {
      now += 100;
      h.step(0.1);
      h.replication.commit(h.sync.roomStep());
      h.replication.flush(h.sync.roomStep(), (sid, _p, json) => {
        const packet = JSON.parse(json);
        sent.push({ ...packet, to: sid });
        assert.ok(mirrors.get(sid)!.mirror.apply(packet, 0));
      });
    }
    await h.sync.whenDurable();
  };
  await step(seed.t);
  h.rules.railway.world().load(JSON.parse(JSON.stringify(seed.w.snapshot())), railwayCheck);
  h.rules.railway.touchAll();
  const sessions = new Map<string, { epoch: number; request: number }>();
  const open = (sid: string) => {
    h.deliver({ t: 'r:open' }, sid);
    const session = sent.findLast((m) => m.t === 'r:session' && m.to === sid)!;
    assert.ok(session);
    sessions.set(sid, { epoch: Number(session.epoch), request: Number(session.next) - 1 });
  };
  connect('alice');
  connect('bob');
  open('alice');
  open('bob');
  return {
    get h() {
      return h;
    },
    get w() {
      return h.rules.railway.world();
    },
    sent,
    step,
    connect,
    mirrors,
    send(fields: Obj, sid = 'alice', at?: number[]) {
      const s = sessions.get(sid) ?? { epoch: 1, request: 0 };
      const board = townPlotBoard(fields.id === 1 || fields.id === 2 ? fields.id : 0);
      const e = {
        op: 'rail.buy',
        ...fields,
        epoch: s.epoch,
        request: ++s.request,
        at: at ?? [Math.round((board.x + 1000) * 100), 1800, Math.round(board.z * 100)],
        ms: 100,
      };
      h.deliver({ t: 'r:edit', e }, sid);
      return { e, result: h.rules.railway.outcome(sid, s.epoch, s.request) };
    },
    async restart() {
      await h.close({ save: true });
      h = create();
      await h.whenReady();
      for (const sid of mirrors.keys()) connect(sid);
      open('alice');
      open('bob');
    },
    async close() {
      await h.close({ save: false });
      await fs.rm(dir, { recursive: true, force: true });
    },
  };
}

test('an idle Quay room saves and reloads on both sides of the second plot stake', { timeout: 300000 }, async () => {
  const f = await fixture('port-reached');
  try {
    const at = [QUAY_BOARD.x, QUAY_BOARD.y, QUAY_BOARD.z].map((v) => Math.round(v * 100));
    assert.equal(f.send({ id: 64, kind: 12 }, 'alice', at).result?.status, 'accepted');
    for (const [ticks, salt, offers] of [[1090, 8, []], [2942, 16, [1]]] as const) {
      await f.step(ticks);
      assert.equal(town(f.w, 4).salt, salt);
      assert.deepEqual(plotsStaked(f.w, 4), offers);
      railwayCheck(f.w, f.h.sync.world.tick);
      await f.restart();
      assert.equal(town(f.w, 4).salt, salt);
      assert.deepEqual(plotsStaked(f.w, 4), offers);
      railwayCheck(f.w, f.h.sync.world.tick);
    }
  } finally {
    await f.close();
  }
});

test('buy host: malformed ids and a player with no railway session cannot spend', async () => {
  const f = await fixture('house-ready');
  try {
    const balance = f.w.mut(Till, f.w.single(Till))!;
    balance.boogles += 5000;
    balance.landed += 5000;
    const before = { ...till(f.w) };
    assert.equal(f.send({ id: 2 }).result?.status, 'rejected', 'even a funded board cannot sell an unstaked plot');
    for (const id of [undefined, null, '0', {}, [], -1, 0.5, 4, 16, 999999])
      assert.equal(f.send({ id, kind: 1 }).result?.status, 'rejected', String(id));
    f.connect('no-session');
    assert.equal(f.send({ id: 0, kind: 1 }, 'no-session').result?.status, 'snapshot-required');
    await f.step(1);
    assert.ok(
      f.sent.some((m) => m.to === 'no-session' && JSON.stringify(m).includes('session')),
      'session refusal on the wire',
    );
    assert.deepEqual(till(f.w), before);
    assert.equal(plot(f.w, 0).at, -1);
    assert.equal(RAIL_PREDICTED.has('rail.buy'), false);
    assert.deepEqual(intentOf({ op: 'rail.buy', id: 0 }), { op: 'rail.buy', id: 0 });
    assert.equal(intentOf({ op: 'rail.buy', id: 4 }), null);
    const queued: Obj[] = [];
    const acts = railwayActs(
      (intent) => {
        queued.push(intent);
        return true;
      },
      () => f.w,
    );
    assert.equal(acts.buy(0), true);
    assert.equal(acts.buy(3, 5), true);
    assert.equal(acts.buy(4), false);
    assert.deepEqual(queued, [
      { op: 'rail.buy', id: 0 },
      { op: 'rail.buy', id: 3, kind: 5 },
    ]);
  } finally {
    await f.close();
  }
});

test('buy host: two r:edits in one tick and a replay spend once; save and reload before completion', async () => {
  const f = await fixture('house-ready');
  try {
    assert.equal(f.h.rules.railTune.get('railPricePct'), 50);
    const tick = f.h.sync.world.tick,
      before = till(f.w).boogles;
    const first = f.send({ id: 0, kind: 1 });
    assert.equal(first.result?.status, 'accepted');
    assert.equal(f.send({ id: 0, kind: 2 }, 'bob').result?.status, 'rejected');
    f.h.deliver({ t: 'r:edit', e: first.e }, 'alice');
    assert.equal(f.send({ id: 0, kind: 1 }).result?.status, 'rejected', 'already bought');
    assert.equal(f.h.sync.world.tick, tick);
    assert.equal(till(f.w).spent, 150);
    assert.equal(till(f.w).boogles, before - 150);
    const bought = { ...plot(f.w, 0) };
    assert.equal(bought.at, tick);
    assert.equal(bought.kind, 1);
    assert.equal(plotBuilt(f.w, 0, tick), false);
    await f.step(40);
    for (const mirror of f.mirrors.values()) {
      assert.deepEqual(plot(mirror.world(), 0), bought, 'both players see the same bought plot');
      assert.equal(till(mirror.world()).spent, 150);
    }
    await f.restart();
    assert.equal(f.send({ id: 0, kind: 1 }).result?.status, 'rejected', 'reopened session cannot repurchase');
    const since = f.sent.length;
    f.h.deliver({ t: 'r:edit', e: first.e }, 'alice');
    await f.step(1);
    assert.ok(
      f.sent
        .slice(since)
        .some(
          (packet) =>
            packet.to === 'alice' &&
            Array.isArray(packet.rej) &&
            packet.rej.some(
              (row) =>
                Array.isArray(row) && row[0] === first.e.epoch && row[1] === first.e.request && row[2] === 'session',
            ),
        ),
      'old purchase epoch receives a session refusal',
    );
    assert.deepEqual(plot(f.w, 0), bought);
    assert.equal(till(f.w).spent, 150);
    assert.ok(f.h.sync.world.tick < tick + TRADE.buildTicks, 'restart while still building');
    await f.step(tick + TRADE.buildTicks - 1 - f.h.sync.world.tick);
    assert.equal(townHas(townRead(f.w, f.h.sync.world.tick), 'town'), false);
    assert.equal(tillRate(f.w, TRADE_PCT, f.h.sync.world.tick), 28);
    await f.step(1);
    assert.equal(townHas(townRead(f.w, f.h.sync.world.tick), 'town'), true);
    assert.equal(tillRate(f.w, TRADE_PCT, f.h.sync.world.tick), 42);
    assert.equal(till(f.w).spent, 150);
    railwayCheck(f.w, f.h.sync.world.tick);
  } finally {
    await f.close();
  }
});

test('buy host: two players race different plots in one tick with money for one; spent once', async () => {
  const f = await fixture('house-ready');
  try {
    const w = f.w,
      b = w.mut(Till, w.single(Till))!,
      extra = 450 - b.boogles;
    b.boogles += extra;
    b.landed += extra;
    const tick = f.h.sync.world.tick;
    assert.equal(f.send({ id: 1 }, 'alice').result?.status, 'accepted');
    assert.equal(f.send({ id: 0, kind: 2 }, 'bob').result?.status, 'rejected');
    assert.equal(f.h.sync.world.tick, tick, 'one tick');
    assert.deepEqual([till(f.w).boogles, till(f.w).spent, plot(f.w, 0).at, plot(f.w, 1).paid], [50, 400, -1, 400]);
    await f.step(5);
    railwayCheck(f.w, f.h.sync.world.tick);
  } finally {
    await f.close();
  }
});

for (const [slot, first, signal, stage, board] of [
  [32, 8, 8, 'gorge-reached', GORGE_BOARD],
  [48, 10, 11, 'canopy-reached', CANOPY_BOARD],
  [48, 10, 11, 'wall-closed', CANOPY_BOARD],
  [64, 12, 12, 'port-reached', QUAY_BOARD],
] as const)
  for (const kind of [first, first + 1])
    test(`outer town r:edit persists kind ${kind} at ${stage}`, async () => {
      const f = await fixture(stage);
      try {
        const at = [board.x, board.y, board.z].map((n) => Math.round(n * 100));
        const before = till(f.w).boogles;
        assert.equal(f.send({ id: slot, kind }).result?.status, 'rejected');
        const standing = kind === first;
        const buyerAt = standing ? at : [at[0]!, at[1]! + 305, at[2]!];
        assert.equal(
          f.send({ id: slot, kind }, 'alice', buyerAt).result?.status,
          'accepted',
          standing ? 'standing at the board' : 'jump inside the prompt',
        );
        assert.equal(f.send({ id: slot, kind: 2 * first + 1 - kind }, 'bob', at).result?.status, 'rejected');
        assert.equal(till(f.w).boogles, before - 150);
        await f.step(TRADE.buildTicks);
        await f.restart();
        assert.equal(plot(f.w, slot).kind, kind);
        assert.equal(f.h.hasSignalHouse(slot), kind === signal);
        if (slot === 64 || stage === 'wall-closed') {
          const id = slot + 1;
          const goods = slot === 48 ? 'copper' : 'salt';
          const board = slot === 48 ? CANOPY_BOARD_2 : QUAY_BOARD_2;
          const q = f.w.mut(Town, f.w.lookup(Town, slot / 16)!)!;
          const stock = f.w.mut(Yard, f.w.lookup(Yard, slot === 48 ? 5 : 4)!)!;
          const spare = [board.x, board.y, board.z].map((v) => Math.round(v * 100));
          const purse = f.w.mut(Till, f.w.single(Till))!;
          const offer = slot === 48 ? (kind === 10 ? 11 : 17) : kind === 13 ? 12 : 16;
          purse.poured = 0;
          purse.landed = 300 + purse.spent;
          purse.boogles = 300;
          stock.made += 15 - q[goods];
          q[goods] = 15;
          assert.equal(f.send({ id, kind: offer }, 'alice', spare).result?.status, 'rejected');
          q[goods]++;
          stock.made++;
          purse.boogles--;
          purse.landed--;
          assert.equal(f.send({ id, kind: offer }, 'alice', spare).result?.status, 'rejected');
          purse.boogles++;
          purse.poured++;
          assert.equal(f.send({ id, kind: offer }, 'alice', at).result?.status, 'rejected');
          assert.equal(f.send({ id, kind }, 'alice', spare).result?.status, 'rejected');
          assert.equal(f.send({ id, kind: offer }, 'alice', spare).result?.status, 'accepted');
          assert.equal(f.send({ id, kind: offer }, 'bob', spare).result?.status, 'rejected');
          assert.equal(till(f.w).boogles, 0);
          assert.equal(plot(f.w, id).paid, 300);
          const built = plot(f.w, id).at + TRADE.buildTicks;
          assert.equal(tillRate(f.w, TRADE_PCT, built) - tillRate(f.w, TRADE_PCT, built - 1), 34);
          await f.step(TRADE.buildTicks);
          await f.restart();
          assert.equal(plot(f.w, id).kind, offer);
          assert.equal(f.h.hasSignalHouse(id), offer === signal);
        }
        if (slot === 32 && kind === 9) {
          const p = GORGE_BOARD_2;
          const spare = [p.x, p.y, p.z].map((v) => Math.round(v * 100));
          const g = f.w.mut(Town, f.w.lookup(Town, 2)!)!;
          f.w.mut(Yard, f.w.lookup(Yard, 3)!)!.made += 16 - g.steel;
          g.steel = 16;
          const purse = f.w.mut(Till, f.w.single(Till))!;
          purse.poured += 300;
          purse.boogles += 300;
          assert.equal(f.send({ id: 33, kind: 8 }, 'alice', [spare[0]!, -50, spare[2]!]).result?.status, 'rejected');
          assert.equal(f.send({ id: 33, kind: 8 }, 'alice', spare).result?.status, 'accepted');
          assert.equal(f.h.hasSignalHouse(33), false);
          await f.step(TRADE.buildTicks);
          await f.restart();
          assert.equal(f.h.hasSignalHouse(33), true);
        }
      } finally {
        await f.close();
      }
    });

// Keep this with the outer-town cases so the audited port-reached seed is shared within this test process.
test('Quay refuses 149 and races Canopy for the last 150 through the room adapters', async (t) => {
  const f = await adapterFixture(t);
  const seed = portSeed();
  const world = () => f.host.rules.railway.world();
  while (f.host.sync.world.tick < seed.t) f.host.step(0.1);
  await f.host.sync.whenDurable();
  world().load(structuredClone(seed.w.snapshot()), railwayCheck);
  const box = world().mut(Till, world().single(Till))!;
  box.landed += 149 - box.boogles;
  box.boogles = 149;
  f.host.rules.railway.touchAll();
  const quay = f.join('alice', false, () => QUAY_BOARD);
  const canopy = f.join('bob', false, () => CANOPY_BOARD);
  f.run(5);
  assert.ok(quay.adapter.buy(64, 12));
  f.run(1);
  assert.equal(plot(world(), 64).at, -1);
  assert.equal(till(world()).boogles, 149);
  const funded = world().mut(Till, world().single(Till))!;
  funded.boogles++;
  funded.landed++;
  assert.ok(quay.adapter.buy(64, 12));
  assert.ok(canopy.adapter.buy(48, 11));
  f.run(1);
  assert.equal(plot(world(), 64).kind, 12);
  assert.equal(plot(world(), 48).at, -1);
  assert.equal(till(world()).boogles, 0);
  const hash = world().hash();
  await f.restart();
  assert.equal(f.host.status().badSave, false);
  assert.equal(world().hash(), hash);
  const late = f.join('late', false, () => QUAY_BOARD);
  f.run(5);
  assert.equal(plot(late.adapter.read.world(), 64).kind, 12);
});

test('an empty railway keeps town progress and same-account cargo across a process restart', async (t) => {
  const seed = portSeed();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'boogle-keeps-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  await fs.writeFile(path.join(dir, 'fixture.json'), JSON.stringify({ t: seed.t, snapshot: seed.w.snapshot() }));
  const run = async (phase: string) => {
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [fileURLToPath(new URL('./fixtures/room-keeps.ts', import.meta.url)), dir, phase],
      { timeout: 30000 },
    );
    return JSON.parse(stdout.trim());
  };
  const before = await run('leave');
  assert.deepEqual(await run('return'), before);
});

for (const kind of [6, 7]) {
  test(`Ring plot: racing r:edits persist kind ${kind} and debit the shared till once`, async (t) => {
    const f = await fixture('ring-joined');
    try {
      const board = (pick: number) => {
        const p = ringAt(RING_HANGOUT.u + (pick === 6 ? -120 : 120), RING_HANGOUT.lat + 400);
        return [p.x, RING_HANGOUT.floor, p.z];
      };
      const at = board(kind);
      if (kind === 6) {
        await t.test('Quarry stone keeps its giver through queued, aboard and landed host restarts', async () => {
          const rock = rocks(f.w).find((r) => r.left >= 2)!;
          const seam = RAIL_ROCKS[rock.slot]!;
          const bin = HALT_YARDS[2]!;
          const bay = [bin.x, 0, bin.z];
          const put = { op: 'rail.haltPut', yard: 2, kind: 1 };
          const take = { ...put, op: 'rail.haltTake' };
          assert.equal(f.send({ op: 'rail.mine', id: rock.slot }, 'alice', [seam.x, 0, seam.z]).result?.accepted, 2);
          assert.equal(f.send(put, 'alice', at).result?.status, 'rejected');
          assert.equal(f.send(put, 'alice', bay).result?.accepted, 2);
          assert.equal(f.send(take, 'bob', at).result?.status, 'rejected');
          await f.restart();
          assert.equal(account(f.w, 'alice')!.quarryStoneGift, 2);
          const until = async (done: () => boolean) => {
            for (let i = 0; i < 6000 && !done(); i++) await f.step(1);
            assert.ok(done());
          };
          const manifest = () => trains(f.w).find((r) => r.stoneGivers)?.stoneGivers;
          await until(() => Boolean(manifest()));
          const aboard = manifest();
          await f.restart();
          assert.equal(manifest(), aboard);
          const late = f.connect('visitor');
          await f.step(1);
          assert.ok(trains(late.world()).some((r) => r.stoneGivers === aboard));
          await until(() => town(f.w, 1).giftStone === 2);
          await f.restart();
          await f.step(1);
          assert.equal(town(f.w, 1).giftStone, 2);
          assert.equal(account(f.w, 'alice')!.workThanks & 64, 64);
          assert.equal(account(f.w, 'bob')!.workThanks & 64, 0);
          assert.equal(manifest(), undefined);
        });
      }
      const before = { ...till(f.w) };
      assert.equal(f.send({ id: 16, kind }).result?.status, 'rejected', 'Home board');
      for (const invalid of [0, 1, 2, 3, 4, 5]) {
        assert.equal(f.send({ id: 16, kind: invalid }, 'alice', at).result?.status, 'rejected');
      }
      setTune(f.h.rules.railTune.tune, 'railPricePct', 1000);
      assert.equal(f.send({ id: 16, kind }, 'alice', at).result?.status, 'rejected', 'insufficient balance');
      assert.deepEqual({ ...till(f.w) }, before);
      setTune(f.h.rules.railTune.tune, 'railPricePct', 50);
      assert.equal(f.send({ id: 16, kind }, 'alice', at).result?.status, 'accepted');
      assert.equal(f.send({ id: 16, kind: 13 - kind }, 'bob', board(13 - kind)).result?.status, 'rejected');
      const box = till(f.w);
      const bought = { ...plot(f.w, 16) };
      assert.deepEqual(
        [bought.kind, bought.paid, box.boogles, box.spent],
        [kind, 150, before.boogles - 150, before.spent + 150],
      );
      await f.step(1);
      for (const mirror of f.mirrors.values()) assert.deepEqual(plot(mirror.world(), 16), bought);
      await f.restart();
      assert.deepEqual(plot(f.w, 16), bought);
      assert.equal(f.h.hasSignalHouse(), false, 'unfinished purchase');
      await f.step(TRADE.buildTicks);
      assert.equal(f.h.hasSignalHouse(), kind === 7, 'completed purchase');
      await f.restart();
      assert.deepEqual(plot(f.w, 16), bought, 'completed building survives restart');
      assert.equal(f.h.hasSignalHouse(), kind === 7);
      const spare = [RING_HANGOUT_2_BOARD.x, RING_HANGOUT_2.floor, RING_HANGOUT_2_BOARD.z];
      const other = kind === 6 ? 7 : 14;
      assert.equal(f.send({ id: 17, kind: other }, 'alice', spare).result?.status, 'rejected');
      if (kind === 6) {
        await t.test(
          "buy host: a hub town's plot buys from the one strongbox at its own board; its stakes read only its own deliveries",
          () => {
            const balance = till(f.w).boogles;
            const ringStone = town(f.w, 1).stone;
            const home = f.w.mut(Town, f.w.lookup(Town, 0)!)!;
            const homeStone = home.stone;
            home.stone += 16;
            f.w.mut(Yard, f.w.lookup(Yard, 1)!)!.made += 16;
            assert.equal(town(f.w, 0).stone, homeStone + 16);
            assert.equal(town(f.w, 1).stone, ringStone);
            assert.equal(f.send({ id: 17, kind: other }, 'alice', spare).result?.status, 'rejected');
            assert.equal(plot(f.w, 17).at, -1);
            assert.equal(till(f.w).boogles, balance);
          },
        );
      }
      const ring = f.w.mut(Town, f.w.lookup(Town, 1)!)!;
      f.w.mut(Yard, f.w.lookup(Yard, 2)!)!.made += 16 - ring.stone;
      ring.stone = 16;
      assert.equal(f.send({ id: 17, kind: other }, 'alice', at).result?.status, 'rejected');
      // Isolate the board race from how many fares have arrived by the ring-joined seed.
      const purse = f.w.mut(Till, f.w.single(Till))!;
      const shortfall = Math.max(0, 300 - purse.boogles);
      purse.boogles += shortfall;
      purse.landed += shortfall;
      const available = f.w.snapshot();
      assert.equal(f.send({ id: 17, kind: other }, 'alice', spare).result?.status, 'accepted');
      const competingKind = other === 14 ? 6 : 14;
      assert.equal(f.send({ id: 17, kind: competingKind }, 'bob', spare).result?.status, 'rejected');
      assert.equal(plot(f.w, 17).paid, 300);
      await f.restart();
      assert.equal(plot(f.w, 17).kind, other);
      if (kind === 7) {
        f.w.load(available, railwayCheck);
        await f.restart();
        await t.test('the spare board is out of reach while gliding above the terrace', () => {
          const overhead = [spare[0]!, RING_HANGOUT_2.floor + 1000, spare[2]!];
          assert.equal(f.send({ id: 17, kind: other }, 'alice', overhead).result?.status, 'rejected');
        });
        await t.test('the spare board accepts a hold finishing inside its 3.2 m prompt during a jump', () => {
          const jumping = [spare[0]! + 50, RING_HANGOUT_2.floor + 305, spare[2]!];
          assert.equal(f.send({ id: 17, kind: other }, 'alice', jumping).result?.status, 'accepted');
        });
      }
    } finally {
      await f.close();
    }
  });
}

type Msg = Record<string, any>;
function message(ws: WebSocket, matches: (packet: Msg) => boolean) {
  return new Promise<Msg>((resolve) => {
    const receive = (event: MessageEvent) => {
      const packet = JSON.parse(String(event.data));
      if (matches(packet)) {
        ws.removeEventListener('message', receive);
        resolve(packet);
      }
    };
    ws.addEventListener('message', receive);
  });
}

for (const kind of [1, 2])
  test(`buy sockets: a real server records kind ${kind}, spends once for racing and replayed buys, and builds after a pause`, async (t) => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'boogle-buy-ws-'));
    const svc = createService(
      loadConfig(
        { DATA_DIR: dataDir, SERVER_ROOMS: '*', ROOM_PAUSE_MS: '300' },
        { log: () => {}, jumpBuild: 'any', reconnectGraceMs: 100, housekeepMs: 50 },
      ),
    );
    const port = await svc.listen(0);
    try {
      const r = await fetch(`http://127.0.0.1:${port}/jump`, {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
        body: JSON.stringify({ stage: 'house-ready', ns: RAILWAY_PLAY_NS }),
      });
      assert.equal(r.status, 200);
      const id = railwayRoomId(((await r.json()) as { room: string }).room);
      const connect = async (self: string) => {
        const ws = new WebSocket(
          `ws://127.0.0.1:${port}/room/${id}?self=${self}&pid=${self}pid&key=${self}pidkey0000000000&b=test`,
          ['boogle.1'],
        );
        await message(ws, (packet) => packet.t === 'welcome');
        await (svc.roomHost()!.room(id)!.world as ReturnType<typeof createRailwayWorldHost>).whenReady();
        const opened = message(ws, (packet) => packet.d?.t === 'r:session');
        ws.send(JSON.stringify({ t: 'm', d: { t: 'r:open' } }));
        const session = (await opened).d;
        let request = Number(session.next) - 1;
        const epoch = Number(session.epoch);
        const edit = (fields: Msg) => {
          const e = {
            op: 'rail.buy',
            at: [90460, 1800, 3520],
            ...fields,
            epoch,
            request: ++request,
            ms: 100 * request,
          };
          ws.send(JSON.stringify({ t: 'm', d: { t: 'r:edit', e } }));
          return e;
        };
        return {
          ws,
          ack: (request: number) => message(ws, (packet) => packet.d?.ack?.[0] === epoch && packet.d.ack[1] >= request),
          edit,
          pid: `${self}pid`,
          epoch,
          raw: (e: Msg) => ws.send(JSON.stringify({ t: 'm', d: { t: 'r:edit', e } })),
        };
      };
      const a = await connect('alice'),
        b = await connect('bob');
      const world = svc.roomHost()!.room(id)!.world as ReturnType<typeof createRailwayWorldHost>;
      await world.whenReady();
      const w = () => world.rules.railway.world();
      const status = (pid: string, epoch: number, request: number) =>
        world.rules.railway.outcome(pid, epoch, request)?.status;
      assert.equal(world.rules.railTune.get('railPricePct'), 50);
      const before = { ...till(w()) };
      assert.ok(before.boogles >= 150, 'house-ready holds the first price');
      // Malformed ids over the wire.
      const bad = [{ id: '0' }, { id: -1 }, { id: 0.5 }, { id: 16 }, { id: {} }, {}, { id: 1e300 }].map((f) =>
        a.edit({ ...f, kind }),
      );
      await a.ack(bad.at(-1)!.request);
      for (const e of bad) assert.equal(status(a.pid, e.epoch, e.request), 'rejected', JSON.stringify(e));
      assert.deepEqual({ ...till(w()) }, before);
      const far = a.edit({ id: 0, kind, at: [0, 1800, 0] });
      await a.ack(far.request);
      assert.equal(status(a.pid, far.epoch, far.request), 'rejected', 'real r:edit outside the board reach');
      assert.deepEqual({ ...till(w()) }, before, 'far buy spends nothing');
      assert.equal(plot(w(), 0).at, -1);
      // Alice and Bob press plot 1 back to back; Alice's buy is re-sent.
      const first = a.edit({ id: 0, kind });
      const rivalKind = kind === 1 ? 2 : 1;
      const rival = b.edit({ id: 0, kind: rivalKind });
      a.raw(first);
      await Promise.all([a.ack(first.request), b.ack(rival.request)]);
      assert.deepEqual([status(a.pid, first.epoch, first.request), status(b.pid, rival.epoch, rival.request)].sort(), [
        'accepted',
        'rejected',
      ]);
      assert.deepEqual([till(w()).spent, till(w()).boogles], [150, before.boogles - 150]);
      const bought = { ...plot(w(), 0) };
      assert.ok(bought.at >= 0 && bought.paid === 150);
      assert.equal(bought.kind, status(a.pid, first.epoch, first.request) === 'accepted' ? kind : rivalKind);
      t.diagnostic(`the accepted r:edit recorded kind ${bought.kind}`);
      // Everyone leaves while it builds; the room pauses, then the next join credits the time away.
      let notifyPaused!: () => void;
      const paused = new Promise<void>((resolve) => {
        notifyPaused = resolve;
      });
      const pause = world.pause.bind(world);
      t.mock.method(world, 'pause', () => {
        pause();
        notifyPaused();
      });
      a.ws.close();
      b.ws.close();
      await paused;
      assert.equal(world.paused(), true, 'paused while the house is building');
      assert.ok(world.sync.world.tick < bought.at + TRADE.buildTicks, 'still building at the pause');
      const c = await connect('alice');
      assert.equal(world.paused(), false);
      assert.deepEqual({ ...plot(w(), 0) }, bought, 'the credit leaves the purchase alone');
      assert.equal(till(w()).spent, 150);
      if (world.sync.world.tick < bought.at + TRADE.buildTicks)
        await message(c.ws, () => world.sync.world.tick >= bought.at + TRADE.buildTicks);
      assert.equal(townHas(townRead(w(), world.sync.world.tick), 'town'), true, 'the house counts once built');
      const balance = till(w());
      assert.equal(balance.boogles, balance.landed + balance.poured - balance.spent);
      railwayCheck(w(), world.sync.world.tick);
      c.ws.close();
    } finally {
      await svc.close();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

test('buy host: room price tuning reaches the buy rule', async () => {
  const f = await fixture('house-ready');
  try {
    setTune(f.h.rules.railTune.tune, 'railPricePct', 100);
    assert.equal(f.send({ id: 0, kind: 1 }).result?.status, 'rejected', '150 cannot buy at 100%');
    setTune(f.h.rules.railTune.tune, 'railPricePct', 25);
    assert.equal(f.send({ id: 0, kind: 1 }).result?.status, 'accepted');
    assert.equal(plot(f.w, 0).paid, 75);
    assert.equal(till(f.w).spent, 75);
  } finally {
    await f.close();
  }
});
