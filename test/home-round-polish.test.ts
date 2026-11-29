import assert from 'node:assert/strict';
import test from 'node:test';
import { growingLines, paintBoard } from '../src/entities/town/plot-board.ts';

test('Home Plot 1 names its only supplier while the first eight timber arrive', () => {
  for (const timber of [0, 4, 7]) {
    assert.deepEqual(growingLines(timber, 8, 0, 0), [
      '[Placeholder: DELIVERIES OPEN PLOT]',
      `[Placeholder: Timber ${timber} / 8]`,
      '[Placeholder: Camp trains · Pick 1 of 2]',
    ]);
  }
  assert.equal(growingLines(4, 40, 0, 16)[3], '[Placeholder: Camp & Quarry · Pick 1 of 2]');
});

test('four timber fill half of the single delivery bar', () => {
  const fills: number[] = [];
  const g = {
    fillStyle: '',
    strokeRect() {},
    fillText() {},
    fillRect(_x: number, _y: number, width: number) {
      if (this.fillStyle === '#78cfbc') fills.push(width);
    },
  };
  paintBoard({ g: g as unknown as CanvasRenderingContext2D, cw: 100, ch: 60 }, growingLines(4, 8, 0, 0));
  assert.deepEqual(fills, [40]);
});
