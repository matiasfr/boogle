import { readFileSync } from 'node:fs';
import * as THREE from 'three/webgpu';
import { sourceModule } from '../dev/level/source.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBuoyAlley } from '../src/entities/route-greybox/buoy-alley.ts';
import { SIGNAL_HOUSES } from '../src/sim/railway-route.ts';
import { createLimiter } from '../src/sim/social.ts';
import { chimeCalls, townAnswer } from '../src/entities/town/signal-timing.ts';

test('two foghorn pulls a second apart finish both two-tone calls', () => {
  const calls = chimeCalls(2, 1250),
    notes: number[] = [];
  for (const t of [0, 1000, 1250, 2250]) {
    if (t < 1250) calls.pull(t, String(t));
    calls.update(t, (note) => notes.push(note));
  }
  assert.deepEqual(notes, [0, 0, 1, 1]);
});
test('Port Quay calls reach the other four towns and share their greeting cooldown', () => {
  let now = 0,
    receive!: (m: unknown, from: string) => void,
    honk!: (p: { x: number; z: number }) => void,
    tick!: () => void;
  const slots = [0, ...SIGNAL_HOUSES.map((s) => s.slot)];
  const answers = new Map(slots.map((s) => [s, townAnswer()]));
  const sounds: number[] = [];
  const bindings = {
    THREE,
    SIGNAL_HOUSES,
    createLimiter,
    Plot: {},
    localTownPulls: new Set(),
    performance: { now: () => now },
    answerFor: (s: number) => answers.get(s),
    conversation: { open: false },
    onHonk: (f: typeof honk) => {
      honk = f;
      return () => {};
    },
    // This room chose its bellhouse on the first Ring plot.
    plotBuilt: (_world: unknown, slot: number) => slot !== 17 && slot !== 33 && slot !== 65,
    railwayWorldRead: () => ({
      ready: () => true,
      tick: () => 100,
      world: () => ({
        lookup: (_: unknown, s: number) => s,
        get: (_: unknown, s: number) => SIGNAL_HOUSES.find((h) => h.slot === s),
      }),
    }),
    onRoomReady: (f: (r: unknown) => void) =>
      f({
        onMessage: (fn: typeof receive) => {
          receive = fn;
          return () => {};
        },
      }),
    windChime: (x: number) => sounds.push(SIGNAL_HOUSES.find((s) => s.at.x === x)!.slot),
    foghornNote: () => sounds.push(64),
  };
  const owner = {
    alive: true,
    add() {},
    cleanup() {},
    animate(fn: () => void) {
      tick = fn;
    },
  };
  const { createSignalAnswers } = sourceModule<typeof import('../src/entities/town/signal-answers.ts')>(
    readFileSync('src/entities/town/signal-answers.ts', 'utf8'),
    bindings,
  );
  const { townGreeting } = sourceModule<typeof import('../src/entities/town/greeting.ts')>(
    readFileSync('src/entities/town/greeting.ts', 'utf8'),
    bindings,
  );
  const scope = owner as unknown as Parameters<typeof townGreeting>[0];
  createSignalAnswers(scope);
  const home = townGreeting(
    scope,
    0,
    { x: 0, z: 0 },
    () => true,
    () => sounds.push(0),
  );
  const port = townGreeting(
    scope,
    64,
    { x: 100, z: 0 },
    () => true,
    () => sounds.push(64),
  );
  receive({ t: 'foghorn', id: 64 }, 'one');
  now = 800;
  tick();
  home(now);
  assert.deepEqual(sounds, [16, 32, 48, 0]);
  honk({ x: 100, z: 0 });
  now = 1200;
  port(now);
  assert.equal(sounds.at(-1), 64);
  receive({ t: 'bell', id: 16 }, 'two');
  now = 2000;
  tick();
  home(now);
  assert.equal(sounds.length, 5);
  now = 4400;
  receive({ t: 'bell', id: 16 }, 'two');
  now = 5200;
  tick();
  home(now);
  assert.deepEqual(sounds.slice(5), [32, 48, 64, 0]);
});
test('local and less frequent remote poses give the same 5 m/s kick', () => {
  for (const display of [30, 60, 120]) {
    for (const [id, rate] of [
      ['local', 60],
      ['friend', 15],
    ] as const) {
      const alley = createBuoyAlley();
      for (let frame = 0; frame < display; frame++) {
        const sample = Math.floor((frame * rate) / display) / rate;
        alley.update(1 / display, new Map([[id, { x: 0, z: -1 + 5 * sample }]]));
        if (alley.ball.vz > 0) break;
      }
      // The kick has already experienced one display frame of rolling drag.
      assert.ok(Math.abs(alley.ball.vz * Math.exp(0.48 / display) - 10) < 1e-8, id + ' at ' + display);
    }
  }
});
for (const hz of [30, 60, 120]) {
  test('ball and walking contacts, reset and late poses at ' + hz + ' FPS', () => {
    const alley = createBuoyAlley(),
      dt = 1 / hz;
    const physicsTime = (frame: number) => Math.floor((frame * 60) / hz) / 60;
    const move = (x: number, z: number) => alley.update(dt, new Map([['friend', { x, z }]]));
    // Kick once at walking speed, then leave before the roll reaches the pins.
    for (let i = 0; i < hz / 2; i++) move(0, -1 + 5 * physicsTime(i));
    for (let i = 0; i < hz * 3; i++) alley.update(dt, new Map());
    assert.equal(alley.pins.filter((p) => p.down).length, 6);
    for (let i = 0; i < hz * 6 + 1; i++) alley.update(dt, new Map());
    assert.equal(alley.pins.filter((p) => !p.down).length, 6);
    // Fresh pose has no movement history. Walking through the rack scatters the centre pins.
    move(0, 9);
    for (let i = 1; i <= hz; i++) move(0, 9 + 4 * physicsTime(i));
    assert.deepEqual(
      alley.pins.map((p) => p.down),
      [true, true, true, false, true, false],
    );
    alley.reset();
    assert.equal(alley.pins.filter((p) => !p.down).length, 6);
    assert.equal(alley.ball.z, 1);
  });
}

for (const mode of ['held', 'seated'] as const)
  test('the buoy alley leaves a ' + mode + ' player and the pins alone', () => {
    const pos = new THREE.Vector3(2.5, 1, -12);
    const root = new THREE.Group();
    const velocity = new THREE.Vector3(0, 0, -5);
    const { createQuayToys } = sourceModule<typeof import('../src/entities/route-greybox/quay-town-toys.ts')>(
      readFileSync('src/entities/route-greybox/quay-town-toys.ts', 'utf8'),
      {
        THREE,
        createBuoyAlley,
        performance,
        inputState: { [mode]: true },
        me: { body: { position: pos, velocity } },
        remotes: new Map(),
        createGhostOutlines: () => ({ box() {}, commit() {}, mesh: { visible: false } }),
        thump() {
          throw Error('held avatar hit pins');
        },
        bell() {
          throw Error('held avatar scored');
        },
      },
    );
    const owner = { add: (...children: THREE.Object3D[]) => root.add(...children), cleanup() {} };
    const toy = createQuayToys(
      owner as unknown as Parameters<typeof createQuayToys>[0],
      (x, z, y) => new THREE.Vector3(x, y, z),
      0,
    );
    for (let i = 0; i < 60; i++) {
      pos.z = -12 - i / 12;
      const before = pos.clone();
      toy.update(13, 0, Infinity, 1 / 60);
      assert.deepEqual(pos, before);
      assert.deepEqual(velocity.toArray(), [0, 0, -5]);
    }
  });
