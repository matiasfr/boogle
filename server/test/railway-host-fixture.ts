import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createStore } from '../src/store.ts';
import { createRailwayWorldHost } from '../src/host/world-host.ts';
import { railwayRoomId } from '../../src/world/railway-namespace.ts';
import { railwayCheck } from '../../src/sim/railway-check.ts';
import { createRailwayMirror } from '../../src/world/railway-replicate.ts';
import { invariant, type Seed } from '../../test/helpers/rail.ts';
type Obj = Record<string, unknown>;
type At = [number, number, number];
/** A real host on a temp store, loaded with an accepted fixture; actions go through r:edit with their actor's spot. */
export async function host(name: string, fixture: Seed, players: Record<string, string> = { s: 'a' }) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), `boogle-steel-${name}-`));
  const store = createStore({ dataDir: dir, maxRooms: 2 });
  await store.init();
  let now = 1800000000000;
  const sent: Obj[] = [];
  const make = () => {
    const made = createRailwayWorldHost({
      roomId: railwayRoomId(`steel-${name}`),
      store,
      tick: false,
      now: () => now,
      pidOf: (sid) => players[sid] ?? null,
      positions: () => [],
    });
    made.onSend((m) => sent.push(m));
    return made;
  };
  let h = make();
  // Clients that read the replication (`connect`): each a mirror filled from the packets the host sends it.
  const mirrors = new Map<string, ReturnType<typeof createRailwayMirror>>();
  // Every replication packet each mirror was sent, as sent (the effect events other players' views play).
  const packets: { cid: string; p: Obj }[] = [];
  const ticks = async (n: number) => {
    for (let i = 0; i < n; i++) {
      now += 100;
      h.step(0.1);
      if (!mirrors.size) continue;
      h.replication.commit(h.sync.roomStep());
      h.replication.flush(h.sync.roomStep(), (cid, _p, json) => {
        packets.push({ cid, p: JSON.parse(json) as Obj });
        assert.ok(mirrors.get(cid)?.mirror.apply(JSON.parse(json), 0), 'a well-formed packet');
      });
    }
    await h.sync.whenDurable();
  };
  await h.whenReady();
  while (h.sync.world.tick <= fixture.t) await ticks(1);
  h.rules.railway.world().load(JSON.parse(JSON.stringify(fixture.w.snapshot())), railwayCheck);
  h.rules.railway.touchAll();
  const sessions: Record<string, { epoch: number; request: number }> = {};
  for (const sid of Object.keys(players)) {
    if (sid.startsWith('unopened')) continue;
    h.deliver({ t: 'r:open' }, sid);
    await ticks(3);
    const session = sent.findLast((m) => m.t === 'r:session' && m.to === sid)!;
    sessions[sid] = { epoch: Number(session.epoch), request: Number(session.next) - 1 };
  }
  return {
    get w() {
      return h.rules.railway.world();
    },
    ticks,
    packets,
    /** The room's rule tick now. */
    get tick() {
      return h.sync.world.tick;
    },
    /** A client joins the replication now; its mirror's world once the whole state has reached it. */
    connect(cid: string) {
      const m = createRailwayMirror();
      mirrors.set(cid, m);
      h.replication.addClient(cid);
      return () => (m.synced() ? m.world() : undefined);
    },
    later(ms: number) {
      now += ms;
    },
    get tune() {
      return h.rules.railTune.tune;
    },
    /** An orderly restart (a deploy): the room saves on close and comes back from its save. */
    async restart() {
      await h.close({ save: true });
      mirrors.clear();
      h = make();
      await h.whenReady();
    },
    open: (sid: string) => h.deliver({ t: 'r:open' }, sid),
    depart: (sid: string) => h.depart(sid),
    grace: () => h.rules.railTune.get('railBeamGraceS') * 1000,
    /** Several r:edits delivered back to back on one rule tick (no step between), each with its own session. */
    async race(edits: [Obj, At, string][]) {
      now += 1000;
      const keys = edits.map(([e, at, sid]) => {
        const x = sessions[sid]!;
        h.deliver({ t: 'r:edit', e: { ...e, epoch: x.epoch, request: ++x.request, at, ms: now - 1800000000000 } }, sid);
        return [sid, x.epoch, x.request] as const;
      });
      await h.sync.whenDurable();
      assert.equal(invariant(h.rules.railway.world()), null);
      return keys.map(([sid, epoch, request]) => h.rules.railway.outcome(players[sid]!, epoch, request)?.status);
    },
    /** An r:edit from a socket whose player never opened a railway session (r:open). */
    async stranger(e: Obj, at: At, sid: string) {
      now += 1000;
      h.deliver({ t: 'r:edit', e: { ...e, epoch: 1, request: 1, at, ms: now - 1800000000000 } }, sid);
      await h.sync.whenDurable();
      return h.rules.railway.outcome(players[sid] ?? sid, 1, 1)?.status;
    },
    async action(e: Obj, at: At, sid = 's') {
      const x = sessions[sid]!;
      now += 1000;
      h.deliver({ t: 'r:edit', e: { ...e, epoch: x.epoch, request: ++x.request, at, ms: now - 1800000000000 } }, sid);
      await h.sync.whenDurable();
      assert.equal(invariant(h.rules.railway.world()), null);
      return h.rules.railway.outcome(players[sid]!, x.epoch, x.request)?.status;
    },
    async done() {
      await h.close({ save: false }).catch(() => {});
      await fs.rm(dir, { recursive: true, force: true });
    },
  };
}
