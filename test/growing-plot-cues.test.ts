import { growingPromptX } from '../src/ui/prompt-position.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { paintBoard, growingLines } from '../src/entities/town/plot-board.ts';
test('the Quay board names the automatic salt delivery', () => {
  const lines = growingLines(0, 0, 8, 16, '', 'Salt');
  assert.deepEqual(lines.slice(1), ['[Placeholder: Salt 8 / 16]', 'Saltpan trains bring salt']);
  assert.deepEqual(growingLines(0, 0, 16, 16, '', 'Salt').slice(1), [
    '[Placeholder: Salt 16 / 16]',
    '[Placeholder: Build Plot 1 first]',
  ]);
});
test('a full Canopy copper count names the first plot as the missing step', () => {
  assert.match(growingLines(0, 0, 8, 16, '', 'Copper').at(-1)!, /High Gorge trains bring copper/);
  assert.deepEqual(growingLines(0, 0, 16, 16, '', 'Copper').slice(1), [
    '[Placeholder: Copper 16 / 16]',
    '[Placeholder: Build Plot 1 first]',
  ]);
});
for (const [name, timber, stone] of [
  ['plot1', 40, 16],
  ['plot4', 56, 24],
  ['Ring', 0, 16],
  ['Quay', 0, 16],
  ['Ring donor 10 / 1', 0, 16],
] as const) {
  for (const fraction of name === 'Ring donor 10 / 1' ? [0.5] : [0, 0.5, 1, 2])
    test(name + ' progress ' + fraction, () => {
      const have = (need: number) => (fraction === 2 ? need : Math.max(0, Math.min(need - 1, need * fraction)));
      const lines = growingLines(
        have(timber),
        timber,
        have(stone),
        stone,
        name === 'Ring donor 10 / 1' ? '[Placeholder: Thanks 10 / 1]' : '',
        name === 'Quay' ? 'Salt' : 'Stone',
      );
      const bars: number[] = [];
      const text: string[] = [];
      const g = {
        fillStyle: '',
        strokeRect() {},
        fillRect(_x: number, _y: number, w: number) {
          if (this.fillStyle === '#78cfbc') bars.push(w);
        },
        fillText(line: string, x: number, _y: number, max: number) {
          assert.ok(x - max / 2 >= 0 && x + max / 2 <= 100);
          text.push(line);
        },
      };
      paintBoard({ g: g as unknown as CanvasRenderingContext2D, cw: 100, ch: 60 }, lines);
      assert.deepEqual(bars, [...(timber ? [(80 * have(timber)) / timber] : []), (80 * have(stone)) / stone]);
      assert.deepEqual(text, lines);
      if (timber) assert.ok(lines.includes('[Placeholder: Timber ' + have(timber) + ' / ' + timber + ']'));
      assert.ok(
        lines.includes(
          '[Placeholder: ' + (name === 'Quay' ? 'Salt' : 'Stone') + ' ' + have(stone) + ' / ' + stone + ']',
        ),
      );
      if (name === 'Quay' && have(stone) < 16) assert.match(lines.join(' '), /Saltpan trains/);
    });
}
import { plotsStakedOf } from '../src/sim/railway-queries-trade.ts';
test('full Ring freight identifies the first purchase still needed', () => {
  const offers = plotsStakedOf(1, 0, 16, () => false, true);
  assert.deepEqual(offers, [0]);
  assert.match(growingLines(0, 0, 16, 16).join(' '), /first|plot 1|offer 1/i);
});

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

test('a growing plot chip fits at either edge of a 390 px viewport', () => {
  assert.equal(growingPromptX(35, 350, 390), 187);
  assert.equal(growingPromptX(380, 350, 390), 203);
  assert.equal(growingPromptX(195, 350, 390), 195);
  assert.equal(growingPromptX(15, 366, 390), 195);
});
