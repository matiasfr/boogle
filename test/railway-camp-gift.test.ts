import assert from 'node:assert/strict';
import test from 'node:test';
import { account, act, advance, buildSeedWorld, cart, chopTo, leaveTimber, logs, qjob, rail, unaudited, type Seed } from './helpers/rail.ts';
import { campThanks } from '../src/sim/railway-queries-gift.ts';
import { railwayCheck } from '../src/sim/railway-check.ts';
import { haltYardStock } from '../src/sim/railway-queries-yard.ts';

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

test('a full minted Q2 cart leaves both gifts queued, withdrawal keeps the earliest donor, and a stocked depot still receives a gift trip', () => {
  const s = unaudited(buildSeedWorld('q1-done'));
  until(s, () => cart(s.w).logs === 24);
  offer(s, 'a', 8);
  offer(s, 'b', 8);
  assert.deepEqual(campThanks(s.w, 1), ['a', 'b']);
  assert.equal(cart(s.w).giftGivers, '');
  chopTo(s, 'b', 8);
  const room = 16 - account(s.w, 'b')!.carry;
  assert.equal(act(s, 'b', 'rail.haltTake', { yard: 1, kind: 0 }), room);
  railwayCheck(s.w);
  const remaining = haltYardStock(s.w, 1, 0);
  assert.ok(remaining >= 8 && remaining < 16);
  assert.equal(account(s.w, 'a')!.campGift, 8);
  assert.equal(account(s.w, 'b')!.campGift, remaining - 8);
  until(s, () => cart(s.w).giftGivers.length > 0);
  assert.equal(cart(s.w).giftGivers.length, remaining * 2);
  assert.equal(rail(s.w).depot, 24);
  const copy = unaudited(s);
  until(s, () => qjob(s.w, 1).stock === remaining);
  until(copy, () => qjob(copy.w, 1).stock === remaining);
  assert.equal(copy.w.hash(), s.w.hash());
  assert.deepEqual(campThanks(s.w, 1), remaining === 8 ? ['a'] : ['a', 'b']);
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
  assert.deepEqual(campThanks(s.w, 1), ['a','b']);
});
