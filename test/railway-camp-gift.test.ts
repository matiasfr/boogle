import assert from 'node:assert/strict';
import test from 'node:test';
import {
  account,
  act,
  advance,
  boiler,
  buildSeedWorld,
  cart,
  cartWants,
  chopTo,
  leaveTimber,
  logs,
  pilesWithIds,
  qjob,
  rocks,
  rail,
  railResume,
  railSupplyPulse,
  rails,
  unaudited,
  type Seed,
} from './helpers/rail.ts';
import { railGrowthMask, RECOVERY_MINUTES } from '../src/sim/railway-supply.ts';
import { railMaxDuration } from '../src/sim/railway-queries-line1.ts';
import { railAwayCredit } from '../src/sim/railway-away.ts';
import { CART_PHASE, cartCycleTicks } from '../src/sim/railway-cart.ts';
import { Cart, Forge, Rail } from '../src/sim/railway-components.ts';
import { campThanks } from '../src/sim/railway-queries-gift.ts';
import { railwayCheck } from '../src/sim/railway-check.ts';
import { haltYardStock } from '../src/sim/railway-queries-yard.ts';
import { railwayActionMarks } from '../src/adapters/railway-marks.ts';
import { firstContribution } from '../src/proto/playdata/first-contribution.ts';
import { binPut, campRackRows } from '../src/entities/railway/halt-yard-prompt.ts';

test('the Camp rack shows promised timber before passenger service', () => {
  const s = unaudited(buildSeedWorld('q2-stocked'));
  assert.deepEqual(campRackRows(s.w), []);
  offer(s, 'b', 8);
  assert.deepEqual(campRackRows(s.w), ['On the way', '8 logs queued']);
  until(s, () => cart(s.w).giftGivers.length > 0);
  assert.deepEqual(campRackRows(s.w), []);
});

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
  const base = unaudited(buildSeedWorld(stage));
  test(stage + ' keeps Camp timber ordinary while the works board asks for a gate', () => {
    const s = unaudited(base);
    offer(s, 'b', 8);
    assert.equal(account(s.w, 'b')!.campGift, 0);
    assert.equal(haltYardStock(s.w, 1, 0), 8);
    assert.deepEqual(campThanks(s.w, job), []);
  });
  if (stage === 'q4-done') {
    for (const phase of ['LOAD', 'OUT', 'FORGE', 'RUN'] as const)
      test(`one away cycle matches the Q5 cart's forge pickup from ${phase}`, () => {
        const s = unaudited(base);
        act(s, 'a', 'rail.seaSwitch');
        until(s, () => cart(s.w).phase === CART_PHASE[phase]);
        if (phase === 'FORGE' || phase === 'RUN') {
          // Leave one rail at the forge. Only a cart still there can pick it up.
          s.w.mut(Cart, s.w.single(Cart))!.rails--;
          s.w.mut(Rail, s.w.single(Rail))!.shelfOut--;
          s.w.mut(Forge, s.w.single(Forge))!.rack++;
          assert.equal(cartWants(s.w, job), 1);
        }
        const live = unaudited(s);
        const ticks = cartCycleTicks(job);
        advance(live, ticks);
        railResume(s.w, 0, 1, s.t, ticks);
        railwayCheck(s.w);
        assert.equal(rail(live.w).depotRails, phase === 'RUN' ? 23 : 24);
        assert.equal(rail(s.w).depotRails, rail(live.w).depotRails);
      });
  }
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

for (const gift of [true, false])
  test(
    gift
      ? 'an away return wakes the fitted boiler after a Q5 gift loses the race to a hand feed'
      : 'an away return wakes the fitted boiler after an ordinary Q5 shipment',
    (t) => {
      const s = unaudited(buildSeedWorld('q5-stocked'));
      if (gift) {
        offer(s, 'a', 8);
        until(s, () => cart(s.w).giftJob === 4);
      }
      logs(s, 'b', 'Q5', 24);
      for (let left = 24; left > 0;) {
        if (!account(s.w, 'b')!.rails) assert.ok(act(s, 'b', 'rail.depotRailTake') > 0);
        const n = act(s, 'b', 'rail.deposit', { station: 'Q5', kind: 2, n: left });
        assert.ok(n > 0);
        left -= n;
      }
      // A short absence finishes the funded lay without crediting a whole cart trip.
      advance(s, 300);
      railResume(s.w, railMaxDuration(s.w), 1, s.t, railAwayCredit(310));
      assert.equal(boiler(s.w).state, 'pedestal');
      assert.equal(act(s, 'a', 'rail.boilerTake', { revision: boiler(s.w).revision }), 1);
      assert.equal(act(s, 'a', 'rail.boilerFit', { revision: boiler(s.w).revision }), 1);
      const live = unaudited(s);
      until(live, () => rail(live.w).trains >= 0);
      advance(s, 300);
      assert.equal(rail(s.w).trains, -1);
      railResume(s.w, railMaxDuration(s.w), 2, s.t, railAwayCredit(2 * cartCycleTicks(4)));
      assert.equal(haltYardStock(s.w, 1, 0), gift ? 8 : 0);
      railwayCheck(s.w);
      assert.equal(rail(s.w).trains, s.t);
      assert.equal(rail(live.w).trains, live.t);
      t.diagnostic('Wake tick, away ' + s.t + ', live ' + live.t);
    },
  );

test('one cycle with a full minted cart leaves the next Camp gift on its second trip', () => {
  const s = unaudited(buildSeedWorld('q1-done'));
  until(s, () => cart(s.w).logs === 24);
  offer(s, 'b', 8);
  const live = unaudited(s);
  const pause = cartCycleTicks(1) + 20;
  advance(live, 300 + pause);
  advance(s, 300);
  railResume(s.w, railMaxDuration(s.w), 1, s.t, railAwayCredit(pause));
  assert.equal(rail(s.w).depot, rail(live.w).depot);
  assert.equal(qjob(s.w, 1).stock, qjob(live.w, 1).stock);
});

test('a Camp withdrawal feeds the Q2 frame with recovery stock while the cart funds the remaining work', () => {
  const s = unaudited(buildSeedWorld('q2-stocked'));
  offer(s, 'a', 8);
  offer(s, 'b', 8);
  chopTo(s, 'b', 8);
  const x = 101360,
    z = -13810;
  assert.equal(act(s, 'b', 'rail.drop', { kind: 0, n: 8, x, y: 2400, z }), 8);
  const pile = pilesWithIds(s.w).find((row) => row.x === x && row.z === z)!;
  const grow = railGrowthMask([]);
  railSupplyPulse(s.w, { marker: 100, grow, recover: [] });
  railSupplyPulse(s.w, { marker: 100 + RECOVERY_MINUTES, grow, recover: [pile.id] });
  assert.equal(haltYardStock(s.w, 1, 0), 24);
  assert.equal(act(s, 'b', 'rail.haltTake', { yard: 1, kind: 0 }), 8);
  assert.equal(act(s, 'b', 'rail.deposit', { station: 'Q2', kind: 0, n: 8 }), 8);
  assert.equal(account(s.w, 'a')!.campGift, 8);
  assert.equal(account(s.w, 'b')!.campGift, 8);
  until(s, () => qjob(s.w, 1).stock === 24);
  assert.equal(haltYardStock(s.w, 1, 0), 0);
  assert.equal(rail(s.w).depot, 24);
  assert.deepEqual(campThanks(s.w, 1), ['a', 'b']);
});
