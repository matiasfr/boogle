import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import type { Group, InstancedMesh } from 'three/webgpu';
import { CANOPY_TRUNKS, isleGround, landPoints } from '../src/content/levels/leg3.ts';
import { lapSlots } from '../src/sim/railway-lap.ts';
import { RAIL_GRANTS, ROW_LINE } from '../src/sim/railway-route.ts';
import { LINE2, RAIL_TRAINS } from '../src/sim/railway-lines.ts';

type View = { kind: string; mesh: Group; update(ctx: { dt: number; elapsed: number }): void; dispose?(): void };
const views = new Map<string, View>();
const starts: (() => void)[] = [];
const ball = { x: 0, y: 0, z: 0 };
const beachBall = { pose: { p: ball, v: { x: 0, y: 0, z: 0 } }, held: false };
const me = { body: { position: { x: 0, z: 0 } } };
const lantern = RAIL_GRANTS.find((grant) => grant.id === 'lantern')!.at;
const lanternPost = { x: lantern.x / 100, z: lantern.z / 100 };
let trainId = '';
const engine = { position: { x: 987, y: 1, z: 106 }, velocity: { x: 5, z: 0 } };
let beach = false;
let surface = 0;
let detail = 'full';
const detailListeners = new Set<() => void>();
const stub = (path: string, exports: object) => mock.module(path, { exports });
Object.defineProperty(globalThis, 'window', { value: {} });
stub('../src/dev-preferences.ts', { tuningVisit: false });
stub('../src/loop.ts', { onStart: (start: () => void) => starts.push(start) });
stub('../src/entity/entity.ts', {
  defineKind() {},
  spawn(view: View) {
    views.set(view.kind, view);
    return view;
  },
  despawn(view: View) {
    view.dispose?.();
    views.delete(view.kind);
  },
});
stub('../src/render/draw-count.ts', { guardInstances: (mesh: InstancedMesh) => mesh });
stub('../src/island/classic-zone.ts', { whileNearClassicIsland: (mount: () => View) => mount() });
stub('../src/island/terrain.ts', { groundHeight: () => (beach ? 1 : -2) });
stub('../src/place/terrain.ts', { H: () => 1 });
stub('../src/place/layout.ts', {
  FAR: { x: 1350, z: -1010 },
  LINKS: [],
  ORIGIN: { x: 0, z: 0 },
  TOWN_BLOCKS: [],
  VILLAGE: { x: 0, z: 0, r: 1 },
  railY: () => 0,
  toWorld: (x: number) => x,
});
stub('../src/place/works-landing.ts', { CAMP_PAD: { x: 0, z: 0 } });
const water: { surfaceAt(x: number, z: number): number } = { surfaceAt: () => surface };
stub('../src/physics/water-field.ts', { waterField: water });
stub('../src/entities/ball/view.ts', { ballMesh: { position: ball } });
stub('../src/entities/ball/state.ts', { ball: beachBall });
let glide = false;
stub('../src/entities/railway/glide.ts', { railwayGlideOpen: () => glide });
let visibleGrants: number | undefined;
const routeWorld = { single: () => 1, get: () => ({ grants: visibleGrants }) };
const routeRead = { whole: () => true, world: () => routeWorld };
stub('../src/entities/railway/state.ts', { railwayWorldRead: () => (visibleGrants === undefined ? null : routeRead) });
stub('../src/graphics-settings.ts', {
  onGraphicsChange: (listener: () => void) => {
    detailListeners.add(listener);
    return () => detailListeners.delete(listener);
  },
  autoRung: () => 0,
  graphicsInitial: () => detail,
});
const friends = new Map();
stub('../src/netplay/net.ts', { remotes: friends });
stub('../src/physics/platforms.ts', {
  platformById: (id: string) => (id === trainId ? { body: engine } : null),
});
stub('../src/player/player.ts', { me });
stub('../src/player/state.ts', { me });
stub('../src/render/sky.ts', { skyNow: { day: 1 } });
stub('../src/entities/railway/railhead-state.ts', { railheadDrawn: { live: true, u: 1000 } });
stub('../src/entities/railway/line2-path.ts', {
  line2At: (s: number) => ({ x: s, z: 0, ux: 1, uz: 0 }),
  line2Y: () => 1,
});
const listener = { x: 0, z: 0 };
stub('../src/render/scene.ts', { camera: { position: listener } });
const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} };
const nodes: { onended?: () => void }[] = [];
const source = () => {
  const node = { onended: undefined, frequency: param, connect() {}, start() {}, stop() {} };
  nodes.push(node);
  return node;
};
const ctx = {
  currentTime: 0,
  createOscillator: source,
  createBufferSource: source,
  createBiquadFilter: () => ({ frequency: param, Q: {}, connect() {} }),
  createGain: () => ({ gain: param, connect() {} }),
};
let muted = false,
  unlocked = false;
stub('../src/render/audio.ts', {
  getAudio: (bus: string) => (unlocked && bus === 'ambience' ? { ctx, out: {} } : null),
  dbToGain: (db: number) => 10 ** (db / 20),
  isMuted: () => muted,
});
stub('../src/render/noise.ts', { brownNoiseBuffer: () => ({}) });
await import('../src/features/critter-fish.ts');
await import('../src/features/critter-gulls.ts');
await import('../src/features/critter-home.ts');
await import('../src/features/critter-quarry.ts');
await import('../src/features/critter-gorge.ts');
await import('../src/features/critter-bell.ts');
await import('../src/features/critter-canopy.ts');
await import('../src/features/critter-cave.ts');
await import('../src/features/critter-quay.ts');
await import('../src/features/critter-wall.ts');
await import('../src/features/critter-notch.ts');
const { sampledSpeed, wildlifeEngineIds } = await import('../src/place/wildlife.ts');
const [startFish, startGulls, ...startZones] = starts;
for (const start of startZones) start();

function update(kind: string, dt: number) {
  const view = views.get(kind)!;
  view.update({ dt, elapsed: 0 });
  return view;
}

function firstHeight(view: View, name: string) {
  return (view.mesh.getObjectByName(name) as InstancedMesh).instanceMatrix.array[13];
}

test('sampled speed preserves sign and guards a stopped clock', () => {
  for (const dt of [1 / 60, 1 / 120]) {
    assert.equal(sampledSpeed(2 * dt, dt), 2);
    assert.equal(sampledSpeed(-2 * dt, dt), -2);
  }
  assert.equal(sampledSpeed(1, 0), 0);
});

test('wildlife engine IDs cover the joined line or the entire fleet and track machine', () => {
  assert.deepEqual(
    wildlifeEngineIds(LINE2),
    lapSlots(LINE2, true).map((slot) => `railway:train${slot}-0`),
  );
  assert.deepEqual(wildlifeEngineIds(), ['railway:T1:loco', ...RAIL_TRAINS.map((_, slot) => `railway:train${slot}-0`)]);
});

test('classic fish scatter from a descending ball and ignore relocation at three render rates', (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  beach = false;
  const { P: fish } = window.__fish as { P: { x: number; z: number; scare: number }[] };
  for (const fps of [30, 60, 120]) {
    startFish!();
    for (const f of fish) f.scare = 0;
    const first = fish[0]!;
    beachBall.pose.v.y = 0;
    Object.assign(ball, { x: first.x - 1, y: 30, z: first.z });
    update('fish', 1 / fps);
    ball.y = 0.5;
    update('fish', 1 / fps);
    assert.equal(first.scare, 0);
    beachBall.pose.v.y = -2;
    update('fish', 1 / fps);
    ball.y -= 2 / fps;
    update('fish', 1 / fps);
    assert.equal(first.scare, 1.2 - 1 / fps, `${fps} FPS`);
  }
});

test('classic gulls take off from a descending ball and ignore relocation at three render rates', (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  beach = true;
  const gulls = window.__gulls as { x: number; y: number; z: number; state: string }[];
  for (const fps of [30, 60, 120]) {
    gulls.length = 0;
    startGulls!();
    const { x, y, z } = gulls[0]!;
    beachBall.pose.v.y = 0;
    Object.assign(ball, { x, y: y + 30, z });
    update('gulls', 1 / fps);
    ball.y = y + 0.5;
    update('gulls', 1 / fps);
    assert.equal(gulls[0]!.state, 'idle');
    beachBall.pose.v.y = -2;
    update('gulls', 1 / fps);
    ball.y -= 2 / fps;
    update('gulls', 1 / fps);
    assert.equal(gulls[0]!.state, 'up', `${fps} FPS`);
  }
});

test('pose splash follows the physics velocity across render rates and ignores relocation', async () => {
  const { ballSplashNear } = await import('../src/place/wildlife.ts');
  for (const fps of [30, 60, 120]) {
    beachBall.pose.v.y = -2;
    for (let frame = 0; frame < fps / 4; frame++) {
      Object.assign(ball, { x: 1, y: 0.5 - (Math.floor((frame * 60) / fps) * 2) / 60, z: 0 });
      assert.equal(ballSplashNear(0, 0, 0, 5), true);
    }
    ball.y = -0.2;
    beachBall.pose.v.y = 0;
    assert.equal(ballSplashNear(0, 0, 0, 5), false);
  }
});

test('an engine approaches its parked centre from either side and leaves it in reverse', async () => {
  const { approachingTrain } = await import('../src/place/wildlife.ts');
  const frame = { x: 10, z: 0, y: 1, ux: 1, uz: 0 };
  for (const [x, speed, expected] of [
    [8, 2, true],
    [8, -2, false],
    [14, -2, true],
  ] as const) {
    assert.equal(approachingTrain({ position: { x, y: 1, z: 0 }, velocity: { x: speed, z: 0 } }, frame, 18), expected);
  }
});

test('a mirrored consist parks its engine on the other side of the halt', async () => {
  const { haltEngines } = await import('../src/place/wildlife-halt.ts');
  const { consistOf } = await import('../src/entities/railway/cars.ts');
  const { RAIL_HALTS } = await import('../src/sim/railway-lines.ts');
  const centre = RAIL_HALTS.find((h) => h.line === LINE2 && h.name === 'Quarry')!.s / 100;
  for (const { slot, parked } of haltEngines('Quarry')) {
    const line = RAIL_TRAINS[slot]!.line;
    const offset = consistOf({ line, wagon: false, steel: false })[0]!.offset;
    assert.equal(parked.x, centre + (line === LINE2 ? offset : -offset));
  }
});

test('group edges, habitat timers and two live voices bound wildlife bursts', async () => {
  const { wildlifeAlarm, wildlifeAudioState } = await import('../src/render/wildlife-sfx.ts');
  const bird = wildlifeAlarm('probe-birds', 'flock'),
    fish = wildlifeAlarm('probe-fish', 'school'),
    lizard = wildlifeAlarm('probe-lizards', 'scuttle');
  const point = { x: 0, z: 0 };
  function edge(alarm: typeof bird, time: number) {
    ctx.currentTime = time;
    alarm(undefined);
    alarm(point);
  }
  function finish() {
    for (const node of nodes.splice(0)) node.onended?.();
  }
  const counts = () => wildlifeAudioState().total;
  const base = counts();
  edge(bird, 1);
  unlocked = true;
  muted = true;
  edge(bird, 2);
  muted = false;
  assert.equal(counts(), base);
  edge(bird, 3);
  ctx.currentTime = 7;
  bird(point);
  assert.equal(counts(), base + 1);
  edge(fish, 3.4);
  assert.equal(counts(), base + 1);
  edge(fish, 3.5);
  edge(lizard, 4);
  assert.equal(counts(), base + 2);
  finish();
  edge(lizard, 4.1);
  finish();
  edge(bird, 6.49);
  edge(bird, 6.5);
  finish();
  assert.equal(counts(), base + 4);
  edge(lizard, 7);
  finish();
  edge(fish, 7.5);
  finish();
  edge(lizard, 8.99);
  edge(fish, 9.99);
  assert.equal(counts(), base + 6);
  unlocked = false;
});

test('Home gulls lift from a ball moving at 0.8 m/s at both frame rates', () => {
  surface = 2;
  for (const fps of [60, 120]) {
    const dt = 1 / fps;
    me.body.position.x = 1000;
    update('home-wildlife-zone', dt);
    Object.assign(ball, { x: -8, y: 1, z: -132 });
    me.body.position.x = 0;
    update('home-wildlife-zone', dt);
    ball.x += 0.8 * dt;
    beachBall.pose.v.x = 0.8;
    const view = update('home-wildlife', dt);
    assert.equal(firstHeight(view, 'critter-home-flock'), Math.fround(1 + (0.15 + 2.8 * dt * 4)), `${fps} FPS`);
  }
});

function freshHome() {
  me.body.position = { x: 1000, z: 0 };
  update('home-wildlife-zone', 0);
  me.body.position = { x: 0, z: 0 };
  surface = 2;
  update('home-wildlife-zone', 0);
}

test('a ball skimming the Home minnows scatters the school', () => {
  function fishZ(speed: number) {
    freshHome();
    Object.assign(ball, { x: -36, y: surface, z: -67 });
    Object.assign(beachBall.pose.v, { x: speed, y: 0, z: 0 });
    const school = update('home-wildlife', 0.1).mesh.getObjectByName('critter-home-school') as InstancedMesh;
    return school.instanceMatrix.array[14]!;
  }
  assert.ok(fishZ(3) > fishZ(0));
});

test('a runner hears the west cove gulls while the ridge gulls are alarmed', async (t) => {
  const { wildlifeAudioState } = await import('../src/render/wildlife-sfx.ts');
  freshHome();
  Object.assign(listener, { x: -202, z: 15 });
  Object.assign(ball, { x: -8, y: 1, z: -132 });
  Object.assign(beachBall.pose.v, { x: 2, y: 0, z: 0 });
  ctx.currentTime = 100;
  unlocked = true;
  t.after(() => {
    unlocked = false;
    Object.assign(me, { entered: false });
    for (const node of nodes.splice(0)) node.onended?.();
  });
  const before = wildlifeAudioState().flock;
  update('home-wildlife', 0.1);
  assert.equal(wildlifeAudioState().flock, before);
  Object.assign(me.body, { position: { ...listener, y: 1 }, velocity: { x: 4, y: 0, z: 0 } });
  Object.assign(me, { entered: true });
  const flock = update('home-wildlife', 0.1).mesh.getObjectByName('critter-home-flock') as InstancedMesh;
  assert.ok(flock.instanceMatrix.array[3 * 16 + 13]! > 2, 'the west cove gull takes flight');
  assert.equal(wildlifeAudioState().flock, before + 1);
});

test('a joined train from outside the Quarry line lifts its swifts', () => {
  const slot = lapSlots(LINE2, true).find((slot) => !lapSlots(LINE2, false).includes(slot));
  assert.notEqual(slot, undefined);
  trainId = `railway:train${slot}-0`;
  me.body.position = { x: 1051, z: 80 };
  update('quarry-wildlife-zone', 0.1);
  const view = update('quarry-wildlife', 0.1);
  assert.equal(firstHeight(view, 'quarry-flock'), Math.fround(1 + (2 + 0.45 * Math.sin(0.18) + 4.5 * 0.28)));
});

test('a joined engine flares the Gorge flock only when leaving the bore', () => {
  const foreign = lapSlots(LINE2, true).find((s) => !lapSlots(LINE2, false).includes(s));
  assert.notEqual(foreign, undefined);
  trainId = 'railway:train' + foreign + '-0';
  const dt = 0.1;
  engine.position = { x: -83.75, y: 3.2, z: -1923.87 };
  engine.velocity = { x: 0, z: 4 };
  me.body.position = { x: -103, z: -1988 };
  update('gorge-wildlife-zone', dt);
  const view = update('gorge-wildlife', dt);
  const height = (t: number, lift: number) => Math.fround(23 + 12 * Math.sin(t * 0.48 * 2) + lift);
  assert.equal(firstHeight(view, 'critter-gorge-flock'), height(dt, 0));
  engine.velocity.z = -4;
  update('gorge-wildlife', dt);
  assert.equal(firstHeight(view, 'critter-gorge-flock'), height(2 * dt, 2.5));
});

test('a descending ball scatters the Gorge school at three render rates', () => {
  trainId = '';
  for (const fps of [30, 60, 120]) {
    const dt = 1 / fps;
    me.body.position = { x: 1000, z: 0 };
    update('gorge-wildlife-zone', dt);
    // Cross the surface just to the west of the first animal, away from all engines.
    const anchorX = -103 + 0.8565 * 22 + 0.5162 * 20;
    const anchorZ = -1988 + 0.5162 * 22 - 0.8565 * 20;
    Object.assign(ball, { x: anchorX - 1, y: 0.6, z: anchorZ + 1.5 });
    me.body.position = { x: -103, z: -1988 };
    update('gorge-wildlife-zone', dt);
    update('gorge-wildlife', dt);
    beachBall.pose.v.y = -2;
    ball.y -= 2 * dt;
    const view = update('gorge-wildlife', dt);
    beachBall.pose.v.y = 0;
    const x = anchorX + 1.5 * Math.sin(2 * dt * 0.85);
    const z = anchorZ + 1.5 * Math.cos(2 * dt * 0.85);
    const pushX = ((x - ball.x) / Math.hypot(x - ball.x, z - ball.z)) * 3 * 2.5 * dt;
    const school = view.mesh.getObjectByName('critter-gorge-school') as InstancedMesh;
    assert.equal(school.instanceMatrix.array[12], Math.fround(x + pushX));
  }
});

test('the halt school darts away from a moving joined engine', () => {
  const dt = 0.1;
  me.body.position = { x: 1000, z: 0 };
  update('gorge-wildlife-zone', dt);
  const foreign = lapSlots(LINE2, true).find((s) => !lapSlots(LINE2, false).includes(s));
  assert.notEqual(foreign, undefined);
  trainId = 'railway:train' + foreign + '-0';
  const homeX = -103 + 0.8565 * 22 + 0.5162 * 20;
  const homeZ = -1988 + 0.5162 * 22 - 0.8565 * 20;
  engine.position = { x: homeX - 10, y: 3, z: homeZ + 18 };
  engine.velocity = { x: 0, z: 0 };
  me.body.position = { x: -103, z: -1988 };
  update('gorge-wildlife-zone', dt);
  const view = update('gorge-wildlife', dt);
  const school = view.mesh.getObjectByName('critter-gorge-school') as InstancedMesh;
  assert.equal(school.instanceMatrix.array[12], Math.fround(homeX + 1.5 * Math.sin(dt * 0.85)));
  engine.velocity.x = 4;
  update('gorge-wildlife', dt);
  const x = homeX + 1.5 * Math.sin(2 * dt * 0.85);
  const z = homeZ + 1.5 * Math.cos(2 * dt * 0.85);
  const dx = x - engine.position.x,
    dz = z - engine.position.z;
  assert.equal(school.instanceMatrix.array[12], Math.fround(x + (0.75 * dx) / Math.hypot(dx, dz)));
});

test('every Gorge fish follows a full swell at 60 and 120 FPS', (t) => {
  trainId = '';
  let phase = 0;
  const swell = (x: number, z: number) => 0.32 * Math.sin(phase + x * 0.11 + z * 0.07);
  t.mock.method(water, 'surfaceAt', swell);
  for (const fps of [60, 120]) {
    me.body.position = { x: 1000, z: 0 };
    update('gorge-wildlife-zone', 0);
    me.body.position = { x: -103, z: -1988 };
    update('gorge-wildlife-zone', 0);
    for (let frame = 0; frame <= 4 * fps; frame++) {
      phase = (2 * Math.PI * frame) / (4 * fps);
      const view = update('gorge-wildlife', 1 / fps);
      const school = view.mesh.getObjectByName('critter-gorge-school') as InstancedMesh;
      assert.equal(school.count, 36);
      for (let i = 0; i < school.count; i++) {
        const at = i * 16 + 12;
        const m = school.instanceMatrix.array;
        const depth = swell(m[at]!, m[at + 2]!) - m[at + 1]!;
        // Instance positions are stored as floats, including the world z near -2000 m.
        assert.ok(Math.abs(depth - 0.065) < 0.00001, `fish ${i}, frame ${frame} at ${fps} FPS: ${depth} m`);
      }
    }
  }
});

test('a swimmer passing through the Gorge school can scatter a fish from the other side', () => {
  const dt = 1 / 60;
  trainId = '';
  me.body.position = { x: 1000, z: 0 };
  update('gorge-wildlife-zone', dt);
  me.body.position = { x: -103, z: -1988 };
  update('gorge-wildlife-zone', dt);
  const view = update('gorge-wildlife', dt);
  const school = view.mesh.getObjectByName('critter-gorge-school') as InstancedMesh;
  const matrix = school.instanceMatrix.array;
  Object.assign(me, { entered: true, swimming: true });
  Object.assign(me.body, { velocity: { x: 3, y: 0, z: 0 } });
  const startX = matrix[12]! - 1;
  Object.assign(me.body.position, { x: startX, y: 0, z: matrix[14] });
  try {
    for (let i = 1; i <= 120; i++) {
      me.body.position.x = startX + 3 * i * dt;
      update('gorge-wildlife', dt);
    }
    assert.ok(me.body.position.x > matrix[12]!);
    assert.ok(matrix[8]! < 0, 'the fish should face away from the swimmer now on its east side');
  } finally {
    Object.assign(me, { entered: false, swimming: false });
  }
});

test('both Bell lines lift the roost while only the low train disturbs the school', () => {
  const dt = 0.1;
  for (const line of [ROW_LINE.ns, ROW_LINE.bay]) {
    const slot = lapSlots(line, true)[0]!;
    trainId = 'railway:train' + slot + '-0';
    me.body.position = { x: 1000, z: 0 };
    update('bell-wildlife-zone', dt);
    me.body.position = { x: -50, z: -850 };
    update('bell-wildlife-zone', dt);
    engine.position = { x: -44, y: line === ROW_LINE.ns ? 4 : 15, z: -872 };
    engine.velocity = { x: 0, z: 0 };
    const view = update('bell-wildlife', dt);
    assert.equal(firstHeight(view, 'critter-bell-flock'), Math.fround(0.63));
    engine.velocity.z = 4;
    update('bell-wildlife', dt);
    assert.equal(firstHeight(view, 'critter-bell-flock'), Math.fround(0.63 + (5.5 + 0.45 * Math.sin(0.4)) * 0.28));
    const school = view.mesh.getObjectByName('critter-bell-school') as InstancedMesh;
    const x = school.instanceMatrix.array[12]!;
    engine.velocity.z = 0;
    me.body.position = { x: 1000, z: 0 };
    update('bell-wildlife-zone', dt);
    me.body.position = { x: -50, z: -850 };
    update('bell-wildlife-zone', dt);
    update('bell-wildlife', dt);
    const quiet = update('bell-wildlife', dt).mesh.getObjectByName('critter-bell-school') as InstancedMesh;
    assert.equal(x === quiet.instanceMatrix.array[12], line === ROW_LINE.bay);
  }
});

test('a deck plunge scatters Bell fish with 60 Hz physics at 30, 60 and 120 FPS', () => {
  for (const fps of [30, 60, 120]) {
    const frames = fps / 10;
    function pose(speed: number) {
      return bellFishPose(fps, (frame) => 1.8 - (speed * Math.floor((frame * 60) / fps)) / 60, frames, -speed);
    }
    assert.equal(pose(1), pose(0));
    assert.notEqual(pose(2), pose(0));
  }
});

function bellFishPose(fps: number, height: (frame: number) => number, frames: number, verticalSpeed = 0) {
  const dt = 1 / fps;
  Object.assign(me.body, { velocity: { x: 0, y: verticalSpeed, z: 0 } });
  trainId = '';
  Object.assign(me, { entered: true, swimming: false });
  try {
    me.body.position = { x: 1000, z: 0 };
    update('bell-wildlife-zone', dt);
    me.body.position = { x: -41, z: -868.5 };
    Object.assign(me.body.position, { y: height(0) });
    update('bell-wildlife-zone', dt);
    for (let frame = 0; frame <= frames; frame++) {
      Object.assign(me.body.position, { y: height(frame) });
      update('bell-wildlife', dt);
    }
    const school = views.get('bell-wildlife')!.mesh.getObjectByName('critter-bell-school') as InstancedMesh;
    return school.instanceMatrix.array[8];
  } finally {
    Object.assign(me, { entered: false });
  }
}

test('a 1 m/s descent sampled by 60 Hz physics stays below the Bell plunge threshold', () => {
  for (const fps of [30, 60, 120]) {
    const frames = fps / 10;
    const quiet = bellFishPose(fps, () => 1.8, frames);
    assert.equal(
      bellFishPose(fps, (frame) => 1.8 - Math.floor((frame * 60) / fps) / 60, frames),
      quiet,
      fps + ' FPS',
    );
  }
});

test('teleporting a stationary player down to the Bell school does not scatter it', () => {
  const quiet = bellFishPose(60, () => 1.8, 1);
  Object.assign(me.body, { velocity: { x: 0, y: 0, z: 0 } });
  assert.equal(
    bellFishPose(60, (frame) => (frame ? 1.8 : 15.9), 1),
    quiet,
  );
});

test('Bell minnows stay outside the four shore rocks while circling', () => {
  bellFishPose(60, () => 1.8, 0);
  const view = views.get('bell-wildlife')!;
  const rocks = view.mesh.getObjectByName('critter-bell-shore') as InstancedMesh;
  const fish = view.mesh.getObjectByName('critter-bell-school') as InstancedMesh;
  for (let frame = 0; frame < 380; frame++) {
    update('bell-wildlife', 1 / 60);
    for (let i = 0; i < fish.count; i++) {
      const f = fish.instanceMatrix.array.subarray(i * 16, (i + 1) * 16);
      for (let j = 0; j < rocks.count; j++) {
        const r = rocks.instanceMatrix.array.subarray(j * 16, (j + 1) * 16);
        // The unit icosahedron contains a sphere of radius 0.79. All shore transforms are axis-aligned.
        const radius = Math.hypot((f[12]! - r[12]!) / r[0]!, (f[13]! - r[13]!) / r[5]!, (f[14]! - r[14]!) / r[10]!);
        assert.ok(radius > 0.79, 'fish ' + i + ' inside shore rock ' + j + ' at frame ' + frame);
      }
    }
  }
});

for (const [place, poolName, homeX, homeZ] of [
  ['gorge-wildlife', 'critter-gorge-flock', -103, -1988],
  ['bell-wildlife', 'critter-bell-flock', -50, -850],
  ['canopy-wildlife', 'canopy-perch', -1062, -307],
  ['saltpan-skitter-crabs', 'saltpan-skitter-crabs', 0, 0],
  ['quay-wildlife', 'harbour-pelicans', 0, 0],
  ['notch-wildlife', 'arch-swifts', -1620, -986],
] as const) {
  test(place + ' sounds once for a friend approaching and ignores a blended relocation', async () => {
    const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
    const haltName = place === 'quay-wildlife' ? 'Port Quay' : 'Saltpan Halt';
    const halt = WORLD_LINES.find((l) => l.id === 'cave')!.halts.find((h) => h.name === haltName)!;
    trainId = '';
    Object.assign(me, { entered: false });
    for (const fps of [30, 60, 120]) {
      const zone = place + '-zone';
      function mount() {
        me.body.position = { x: 5000, z: 5000 };
        update(zone, 0);
        me.body.position = { x: homeX || halt.x / 100, z: homeZ || halt.z / 100 };
        update(zone, 0);
        return update(place, 0).mesh.getObjectByName(poolName) as InstancedMesh;
      }
      const control = mount();
      update(place, 0);
      for (let frame = 0; frame < 3; frame++) update(place, 1 / fps);
      const quiet = control.instanceMatrix.array.slice();
      for (let frame = 0; frame < fps / 2; frame++) update(place, 1 / fps);
      const cruising = control.instanceMatrix.array.slice();
      const mesh = mount();
      const m = mesh.instanceMatrix.array;
      const x = m[12]!,
        y = m[13]!,
        z = m[14]!;
      const target = { x, y: Math.max(y, place === 'quay-wildlife' ? 3 : -Infinity), z };
      Object.assign(listener, target);
      function interval(from: number, to: number, time: number) {
        return { a: { p: [from, target.y, z], time: time - 50 }, b: { p: [to, target.y, z], time }, over: 0 };
      }
      target.x = x + 100;
      const friend = { avatar: {}, target, state: 0, pose: interval(x + 99.8, x + 100, 50) };
      friends.set('runner', friend);
      unlocked = true;
      ctx.currentTime += 10;
      const before = nodes.length;
      try {
        update(place, 0);
        target.x = x;
        // Direct relocation, a drawn blend across the site, then a stationary landing.
        for (const pose of [interval(x - 0.2, x, 100), interval(x - 100, x + 100, 150), interval(x, x, 200)]) {
          friend.pose = pose;
          update(place, 1 / fps);
        }
        assert.equal(nodes.length, before);
        assert.deepEqual(m, quiet);
        for (let frame = 0; frame < fps / 2; frame++) {
          const time = Math.floor((frame * 60) / fps) / 60;
          const sample = Math.floor(time * 20);
          target.x = x + 4 * time;
          friend.pose = interval(x + sample * 0.2, x + (sample + 1) * 0.2, 250 + sample * 50);
          update(place, 1 / fps);
        }
        assert.notDeepEqual(m, cruising);
        assert.equal(nodes.length, before + 3, fps + ' FPS, three pulses in one cue');
        if (place === 'saltpan-skitter-crabs' || place === 'notch-wildlife') {
          // Keep the first group alarmed while a second visitor reaches the other site.
          const x = control.instanceMatrix.array[28]!,
            y = control.instanceMatrix.array[29]!,
            z = control.instanceMatrix.array[30]!;
          const target = { x, y, z };
          const second = {
            avatar: {},
            target,
            state: 0,
            pose: { a: { p: [x - 0.2, y, z], time: 0 }, b: { p: [x, y, z], time: 50 }, over: 0 },
          };
          friends.set('second', second);
          update(place, 1 / fps);
          assert.equal(nodes.length, before + 3);
          second.pose = { a: second.pose.b, b: { p: [x + 0.2, y, z], time: 100 }, over: 0 };
          target.x += 0.2;
          Object.assign(listener, target);
          ctx.currentTime += 4;
          update(place, 1 / fps);
          assert.equal(nodes.length, before + 6);
        }
      } finally {
        for (const node of nodes.splice(before)) node.onended?.();
        friends.clear();
        unlocked = false;
        me.body.position = { x: 5000, z: 5000 };
        update(zone, 0);
      }
    }
  });
}

function mountCanopy() {
  me.body.position = { x: 1000, z: 0 };
  update('canopy-wildlife-zone', 0);
  me.body.position = { x: -1062, z: -307 };
  update('canopy-wildlife-zone', 0);
  return update('canopy-wildlife', 0);
}

test('Canopy glide wake reads physics velocity at 30, 60 and 120 render FPS', () => {
  trainId = '';
  glide = true;
  Object.assign(me, { entered: true });
  try {
    for (const fps of [30, 60, 120]) {
      function pose(speed: number) {
        const view = mountCanopy();
        Object.assign(me.body, { velocity: { x: speed, y: 0, z: 0 } });
        for (let frame = 1; frame <= fps; frame++) {
          Object.assign(me.body.position, { x: -1062 + (speed * Math.floor((frame * 60) / fps)) / 60, y: 16 });
          update('canopy-wildlife', 1 / fps);
        }
        return firstHeight(view, 'canopy-drift')!;
      }
      assert.equal(pose(2), pose(0));
      assert.ok(Math.abs(pose(4) - pose(0) - 4) < 0.001);
    }
  } finally {
    Object.assign(me, { entered: false });
    glide = false;
  }
});

test('an inbound joined bay engine lifts the near drift and opens the wheel', () => {
  const slot = lapSlots(ROW_LINE.bay, true)[0]!;
  trainId = 'railway:train' + slot + '-0';
  engine.position = { x: -1056, y: 13, z: -339 };
  function poses(speed: number) {
    engine.velocity = { x: -speed, z: speed };
    const view = mountCanopy();
    update('canopy-wildlife', 0.5);
    return ['drift', 'flock'].map((kind) => firstHeight(view, 'canopy-' + kind)!);
  }
  try {
    const still = poses(0);
    assert.deepEqual(poses(-3), still);
    assert.ok(poses(3).every((y, i) => y > still[i]! + 3.9));
  } finally {
    trainId = '';
  }
});

test('every Canopy orbit clears the island, chalk walls and trunks; each perch touches bark', () => {
  const view = mountCanopy();
  const walls = [landPoints('wall-cn'), landPoints('wall-cs')];
  for (let frame = 0; frame < 480; frame++) {
    update('canopy-wildlife', 1 / 60);
    for (const kind of ['drift', 'perch', 'flock']) {
      const pool = view.mesh.getObjectByName('canopy-' + kind) as InstancedMesh;
      for (let i = 0; i < pool.count; i++) {
        const m = pool.instanceMatrix.array,
          at = i * 16;
        const x = m[at + 12]!,
          y = m[at + 13]!,
          z = m[at + 14]!;
        assert.ok(y - 1 > (isleGround(x, z) ?? 0));
        const perch = kind === 'perch';
        let touching = false;
        for (const [, tx, tz, w, top, h] of CANOPY_TRUNKS) {
          if (y < top - h || y > top) continue;
          const dx = Math.abs(x - tx) - w / 2,
            dz = Math.abs(z - tz) - w / 2;
          assert.ok(Math.max(dx, dz) >= (perch ? 0.27 : 1));
          if (dx <= 0 && Math.abs(tz - w / 2 - z - 0.34 * 0.8) < 0.001) touching = true;
        }
        if (perch) assert.ok(touching);
        for (const ring of walls) {
          let inside = false;
          for (let j = 0, k = ring.length - 1; j < ring.length; k = j++) {
            const a = ring[j]!,
              b = ring[k]!;
            if (a.z > z !== b.z > z && x < a.x + ((b.x - a.x) * (z - a.z)) / (b.z - a.z)) inside = !inside;
          }
          assert.equal(inside, false);
        }
      }
    }
  }
});

test('Canopy perches hop up the bark near a player; low Detail halves each pool and Home releases them', () => {
  const view = mountCanopy();
  const perch = view.mesh.getObjectByName('canopy-perch') as InstancedMesh;
  const rest = perch.instanceMatrix.array[13]!;
  Object.assign(me, { entered: true });
  Object.assign(me.body.position, { x: -1050, y: 15, z: -307 });
  try {
    update('canopy-wildlife', 0.5);
    assert.ok(Math.abs(perch.instanceMatrix.array[13]! - rest - 1.6) < 0.001);
    detail = 'lowest';
    for (const listener of detailListeners) listener();
    update('canopy-wildlife', 0);
    for (const [kind, count] of [
      ['drift', 20],
      ['perch', 6],
      ['flock', 8],
    ] as const) {
      const pool = view.mesh.getObjectByName('canopy-' + kind) as InstancedMesh;
      assert.equal(pool.count, count);
      assert.equal(pool.castShadow, false);
    }
    me.body.position = { x: 987, z: -163 };
    update('canopy-wildlife-zone', 0);
    assert.equal(views.has('canopy-wildlife'), false);
  } finally {
    Object.assign(me, { entered: false });
    detail = 'full';
    for (const listener of detailListeners) listener();
  }
});

test('a bay train returning from Lantern Notch lifts the swifts as it approaches Canopy', async () => {
  const { rowAt, rowWorld, rowY, ROW_TRACK } = await import('../src/entities/railway/row-path.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const bay = WORLD_LINES.find((line) => line.id === 'bay')!;
  const halt = bay.halts.find((stop) => stop.name === 'Canopy Town')!;
  const s = bay.stops[halt.stop]! / 100 + 18;
  const line = ROW_LINE.bay;
  const heading = rowAt(line, s, { x: 0, z: 0, ux: 0, uz: 0 });
  const position = rowWorld(line, s, -ROW_TRACK, { x: 0, z: 0 });
  engine.position = { ...position, y: rowY(line, s) };
  trainId = 'railway:train' + lapSlots(line, false)[0]! + '-0';
  function height(speed: number) {
    engine.velocity = { x: -heading.ux * speed, z: -heading.uz * speed };
    const view = mountCanopy();
    update('canopy-wildlife', 0.5);
    return firstHeight(view, 'canopy-flock')!;
  }
  try {
    const parked = height(0);
    assert.equal(height(-3), parked, 'a departing engine should leave the flock at rest');
    assert.ok(height(3) > parked + 3.9, 'the flock should climb ahead of the homeward engine');
  } finally {
    trainId = '';
  }
});

test('cave residents react to local motion and both train approaches at each render rate', async () => {
  const { rowWorld, rowAt, rowY } = await import('../src/entities/railway/row-path.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const route = WORLD_LINES.find((r) => r.id === 'cave')!;
  const { prefabs } = await import('../src/content/prefabs/leg4-lands.ts');
  const vertices = prefabs.find((p) => p.key === 'greybox.salt-land')!.colliders[0]!.vertices;
  const n = (vertices.length / 3 - 1) / 2;
  const cx = vertices.at(-3)!,
    cz = vertices.at(-1)!;
  function insideSalt(x: number, z: number, radius: number) {
    x = cx + (x - cx) / radius;
    z = cz + (z - cz) / radius;
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = vertices[3 * i]!,
        az = vertices[3 * i + 2]!,
        bx = vertices[3 * j]!,
        bz = vertices[3 * j + 2]!;
      if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) inside = !inside;
    }
    return inside;
  }
  const line = ROW_LINE.cave;
  const slot = lapSlots(LINE2, true).find((id) => !lapSlots(line, false).includes(id))!;
  assert.ok(Number.isInteger(slot));
  for (const mote of [true, false]) {
    const kind = mote ? 'cave-glow-motes' : 'saltpan-skitter-crabs';
    const s = mote ? route.ends[0]!.sCm / 100 : route.stops[1]! / 100;
    const at = rowWorld(line, s, 0, { x: 0, z: 0 });
    for (const fps of [30, 60, 120]) {
      function sample(side: number, speed: number, walking = false) {
        me.body.position = { x: 0, z: 0 };
        update(kind + '-zone', 0);
        assert.equal(views.has(kind), false);
        Object.assign(me, { entered: true });
        Object.assign(me.body, { position: { ...at, y: 4 }, velocity: { x: 0, z: 0 } });
        update(kind + '-zone', 0);
        const view = update(kind, 0);
        const pool = view.mesh.getObjectByName(kind) as InstancedMesh;
        const m = pool.instanceMatrix.array;
        assert.equal(pool.count, mote ? 40 : 20);
        for (let i = 0; i < pool.count; i++) {
          const x = m[16 * i + 12]!,
            y = m[16 * i + 13]!,
            z = m[16 * i + 14]!;
          if (mote) {
            assert.ok(y > 8 && y < 11);
            const exit = z > 75;
            const dx = exit ? -125 : -6,
              dz = exit ? 225 : 65;
            const across = ((x - (exit ? 795 : 801)) * dz - (z - (exit ? 75 : 10)) * dx) / Math.hypot(dx, dz);
            assert.ok(Math.abs(across) < 6);
          } else {
            for (const offset of [-0.52, 2.32]) {
              assert.ok(insideSalt(x + offset, z, 1));
              assert.equal(y, Math.fround(insideSalt(x + offset, z, 0.66) ? 3 : 3.035));
            }
            for (let t = s - 45; t <= s + 45; t += 2) {
              const bed = rowWorld(line, t, 0, { x: 0, z: 0 });
              assert.ok(Math.hypot(x - bed.x, z - bed.z) > 8);
            }
          }
        }
        const p = rowWorld(line, s + side * 12, side * 2, { x: 0, z: 0 });
        const dir = rowAt(line, s + side * 12, { x: 0, z: 0, ux: 0, uz: 0 });
        engine.position = { ...p, y: rowY(line, s + side * 12) };
        engine.velocity = { x: -side * speed * dir.ux, z: -side * speed * dir.uz };
        const approachSlot = side < 0 ? lapSlots(line, false)[0]! : slot;
        trainId = walking ? '' : 'railway:train' + approachSlot + '-0';
        const x0 = m[12]!;
        if (walking)
          Object.assign(me.body, { position: { x: x0, y: m[13], z: m[14] }, velocity: { x: mote ? 4 : 1, z: 0 } });
        for (let frame = 0; frame < fps / 2; frame++) {
          if (walking)
            me.body.position.x +=
              ((Math.floor(((frame + 1) * 60) / fps) - Math.floor((frame * 60) / fps)) * (mote ? 4 : 1)) / 60;
          update(kind, 1 / fps);
        }
        const reaction = mote ? m[0]! : m[12]! - x0;
        detail = 'lowest';
        for (const listener of detailListeners) listener();
        update(kind, 0);
        assert.equal(pool.count, mote ? 20 : 10);
        assert.equal(pool.castShadow, false);
        detail = 'full';
        trainId = '';
        return reaction;
      }
      for (const side of [-1, 1]) {
        assert.equal(sample(side, 0), mote ? 1 : 0);
        assert.equal(sample(side, -4), mote ? 1 : 0);
        assert.ok(Math.abs(sample(side, 4) - (mote ? 2 : 1.8)) < 0.001);
      }
      assert.ok(Math.abs(sample(1, 0, true) - (mote ? 2 : 1.8)) < 0.001);
    }
    me.body.position = { x: 0, z: 0 };
    update(kind + '-zone', 0);
  }
  Object.assign(me, { entered: false });
});

test('every fully awake glow-mote clears both hood roofs and walls throughout its orbit', async () => {
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const { rowWorld } = await import('../src/entities/railway/row-path.ts');
  const mouth = WORLD_LINES.find((r) => r.id === 'cave')!.ends.find((e) => e.at === 'start')!;
  const home = rowWorld(ROW_LINE.cave, mouth.sCm / 100 - 6, 0, { x: 0, z: 0 });
  const kind = 'cave-glow-motes';
  const line = ROW_LINE.cave;
  trainId = 'railway:train' + lapSlots(line, false)[0]! + '-0';
  engine.position = { ...rowWorld(line, mouth.sCm / 100 - 10, 2, { x: 0, z: 0 }), y: 4 };
  engine.velocity = { x: 0, z: 4 };
  Object.assign(me, { entered: true });
  Object.assign(me.body, { position: { ...home, y: 5 }, velocity: { x: 4, z: 0 } });
  update(kind + '-zone', 0);
  try {
    const mesh = update(kind, 0).mesh as unknown as InstancedMesh;
    const radius = mesh.geometry.boundingSphere!.radius;
    for (let i = 0; i < 420; i++) {
      update(kind, 1 / 60);
      const matrix = mesh.instanceMatrix.array;
      if (i < 20) continue;
      for (let j = 0; j < mesh.count; j++) {
        const m = 16 * j;
        assert.equal(matrix[m], 2);
        const exit = j % 2 === 1;
        const dx = exit ? -125 : -6,
          dz = exit ? 225 : 65;
        const x = matrix[m + 12]! - (exit ? 795 : 801),
          z = matrix[m + 14]! - (exit ? 75 : 10);
        const reach = radius * matrix[m]!;
        assert.ok(Math.abs(x * dz - z * dx) / Math.hypot(dx, dz) + reach < 6.5);
        assert.ok(matrix[m + 13]! + reach < (exit ? 10.97 : 11));
        assert.ok(matrix[m + 13]! - reach > 8);
      }
    }
  } finally {
    trainId = '';
    me.body.position = { x: 0, z: 0 };
    update(kind + '-zone', 0);
    Object.assign(me, { entered: false });
  }
});

test('a crab stays clear when the walker stops on its home', async () => {
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const halt = WORLD_LINES.find((r) => r.id === 'cave')!.halts.find((h) => h.name === 'Saltpan Halt')!;
  const kind = 'saltpan-skitter-crabs';
  Object.assign(me, { entered: true });
  Object.assign(me.body, { position: { x: halt.x / 100, y: 4, z: halt.z / 100 }, velocity: { x: 1, z: 0 } });
  update(kind + '-zone', 0);
  try {
    const mesh = update(kind, 0).mesh as unknown as InstancedMesh;
    const matrix = mesh.instanceMatrix.array;
    const x = matrix[12]!;
    Object.assign(me.body.position, { x: x - 1, z: matrix[14] });
    for (let i = 0; i < 60; i++) {
      me.body.position.x += 1 / 60;
      update(kind, 1 / 60);
    }
    assert.ok(matrix[12]! - x > 1);
    Object.assign(me.body, { velocity: { x: 0, z: 0 } });
    for (let i = 0; i < 120; i++) update(kind, 1 / 60);
    assert.ok(Math.hypot(matrix[12]! - x, matrix[14]! - me.body.position.z) > 0.5, 'crab returned underfoot');
    me.body.position.x += 8;
    for (let i = 0; i < 120; i++) update(kind, 1 / 60);
    assert.equal(matrix[12], x);
  } finally {
    me.body.position = { x: 0, z: 0 };
    update(kind + '-zone', 0);
    Object.assign(me, { entered: false });
  }
});

test('a runner on top of the West hood does not wake the motes underneath', async () => {
  const { rowWorld } = await import('../src/entities/railway/row-path.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const mouth = WORLD_LINES.find((r) => r.id === 'cave')!.ends.find((e) => e.at === 'start')!;
  const p = rowWorld(ROW_LINE.cave, mouth.sCm / 100 - 6, 0, { x: 0, z: 0 });
  const kind = 'cave-glow-motes';
  Object.assign(me, { entered: true });
  Object.assign(me.body, { position: { ...p, y: 13 }, velocity: { x: 4, z: 0 } });
  update(kind + '-zone', 0);
  try {
    const mesh = update(kind, 0).mesh as unknown as InstancedMesh;
    for (let i = 0; i < 30; i++) {
      me.body.position.x += 4 / 60;
      update(kind, 1 / 60);
    }
    assert.equal(mesh.instanceMatrix.array[0], 1);
    Object.assign(me.body.position, rowWorld(ROW_LINE.cave, mouth.sCm / 100 - 6, 7, { x: 0, z: 0 }), { y: 9.8 });
    update(kind, 0.5);
    assert.equal(mesh.instanceMatrix.array[0], 1, 'a runner beyond the side wall woke the mote');
  } finally {
    me.body.position = { x: 0, z: 0 };
    update(kind + '-zone', 0);
    Object.assign(me, { entered: false });
  }
});

test('Port Quay pelicans lift only for arrivals and runners on their side of the wall', async () => {
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const { rowWorld, rowAt, rowY } = await import('../src/entities/railway/row-path.ts');
  const route = WORLD_LINES.find((r) => r.id === 'cave')!;
  const halt = route.halts.find((h) => h.name === 'Port Quay')!,
    line = ROW_LINE.cave;
  const kind = 'quay-wildlife',
    zone = kind + '-zone';
  function mount() {
    me.body.position = { x: 0, z: 0 };
    update(zone, 0);
    Object.assign(me, { entered: true });
    Object.assign(me.body, { position: { x: halt.x / 100, y: 4, z: halt.z / 100 }, velocity: { x: 0, y: 0, z: 0 } });
    update(zone, 0);
    return update(kind, 0).mesh.getObjectByName('harbour-pelicans') as InstancedMesh;
  }
  try {
    for (const fps of [30, 60, 120]) {
      for (const side of [-1, 1]) {
        const s = route.stops[halt.stop]! / 100 + side * 18;
        const dir = rowAt(line, s, { x: 0, z: 0, ux: 0, uz: 0 });
        const fleet = lapSlots(LINE2, true);
        const homeSlot = lapSlots(line, false)[0]!;
        const guestSlot = fleet.find((slot) => !lapSlots(line, false).includes(slot))!;
        for (const slot of fps === 60 && side === 1 ? fleet : [side < 0 ? homeSlot : guestSlot]) {
          trainId = 'railway:train' + slot + '-0';
          engine.position = { ...rowWorld(line, s, side * 2, { x: 0, z: 0 }), y: rowY(line, s) };
          engine.velocity = { x: 0, z: 0 };
          const pool = mount();
          for (const speed of [0, -4, 4]) {
            engine.velocity = { x: -side * speed * dir.ux, z: -side * speed * dir.uz };
            for (let f = 0; f < fps / 2; f++) update(kind, 1 / fps);
            assert.equal(pool.instanceMatrix.array[13]! > 3.5, speed > 0);
          }
        }
      }
      trainId = '';
      const pool = mount(),
        m = pool.instanceMatrix.array;
      const home = { x: m[12]!, z: m[14]! };
      Object.assign(me.body, { position: { ...home, y: 1.6 }, velocity: { x: 4, z: 0, y: 0 } });
      update(kind, 0.5);
      assert.equal(m[13], Math.fround(2.96), 'runner beneath slab');
      Object.assign(me.body.position, { y: 4 });
      for (let f = 0; f < fps / 2; f++) {
        me.body.position.x += ((Math.floor(((f + 1) * 60) / fps) - Math.floor((f * 60) / fps)) * 4) / 60;
        update(kind, 1 / fps);
      }
      assert.ok(m[13]! > 3.5);
      Object.assign(me.body, { position: { ...home, y: 4 }, velocity: { x: 0, z: 0, y: 0 } });
      for (let f = 0; f < fps * 4; f++) update(kind, 1 / fps);
      assert.ok(m[13]! > 4.6, 'roost occupied');
      me.body.position.x += 30;
      for (let f = 0; f < fps * 5; f++) update(kind, 1 / fps);
      assert.equal(m[13], Math.fround(2.96));
    }
  } finally {
    trainId = '';
    Object.assign(me, { entered: false });
    me.body.position = { x: 0, z: 0 };
    update(zone, 0);
  }
});

test('basin sardines split and flash on a dive or ball splash at each render rate', () => {
  const kind = 'quay-wildlife',
    zone = kind + '-zone';
  surface = 0;
  for (const fps of [30, 60, 120]) {
    for (const source of ['dive', 'splash', 'deck', 'held', 'slow']) {
      beachBall.pose.v.y = 0;
      me.body.position = { x: 137.6, z: 942.25 };
      update(zone, 0);
      const pool = update(kind, 0).mesh.getObjectByName('basin-sardines') as InstancedMesh;
      const m = pool.instanceMatrix.array;
      const x = m[12]! + 1,
        z = m[14]! + 1;
      const left = m[12]!,
        right = m[7 * 16 + 12]!;
      Object.assign(me, { entered: true });
      Object.assign(me.body, { position: { x, y: source === 'dive' ? 0 : 4, z }, velocity: { x: 0, y: -2, z: 0 } });
      Object.assign(ball, { x, y: source === 'dive' || source === 'deck' ? 5 : 0.45, z });
      beachBall.held = source === 'held';
      beachBall.pose.v.y = source === 'slow' ? -0.5 : -2;
      for (let f = 0; f < fps / 2; f++) {
        const fall = ((Math.floor(((f + 1) * 60) / fps) - Math.floor((f * 60) / fps)) * 2) / 60;
        if (source === 'dive') Object.assign(me.body.position, { y: (-2 * Math.floor(((f + 1) * 60) / fps)) / 60 });
        if (source === 'splash') ball.y -= fall;
        update(kind, 1 / fps);
      }
      const reacts = source === 'splash' || source === 'dive';
      assert.equal(m[12]! < left - 1.5 && m[7 * 16 + 12]! > right + 1.5, reacts);
      assert.equal(pool.instanceColor!.array[0]! > 2, reacts);
      if (source === 'dive') {
        Object.assign(me.body, { velocity: { x: 0, y: 0, z: 0 } });
        update(kind, 3);
        assert.ok(pool.instanceColor!.array[0]! > 2);
      }
      me.body.position = { x: 0, z: 0 };
      update(zone, 0);
      assert.equal(views.has(kind), false);
    }
  }
  Object.assign(me, { entered: false });
  beachBall.held = false;
  beachBall.pose.v.y = 0;
});

test('quay roosts, glides and split schools stay in their harbour strips at both detail counts', async () => {
  const { QUAY_HANGOUT: plot, QUAY_BOARD: board } = await import('../src/sim/railway-route.ts');
  const { rowWorld } = await import('../src/entities/railway/row-path.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const route = WORLD_LINES.find((r) => r.id === 'cave')!,
    halt = route.halts.find((h) => h.name === 'Port Quay')!;
  const track = Array.from({ length: 121 }, (_, i) =>
    rowWorld(ROW_LINE.cave, route.stops[halt.stop]! / 100 + i - 60, 0, { x: 0, z: 0 }),
  );
  const kind = 'quay-wildlife',
    zone = kind + '-zone';
  const listeners = detailListeners.size;
  const { prefabs } = await import('../src/content/prefabs/leg4-lands.ts');
  const ring = prefabs.find((entry) => entry.key === 'greybox.quay-lands')!.colliders[0]!.vertices;
  const points = (ring.length / 3 - 1) / 2;
  // The east-facing segments beside the basin carry beaches extending 8.5 m beyond this land prism.
  const shore = Array.from({ length: points }, (_, i) => {
    const j = (i + 1) % points,
      x = ring[3 * i]!,
      z = ring[3 * i + 2]!;
    return { x, z, dx: ring[3 * j]! - x, dz: ring[3 * j + 2]! - z };
  }).filter((e) => Math.hypot(e.x - halt.x / 100, e.z - halt.z / 100) < 100);
  me.body.position = { x: halt.x / 100, z: halt.z / 100 };
  update(zone, 0);
  const view = update(kind, 0);
  const birds = view.mesh.getObjectByName('harbour-pelicans') as InstancedMesh,
    fish = view.mesh.getObjectByName('basin-sardines') as InstancedMesh;
  const wings = birds.geometry.getAttribute('position');
  fish.geometry.computeBoundingBox();
  const fishTop = fish.geometry.boundingBox!.max.y;
  // The shader moves wing tips vertically. Include the lowest possible beat at each vertex.
  let lowestBird = Infinity;
  for (let i = 0; i < wings.count; i++) {
    lowestBird = Math.min(lowestBird, wings.getY(i) - 0.24 * Math.max(0, Math.abs(wings.getX(i)) - 0.43));
  }
  trainId = 'railway:train' + lapSlots(ROW_LINE.cave, false)[0] + '-0';
  engine.position = { x: halt.x / 100 + 12, y: 3, z: halt.z / 100 - 12 };
  engine.velocity = { x: -3, z: 3 };
  Object.assign(ball, { x: fish.instanceMatrix.array[12], y: 0.1, z: fish.instanceMatrix.array[14] });
  beachBall.pose.v.y = -2;
  try {
    for (const low of [false, true]) {
      detail = low ? 'lowest' : 'full';
      for (const fn of detailListeners) fn();
      for (let frame = 0; frame <= 100; frame++) {
        update(kind, frame === 0 ? 0 : 0.1);
        assert.equal(birds.count, low ? 4 : 8);
        assert.equal(fish.count, low ? 28 : 56);
        assert.equal(birds.castShadow, !low);
        assert.equal(fish.castShadow, false);
        for (const pool of [birds, fish]) {
          const m = pool.instanceMatrix.array;
          for (let i = 0; i < pool.count; i++) {
            const x = m[i * 16 + 12]!,
              y = m[i * 16 + 13]!,
              z = m[i * 16 + 14]!;
            const along = -(x - halt.x / 100) * plot.nx - (z - halt.z / 100) * plot.nz;
            const lateral = -(x - halt.x / 100) * plot.nz + (z - halt.z / 100) * plot.nx;
            assert.ok(Math.hypot(x - board.x, z - board.z) > 14 && Math.hypot(x - plot.x, z - plot.z) > 14);
            const reach = pool.geometry.boundingSphere!.radius + pool.geometry.boundingSphere!.center.length();
            // One-metre track samples, including room for the animal, the bed and the interval between samples.
            for (const p of track) assert.ok((x - p.x) ** 2 + (z - p.z) ** 2 > (reach * 1.3 + 3.8 + 4 + 0.5) ** 2);
            if (pool === birds) {
              assert.ok(along >= -26 && along <= -10 && lateral >= 17.34 && lateral < 25);
              assert.ok(y + lowestBird * m[i * 16 + 5]! >= Math.fround(2.96));
            } else {
              assert.ok(along > -29 && along < -13 && lateral > 25 && lateral < 40);
              assert.equal(y, Math.fround(surface - 0.065));
              assert.ok(y + fishTop * m[i * 16 + 5]! < surface);
              for (const e of shore) {
                const t = Math.max(0, Math.min(1, ((x - e.x) * e.dx + (z - e.z) * e.dz) / (e.dx ** 2 + e.dz ** 2)));
                assert.ok((x - e.x - t * e.dx) ** 2 + (z - e.z - t * e.dz) ** 2 > (8.5 + reach * 1.3) ** 2);
              }
            }
          }
        }
      }
    }
  } finally {
    trainId = '';
    beachBall.pose.v.y = 0;
    me.body.position = { x: 0, z: 0 };
    update(zone, 0);
    detail = 'full';
    for (const fn of detailListeners) fn();
  }
  assert.equal(detailListeners.size, listeners);
});

test('Wall flocks and the deep school respond only to incoming fleet engines', async () => {
  const { rowWorld, rowY, rowAt } = await import('../src/entities/railway/row-path.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const { WALL_ISLETS: islands } = await import('../src/sim/railway-route.ts');
  const { prefabs } = await import('../src/content/prefabs/wall-lands.ts');
  const line = ROW_LINE.cave;
  const stops = WORLD_LINES.find((r) => r.id === 'cave')!.stops;
  const sites = [
    ['s2', islands['wall-s2'] / 100 - 60],
    ['s1', islands['wall-s1'] / 100 + 98],
    ['cs', stops[3]! / 100 + 35],
    ['cn', stops[3]! / 100 + 409],
    ['n2', islands['wall-n2'] / 100 + 30],
    ['n1', islands['wall-n1'] / 100],
    ['deep', (islands['wall-n1'] + stops[4]!) / 200],
  ] as const;
  const rings = prefabs
    .map((p) => {
      const c = p.colliders[0]!;
      if (c.shape !== 'trimesh') throw Error('Expected chalk headland');
      // The tide lip is the widest ring; birds and fish clear its entire envelope.
      const stations = (c.vertices.length / 3 - 1) / 7;
      return Array.from({ length: stations }, (_, i) => {
        const offset = 3 * (5 * stations + 1 + i);
        return { x: c.vertices[offset]!, z: c.vertices[offset + 2]! };
      });
    })
    .concat([landPoints('wall-cs'), landPoints('wall-cn')]);
  const listeners = detailListeners.size;
  for (const [id, s] of sites) {
    const fish = id === 'deep',
      count = fish ? 56 : 16;
    const kind = 'wall-wildlife-' + id,
      zone = kind + '-zone';
    const frame = rowAt(line, s, { x: 0, z: 0, ux: 0, uz: 0 });
    for (const fps of [30, 60, 120])
      for (const side of [-1, 1]) {
        const run = (speed: number, slot = lapSlots(LINE2, true)[0]!) => {
          me.body.position = frame;
          update(zone, 0);
          trainId = 'railway:train' + slot + '-0';
          engine.position = { ...rowWorld(line, s + side * 10, 0, { x: 0, z: 0 }), y: rowY(line, s) };
          engine.velocity = { x: -side * speed * frame.ux, z: -side * speed * frame.uz };
          const mesh = update(kind, 0).mesh as unknown as InstancedMesh;
          for (let f = 0; f < fps; f++) update(kind, 1 / fps);
          assert.equal(mesh.count, count);
          const a = mesh.instanceMatrix.array;
          for (let i = 0; i < count; i++) {
            const x = a[i * 16 + 12]!,
              y = a[i * 16 + 13]!,
              z = a[i * 16 + 14]!;
            assert.ok(Math.abs((x - frame.x) * frame.uz - (z - frame.z) * frame.ux) > 8);
            if (fish) assert.ok(y + 0.06 < water.surfaceAt(x, z));
            for (const ring of rings) {
              let inside = false;
              for (let j = 0, k = ring.length - 1; j < ring.length; k = j++) {
                const p = ring[j]!,
                  q = ring[k]!;
                if (p.z > z !== q.z > z && x < ((q.x - p.x) * (z - p.z)) / (q.z - p.z) + p.x) inside = !inside;
              }
              assert.equal(inside, false, id);
            }
          }
          const response = fish ? -frame.uz * a[12]! + frame.ux * a[14]! : a[13]!;
          detail = 'lowest';
          for (const fn of detailListeners) fn();
          update(kind, 0);
          assert.equal(mesh.count, count / 2);
          assert.equal(mesh.castShadow, false);
          detail = 'full';
          me.body.position = { x: 0, z: 0 };
          update(zone, 0);
          assert.ok(!views.has(kind));
          assert.equal(detailListeners.size, listeners);
          return response;
        };
        const idle = run(0);
        assert.equal(run(-4), idle);
        for (const slot of lapSlots(LINE2, true)) assert.ok(run(4, slot) > idle + 2, id);
      }
  }
  trainId = '';
});

async function wallPassage(site: 's2' | 'deep') {
  const { rowWorld, rowAt, rowY } = await import('../src/entities/railway/row-path.ts');
  const { WALL_ISLETS } = await import('../src/sim/railway-route.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const line = ROW_LINE.cave;
  const end = WORLD_LINES.find((r) => r.id === 'cave')!.stops[4]!;
  const s = site === 's2' ? WALL_ISLETS['wall-s2'] / 100 - 60 : (WALL_ISLETS['wall-n1'] + end) / 200;
  const kind = 'wall-wildlife-' + site;
  const frame = rowAt(line, s, { x: 0, z: 0, ux: 0, uz: 0 });
  me.body.position = frame;
  update(kind + '-zone', 0);
  return {
    sample(distance: number, speed: number, slot = 0) {
      const station = s + distance;
      const heading = rowAt(line, station, { ...frame });
      trainId = 'railway:train' + lapSlots(LINE2, true)[slot]! + '-0';
      engine.position = { ...rowWorld(line, station, distance > 0 ? -2 : 2, { x: 0, z: 0 }), y: rowY(line, station) };
      engine.velocity = { x: speed * heading.ux, z: speed * heading.uz };
      const mesh = update(kind, 1 / 60).mesh as unknown as InstancedMesh;
      let along = 0;
      for (let i = 0; i < mesh.count; i++) {
        const data = mesh.instanceMatrix.array;
        along += (data[16 * i + 12]! - frame.x) * frame.ux + (data[16 * i + 14]! - frame.z) * frame.uz;
      }
      const data = mesh.instanceMatrix.array;
      return { along: along / mesh.count, side: -frame.uz * data[12]! + frame.ux * data[14]! };
    },
    close() {
      trainId = '';
      me.body.position = { x: 0, z: 0 };
      update(kind + '-zone', 0);
    },
  };
}

test('Wall gulls keep flying with the train after peeling off', async (t) => {
  const flock = await wallPassage('s2');
  t.after(flock.close);
  for (let i = 0; i < 60; i++) flock.sample(-50 + i / 6, 10);
  const start = flock.sample(-40, 10).along;
  let end = start;
  for (let i = 1; i <= 120; i++) end = flock.sample(-40 + i / 6, 10).along;
  assert.ok(end - start > 1, 'Flock travelled ' + (end - start) + ' m along a 20 m train approach');
});

test('Wall gulls turn continuously when the next incoming engine is on the opposite track', async (t) => {
  const flock = await wallPassage('s2');
  t.after(flock.close);
  for (let i = 0; i < 60; i++) flock.sample(-10 + i / 6, 10);
  const before = flock.sample(0, 10).along;
  const after = flock.sample(20, -10, 1).along;
  assert.ok(Math.abs(after - before) < 1, 'Flock jumped ' + Math.abs(after - before) + ' m in one frame');
});

test('deep-span school detects a returning engine 50 rail metres up the bend', async (t) => {
  const school = await wallPassage('deep');
  const resting = school.sample(50, 0).side;
  school.close();
  const arriving = await wallPassage('deep');
  t.after(arriving.close);
  assert.ok(arriving.sample(50, -10).side > resting);
});

test('Notch and causeway arrivals, clearance, detail and residency across render rates', async () => {
  const { rowAt, rowWorld, rowY } = await import('../src/entities/railway/row-path.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  for (const fish of [true, false]) {
    const route = WORLD_LINES.find((r) => r.id === (fish ? 'ns' : 'bay'))!;
    const line = fish ? ROW_LINE.ns : ROW_LINE.bay;
    const s = fish ? route.stops[1]! / 100 + 266.8 : route.stops[3]! / 100;
    const f = rowAt(line, s, { x: 0, z: 0, ux: 0, uz: 0 });
    const kind = fish ? 'causeway-wildlife' : 'notch-wildlife';
    const zone = kind + '-zone';
    for (const fps of [30, 60, 120]) {
      for (const slot of lapSlots(line, true)) {
        for (const sign of [-1, 1]) {
          const run = (speed: number, near: boolean) => {
            me.body.position = { x: 2000, z: 0 };
            update(zone, 0);
            assert.ok(!views.has(kind));
            me.body.position = near ? { ...lanternPost, x: lanternPost.x + 1 } : f;
            Object.assign(me.body.position, { y: 7 });
            update(zone, 0);
            trainId = 'railway:train' + slot + '-0';
            const at = rowWorld(line, s + 12 * sign, 2 * sign, { x: 0, z: 0 });
            engine.position = { ...at, y: rowY(line, s) };
            engine.velocity = { x: f.ux * speed * sign, z: f.uz * speed * sign };
            let view = update(kind, 0);
            for (let n = 0; n < fps * 4; n++) view = update(kind, 1 / fps);
            const pool = view.mesh.getObjectByName(fish ? 'causeway-mullet' : 'arch-swifts') as InstancedMesh;
            const mats = pool.instanceMatrix.array;
            for (let i = 0; i < pool.count; i++) {
              const k = i * 16,
                x = mats[k + 12]!,
                y = mats[k + 13]!,
                z = mats[k + 14]!;
              if (fish) {
                assert.ok(surface - y >= 0.06 && surface - y <= 0.11);
                assert.ok(Math.abs((x - f.x) * f.uz - (z - f.z) * f.ux) > 8.0);
              } else {
                assert.ok(z > -1016 && z < -984 && y > 17 && y < 30);
              }
            }
            const moth = view.mesh.getObjectByName('lantern-moths') as InstancedMesh | undefined;
            if (moth) {
              for (let i = 0; i < moth.count; i++) {
                const a: ArrayLike<number> = moth.instanceMatrix.array,
                  k = i * 16;
                assert.ok(a[k + 14]! < -983.1 && a[k + 14]! > -1016);
                assert.ok(Math.hypot(a[k + 12]! - lanternPost.x, a[k + 14]! - lanternPost.z) > 1);
              }
            }
            const x = mats[12]!,
              mx = moth?.instanceMatrix.array[12];
            assert.equal(pool.count, fish ? 56 : 16);
            detail = 'lowest';
            for (const listener of detailListeners) listener();
            update(kind, 0);
            assert.equal(pool.count, fish ? 28 : 8);
            assert.equal(pool.castShadow, false);
            if (moth) assert.equal(moth.count, 20);
            detail = 'full';
            for (const listener of detailListeners) listener();
            return { x, mx };
          };
          const parked = run(0, false);
          assert.deepEqual(run(4, false), parked);
          const approaching = run(-4, !fish);
          assert.notEqual(approaching.x, parked.x);
          if (!fish) assert.notEqual(approaching.mx, parked.mx);
        }
      }
    }
    me.body.position = { x: 2000, z: 0 };
    update(zone, 0);
  }
});

test('all three sardine silhouettes follow their own local swell in the visible band', async (t) => {
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const { WALL_ISLETS } = await import('../src/sim/railway-route.ts');
  const { rowWorld } = await import('../src/entities/railway/row-path.ts');
  const cave = WORLD_LINES.find((r) => r.id === 'cave')!;
  const quay = cave.halts.find((h) => h.name === 'Port Quay')!;
  const deep = rowWorld(ROW_LINE.cave, (WALL_ISLETS['wall-n1'] + cave.stops[4]!) / 200, 12, { x: 0, z: 0 });
  const ns = WORLD_LINES.find((r) => r.id === 'ns')!;
  const causeway = rowWorld(ROW_LINE.ns, ns.stops[1]! / 100 + 266.8, 12, { x: 0, z: 0 });
  let tide = 0;
  t.mock.method(water, 'surfaceAt', (x: number, z: number) => tide + 0.2 * Math.cos(x * 0.4 + z * 0.2));
  for (const [kind, name, at] of [
    ['quay-wildlife', 'basin-sardines', { x: quay.x / 100, z: quay.z / 100 }],
    ['wall-wildlife-deep', 'deep-span-fish', deep],
    ['causeway-wildlife', 'causeway-mullet', causeway],
  ] as const) {
    me.body.position = at;
    update(kind + '-zone', 0);
    for (tide of [-0.4, 0.4]) {
      const pool = update(kind, 1 / 30).mesh.getObjectByName(name) as InstancedMesh;
      assert.equal(pool.count, 56);
      const m = pool.instanceMatrix.array;
      for (let k = 12; k < m.length; k += 16) {
        const depth = water.surfaceAt(m[k]!, m[k + 2]!) - m[k + 1]!;
        assert.ok(depth >= 0.06 && depth <= 0.11, name);
      }
    }
    me.body.position = { x: 2000, z: 0 };
    update(kind + '-zone', 0);
  }
});

test('a Notch train backing out from its parked consist does not launch the swifts', async () => {
  const { consistOf } = await import('../src/entities/railway/cars.ts');
  const { rowAt, rowWorld, rowY } = await import('../src/entities/railway/row-path.ts');
  const { WORLD_LINES } = await import('../src/sim/railway-world-lines.ts');
  const line = ROW_LINE.bay;
  const stop = WORLD_LINES.find((r) => r.id === 'bay')!.stops[3]! / 100;
  const front = consistOf({ line, wagon: false, steel: false })[0]!.offset;
  const f = rowAt(line, stop, { x: 0, z: 0, ux: 0, uz: 0 });
  const kind = 'notch-wildlife';
  const run = (depart: boolean, fps: number) => {
    me.body.position = f;
    update(kind + '-zone', 0);
    trainId = 'railway:train' + lapSlots(line, false)[0]! + '-0';
    for (let n = 0; n <= fps; n++) {
      const t = n / fps;
      const speed = depart ? -3 * t : 0;
      engine.position = {
        ...rowWorld(line, stop + front + (speed * t) / 2, -2, { x: 0, z: 0 }),
        y: rowY(line, stop),
      };
      engine.velocity = { x: f.ux * speed, z: f.uz * speed };
      update(kind, n ? 1 / fps : 0);
    }
    const birds = views.get(kind)!.mesh.getObjectByName('arch-swifts') as InstancedMesh;
    const x = birds.instanceMatrix.array[12];
    me.body.position = { x: 2000, z: 0 };
    update(kind + '-zone', 0);
    return x;
  };
  const rates = [30, 60, 120];
  assert.deepEqual(
    rates.map((fps) => run(true, fps)),
    rates.map((fps) => run(false, fps)),
  );
});

test('lantern moths opt into display-range unlit exposure compensation', () => {
  me.body.position = { x: -1620, z: -986 };
  update('notch-wildlife-zone', 0);
  const moths = update('notch-wildlife', 0).mesh.getObjectByName('lantern-moths') as InstancedMesh;
  me.body.position = { x: 2000, z: 0 };
  update('notch-wildlife-zone', 0);
  assert.ok((moths.material as import('three/webgpu').MeshBasicNodeMaterial).colorNode);
});

test('collecting the lantern moves the post moths to the arch opening', (t) => {
  visibleGrants = 0;
  me.body.position = { ...lanternPost };
  update('notch-wildlife-zone', 0);
  t.after(() => {
    visibleGrants = undefined;
    me.body.position = { x: 2000, z: 0 };
    update('notch-wildlife-zone', 0);
  });
  const moths = update('notch-wildlife', 0).mesh.getObjectByName('lantern-moths') as InstancedMesh;
  const atPost = () =>
    Array.from({ length: moths.count }, (_, i) => moths.instanceMatrix.array[16 * i + 14]!).filter(
      (z) => z > lanternPost.z - 5,
    ).length;
  assert.equal(atPost(), 30);
  visibleGrants = 1 << RAIL_GRANTS.findIndex((g) => g.id === 'lantern');
  for (let i = 0; i < 120; i++) update('notch-wildlife', 1 / 60);
  assert.equal(atPost(), 0);
});
for (const [kind, load] of [
  // @ts-expect-error Node loads a fresh module with the reduced-motion binding.
  ['fish', () => import('../src/features/critter-fish.ts?still')],
  // @ts-expect-error Node loads a fresh module with the reduced-motion binding.
  ['gulls', () => import('../src/features/critter-gulls.ts?still')],
  // @ts-expect-error Node loads a fresh module with the reduced-motion binding.
  ['fireflies', () => import('../src/features/critter-fireflies.ts?still')],
] as const) {
  test('classic ' + kind + ' stays still and silent under reduced motion', async (t) => {
    const constants = await import('../src/constants.ts');
    const replacement = mock.module('../src/constants.ts', { exports: { ...constants, reducedMotion: true } });
    const positions: Float32Array[] = [];
    try {
      if (kind === 'fireflies') {
        stub('../src/render/sprites.ts', {
          dynAttr: (array: Float32Array) => {
            positions.push(array);
            return { array };
          },
          instancedSprite: () => ({}),
        });
        Object.defineProperty(globalThis, 'document', {
          configurable: true,
          value: {
            createElement: () => ({
              getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
            }),
          },
        });
        (await import('../src/render/sky.ts')).skyNow.day = 0;
      }
      t.mock.method(Math, 'random', () => 0.5);
      beach = kind === 'gulls';
      await load();
      starts.at(-1)!();
      const view = update(kind, 1 / 60);
      const values = () =>
        kind === 'fireflies'
          ? positions.map((p) => p.slice())
          : kind === 'fish'
            ? [(view.mesh as unknown as InstancedMesh).instanceMatrix.array.slice()]
            : view.mesh.children.map((p) => (p as InstancedMesh).instanceMatrix.array.slice());
      if (kind === 'fish')
        assert.equal(
          ((view.mesh as unknown as InstancedMesh).material as import('three/webgpu').MeshStandardNodeMaterial)
            .positionNode,
          null,
        );
      const still = values();
      view.update({ dt: 1, elapsed: 10 });
      assert.deepEqual(values(), still);
      assert.equal(nodes.length, 0);
    } finally {
      replacement.restore();
      if (kind === 'fireflies') (await import('../src/render/sky.ts')).skyNow.day = 1;
    }
  });
}
for (const [place, x, z, load] of [
  // @ts-expect-error Node's query loads a fresh feature with the reduced-motion binding.
  ['bell', -50, -850, () => import('../src/features/critter-bell.ts?still')],
  // @ts-expect-error Node's query loads a fresh feature with the reduced-motion binding.
  ['home', 0, 0, () => import('../src/features/critter-home.ts?still')],
  // @ts-expect-error Node's query loads a fresh feature with the reduced-motion binding.
  ['quarry', 1051, 80, () => import('../src/features/critter-quarry.ts?still')],
  // @ts-expect-error Node's query loads a fresh feature with the reduced-motion binding.
  ['ring', 1350, -1010, () => import('../src/features/critter-ring.ts?still')],
] as const) {
  test(place + ' holds resting poses and stays silent under reduced motion', async () => {
    const constants = await import('../src/constants.ts');
    const replacement = mock.module('../src/constants.ts', { exports: { ...constants, reducedMotion: true } });
    try {
      await load();
      starts.at(-1)!();
      Object.assign(me.body, { position: { x, y: 1, z }, velocity: { x: 5, y: 0, z: 0 } });
      surface = 2;
      unlocked = true;
      update(place + '-wildlife-zone', 0);
      const view = update(place + '-wildlife', 0);
      const pools = view.mesh.children.filter((p) => 'instanceMatrix' in p) as InstancedMesh[];
      const poses = pools.map((p) => p.instanceMatrix.array.slice());
      const first = poses[0]!;
      Object.assign(me.body.position, { x: first[12], y: first[13], z: first[14] });
      Object.assign(listener, me.body.position);
      Object.assign(me, { entered: true, sprint: true, swimming: true });
      if (place === 'bell') surface += 1;
      update(place + '-wildlife', 0.5);
      for (const [i, p] of pools.entries()) assert.deepEqual(p.instanceMatrix.array, poses[i]);
      assert.equal(nodes.length, 0);
    } finally {
      replacement.restore();
      unlocked = false;
      Object.assign(me, { entered: false });
      me.body.position = { x: 5000, z: 5000 };
      update(place + '-wildlife-zone', 0);
    }
  });
}

test('a re-created avatar waits for movement observed after streaming in', async (t) => {
  const { sampleWildlifeFriends, wildlifeFriendNear } = await import('../src/place/wildlife.ts');
  const target = { x: 0, y: 0, z: 0 };
  const sample = (x: number, time: number) => ({ p: [x, 0, 0], time });
  const friend = { avatar: {}, target, pose: { a: sample(-0.2, 0), b: sample(0, 50), over: 0 } };
  friends.set('streamed', friend);
  t.after(() => friends.clear());
  wildlifeFriendNear(sampleWildlifeFriends(), target, 5);
  friend.avatar = {};
  assert.equal(wildlifeFriendNear(sampleWildlifeFriends(), target, 5), undefined);
  friend.pose = { a: friend.pose.b, b: sample(0.2, 100), over: 0 };
  target.x = 0.2;
  assert.equal(wildlifeFriendNear(sampleWildlifeFriends(), target, 5), target);
});

test('Bell reads the remote roster once per frame across its two populations', (t) => {
  const original = me.body.position;
  me.body.position = { x: -50, z: -850 };
  update('bell-wildlife-zone', 0);
  t.after(() => {
    me.body.position = { x: 5000, z: 5000 };
    update('bell-wildlife-zone', 0);
    me.body.position = original;
  });
  const reads = t.mock.method(friends, 'values');
  update('bell-wildlife', 1 / 60);
  assert.ok(reads.mock.callCount() <= 1, reads.mock.callCount() + ' scans');
});

test('an audible animal sounds when the camera and player straddle a site', async (t) => {
  const { wildlifeSiteAlarms } = await import('../src/place/wildlife-alarms.ts');
  const cue = wildlifeSiteAlarms('offset-camera-review', 'scuttle', 12);
  const original = me.body.position;
  const cameraBefore = { ...listener };
  const before = nodes.length;
  unlocked = true;
  ctx.currentTime += 10;
  me.body.position = { x: 0, z: 0 };
  Object.assign(listener, { x: 8, z: 0 });
  t.after(() => {
    unlocked = false;
    me.body.position = original;
    Object.assign(listener, cameraBefore);
    for (const node of nodes.splice(before)) node.onended?.();
  });
  cue.mark(0, { x: -5, z: 0 });
  cue.mark(0, { x: 7, z: 0 });
  cue.finish();
  assert.equal(nodes.length, before + 3);
});

test('an overlapping runner cannot hide another friend teleporting into a crab site', async (t) => {
  const { sampleWildlifeFriends, wildlifeFriendNear } = await import('../src/place/wildlife.ts');
  const makeRunner = (x: number) => ({
    avatar: {},
    target: { x, y: 0, z: 0 },
    pose: { a: { p: [x - 0.2, 0, 0], time: 0 }, b: { p: [x, 0, 0], time: 50 }, over: 0 },
  });
  const first = makeRunner(0);
  const second = makeRunner(3);
  friends.set('first', first);
  friends.set('second', second);
  t.after(() => friends.clear());
  sampleWildlifeFriends();
  for (const runner of [first, second]) {
    runner.target.x += 0.2;
    runner.pose = { a: runner.pose.b, b: { p: [runner.target.x, 0, 0], time: 75 }, over: 0 };
  }
  assert.equal(wildlifeFriendNear(sampleWildlifeFriends(), second.target, 1), second.target);
  // The first runner satisfies both queries while the second runner relocates.
  second.target.x = 50;
  second.pose = { a: second.pose.b, b: { p: [50, 0, 0], time: 100 }, over: 0 };
  assert.equal(wildlifeFriendNear(sampleWildlifeFriends(), first.target, 5), first.target);
  second.pose = { a: second.pose.b, b: { p: [0, 0, 0], time: 150 }, over: 0 };
  Object.assign(second.target, first.target);
  assert.equal(wildlifeFriendNear(sampleWildlifeFriends(), first.target, 5), first.target);
  // The next stationary sample must not count as a visit following the relocation.
  friends.delete('first');
  second.pose = { a: second.pose.b, b: { p: [0, 0, 0], time: 200 }, over: 0 };
  assert.equal(wildlifeFriendNear(sampleWildlifeFriends(), second.target, 5, 'visit'), undefined);
});

test('a mounted site stays silent after the observer body disappears', async (t) => {
  const { wildlifeSiteAlarms } = await import('../src/place/wildlife-alarms.ts');
  const cue = wildlifeSiteAlarms('bodyless-observer-review', 'flock');
  const body = me.body;
  const before = nodes.length;
  Object.assign(me, { body: undefined });
  unlocked = true;
  ctx.currentTime += 10;
  t.after(() => {
    me.body = body;
    unlocked = false;
    for (const node of nodes.splice(before)) node.onended?.();
  });
  cue.mark(0, listener);
  cue.finish();
  assert.equal(nodes.length, before);
});
