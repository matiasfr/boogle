import assert from 'node:assert/strict';
import test from 'node:test';
import { RAIL_LINES, RAIL_TRAINS } from '../src/sim/railway-lines.ts';
import { trainEngineEra } from '../src/sim/railway-train.ts';

test('each slot resolves its own adopted engine on either side of a join', () => {
  for (const [slot, origin] of RAIL_TRAINS.entries()) {
    const first = ['line1', 'line2'].includes(RAIL_LINES[origin.line]!.id) ? 'steam' : 'diesel';
    const expected = [first, 'diesel', 'electric', 'bullet', 'electric', 'diesel'];
    assert.equal(trainEngineEra(slot), origin.cargo ? 'cargo' : first);
    for (const [fit, era] of expected.entries())
      assert.equal(trainEngineEra(slot, fit), origin.cargo ? 'cargo' : era);
  }
});
