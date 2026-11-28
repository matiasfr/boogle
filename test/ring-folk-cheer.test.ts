import test from 'node:test';
import assert from 'node:assert/strict';
import { completedHangout } from '../src/entities/ring-folk/cheer.ts';
test('ring plots cheer only for newly completed bits after a baseline', () => {
  assert.deepEqual(
    [
      completedHangout(null, 3),
      completedHangout(0, 1),
      completedHangout(1, 1),
      completedHangout(1, 3),
      completedHangout(3, 0),
    ],
    [false, true, false, true, false],
  );
});
