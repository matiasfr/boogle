import assert from 'node:assert/strict';
import test from 'node:test';
import { graphicsNoticePaint } from '../src/boot/graphics-notice.ts';
import { onPlayMark, type PlayData } from '../src/proto/mark.ts';

test('the uncovered graphics notice records its startup cause once, after a visible frame', () => {
  const marks: [string, PlayData | undefined][] = [];
  onPlayMark((name, data) => marks.push([name, data]));
  for (const [init, gpu, reason] of [
    [true, false, 'no-api'],
    [true, true, 'init-failed'],
    [false, true, 'other'],
  ] as const) {
    marks.length = 0;
    const frames: (() => void)[] = [];
    const handoff = graphicsNoticePaint(
      init,
      gpu,
      () => true,
      (fn) => frames.push(fn),
    );
    handoff();
    handoff();
    frames.shift()!();
    assert.deepEqual(marks, []);
    frames.shift()!();
    handoff();
    assert.deepEqual(frames, []);
    assert.deepEqual(marks, [['graphics_notice_shown', { reason }]]);
  }
  marks.length = 0;
  let visible = true;
  const frames: (() => void)[] = [];
  graphicsNoticePaint(
    true,
    true,
    () => visible,
    (fn) => frames.push(fn),
  )();
  frames.shift()!();
  visible = false;
  frames.shift()!();
  assert.deepEqual(marks, []);
});

test('a blocked notice that becomes visible after the first frame is counted', () => {
  const marks: string[] = [];
  onPlayMark((name) => marks.push(name));
  const frames: (() => void)[] = [];
  let visible = false;
  graphicsNoticePaint(
    true,
    false,
    () => visible,
    (fn) => frames.push(fn),
  )();
  frames.shift()!();
  assert.deepEqual(marks, []);
  visible = true;
  for (let n = 0; n < 3; n++) frames.shift()?.();
  assert.deepEqual(marks, ['graphics_notice_shown']);
});
