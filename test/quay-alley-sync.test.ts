import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Vector3 } from 'three';
import { sourceModule } from '../dev/level/source.ts';
import { createBuoyAlley } from '../src/entities/route-greybox/buoy-alley.ts';
import type { QuayBall } from '../src/entities/route-greybox/quay-alley-sync.ts';
import { finiteArr, lerp, r2 } from '../src/math.ts';
import { createSnaps } from '../src/netplay/snaps.ts';

// Exercise production arbitration and buffering with different clocks/registrations for each tab.

function tab(id: string) {
  let now = 2000;
  const performance = { now: () => now };
  const remotes = new Map<string, { peer: string; visible: boolean }>();
  let remove!: (peer: { peer: string }) => void;
  let presence!: () => QuayBall | null;
  let receive!: (peer: { peer: string }, pr: { quayBall: unknown }, time: number) => void;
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
  const { quayAlley: lane } = sourceModule<typeof import('../src/entities/route-greybox/quay-alley-sync.ts')>(
    readFileSync('src/entities/route-greybox/quay-alley-sync.ts', 'utf8'),
    {
      createBuoyAlley,
      createOwnerSync,
      performance,
      INTERP_MS: 100,
      onNetState() {},
      r2,
      lerp,
      addPresenceField: (key: string, get: typeof presence) => {
        assert.equal(key, 'quayBall');
        presence = get;
      },
      onRemotePresence: (fn: typeof receive) => {
        receive = fn;
      },
    },
  );
  return {
    heldDisc() {
      let receiveDisc!: (r: { peer: string }, pr: { frisbee: unknown }, time: number) => void;
      const toy = sourceModule<typeof import('../src/entities/frisbee/state.ts')>(
        readFileSync('src/entities/frisbee/state.ts', 'utf8'),
        {
          createOwnerSync,
          Vector3,
          addPresenceField() {},
          onRemotePresence: (fn: typeof receiveDisc) => {
            receiveDisc = fn;
          },
        },
      );
      toy.enableDisc(new Vector3());
      const holder = { peer: 'holder', visible: true };
      remotes.set(holder.peer, holder);
      receiveDisc(holder, { frisbee: { ...wire, h: 1, v: [0, 0, 0] } }, now);
      return {
        disc: toy.disc,
        step(ms: number) {
          now += ms;
          toy.updateDisc(now, 0);
        },
      };
    },
    lane,
    presence,
    hear(peer: string, wire: unknown) {
      if (!remotes.has(peer)) remotes.set(peer, { peer, visible: true });
      receive(remotes.get(peer)!, { quayBall: wire }, now);
    },
    leave(peer: string) {
      remotes.delete(peer);
      remove({ peer });
    },
    step(ms: number, z?: number) {
      now += ms;
      return lane.update(ms / 1000, new Map(z === undefined ? [] : [['local', { x: 0, z }]]));
    },
  };
}
const wire: QuayBall = { e: 2, p: [0, 0, 4], v: [0, 0, 4], q: [0, 0, 0, 1], pins: 1 };
const quiet = { hits: 0, strike: false };

test('first and reconnected observations hydrate silently; one live pin edge sounds once', () => {
  const b = tab('b');
  b.hear('a', wire);
  b.lane.enable(true);
  assert.deepEqual(b.step(10), quiet);
  assert.equal(b.lane.ball.z, 4);
  assert.ok(b.lane.pins[0]!.age >= 2);
  b.hear('a', { ...wire, pins: 3, p: [0, 0, 4.15] });
  assert.deepEqual(b.step(95), quiet);
  assert.ok(b.lane.ball.z > 4 && b.lane.ball.z < 4.15);
  assert.deepEqual(b.step(6), { hits: 1, strike: false });
  assert.deepEqual(b.step(5), quiet);
  b.leave('a');
  b.hear('a', { ...wire, p: [0, 0, 12], pins: 63, resetIn: 1 });
  assert.deepEqual(b.step(1), quiet);
  assert.equal(b.lane.ball.z, 12);
  assert.ok(b.lane.pins.every((p) => p.down && p.age >= 2));
});

test('contact claims the sampled lane, the other player resets, and stream-out clears the field', () => {
  const a = tab('a'),
    b = tab('b');
  for (const peer of [a, b]) peer.lane.enable(true);
  b.lane.reset();
  a.hear('b', b.presence());
  a.step(30, 0);
  assert.equal(a.presence(), null);
  a.step(50, 0.25);
  const roll = a.presence()!;
  assert.equal(roll.e, 2);
  assert.ok(roll.v[2]! > 9);
  b.hear('a', roll);
  b.step(1);
  assert.equal(b.presence(), null);
  b.lane.reset();
  assert.deepEqual(b.presence(), { ...wire, e: 3, p: [0, 0, 1], v: [0, 0, 0], pins: 0 });
  a.hear('b', b.presence());
  a.step(1);
  assert.equal(a.lane.ball.z, 1);
  b.lane.enable(false);
  assert.equal(b.presence(), null);
  b.lane.reset();
  assert.equal(b.presence(), null);
});

test('orphan waits then advances the last sampled roll and preserves the strike timer', () => {
  const b = tab('b');
  b.lane.enable(true);
  b.hear('a', { ...wire, pins: 63, resetIn: 2 });
  b.step(5);
  b.leave('a');
  b.step(1);
  b.step(599);
  assert.equal(b.presence(), null);
  b.step(10);
  assert.equal(b.presence()!.e, 3);
  assert.equal(b.presence()!.p[2], 4.04);
  assert.equal(b.presence()!.pins, 63);
  assert.equal(b.presence()!.resetIn, 1.99);
  b.step(2000);
  assert.equal(b.presence()!.pins, 0);
});

test('malformed and missing claims cannot move the ball or win an epoch', () => {
  for (const invalid of [
    undefined,
    { e: undefined },
    { e: 2 ** 48 },
    { p: [0, 0, Infinity] },
    { v: [50, 0, 0] },
    { pins: 64 },
    { q: [] },
    { pins: 63, resetIn: -1 },
  ]) {
    const b = tab('b');
    b.lane.enable(true);
    b.hear('a', invalid && { ...wire, ...invalid });
    b.step(50);
    assert.equal(b.lane.ball.z, 1);
    b.lane.reset();
    assert.equal(b.presence()!.e, 1);
  }
});

test('a position jump across the rack or tee never counts as local contact', () => {
  const lane = createBuoyAlley();
  lane.update(1, new Map([['local', { x: 0, z: -1 }]]));
  assert.deepEqual(lane.update(1, new Map([['local', { x: 0, z: 14 }]])), quiet);
  assert.equal(lane.mask, 0);
  assert.equal(lane.ball.vz, 0);
});

test('a discontinuous owner sample snaps past the rack without a swept hit; a local pin bump takes over', () => {
  const b = tab('b');
  b.lane.enable(true);
  b.hear('a', { ...wire, pins: 0 });
  b.step(30, 9.5);
  b.hear('a', { ...wire, pins: 0, p: [0, 0, 13], v: [0, 0, 0] });
  assert.deepEqual(b.step(20, 9.5), quiet);
  assert.equal(b.lane.ball.z, 13);
  assert.equal(b.presence(), null);
  assert.deepEqual(b.step(100, 10), { hits: 1, strike: false });
  assert.deepEqual(b.presence(), { ...wire, e: 3, p: [0, 0, 13], v: [0, 0, 0], pins: 1 });
});

for (const hz of [30, 60, 120])
  test('60 Hz physics kicks at the same speed at ' + hz + ' FPS', () => {
    const b = tab('b');
    b.lane.enable(true);
    for (let frame = 0; frame < hz; frame++) {
      b.step(1000 / hz, -1 + (5 * Math.floor((frame * 60) / hz)) / 60);
      if (b.lane.ball.vz) break;
    }
    assert.ok(Math.abs(b.lane.ball.vz * Math.exp(0.48 / hz) - 10) < 1e-8);
  });

test('a watching owner hears the pin bump that transfers control', () => {
  const a = tab('a'),
    b = tab('b');
  for (const peer of [a, b]) peer.lane.enable(true);
  a.lane.reset();
  b.hear('a', a.presence());
  b.step(16, 9.75);
  assert.deepEqual(b.step(17, 9.85), { hits: 1, strike: false });
  a.hear('b', b.presence());
  assert.deepEqual(a.step(16), { hits: 1, strike: false });
  assert.deepEqual(a.step(16), quiet);
});

test('taking control at the tee preserves a pin already reported down by the owner', () => {
  const b = tab('b');
  b.lane.enable(true);
  const tee = { ...wire, p: [0, 0, 1], v: [0, 0, 0], pins: 0 };
  b.hear('a', tee);
  b.step(50, 0.1);
  // A bumps a pin at the far end just before B reaches the stationary ball.
  b.hear('a', { ...tee, pins: 1 });
  b.step(17, 0.2);
  assert.ok(b.presence()!.v[2]! > 8);
  assert.equal(b.presence()!.pins, 1);
});

test('claiming a delayed strike plays the last pin once and takes the remaining countdown', () => {
  const b = tab('b');
  b.lane.enable(true);
  const tee = { ...wire, p: [0, 0, 1], v: [0, 0, 0] };
  b.hear('a', { ...tee, pins: 31 });
  assert.deepEqual(b.step(50, 0.1), quiet);
  b.hear('a', { ...tee, pins: 63, resetIn: 1.25 });
  assert.deepEqual(b.step(20, 0.2), { hits: 1, strike: true });
  assert.equal(b.presence()!.resetIn, 1.23);
  assert.deepEqual(b.step(10), quiet);
  b.step(1230);
  assert.equal(b.presence()!.pins, 0);
});

test('a third player hears only the newly fallen pin on a continuous handoff', () => {
  const c = tab('c');
  c.lane.enable(true);
  c.hear('a', wire);
  assert.deepEqual(c.step(16), quiet);
  c.hear('b', { ...wire, e: 3, pins: 3 });
  assert.deepEqual(c.step(16), { hits: 1, strike: false });
  assert.deepEqual(c.step(16), quiet);
});

test('a visible silent strike owner yields and the adopted countdown resets the pins', () => {
  const b = tab('b');
  b.lane.enable(true);
  b.hear('a', { ...wire, pins: 63, resetIn: 2, v: [0, 0, 0] });
  b.step(1);
  b.step(600);
  b.step(600);
  assert.equal(b.presence()?.e, 3);
  b.step(2000);
  assert.equal(b.presence()?.pins, 0);
});

test('a strike owner resuming within 600 ms retains its countdown', () => {
  const b = tab('b');
  b.lane.enable(true);
  const strike = { ...wire, pins: 63, resetIn: 2 };
  b.hear('a', strike);
  b.step(599);
  b.hear('a', { ...wire, pins: 0 });
  b.step(599);
  assert.equal(b.presence(), null);
  assert.ok(b.lane.pins.every((pin) => !pin.down));
});

test('a short packet stall preserves a connected player holding the frisbee', () => {
  const remote = tab('watcher').heldDisc();
  remote.step(1);
  assert.equal(remote.disc.held, true);
  remote.step(601);
  remote.step(601);
  assert.equal(remote.disc.mine, false);
  assert.equal(remote.disc.held, true);
});

test('spectators keep a pin knocked down as the previous owner leaves', () => {
  const a = tab('a');
  const b = tab('b');
  for (const [watcher, other] of [
    [a, 'b'],
    [b, 'a'],
  ] as const) {
    watcher.lane.enable(true);
    watcher.hear(other, null);
    watcher.hear('c', { ...wire, pins: 0, v: [0, 0, 0] });
    watcher.step(16);
    watcher.leave('c');
    watcher.step(16);
    watcher.step(601);
  }
  a.step(16, 9.75);
  assert.deepEqual(a.step(17, 9.85), { hits: 1, strike: false });
  a.hear('b', b.presence());
  a.step(16);
  assert.equal(a.lane.pins[0]!.down, true);
});
