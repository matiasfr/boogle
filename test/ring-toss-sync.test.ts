import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sourceModule } from '../dev/level/source.ts';
import type { RingClaim } from '../src/entities/ring-island/ring-toss-sync.ts';
import { finiteArr, lerp, r2 } from '../src/math.ts';
import { createSnaps } from '../src/netplay/snaps.ts';

// Exercise production arbitration and buffering with different clocks/registrations for each tab.

function tab(id: string) {
  let now = 2000;
  const performance = { now: () => now };
  const remotes = new Map<string, { peer: string; visible: boolean }>();
  let remove!: (peer: { peer: string }) => void;
  let presence!: () => RingClaim | null;
  let receive!: (peer: { peer: string }, pr: { ringToss: unknown }, time: number) => void;
  const { createOwnerSync } = sourceModule<typeof import('../src/netplay/owner-sync.ts')>(
    readFileSync('src/netplay/owner-sync.ts', 'utf8'),
    {
      net: { myPeer: id, room: {}, readyAt: 0, state: 'live' },
      remotes,
      performance,
      createSnaps,
      finiteArr,
      lerp,
      INTERP_MS: 100,
      tabHidden: () => false,
      onPeerRemoved: (fn: typeof remove) => {
        remove = fn;
      },
      keepPresenceWhile() {},
      sendPresence() {},
    },
  );
  const { ringTossSync: lane } = sourceModule<typeof import('../src/entities/ring-island/ring-toss-sync.ts')>(
    readFileSync('src/entities/ring-island/ring-toss-sync.ts', 'utf8'),
    {
      onPeerRemoved() {},
      createOwnerSync,
      performance,
      INTERP_MS: 100,
      onNetState() {},
      r2,
      lerp,
      addPresenceField: (key: string, get: typeof presence) => {
        assert.equal(key, 'ringToss');
        presence = get;
      },
      onRemotePresence: (fn: typeof receive) => {
        receive = fn;
      },
    },
  );
  return {
    lane,
    presence,
    hear(peer: string, wire: unknown) {
      if (!remotes.has(peer)) remotes.set(peer, { peer, visible: true });
      receive(remotes.get(peer)!, { ringToss: wire }, now);
    },
    leave(peer: string) {
      remotes.delete(peer);
      remove({ peer });
    },
    step(ms: number) {
      now += ms;
      return lane.update();
    },
  };
}
const wire: RingClaim = { e: 2, p: [1, 1, 2], v: [0, 0, 0], q: [0, 0, 0, 1], m: 3, post: 1 };

test('late join snaps silently, a live ringer sounds once', () => {
  const b = tab('b');
  b.hear('a', wire);
  b.lane.enable(true);
  assert.equal(b.step(1), -1);
  assert.deepEqual(b.lane.body.p, wire.p);
  b.hear('a', { ...wire, m: 2, post: -1 });
  b.step(101);
  b.hear('a', wire);
  assert.equal(b.step(101), 1);
  assert.equal(b.step(1), -1);
});

for (const m of [1, 2, 3])
  for (const loss of ['departure', 'null', 'silence']) {
    test(`orphan mode ${m} recovers after ${loss}`, () => {
      const b = tab('b');
      b.lane.enable(true);
      b.hear('a', { ...wire, m, post: -1 });
      b.step(1);
      if (loss === 'departure') b.leave('a');
      if (loss === 'null') b.hear('a', null);
      b.step(601);
      b.step(601);
      assert.equal(b.presence()?.m, m === 1 ? 2 : m);
    });
  }

test('claim, higher epoch handoff and disable', () => {
  const b = tab('b');
  b.lane.enable(true);
  b.lane.claim(1);
  assert.equal(b.presence()?.m, 1);
  b.hear('a', wire);
  b.step(1);
  assert.equal(b.presence(), null);
  b.lane.claim(0);
  assert.equal(b.presence()?.e, 3);
  b.lane.enable(false);
  assert.equal(b.presence(), null);
});

test('invalid remote claims cannot win', () => {
  const b = tab('b');
  b.lane.enable(true);
  b.lane.claim(0);
  for (const change of [{ e: 2 ** 48 }, { p: [46, 0, 0] }, { v: [0, Infinity, 0] }, { m: 4 }, { post: 3 }, { q: [] }]) {
    b.hear('a', { ...wire, ...change });
    b.step(1);
    assert.ok(b.presence());
  }
});

test('picking the ring back up preserves a ringer received during interpolation', () => {
  const b = tab('b');
  b.lane.enable(true);
  const flight = { ...wire, m: 2, post: -1 };
  b.hear('a', flight);
  b.step(150);
  b.hear('a', flight);
  b.step(50);
  b.hear('a', wire);
  const hits = [b.step(50)];
  b.hear('a', { ...wire, m: 1, post: -1, e: wire.e + 1 });
  hits.push(b.step(16), b.step(101));
  assert.deepEqual(
    hits.filter((hit) => hit >= 0),
    [wire.post],
  );
});

test('a visible old-build peer cannot strand an orphaned held ring', () => {
  const b = tab('b');
  b.lane.enable(true);
  b.hear('a', undefined);
  b.hear('c', { ...wire, m: 1, post: -1 });
  b.step(1);
  b.leave('c');
  b.step(1);
  b.step(2000);
  assert.equal(b.presence()?.m, 2);
});
