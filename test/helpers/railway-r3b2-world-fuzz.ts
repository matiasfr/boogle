import test from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32 } from '../../src/sim/rng.ts';
import { LINE2_STATIONS, Q7 } from '../../src/sim/railway-line2-layout.ts';
import { LINE2 } from '../../src/sim/railway-lines.ts';
import { TRAIN_PHASE, trainDir, type RailTrain } from '../../src/sim/railway-train.ts';
import { LINE_SLOTS } from '../../src/sim/railway-trains.ts';
import { footingTotal } from '../../src/sim/railway-queries-works.ts';
import {
  account,
  act,
  aperture,
  invariant,
  kitJob,
  qActive,
  qjob,
  rail,
  railwayAtWorks,
  stopsOf,
  train,
  trains,
  works,
} from './rail.ts';
import { fuzzSeeds } from './fuzz.ts';
import { PIER, seed, tick, HALT_OF } from './railway-r3b2-fixture.ts';

export function ringWorldFuzz(part: 0 | 1 | 2) {
  const seeds = fuzzSeeds([0xa11ce, 0x2b2b, 0xd00d]);
  for (const sd of seeds.filter((_, index) => index % (part === 1 ? 2 : 4) === part))
    test(`world fuzz ${sd.toString(16)}: Q7's kit, the ring's footings, brace, weights and rivet under asks and restores`, (t) => {
      const rand = mulberry32(sd);
      let s = seed(railwayAtWorks('crossing-done'));
      const [logs7] = LINE2_STATIONS[Q7]!.bill;
      let restores = 0,
        joinedAt = -1,
        kitPassedFarHead = 0;
      for (let k = 0; k < 16000 && (joinedAt < 0 || s.t < joinedAt + 1500); k++) {
        // Q7's kit off the depot into its frame as it comes (any amount, either player).
        if (qActive(s.w) === Q7 && qjob(s.w, Q7).start < 0 && rand() < 0.2) {
          const pid = rand() < 0.5 ? 'a' : 'b';
          for (const kind of [0, 2]) {
            const n = act(s, pid, kind ? 'rail.depotRailTake' : 'rail.depotTake');
            if (n) assert.equal(act(s, pid, 'rail.deposit', { station: 'Q7', kind, n }), n);
          }
        }
        // The ring: either player shoulders and sets whenever it can, sometimes in bursts.
        for (const pid of ['a', 'b'])
          for (let b = rand() < 0.1 ? 4 : 1; b > 0; b--)
            if (rand() < 0.3) {
              if (account(s.w, pid)!.foot) act(s, pid, 'rail.footSet', { site: Math.floor(rand() * 4) });
              else act(s, pid, 'rail.footTake', { rack: rand() < 0.95 ? 2 : 1 });
            }
        if (rand() < 0.01) act(s, 'a', 'rail.brace', { revision: 1 });
        if (rand() < 0.01 && act(s, 'b', 'rail.strike', { id: 2 }) && joinedAt < 0) joinedAt = s.t;
        if (rand() < 0.05) {
          const n = stopsOf(s.w, LINE2).length;
          act(s, 'a', 'rail.call', { id: HALT_OF(LINE2, Math.floor(rand() * n)), dir: rand() < 0.5 ? -1 : 1 });
        }
        if (rand() < 0.03) {
          const n = stopsOf(s.w, LINE2).length,
            slot = LINE_SLOTS[LINE2]![Math.floor(rand() * 3)]!;
          act(s, 'b', 'rail.call', {
            id: HALT_OF(LINE2, 1 + Math.floor(rand() * (n - 2))),
            dir: trainDir(train(s.w, slot) as RailTrain),
            train: slot,
          });
        }
        const depot = rail(s.w).depot,
          q7Kit = kitJob(s.w) === Q7;
        tick(s, `seed ${sd.toString(16)}`);
        // Calls 62, 63, 65 and 54: the depot fills only at the Pier while Q7's is the kit; the kit is its bill; no
        // footing on the pier rack; every footing in one home.
        if (q7Kit && rail(s.w).depot > depot)
          assert.ok(
            trains(s.w).some((r) => r.phase === TRAIN_PHASE.STAND && r.at === PIER && r.depart === s.t),
            `the depot filled at ${s.t} with no train arriving at the Pier`,
          );
        if (q7Kit && trains(s.w).some((r) => r.logs + r.rails > 0 && r.phase === TRAIN_PHASE.STAND && r.at === 2))
          kitPassedFarHead++;
        assert.ok(rail(s.w).out6 <= logs7, 'out6 within its bill');
        assert.equal(works(s.w).pierRack, 0, `pier rack at ${s.t}`);
        assert.equal(footingTotal(s.w), works(s.w).poured, `footings at ${s.t}`);
        if (rand() < 0.002) {
          s = seed(s);
          restores++;
        }
      }
      t.diagnostic(
        `joined at ${joinedAt}; set ${aperture(s.w).set} cw ${aperture(s.w).cw}; restores ${restores}; ` +
          `kit train stood at Far Head ${kitPassedFarHead} ticks (asks only)`,
      );
      assert.ok(joinedAt > 0, 'the rivet was struck');
      assert.equal(invariant(s.w), null);
    });
}
