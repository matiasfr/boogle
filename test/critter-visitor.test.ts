import assert from 'node:assert/strict';
import test from 'node:test';
import { visitorOnset, visitorPose } from '../src/place/visitor-path.ts';

test('two pages joining at different times see the same surfacing and dive', () => {
  for (const tick of [15, 175, 349, 350, 1600]) {
    assert.equal(visitorPose(tick).surfaced, tick < 350);
    assert.deepEqual(visitorPose(tick), visitorPose(tick + 2400));
  }
  assert.notEqual(visitorPose(15).x, visitorPose(175).x);
});

test('corrections reposition immediately and do not replay old windows', () => {
  const onset = visitorOnset();
  assert.deepEqual([2399, 2400, 2399, 2401, 5200, 7210].map(onset), [false, true, false, false, false, false]);
  assert.notEqual(visitorPose(2399).height, visitorPose(5200).height);
});

test('sampled paths and cue counts agree at 30, 60 and 120 FPS', () => {
  const sample = (fps: number) => {
    const onset = visitorOnset();
    const path = [];
    let cues = 0;
    for (let frame = 0; frame <= 481 * fps; frame++) {
      const tick = (frame * 10) / fps;
      if (onset(tick)) cues++;
      if (frame % fps === 0) path.push(visitorPose(tick));
    }
    assert.equal(cues, 2);
    return path;
  };
  assert.deepEqual(sample(30), sample(60));
  assert.deepEqual(sample(120), sample(60));
});
