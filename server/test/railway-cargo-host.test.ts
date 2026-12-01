import test from 'node:test';
import assert from 'node:assert/strict';
import { host } from './railway-host-fixture.ts';
import { railwayAtGarage } from '../../src/sim/railway-seed-garage.ts';
import { SHED_TABLE, QUAY_TABLE } from '../../src/sim/railway-works-layout.ts';
import { LINE2 } from '../../src/sim/railway-lines.ts';
import { line, town, train } from '../../src/sim/railway-rows.ts';
import { CARGO_SLOT, QUARRY_SIDING } from '../../src/sim/railway-lines.ts';
import { TRAIN_PHASE } from '../../src/sim/railway-train.ts';
import { cargoApproach } from '../../test/helpers/railway-cargo.ts';
import { upgradePool } from '../../src/sim/railway-queries-works.ts';

test('opposite tables race one commission, and a reconnect sees the paid train', { timeout: 300000 }, async () => {
  const r = await host('cargo', railwayAtGarage('quay-garage'), { s: 'a', peer: 'b' });
  try {
    const pool = upgradePool(r.w);
    const edit = { op: 'rail.install', line: LINE2, part: 7, revision: line(r.w, LINE2).rev };
    assert.equal(await r.action({ ...edit, site: 0 }, [0, 0, 0]), 'rejected');
    const results = await r.race([
      [{ ...edit, site: 1 }, [QUAY_TABLE.x, QUAY_TABLE.y, QUAY_TABLE.z], 'peer'],
      [{ ...edit, site: 0 }, [SHED_TABLE.x, SHED_TABLE.y, SHED_TABLE.z], 's'],
    ]);
    assert.equal(results.filter((result) => result === 'accepted').length, 1);
    const installed = line(r.w, LINE2).cargo;
    assert.ok(installed >= 0);
    await r.restart();
    const mirror = r.connect('later');
    await r.ticks(3);
    for (const w of [r.w, mirror()!]) {
      assert.equal(upgradePool(w), pool - 2);
      assert.equal(line(w, LINE2).cargo, installed);
      assert.equal(line(w, LINE2).cargoSite, results[0] === 'accepted' ? 1 : 0);
    }
  } finally {
    await r.done();
  }
});

test('homeward turnout, laden checkpoint and delivery agree for a late joiner', { timeout: 300000 }, async () => {
  const r = await host('cargo-turnout', cargoApproach());
  try {
    assert.equal(train(r.w, CARGO_SLOT).dest, QUARRY_SIDING.stand);
    await r.restart();
    for (let n = 0; !train(r.w, CARGO_SLOT).freight; n++) {
      assert.ok(n < 2000, 'reached loader after restart');
      await r.ticks(1);
    }
    const load = train(r.w, CARGO_SLOT).freight;
    const home = town(r.w, 0).stone;
    assert.equal(train(r.w, CARGO_SLOT).from, QUARRY_SIDING.stand);
    await r.restart();
    const mirror = r.connect('platform');
    await r.ticks(3);
    assert.deepEqual(train(mirror()!, CARGO_SLOT), train(r.w, CARGO_SLOT));
    for (let n = 0; train(r.w, CARGO_SLOT).freight; n++) {
      assert.ok(n < 8000, 'rejoined the running line and delivered');
      await r.ticks(1);
    }
    assert.equal(train(r.w, CARGO_SLOT).at, 0);
    await r.ticks(3);
    assert.equal(town(r.w, 0).stone, home + load);
    assert.equal(town(mirror()!, 0).stone, home + load);
    assert.equal(train(mirror()!, CARGO_SLOT).phase, TRAIN_PHASE.STAND);
    await r.restart();
    await r.ticks(3);
    assert.equal(town(r.w, 0).stone, home + load);
  } finally {
    await r.done();
  }
});
