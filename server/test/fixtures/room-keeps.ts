// Each invocation owns one localhost service. Only the disk volume crosses the process boundary.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createService, loadConfig } from '../../src/server.ts';
import type { createRailwayWorldHost } from '../../src/host/world-host.ts';
import { fixtureToken, seedPrincipal } from '../helpers/accounts.ts';
import { roomUrl, WS_PROTOCOL } from '../../../src/net/ws-wire.ts';
import { railwayRoomId } from '../../../src/world/railway-namespace.ts';
import { RAILWAY_SOURCES } from '../../../src/sim/railway-layout.ts';
import { railwayCheck } from '../../../src/sim/railway-check.ts';
import { account, jobs, qjobs, towns, till, trees } from '../../../src/sim/railway-rows.ts';
import { Plot, Leg } from '../../../src/sim/railway-components.ts';

const [dir, phase] = process.argv.slice(2);
assert.ok(dir && (phase === 'leave' || phase === 'return'));
const first = phase === 'leave';
const room = railwayRoomId('keeps');
const token = fixtureToken('carrier');
const start = 1800000000000;
let now = start + (first ? 0 : 3600000);
Date.now = () => now;
const svc = createService(
  loadConfig(
    { DATA_DIR: dir, SERVER_ROOMS: '*', ROOM_PAUSE_MS: '10' },
    { reconnectGraceMs: 10, housekeepMs: 10, log: () => {} },
  ),
);
const base = 'http://127.0.0.1:' + (await svc.listen(0));
const host = () => svc.roomHost()!.room(room)!.world as ReturnType<typeof createRailwayWorldHost>;
async function until(check: () => boolean, label: string) {
  const end = performance.now() + 5000;
  while (!check()) {
    assert.ok(performance.now() < end, label);
    await delay(5);
  }
}
async function join(pid: string) {
  if (first) seedPrincipal(dir!, pid, fixtureToken(pid));
  const ws = new WebSocket(roomUrl(base, room, { self: pid + phase, b: 'test' }), WS_PROTOCOL);
  let epoch = 0,
    listed = false;
  ws.onopen = () => ws.send(JSON.stringify({ t: 'auth', token: fixtureToken(pid) }));
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(String(data));
    if (m.t === 'list' && m.last) listed = true;
    if (m.d?.t === 'r:session') epoch = m.d.epoch;
  };
  await until(() => listed, 'authenticated roster for ' + pid);
  await host().whenReady();
  ws.send(JSON.stringify({ t: 'm', d: { t: 'r:open' } }));
  await until(() => epoch > 0, 'authenticated railway session for ' + pid);
  return { ws, epoch };
}
try {
  const observer = first ? await join('observer') : undefined;
  if (first) {
    const seed = JSON.parse(await fs.readFile(path.join(dir, 'fixture.json'), 'utf8'));
    const h = host();
    while (h.sync.world.tick < seed.t) h.step(0.1);
    await h.sync.whenDurable();
    h.rules.railway.world().load(seed.snapshot, railwayCheck);
    h.rules.railway.touchAll();
  }
  const carrier = await join('carrier');
  const response = await fetch(base + (first ? '/account/create' : '/account/session'), {
    method: first ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    ...(first && { body: '{}' }),
  });
  assert.equal(response.status, 200);
  const { pid, accountId } = await response.json();
  assert.equal(pid, 'carrier');
  assert.ok(accountId);
  const h = host();
  assert.equal(h.status().badSave, false);
  const w = h.rules.railway.world();
  if (first) {
    const tree = trees(w).find((row) => row.left > 0)!;
    const [id, x, z] = RAILWAY_SOURCES[tree.slot]!;
    carrier.ws.send(
      JSON.stringify({
        t: 'm',
        d: {
          t: 'r:edit',
          e: {
            op: 'rail.chop',
            id,
            yaw: 0,
            collapsed: false,
            epoch: carrier.epoch,
            request: 1,
            ms: 100,
            at: [x, 0, z],
          },
        },
      }),
    );
    await until(() => Boolean(h.rules.railway.outcome(pid, carrier.epoch, 1)), 'chop receipt');
    assert.equal(h.rules.railway.outcome(pid, carrier.epoch, 1)?.status, 'accepted');
  }
  const facts = () => {
    const a = account(w, pid)!;
    assert.ok(a.carry > 0, 'returning carrier has logs');
    const plots: unknown[] = [],
      legs: unknown[] = [];
    w.each([Plot], (_id, p) => plots.push({ ...p }));
    w.each([Leg], (_id, l) => legs.push([l.slot, l.laid]));
    const { epoch: _epoch, request: _request, ...inventory } = a;
    return {
      pid,
      accountId,
      inventory,
      plots,
      legs,
      jobs: [...jobs(w), ...qjobs(w)].map((j) => [j.slot, j.completion, j.delivered]),
      pools: towns(w).map((t) => [t.wood, t.stone, t.salt, t.copper, t.steel]),
      boogles: till(w).boogles,
      spent: till(w).spent,
    };
  };
  const before = facts();
  if (observer) {
    carrier.ws.close();
    await until(() => svc.roomHost()!.room(room)!.status().players === 1, 'observer remains');
    observer.ws.close();
    await until(() => h.paused(), 'empty room paused');
    const tick = h.sync.world.tick;
    now += 3600000;
    h.step(0.1);
    assert.equal(h.sync.world.tick, tick);
    assert.deepEqual(facts(), before);
  }
  console.log(JSON.stringify(before));
} finally {
  await svc.close();
}
