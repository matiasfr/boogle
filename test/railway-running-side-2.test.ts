import test from 'node:test';
import assert from 'node:assert/strict';
import { haltPlatform } from '../src/sim/railway-lines.ts';
import { RING_HALT, RING_HEAD, RING_JOINT_UP } from '../src/sim/railway-ring-layout.ts';
import { ask, at, idOf, valid } from './helpers/railway-running-side.ts';

test('the Railhead uses its moving east platform before the rivet and the west joint for homeward asks after it', () => {
  for (const [stage, head] of [
    ['deck-laid', 0],
    ['leaf-raised', 7],
  ] as const) {
    const s = at(stage);
    assert.equal(ask(s, 'Railhead', -1, RING_HEAD[head]!.platform), true, stage);
    assert.equal(ask(s, 'Railhead', 1, RING_HEAD[head]!.platform), false, 'no onward departure before the rivet');
    assert.equal(valid(s, 'Railhead', -1, RING_HEAD[head === 0 ? 7 : 0]!.platform), false, 'not at a stale head');
    assert.equal(ask(s, 'Ring Island', -1, RING_HALT.down), false, 'island closed before the rivet');
  }
  const s = at('ring-joined');
  assert.equal(ask(s, 'Railhead', 1, RING_HEAD[7]!.platform), true);
  assert.equal(ask(s, 'Railhead', -1, RING_JOINT_UP), true);
  // Like Far Head, these reach circles overlap; their outer reach edges distinguish the selected centres.
  const east = { ...RING_HEAD[7]!.platform, x: RING_HEAD[7]!.platform.x + 1000 },
    west = { ...RING_JOINT_UP, x: RING_JOINT_UP.x - 1000 };
  assert.equal(valid(s, 'Railhead', 1, east), true);
  assert.equal(valid(s, 'Railhead', -1, east), false);
  assert.equal(valid(s, 'Railhead', -1, west), true);
  assert.equal(valid(s, 'Railhead', 1, west), false);
});

test('Ring Island uses east as the end after the rivet, then east outbound and west homeward when the leg grows', () => {
  const end = at('ring-joined');
  assert.equal(ask(end, 'Ring Island', -1, RING_HALT.down), true);
  assert.equal(ask(end, 'Ring Island', 1, RING_HALT.down), false);
  const middle = at('leg-grown');
  assert.equal(ask(middle, 'Ring Island', 1, RING_HALT.down), true);
  assert.equal(ask(middle, 'Ring Island', -1, RING_HALT.up), true);
  assert.equal(haltPlatform(idOf('Ring Island'), -1, 0, true), RING_HALT.down);
  assert.equal(haltPlatform(idOf('Ring Island'), -1), RING_HALT.up);
});
