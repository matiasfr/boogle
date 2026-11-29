import test from 'node:test';
import { readFileSync } from 'node:fs';
import * as THREE from 'three/webgpu';
import { sourceModule } from '../dev/level/source.ts';
import { createSnaps } from '../src/netplay/snaps.ts';
import assert from 'node:assert/strict';
import { createHoopPass } from '../src/entities/route-greybox/canopy-hoops.ts';

test('a friend landing on the high end launches the low-end rider once, including with reduced motion', () => {
  for (const fps of [30, 60, 120]) {
    for (const reducedMotion of [false, true]) {
      const body = { position: new THREE.Vector3(-2.8, 0.8, 0), velocity: new THREE.Vector3() };
      const scene = new THREE.Group();
      let knocks = 0;
      const leaves: number[] = [];
      type Update = ReturnType<typeof import('../src/entities/route-greybox/canopy-teeter-log.ts').canopyTeeterLog>;
      const { canopyTeeterLog } = sourceModule<{
        canopyTeeterLog(owner: unknown, centre: THREE.Vector3, yaw: number): Update;
      }>(readFileSync('src/entities/route-greybox/canopy-teeter-log.ts', 'utf8'), {
        THREE,
        me: { body },
        inputState: {},
        reducedMotion,
        lowerParticleDetail: () => true,
        sampleWildlifeFriends: () => [{ dive: true, point: new THREE.Vector3(2.8, 0.95, 0) }],
        thump() {},
        farGain: () => 1,
        knock: () => knocks++,
        chips: (_x: number, _y: number, _z: number, n: number) => leaves.push(n),
        createGhostOutlines: () => ({ mesh: {}, box() {}, commit() {} }),
      });
      const owner = { add: scene.add.bind(scene), cleanup() {} };
      const update = canopyTeeterLog(owner, new THREE.Vector3(), 0);
      update(0, 17, 1 / fps, []);
      assert.equal(body.velocity.y, 0);
      update(17, 0, 1 / fps, []);
      assert.equal(body.velocity.y, 9.5);
      body.velocity.y = 0;
      const pivot = scene.getObjectByName('teeter-pivot')!;
      for (let frame = 1; frame < 2 * fps; frame++) {
        update(17, 0, 1 / fps, []);
        if (reducedMotion) assert.equal(pivot.rotation.z, 0.13);
      }
      assert.equal(body.velocity.y, 0);
      assert.equal(knocks, 1);
      assert.deepEqual(leaves, reducedMotion ? [] : [5]);
    }
  }
});

for (const fps of [30, 60, 120])
  test('Canopy glide at ' + fps + ' FPS', () => {
    const sample = createHoopPass(),
      events: [number, boolean][] = [];
    const hit = (i: number, finish: boolean) => events.push([i, finish]);
    for (let frame = 0; frame <= 2 * fps; frame++) {
      const t = frame / fps,
        x = (Math.floor(t * 60) / 60) * 12;
      sample({ x, y: 10 - x / 3, z: 3 }, t, false, hit);
    }
    sample({ x: 0, y: 10, z: 3 }, 3, false, hit);
    assert.deepEqual(events, [
      [0, false],
      [1, false],
      [2, true],
    ]);
  });

test('a landing lasting through a frame hitch ends the previous glide', () => {
  const sample = createHoopPass();
  const events: [number, boolean][] = [];
  const hit = (i: number, finish: boolean) => events.push([i, finish]);
  sample({ x: 4, y: 8, z: 3 }, 0, false, hit);
  sample({ x: 7, y: 8, z: 3 }, 0.2, false, hit);
  sample({ x: 10, y: 4, z: 3 }, 0.6, true, hit);
  // The grounded frame is followed by a hitch and takeoff on the next frame.
  sample({ x: 10, y: 4.1, z: 3 }, 0.9, false, hit);
  sample({ x: 13, y: 6, z: 3 }, 1.2, false, hit);
  sample({ x: 19, y: 4, z: 3 }, 1.6, false, hit);
  assert.deepEqual(events, [
    [0, false],
    [1, false],
    [2, false],
  ]);
});

test('interpolating a remote teleport across the clearing plays no hoop notes', () => {
  const snaps = createSnaps<{ p: number[] }>();
  snaps.push(0, { p: [0, 10, 3] });
  snaps.push(100, { p: [24, 2, 3] });
  const avatar = new THREE.Group();
  const remote = { entered: true, visible: true, state: 1, avatar, snaps, pose: snaps.sample(0)! };
  const notes: number[] = [];
  const point = (x: number, z: number, y: number) => new THREE.Vector3(x, y, z);
  const { createCanopyToys } = sourceModule<{
    createCanopyToys(
      owner: unknown,
      at: typeof point,
      yaw: number,
    ): { update(kind: number, preview: number, age: number): void };
  }>(readFileSync('src/entities/route-greybox/canopy-town-toys.ts', 'utf8'), {
    THREE,
    me: { body: null },
    remotes: new Map([['friend', remote]]),
    createHoopPass,
    reducedMotion: false,
    lowerParticleDetail: () => false,
    chips() {},
    chordSound() {},
    farGain: () => 1,
    windChime: (_x: number, _z: number, beat: number) => notes.push(beat),
    createGhostOutlines: () => ({ mesh: {}, box() {}, commit() {} }),
  });
  const toys = createCanopyToys({ add() {}, cleanup() {} }, point, 0);
  for (let frame = 0; frame <= 12; frame++) {
    remote.pose = snaps.sample((frame * 100) / 12)!;
    const { a, b, u } = remote.pose;
    avatar.position.fromArray(a.p).lerp(new THREE.Vector3().fromArray(b.p), u);
    toys.update(10, 0, Infinity);
  }
  assert.deepEqual(notes, []);
});
