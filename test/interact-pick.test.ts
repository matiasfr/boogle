import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickInteract, FACING } from '../src/sim/interact-pick.ts';
import type { InteractTarget } from '../src/sim/interact-pick.ts';
import { chestTarget } from '../src/entities/railway/chest-target.ts';

type Target = InteractTarget & { id: string };

// You stand at the origin looking along -z (three.js forward at yaw 0); +x and -x are beside you, +z is behind.
const pick = (targets: (Target | null)[]) => pickInteract(targets, 0, 0, 0, -1)!; // null only for nothing in reach
const run = () => {};
const at = (id: string, x: number, z: number, more: { r?: number } = {}): Target => ({
  id,
  at: { x, z },
  run,
  ...more,
});
const blocked = (id: string, x: number, z: number): Target => ({ id, at: { x, z }, blocked: 'Full load' });

test('the nearest target wins', () => {
  assert.equal(pick([at('far', 2, 0), at('near', -1.5, 0)]).id, 'near');
  assert.equal(pick([at('near', 1, 0), at('far', 0, -2.2)]).id, 'near');
});

for (const part of ['railway-breaker', 'railway-boiler']) {
  test(`the closed axe chest yields to ${part} on the shared pedestal`, () => {
    const pedestal = at(part, 0, -1, { r: 1.3 });
    const head = { x: 0.4, z: -1.74 };
    const axe = chestTarget('railway-axe-chest', head, run, pedestal.at);
    assert.equal(axe.at, pedestal.at);
    assert.equal(axe.displayAt, head);
    assert.equal(pick([axe, pedestal]).id, part);
    assert.equal(pick([pedestal, axe]).id, part);
    assert.equal(pick([axe]).id, axe.id);
  });
}

test('the axe Open chip points to the posed axe head', () => {
  // The chest helper's display point follows the posed head. Check the provider wiring
  // without constructing the WebGPU scene in a unit test.
  const provider = readFileSync(new URL('../src/entities/railway/tools.ts', import.meta.url), 'utf8');
  const anchor = provider.match(/chestTarget\('railway-axe-chest',\s*(.*?),/)?.[1];
  assert.equal(anchor, 'axeTarget()');
});

test('a loose ball at your feet beats the unopened pack across the path', () => {
  const pack = chestTarget('railway-pack-chest', { x: 0, z: -3 }, run);
  assert.equal(pick([pack, at('ball', 0.5, 0)]).id, 'ball');
  assert.equal(pick([pack]).id, pack.id);
});

test('a target straight ahead beats a slightly nearer one beside you, but not a much nearer one', () => {
  assert.equal(pick([at('beside', 1, 0), at('ahead', 0, -1.4)]).id, 'ahead');
  assert.equal(pick([at('beside', 1, 0), at('ahead', 0, -(1 + FACING + 0.1))]).id, 'beside');
  // Behind you counts as farther.
  assert.equal(pick([at('behind', 0, 1), at('beside', 1.3, 0)]).id, 'beside');
});

test('r measures to the edge: The Boogler at 2.6 m beats a ball at 1.9 m, and a ball at his feet', () => {
  const boogler = at('boogler', 2.6, 0, { r: 0.8 });
  assert.equal(pick([at('ball', -1.9, 0), boogler]).id, 'boogler');
  assert.equal(pick([at('ball', 1.9, 0), boogler]).id, 'boogler');
  assert.equal(pick([at('ball', 0, -1.9), at('boogler', 0, -2.6, { r: 0.8 })]).id, 'boogler');
});

test('a runnable target wins over a nearer blocked one, in either order', () => {
  assert.equal(pick([blocked('shell', 1, 0), at('boogler', 2.2, 0)]).id, 'boogler');
  assert.equal(pick([at('boogler', 2.2, 0), blocked('shell', 0, -0.5)]).id, 'boogler');
});

test('a blocked target shows when nothing runnable is in reach, nearest first', () => {
  assert.equal(pick([blocked('far', 2, 0), null, blocked('near', 1, 0)]).id, 'near');
  assert.equal(pick([null, blocked('shell', 1, 0)]).blocked, 'Full load');
});

test('nothing in reach picks nothing', () => {
  assert.equal(pick([]), null);
  assert.equal(pick([null, null, null]), null);
});

test('ties go to the earlier target, and standing on one does not divide by zero', () => {
  assert.equal(pick([at('a', 1, 0), at('b', -1, 0)]).id, 'a');
  assert.equal(pick([at('here', 0, 0), at('near', 0.3, 0)]).id, 'here');
});

test('among several of one kind the nudge still decides: a palm ahead beats a shell behind', () => {
  assert.equal(pick([at('item1', 0, 1), at('palm0', 0, -1.9)]).id, 'palm0');
  // The seeds ahead are not hidden by the can beside you.
  assert.equal(pick([at('stall-can', 1.2, 0), at('stall-seeds', 0.4, -1.45)]).id, 'stall-seeds');
});

test('the order targets come in does not change the pick', () => {
  const ts = [at('a', 1.1, 0.3), blocked('b', 0.2, 0.1), at('c', -0.4, -1.6), at('d', 2, -1), blocked('e', 0, -0.3)];
  for (let k = 0; k < ts.length; k++) assert.equal(pick([...ts.slice(k), ...ts.slice(0, k)]).id, 'c');
});
