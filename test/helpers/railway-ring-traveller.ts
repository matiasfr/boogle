import assert from 'node:assert/strict';
import { haulEnd } from '../../src/sim/railway-ring-haul.ts';
import { aperture, type Seed } from './rail.ts';
import { carry, until } from './railway-ring-fixture.ts';

/** Carry the next pair (two footings) once the rack holds them: the tick of the second, the haul's end. */
export function pair(s: Seed) {
  until(s, () => aperture(s.w).rack >= 2 - (aperture(s.w).set % 2));
  if (aperture(s.w).set % 2 === 0) assert.equal(carry(s), 1);
  assert.equal(carry(s, 'b'), 1);
  assert.equal(aperture(s.w).set % 2, 0, 'a pair');
  return { at: s.t, end: haulEnd(aperture(s.w)) };
}
