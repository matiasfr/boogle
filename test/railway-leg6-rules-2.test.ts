import assert from 'node:assert/strict';
import test from 'node:test';
import { line, shed } from '../src/sim/railway-rows.ts';
import { tableFree } from '../src/sim/railway-queries-works.ts';
import { legStagesOn } from '../src/sim/railway-seed-legs.ts';
import { act, advance, buildSeedWorld, unaudited } from './helpers/rail.ts';

test('a free re-pick before the ending survives a reload at every ending stage', () => {
  let s = legStagesOn(unaudited(buildSeedWorld('trade-fitted')), 'bay-mid', 'wall-deep');
  for (const [l, part] of [
    [3, 5],
    [2, 6],
  ] as const) {
    advance(s, Math.max(0, tableFree(s.w, 0) - s.t));
    if (shed(s.w).tableLine !== l) {
      assert.equal(act(s, 'a', 'rail.bring', { site: 0, line: l, revision: shed(s.w).bringRev }), 1);
      advance(s, tableFree(s.w, 0) - s.t);
    }
    assert.equal(act(s, 'a', 'rail.install', { site: 0, line: l, part, revision: 1 }), 1);
  }
  const stages = [
    'wall-deep',
    'wall-closed',
    'notch-open',
    'notch-reached',
    'causeway-open',
    'island-reached',
    'arrived',
  ] as const;
  for (let i = 1; i < stages.length; i++) {
    s = unaudited(legStagesOn(s, stages[i - 1]!, stages[i]!));
    assert.deepEqual([line(s.w, 2).rev, line(s.w, 3).rev], [2, 2]);
  }
});
