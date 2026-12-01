// Right-hand platform authority (running-side step 3). Physical sides are named independently of tuple order;
// validate the server's reach check and then the unchanged request rule against played seed worlds.
import { railPlatformEnd } from '../src/sim/railway-queries-trains.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RAIL_HALTS, haltPlatform } from '../src/sim/railway-lines.ts';
import { ask, at, idOf, valid } from './helpers/railway-running-side.ts';
import { railTick } from './helpers/rail.ts';

const quarrySouth = { x: 107672, z: 4147, y: 2502, reach: 1250 },
  quarryNorth = { x: 106912, z: 3135, y: 2502, reach: 1160 },
  farEast = { x: 136361, z: -16353, y: 2502, reach: 1260 },
  farWest = { x: 135850, z: -17195, y: 2502, reach: 1260 };

test('a pier-bound ask at the Quarry is accepted from the south platform and refused from the north', () => {
  const s = at('trains-on');
  assert.equal(ask(s, 'Quarry', 1, quarrySouth), true);
  assert.equal(valid(s, 'Quarry', 1, quarryNorth), false);
});

test('a Village ask at the Quarry is accepted from the north platform and refused from the south', () => {
  const s = at('trains-on');
  assert.equal(ask(s, 'Quarry', -1, quarryNorth), true);
  assert.equal(valid(s, 'Quarry', -1, quarrySouth), false);
  assert.equal(valid(s, 'Quarry', -1, { ...quarryNorth, y: quarryNorth.y + 301 }), false);
});

test('Far Head uses the east platform at the end, then east outbound and west homeward after Q6', () => {
  const end = at('trains-on');
  assert.equal(ask(end, 'Far Head', -1, farEast), true);
  assert.equal(ask(end, 'Far Head', 1, farEast), false, 'the rule still refuses the way into an end');
  const middle = at('q6-done');
  // The seeded Far Head departure still owns the old side at Q6 completion. Test normal middle service after it clears.
  for (let n = 0; railPlatformEnd(middle.w, 1, 2, middle.t); n++) {
    assert.ok(n < 1000, 'the retained Far Head departure clears');
    railTick(middle.w, ++middle.t);
  }
  assert.equal(ask(middle, 'Far Head', 1, farEast), true);
  assert.equal(ask(middle, 'Far Head', -1, farWest), true);
  // Reach circles overlap at the centres. Pin the selected platform too, without claiming side-exclusive bounds.
  assert.equal(haltPlatform(idOf('Far Head'), -1, 0, true), RAIL_HALTS[idOf('Far Head')]!.platforms[0]);
  assert.deepEqual(haltPlatform(idOf('Far Head'), -1), farWest);
});

test('the Pier keeps homeward service on its boarding side when Q7 opens the Railhead', () => {
  const east = { x: 140566, z: -35484, y: 2502, reach: 1575 },
    west = { x: 139581, z: -35441, y: 2502, reach: 1575 };
  assert.deepEqual(haltPlatform(idOf('Pier'), -1, 0, true), east, 'the terminal still boards east before Q7');
  assert.equal(ask(at('q6-done'), 'Pier', -1, east), true);
  assert.deepEqual(haltPlatform(idOf('Pier'), -1), west, 'after Q7 the homeward track boards west');
  const s = at('deck-laid');
  assert.equal(ask(s, 'Pier', -1, west), true);
  assert.equal(ask(s, 'Pier', 1, east), false, 'outbound trains still pass the Pier');
  // The centres' reach circles overlap; their outer edges distinguish which platform the server accepts.
  assert.equal(valid(s, 'Pier', -1, { ...west, x: west.x - 1000 }), true);
  assert.equal(valid(s, 'Pier', -1, { ...east, x: east.x + 1000 }), false);
});
