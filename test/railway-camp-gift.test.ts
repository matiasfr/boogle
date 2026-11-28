import assert from 'node:assert/strict';
import test from 'node:test';
import {
  account,
  act,
  advance,
  buildSeedWorld,
  cart,
  chopTo,
  leaveTimber,
  logs,
  qjob,
  rocks,
  rail,
  railResume,
  rails,
  unaudited,
  type Seed,
} from './helpers/rail.ts';
import { cartCycleTicks } from '../src/sim/railway-cart.ts';
import { campThanks } from '../src/sim/railway-queries-gift.ts';
import { railwayCheck } from '../src/sim/railway-check.ts';
import { haltYardStock } from '../src/sim/railway-queries-yard.ts';
import { railwayActionMarks } from '../src/adapters/railway-marks.ts';
import { firstContribution } from '../src/proto/playdata/first-contribution.ts';
import { binPut } from '../src/entities/railway/halt-yard-prompt.ts';

test('pressing each Camp bin with a mixed back transfers only its labelled material', () => {
  const base = unaudited(buildSeedWorld('q2-stocked'));
  chopTo(base, 'b', 8);
  assert.ok(act(base, 'b', 'rail.mine', { id: rocks(base.w).findIndex((r) => r.left > 0) }) > 0);
  assert.ok(act(base, 'b', 'rail.forgeTake') > 0 || account(base.w, 'b')!.rails > 0);
  for (const kind of [0, 1, 2] as const) {
    const s = unaudited(base);
    const back = () => {
      const a = account(s.w, 'b')!;
      return [a.carry, a.stone, a.rails];
    };
    const before = back();
    const adapter = {
      haltPut: (yard: number, material: number) => {
        assert.equal(act(s, 'b', 'rail.haltPut', { yard, kind: material }), before[kind]);
        return true;
      },
    };
    binPut(adapter, 1, kind, before, kind === 0).run();
    railwayCheck(s.w);
    assert.deepEqual(
      back(),
      before.map((n, i) => (i === kind ? 0 : n)),
    );
    assert.equal(haltYardStock(s.w, 1, kind), before[kind]);
    assert.deepEqual(campThanks(s.w, 1), kind === 0 ? ['b'] : []);
  }
});

test('the guest’s first accepted Camp gift stops their contribution clock', () => {
  const s = unaudited(buildSeedWorld('q2-stocked'));
  chopTo(s, 'b', 8);
  const intent = { op: 'rail.haltPut', yard: 1, kind: 0 } as const;
  const n = act(s, 'b', intent.op, intent);
  assert.equal(n, 8);
  railwayCheck(s.w);
  const clock = firstContribution();
  const [name, peer] = railwayActionMarks(intent, n, false)[0]!;
  const [, mine] = railwayActionMarks(intent, n, true)[0]!;
  assert.equal(clock(name, peer, 9000, 1000), undefined);
  assert.equal(clock(name, mine, 10000, 1000), 9000);
  assert.equal(clock(name, mine, 11000, 1000), undefined);
});

function offer(s: Seed, pid: string, n: number) {
  chopTo(s, pid, n);
  leaveTimber(s, pid, 1, n);
  railwayCheck(s.w);
}

function until(s: Seed, pred: () => boolean) {
  for (let t = 0; !pred(); t++) {
    assert.ok(t < 4500, 'cart reached its destination');
    advance(s, 1);
    railwayCheck(s.w);
  }
}

for (const [stage, job] of [
  ['hook-earned', 3],
  ['q4-done', 4],
] as const) {
  test(stage + ' keeps Camp timber ordinary while the works board asks for a gate', () => {
    const s = unaudited(buildSeedWorld(stage));
    offer(s, 'b', 8);
    assert.equal(account(s.w, 'b')!.campGift, 0);
    assert.equal(haltYardStock(s.w, 1, 0), 8);
    assert.deepEqual(campThanks(s.w, job), []);
  });
}

test('a full minted Q2 cart leaves both gifts queued, withdrawal keeps the earliest donor, and a stocked depot still receives a gift trip', () => {
  const s = unaudited(buildSeedWorld('q1-done'));
  until(s, () => cart(s.w).logs === 24);
  offer(s, 'a', 8);
  offer(s, 'b', 8);
  assert.deepEqual(campThanks(s.w, 1), ['a', 'b']);
  assert.equal(cart(s.w).giftGivers, '');
  assert.equal(act(s, 'b', 'rail.haltTake', { yard: 1, kind: 0 }), 8);
  railwayCheck(s.w);
  const remaining = haltYardStock(s.w, 1, 0);
  assert.equal(remaining, 8);
  assert.equal(account(s.w, 'a')!.campGift, 8);
  assert.equal(account(s.w, 'b')!.campGift, remaining - 8);
  until(s, () => cart(s.w).giftGivers.length > 0);
  assert.equal(cart(s.w).giftGivers.length, remaining * 2);
  assert.equal(rail(s.w).depot, 24);
  const copy = unaudited(s);
  until(s, () => qjob(s.w, 1).stock === remaining);
  until(copy, () => qjob(copy.w, 1).stock === remaining);
  assert.equal(copy.w.hash(), s.w.hash());
  assert.deepEqual(campThanks(s.w, 1), ['a']);
});

test('a hand feed racing an aboard gift pours only the shortage and returns excess to Camp', () => {
  const s = unaudited(buildSeedWorld('q2-stocked'));
  offer(s, 'a', 8);
  until(s, () => cart(s.w).giftGivers.length === 16);
  logs(s, 'b', 'Q2', 22);
  railwayCheck(s.w);
  until(s, () => haltYardStock(s.w, 1, 0) === 6);
  assert.equal(qjob(s.w, 1).stock, 24);
  assert.equal(account(s.w, 'a')!.campGift, 0);
  assert.deepEqual(campThanks(s.w, 1), ['a', 'b']);
});

test('with four left on the bill, withdrawing four spare logs keeps all four marked for their donor', () => {
  const s = unaudited(buildSeedWorld('q2-stocked'));
  logs(s, 'a', 'Q2', 20);
  offer(s, 'a', 8);
  assert.equal(account(s.w, 'a')!.campGift, 4);
  chopTo(s, 'b', 8);
  assert.equal(act(s, 'b', 'rail.drop', { kind: 0, n: 4, x: 100000, y: 2000, z: 3000 }), 4);
  assert.equal(act(s, 'b', 'rail.haltTake', { yard: 1, kind: 0 }), 4);
  railwayCheck(s.w);
  assert.equal(haltYardStock(s.w, 1, 0), 4);
  assert.equal(account(s.w, 'a')!.campGift, 4);
  until(s, () => qjob(s.w, 1).stock === 24);
  assert.deepEqual(campThanks(s.w, 1), ['a']);
});

test('a funded Q2 sends a stale gift home without crediting its donor on the Q3 board', () => {
  const s = unaudited(buildSeedWorld('q2-stocked'));
  offer(s, 'a', 8);
  until(s, () => cart(s.w).giftGivers.length === 16);
  logs(s, 'b', 'Q2', 24);
  railwayCheck(s.w);
  rails(s, 'b', 'Q2', 12);
  railwayCheck(s.w);
  const away = unaudited(s);
  railResume(away.w, 0, 1, away.t, cartCycleTicks(1));
  railwayCheck(away.w);
  assert.equal(haltYardStock(away.w, 1, 0), 8);
  assert.equal(account(away.w, 'a')!.campThanks, 0);
  until(s, () => haltYardStock(s.w, 1, 0) === 8);
  assert.equal(qjob(s.w, 2).stock, 0);
  assert.deepEqual(campThanks(s.w, 2), []);
  assert.equal(account(s.w, 'a')!.campThanks, 0);
});

for (const [stage, k] of [
  ['q2-stocked', 1],
  ['q3-stocked', 2],
  ['q4-stocked', 3],
  ['q5-stocked', 4],
] as const) {
  test(stage + ' credits the same donor and preserves the depot on an away trip', () => {
    const s = unaudited(buildSeedWorld(stage));
    const depot = rail(s.w).depot;
    offer(s, 'b', 8);
    const live = unaudited(s);
    railResume(s.w, 0, 1, s.t, cartCycleTicks(k));
    railwayCheck(s.w);
    until(live, () => qjob(live.w, k).stock === 8);
    for (const result of [s, live]) {
      assert.equal(qjob(result.w, k).stock, 8);
      assert.equal(rail(result.w).depot, depot);
      assert.deepEqual(campThanks(result.w, k), ['b']);
    }
  });
}
