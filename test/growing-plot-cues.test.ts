import assert from 'node:assert/strict';
import test from 'node:test';
import { growingLines } from '../src/entities/town/plot-board.ts';
for (const [name, timber, stone] of [
  ['plot1', 16, 16],
  ['plot4', 16, 8],
  ['Ring', 0, 16],
] as const) {
  for (const fraction of [0, 0.5, 1])
    test(name + ' progress ' + fraction, () => {
      const have = (need: number) => Math.max(0, Math.min(need - 1, need * fraction));
      const lines = growingLines(have(timber), timber, have(stone), stone);
      if (timber) assert.ok(lines.includes('[Placeholder: Timber ' + have(timber) + ' / ' + timber + ']'));
      assert.ok(lines.includes('[Placeholder: Stone ' + have(stone) + ' / ' + stone + ']'));
    });
}
import { readyBoards, browsingFriend } from '../src/entities/town/ready-boards.ts';
import { pickInteract } from '../src/sim/interact-pick.ts';
test('entry points at nearest affordable board and clears when none remain', () => {
  const at = { x: 0, y: 0, z: 0 },
    near = { ...at, x: 3 },
    far = { ...at, z: 9 };
  const state = readyBoards(at);
  assert.equal(state.target, null);
  state.consider(far, true);
  state.consider(near, false);
  assert.equal(state.target, far);
  state.consider(near, true);
  assert.equal(state.target, near);
  state.reset();
  assert.equal(state.target, null);
});
test('friend ring tracks the rendered avatar through arrival and teleport', () => {
  const board = { x: 20, y: 5, z: 8 };
  const avatar = { position: { ...board, y: 6 } };
  assert.equal(browsingFriend({ entered: true, avatar: null }, board), false);
  assert.equal(browsingFriend({ entered: false, avatar }, board), false);
  assert.equal(browsingFriend({ entered: true, avatar }, board), true);
  avatar.position.x += 25;
  assert.equal(browsingFriend({ entered: true, avatar }, board), false);
});
test('blocked board yields to a runnable target and appears by itself', () => {
  const board = { at: { x: 0, z: 0 }, blocked: 'Needs timber' },
    other = { at: { x: 2, z: 0 }, run() {} };
  assert.equal(pickInteract([board, other], 0, 0, 1, 0), other);
  assert.equal(pickInteract([board], 0, 0, 1, 0), board);
});
