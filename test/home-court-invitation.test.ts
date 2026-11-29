import assert from 'node:assert/strict';
import test from 'node:test';
import { sourceFunction } from '../dev/level/source.ts';
import { TOWN_CENTRE, TOWN_COURT } from '../src/place/town-plan.ts';
import { ORIGIN } from '../src/place/layout.ts';

test('the ring uses an entered court visitor or the actual holder inside town', () => {
  const pick = sourceFunction<typeof import('../src/entities/town/court.ts').courtFriend>(
    'src/entities/town/court.ts',
    'courtFriend',
    { TOWN_CENTRE, TOWN_COURT, ORIGIN },
  );
  const visitor = (peer: string, at: { x: number; z: number }, dx: number) => ({
    peer,
    entered: true,
    colorIdx: 2,
    avatar: { position: { x: ORIGIN.x + at.x + dx, z: ORIGIN.z + at.z } },
  });
  const near = visitor('near', TOWN_COURT.centre, 10);
  const holder = { ...visitor('holder', TOWN_CENTRE, 28), colorIdx: 0 };
  assert.equal(pick([], null), null);
  assert.equal(pick([near], null), 2);
  assert.equal(pick([near, holder], 'holder'), 0);
  assert.equal(pick([{ ...near, avatar: null }], null), null);
  near.avatar.position.x += 0.001;
  assert.equal(pick([near], null), null);
  assert.equal(pick([holder], 'other'), null);
  assert.equal(pick([{ ...holder, entered: false }], 'holder'), null);
  holder.avatar.position.x += 0.001;
  assert.equal(pick([holder], 'holder'), null);
});
