import assert from 'node:assert/strict';
import { act, advance, line, stopsOf, train, unaudited } from './rail.ts';
import { CARGO_SLOT, LINE2, QUARRY_SIDING } from '../../src/sim/railway-lines.ts';
import { railwayAtGarage } from '../../src/sim/railway-seed-garage.ts';
import type { Seed } from '../../src/sim/railway-seed-route.ts';
import { cycleTicks } from '../../src/sim/railway-trains.ts';
import { TRAIN_PHASE } from '../../src/sim/railway-train.ts';

export function commission(s: Seed) {
  assert.equal(act(s, 'a', 'rail.install', { site: 0, line: LINE2, part: 7, revision: line(s.w, LINE2).rev }), 1);
}
export function untilCargo(s: Seed, ok: () => boolean, circuits: number, label: string) {
  const deadline = s.t + circuits * cycleTicks(LINE2, stopsOf(s.w, LINE2), line(s.w, LINE2).boiler);
  while (!ok()) {
    assert.ok(s.t < deadline, label);
    advance(s, 1);
  }
}
export function cargoApproach() {
  const s = unaudited(railwayAtGarage('quay-garage'));
  commission(s);
  untilCargo(
    s,
    () => {
      const r = train(s.w, CARGO_SLOT);
      return r.phase === TRAIN_PHASE.RUN && r.dest === QUARRY_SIDING.stand;
    },
    8,
    'cargo reaches the homeward turnout',
  );
  return s;
}
