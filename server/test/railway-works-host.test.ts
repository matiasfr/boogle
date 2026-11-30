// Split-rock Works and the Roundhouse on the real host (docs/plans/split-rock-roundhouse.md, J3g): each op judged
// where its actor stands; the kiln's casts, the wagon's load and a dropped footing survive restarts and recovery.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createStore } from '../src/store.ts';
import { createRailwayWorldHost, type RailwayPosition } from '../src/host/world-host.ts';
import { railwayRoomId } from '../../src/world/railway-namespace.ts';
import { createRailwayMirror } from '../../src/world/railway-replicate.ts';
import { atBeam, atPileCeiling } from '../../test/helpers/rail-capacity.ts';
import { railwayCheck } from '../../src/sim/railway-check.ts';
import { LINE2_BOILER } from '../../src/sim/railway-line2-layout.ts';
import { RAILWAY_SOURCES } from '../../src/sim/railway-layout.ts';
import {
  RAIL_ROCKS,
  SHED_TABLE,
  WORKS,
  WORKS_BREAKER,
  WORKS_KILN,
  WORKS_RACK,
  WORKS_ROCKS,
  WORKS_SEAMS,
} from '../../src/sim/railway-works-layout.ts';
import { footingTotal } from '../../src/sim/railway-queries-works.ts';
import {
  account,
  act,
  advanceWorks,
  beam,
  boiler,
  chopTo,
  invariant,
  piles,
  pilesWithIds,
  railwayAtTrains,
  railwayAtWorks,
  rocks,
  train,
  trains,
  trees,
  works,
  worksClock,
  type Seed,
  type WorksStage,
} from '../../test/helpers/rail.ts';

type Obj = Record<string, unknown>;
type At = [number, number, number];

/** A real host on a temp store, loaded with an accepted fixture; actions go through r:edit with their actor's spot. */
async function host(name: string, fixture: Seed) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), `boogle-works-${name}-`));
  const store = createStore({ dataDir: dir, maxRooms: 2 });
  await store.init();
  let now = 1800000000000;
  const sent: Obj[] = [];
  const people: { list: (RailwayPosition | null)[] } = { list: [] };
  const create = () => {
    const h = createRailwayWorldHost({
      roomId: railwayRoomId(`works-${name}`),
      store,
      tick: false,
      now: () => now,
      pidOf: () => 'a',
      positions: () => people.list,
    });
    h.onSend((m) => sent.push(m));
    return h;
  };
  let h = create(),
    epoch = 0,
    request = 0;
  const ticks = async (n: number) => {
    for (let i = 0; i < n; i++) {
      now += 100;
      h.step(0.1);
    }
    await h.sync.whenDurable();
  };
  await h.whenReady();
  while (h.sync.world.tick <= fixture.t) await ticks(1);
  h.rules.railway.world().load(JSON.parse(JSON.stringify(fixture.w.snapshot())), railwayCheck);
  h.rules.railway.touchAll();
  const open = async () => {
    h.deliver({ t: 'r:open' }, 's');
    await ticks(3);
    const session = sent.findLast((m) => m.t === 'r:session' && m.to === 's')!;
    epoch = Number(session.epoch);
    request = Number(session.next) - 1;
  };
  await open();
  return {
    get h() {
      return h;
    },
    /** The room's world, read again at every use: a restart replaces it. */
    get w() {
      return h.rules.railway.world();
    },
    people,
    ticks,
    later: (ms: number) => void (now += ms),
    now: () => now,
    async action(e: Obj, at: At) {
      now += 1000;
      h.deliver({ t: 'r:edit', e: { ...e, epoch, request: ++request, at, ms: now - 1800000000000 } }, 's');
      await h.sync.whenDurable();
      assert.equal(invariant(h.rules.railway.world()), null);
      return h.rules.railway.outcome('a', epoch, request)!.status;
    },
    async restart() {
      await h.close({ save: true });
      h = create();
      await h.whenReady();
      assert.equal(invariant(h.rules.railway.world()), null);
      await open();
    },
    async done() {
      await h.close({ save: false }).catch(() => {});
      await fs.rm(dir, { recursive: true, force: true });
    },
  };
}
const spot = (p: { x: number; y: number; z: number }): At => [p.x, p.y, p.z];
const fixture = (stage: WorksStage) => railwayAtWorks(stage);

test('works host: strikes, the kiln and the table judged where their actor stands', async () => {
  const r = await host('judged', fixture('works-arrive'));
  try {
    assert.equal(
      await r.action({ op: 'rail.breaker' }, [WORKS_BREAKER.x + 2000, WORKS_BREAKER.y, WORKS_BREAKER.z]),
      'rejected',
    );
    assert.equal(await r.action({ op: 'rail.breaker' }, spot(WORKS_BREAKER)), 'accepted');
    const throat = WORKS_SEAMS[1];
    // The kiln's frame is in the sealed cut: nobody reaches it before the throat is struck.
    assert.equal(await r.action({ op: 'rail.kiln' }, spot(WORKS_KILN)), 'rejected');
    assert.equal(await r.action({ op: 'rail.strike', id: 1 }, [throat.x + 2000, throat.y, throat.z]), 'rejected');
    assert.equal(await r.action({ op: 'rail.strike', id: 1 }, [throat.x, throat.y + 2000, throat.z]), 'rejected');
    assert.equal(await r.action({ op: 'rail.strike', id: 1 }, spot(throat)), 'accepted');
    assert.equal(await r.action({ op: 'rail.strike', id: 1 }, spot(throat)), 'noop');
    assert.equal(await r.action({ op: 'rail.strike', id: 0 }, spot(throat)), 'rejected', 'the stall slab is at Home');
    assert.equal(await r.action({ op: 'rail.strike', id: 0 }, spot(WORKS_SEAMS[0])), 'accepted');
    assert.equal(works(r.w).seams, 3);
    assert.equal(await r.action({ op: 'rail.kiln' }, spot(WORKS_KILN)), 'noop', 'open now; nothing on the back');
    // The table: before the stall it is the rule's to refuse; a stale revision is the judge's.
    assert.equal(await r.action({ op: 'rail.turn', to: 1, revision: 0 }, spot(SHED_TABLE)), 'noop');
    assert.equal(await r.action({ op: 'rail.turn', to: 1, revision: 3 }, spot(SHED_TABLE)), 'rejected');
  } finally {
    await r.done();
  }
  // Only when ready (owner, 10 November): the stall alone is refused by the rule; once the cradle is fitted, one turn.
  const early = await host('early', fixture('stall-done'));
  try {
    assert.equal(await early.action({ op: 'rail.turn', to: 1, revision: 0 }, spot(SHED_TABLE)), 'noop', 'not fitted');
  } finally {
    await early.done();
  }
  const s = await host('table', fixture('cradle-fitted'));
  try {
    const far: At = [SHED_TABLE.x + 2000, SHED_TABLE.y, SHED_TABLE.z];
    assert.equal(await s.action({ op: 'rail.turn', to: 1, revision: 0 }, far), 'rejected');
    assert.equal(await s.action({ op: 'rail.turn', to: 1, revision: 0 }, spot(SHED_TABLE)), 'accepted');
    assert.equal(await s.action({ op: 'rail.turn', to: 0, revision: 0 }, spot(SHED_TABLE)), 'rejected', 'stale');
    assert.equal(
      await s.action({ op: 'rail.turn', to: 0, revision: 1 }, spot(SHED_TABLE)),
      'noop',
      'never turned back once the wagon rolls out',
    );
    assert.equal(
      await s.action({ op: 'rail.footTake', rack: 0 }, [WORKS_RACK.x, WORKS_RACK.y, WORKS_RACK.z + 2000]),
      'rejected',
    );
    assert.equal(await s.action({ op: 'rail.footTake', rack: 0 }, spot(WORKS_RACK)), 'accepted');
    assert.equal(
      await s.action({ op: 'rail.footSet', site: 1 }, spot(WORKS_RACK)),
      'rejected',
      'the cradle is at Home',
    );
  } finally {
    await s.done();
  }
});

test('works host: one kiln feed of 16 logs and 16 stone is one accepted action of 32 that saves and restarts', async () => {
  // Separate capacities: 16 logs with the pack and 16 stone with the breaker ride one back together.
  const s = fixture('works-open');
  chopTo(s, 'a', WORKS.kilnLogs);
  for (const spot of WORKS_ROCKS)
    while (rocks(s.w)[spot.id]!.left > 0) assert.ok(act(s, 'a', 'rail.mine', { id: spot.id }) > 0);
  assert.deepEqual([account(s.w, 'a')!.carry, account(s.w, 'a')!.stone], [WORKS.kilnLogs, WORKS.kilnStone]);
  const r = await host('kiln-both', s);
  try {
    assert.equal(await r.action({ op: 'rail.kiln' }, spot(WORKS_KILN)), 'accepted');
    assert.deepEqual([works(r.w).logs, works(r.w).stone], [WORKS.kilnLogs, WORKS.kilnStone]);
    assert.ok(works(r.w).lit >= 0, 'lit by the one feed');
    assert.deepEqual([account(r.w, 'a')!.carry, account(r.w, 'a')!.stone], [0, 0]);
    // The outcome (accepted 32) is in the checkpoint: it saves and loads under the outcome bound.
    await r.restart();
    assert.ok(works(r.w).lit >= 0);
  } finally {
    await r.done();
  }
});

// Review of separate-capacities (18 November 2026): the 16-rows driven through r:edit on the real host, from the
// back's first chop and strike, with nothing staged in process: logs fill to 16 with the pack and then refuse; stone
// fills to 8, refuses, then fills to 16 once the breaker is taken (capacity rising mid-load) and refuses again; each
// refusal spends no source; the full back survives a save and restart.
test('works host: logs to 16 with the pack and stone to 8, then 16 with the breaker, each full row refusing, through r:edit', async () => {
  const r = await host('rows', fixture('works-arrive'));
  try {
    assert.deepEqual([account(r.w, 'a')!.carry, account(r.w, 'a')!.stone, works(r.w).breaker], [0, 0, 1]);
    const chopAt = () => {
      const k = trees(r.w).findIndex((t) => t.left > 0);
      const [id, x, z] = RAILWAY_SOURCES[k]!;
      return { k, e: { op: 'rail.chop', id, yaw: 0, collapsed: false }, at: [x, 0, z] as At };
    };
    // The seeds hold the proper axe from the lit forge on: 5 a stroke, the fourth topping the row up (5, 5, 5, 1).
    for (let i = 0; i < 4; i++) {
      const c = chopAt();
      assert.equal(await r.action(c.e, c.at), 'accepted', `chop ${i}`);
    }
    assert.equal(account(r.w, 'a')!.carry, 16, 'a full row of 16 logs with the proper axe');
    const c = chopAt();
    const left = trees(r.w)[c.k]!.left;
    assert.equal(await r.action(c.e, c.at), 'noop', 'logs full');
    assert.equal(trees(r.w)[c.k]!.left, left, 'and no tree spent');
    const strike = (id: number) => r.action({ op: 'rail.mine', id }, [RAIL_ROCKS[id]!.x, 0, RAIL_ROCKS[id]!.z]);
    for (let i = 0; i < 4; i++) assert.equal(await strike(1), 'accepted', `strike ${i}`);
    assert.equal(account(r.w, 'a')!.stone, 8, 'stone fills its own row beside 16 logs');
    assert.equal(await strike(2), 'noop', 'stone full before the breaker');
    assert.equal(rocks(r.w)[2]!.left, 8, 'and no rock spent');
    assert.equal(
      await r.action({ op: 'rail.breaker' }, spot(WORKS_BREAKER)),
      'accepted',
      'a full back takes the breaker',
    );
    for (let i = 0; i < 4; i++) assert.equal(await strike(2), 'accepted', `strike after the breaker ${i}`);
    assert.deepEqual([account(r.w, 'a')!.carry, account(r.w, 'a')!.stone], [16, 16]);
    assert.equal(await strike(3), 'noop', 'stone full at 16');
    assert.equal(rocks(r.w)[3]!.left, 8);
    await r.restart();
    assert.deepEqual([account(r.w, 'a')!.carry, account(r.w, 'a')!.stone], [16, 16], 'a full back saves and loads');
  } finally {
    await r.done();
  }
});

test('works host: a restart mid-cast keeps rack and poured; a restart with the wagon loaded keeps its footings', async () => {
  const lit = fixture('works-lit');
  advanceWorks(lit, WORKS.castTicks);
  const r = await host('cast', lit);
  try {
    assert.equal(await r.action({ op: 'rail.footTake', rack: 0 }, spot(WORKS_RACK)), 'accepted');
    await r.ticks(40);
    const before = { works: { ...works(r.w) }, clock: { ...worksClock(r.w) } };
    assert.equal(before.works.rack, WORKS.rackCap, 'the room came back at once');
    await r.restart();
    assert.deepEqual({ ...works(r.w) }, before.works, 'rack and poured survive');
    assert.deepEqual({ ...worksClock(r.w) }, before.clock, 'and the cast clock');
    await r.ticks(WORKS.castTicks);
    assert.equal(works(r.w).poured, before.works.poured, 'a full rack waits');
    assert.equal(footingTotal(r.w), works(r.w).poured);
  } finally {
    await r.done();
  }
  const wagon = fixture('wagon-on');
  // The wagon couples to whichever line-2 train reaches the Village first.
  const slot = trains(wagon.w).findIndex((r) => r.wagon);
  assert.ok(slot >= 0, 'the wagon is coupled');
  for (let guard = 0; train(wagon.w, slot).foot === 0; guard++) {
    assert.ok(guard < 4000, 'the wagon loads at the quarry');
    advanceWorks(wagon, 1);
  }
  const t = await host('wagon', wagon);
  try {
    const row = { ...train(t.w, slot) };
    assert.ok(row.wagon && row.foot > 0);
    await t.restart();
    assert.deepEqual({ ...train(t.w, slot) }, row);
    assert.equal(footingTotal(t.w), works(t.w).poured);
  } finally {
    await t.done();
  }
});

test('works host: an aged footing pile with nobody near goes back to the Works rack', async () => {
  const r = await host('pile', fixture('works-lit'));
  try {
    const rack = WORKS_RACK;
    const ground: At = [rack.x + 200, rack.y, rack.z];
    assert.equal(await r.action({ op: 'rail.footTake', rack: 0 }, spot(rack)), 'accepted');
    assert.equal(
      await r.action({ op: 'rail.drop', n: 1, kind: 3, x: ground[0], y: ground[1], z: ground[2] }, ground),
      'accepted',
    );
    const pile = () => piles(r.w).find((p) => p.kind === 3);
    assert.ok(pile());
    const before = works(r.w).rack;
    // Someone standing by keeps it on the ground.
    r.later(22 * 60000);
    for (let k = 0, n = piles(r.w).length; k <= n; k++) {
      r.people.list = [{ pid: 'b', x: ground[0] / 100, z: ground[2] / 100, at: r.now() + 100 }];
      await r.ticks(1);
      r.later(60000);
    }
    assert.deepEqual(
      piles(r.w).map((p) => p.kind),
      [3],
      'every other pile went back; this one is protected while someone is near',
    );
    r.people.list = [];
    // One recovered pile per pulse, lowest id first: the older piles of earlier fixtures go back before it.
    for (let k = 0; pile() && k < 128; k++) {
      r.later(60000);
      await r.ticks(1);
    }
    assert.equal(pile(), undefined);
    assert.equal(works(r.w).rack, before + 1);
    await r.restart();
    assert.equal(works(r.w).rack, before + 1);
    assert.equal(footingTotal(r.w), works(r.w).poured);
  } finally {
    await r.done();
  }
});

test('works host: a briefly returning footing carrier gets a fresh grace; the rack return survives restart', async () => {
  // The reviewer's case: the kiln casts exactly the sixteen the sites need, so a footing kept by a leaver would stop
  // the pier at eleven for good.
  const r = await host('leaver', fixture('wagon-on'));
  try {
    const now = () => works(r.w);
    const foot = () => account(r.w, 'a')!.foot;
    const grace = () => r.h.rules.railTune.get('railBeamGraceS') * 1000;
    assert.equal(await r.action({ op: 'rail.footTake', rack: 0 }, spot(WORKS_RACK)), 'accepted');
    // A restart ends every session; whoever comes back within the grace still carries it.
    await r.restart();
    r.later(grace());
    await r.ticks(3);
    assert.equal(foot(), 1, 'back in a new session: still on their back');
    await briefReturn(r);
    assert.equal(foot(), 1, 'the second absence has its own grace');
    const before = { ...now() };
    r.later(grace());
    await r.ticks(3);
    assert.equal(foot(), 0);
    // Back on the Works rack, besides whatever the kiln cast meanwhile (it may run over six; the kiln then waits).
    assert.equal(now().rack, before.rack + 1 + now().poured - before.poured);
    assert.equal(footingTotal(r.w), now().poured);
    await r.restart();
    assert.equal(foot(), 0, 'a restart does not bring it back');
    assert.equal(footingTotal(r.w), now().poured);
  } finally {
    await r.done();
  }
});

type Host = Awaited<ReturnType<typeof host>>;
/** Away almost the whole grace, then back in a new session (r:open) and gone again before any rule tick saw them. */
async function briefReturn(r: Host) {
  r.h.depart('s');
  await r.ticks(1);
  r.later(r.h.rules.railTune.get('railBeamGraceS') * 1000 - 1000);
  r.h.deliver({ t: 'r:open' }, 's');
  r.h.depart('s');
  r.later(1500);
  await r.ticks(1);
}
test('works host: 128 piles survive restart and a chunked late join', async () => {
  const seed = atPileCeiling();
  const expected = pilesWithIds(seed.w);
  assert.equal(expected.length, 128);
  const r = await host('ceiling', seed);
  try {
    await r.restart();
    assert.deepEqual(pilesWithIds(r.w), expected);
    const late = createRailwayMirror();
    r.h.replication.addClient('late');
    r.h.replication.commit(r.h.sync.roomStep());
    let chunks = 0;
    r.h.replication.flush(r.h.sync.roomStep(), (cid, packet, json) => {
      if (cid !== 'late') return;
      chunks++;
      assert.ok(late.mirror.apply(JSON.parse(json), r.now()));
      if (packet.m) assert.equal(pilesWithIds(late.confirmed()).length, 0);
    });
    assert.ok(chunks > 1);
    assert.deepEqual(pilesWithIds(late.confirmed()), expected);
  } finally {
    await r.done();
  }
});
test('works host: a boiler carrier back for less than a rule tick gets a fresh grace, then it goes to the pedestal', async () => {
  const r = await host('brief-boiler', railwayAtTrains('boiler'));
  try {
    const boilerNow = () => boiler(r.w);
    const grace = r.h.rules.railTune.get('railBeamGraceS') * 1000;
    assert.equal(
      await r.action({ op: 'rail.boilerTake', revision: boilerNow().revision }, spot(LINE2_BOILER)),
      'accepted',
    );
    await briefReturn(r);
    assert.equal(invariant(r.w), null);
    assert.deepEqual([boilerNow().state, boilerNow().holder], ['held', 'a'], 'the second absence has its own grace');
    r.later(grace);
    await r.ticks(1);
    assert.deepEqual([boilerNow().state, boilerNow().holder], ['pedestal', '']);
    assert.deepEqual([boilerNow().x, boilerNow().y, boilerNow().z], spot(LINE2_BOILER));
    assert.equal(invariant(r.w), null);
  } finally {
    await r.done();
  }
});
test('works host: a beam carrier back for less than a rule tick gets a fresh grace, then it lies where they stood', async () => {
  const r = await host('brief-beam', atBeam());
  try {
    const beamNow = () => beam(r.w);
    const grace = r.h.rules.railTune.get('railBeamGraceS') * 1000;
    assert.equal(
      await r.action({ op: 'rail.beamTake', revision: beamNow().revision }, [beamNow().x, 0, beamNow().z]),
      'accepted',
    );
    const stood = [beamNow().x, beamNow().y, beamNow().z];
    await briefReturn(r);
    assert.equal(invariant(r.w), null);
    assert.deepEqual([beamNow().state, beamNow().holder], ['held', 'a'], 'the second absence has its own grace');
    r.later(grace);
    await r.ticks(1);
    assert.deepEqual([beamNow().state, beamNow().holder], ['ground', '']);
    assert.deepEqual([beamNow().x, beamNow().y, beamNow().z], stood, 'where they stood');
    assert.equal(invariant(r.w), null);
  } finally {
    await r.done();
  }
});
