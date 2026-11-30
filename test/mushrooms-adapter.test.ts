import assert from 'node:assert/strict';
import test, { afterEach, mock } from 'node:test';
import { COSMETIC_BOUND } from '../src/sim/social.ts';

class Geometry {
  translate() {
    return this;
  }
  scale() {
    return this;
  }
}

class Vector {
  x = 0;
  y = 0;
  z = 0;
  constructor(x = 0, y = 0, z = 0) {
    this.set(x, y, z);
  }
  set(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  setScalar(n: number) {
    this.set(n, n, n);
  }
}

class Mesh {
  position = new Vector();
  scale = new Vector();
  add() {}
}

type Entity = { kind: string; mesh?: Mesh; update?: (frame: { now: number }) => void };
type Receiver = (message: unknown, from: string) => void;
const entities = new Set<Entity>();
const ground: { under: () => number; sproutable: (x: number, z: number) => boolean } = {
  under: () => 5,
  sproutable: () => true,
};
const me = { body: null as { position: Vector; interpolatedPosition: Vector } | null, yaw: 0 };
function placePlayer(x: number, z: number, yaw: number) {
  const position = new Vector(x, 5, z);
  me.body = { position, interpolatedPosition: position };
  me.yaw = yaw;
}
const room = { onMessage: (callback: Receiver) => (receive = callback), send: mock.fn() };
let receive: Receiver;
let now = 0;
const noop = () => {};
const stub = (path: string, exports: object) => mock.module(path, { exports });

stub('three', {
  Vector2: Vector,
  Vector3: Vector,
  LatheGeometry: Geometry,
  CylinderGeometry: Geometry,
  SphereGeometry: Geometry,
  MeshStandardMaterial: class {},
  Group: Mesh,
  Mesh,
});
stub('three/addons/utils/BufferGeometryUtils.js', { mergeGeometries: noop });
stub('../src/constants.ts', { SEA: 0, PLAYER_R: 0.4, HEAD_OFFSET: 1, reducedMotion: false });
stub('../src/physics/toy-ground.ts', { toyGround: ground });
stub('../src/entity/entity.ts', {
  defineKind: noop,
  spawn: (entity: Entity) => (entities.add(entity), entity),
  despawn: (entity: Entity) => entities.delete(entity),
});
stub('../src/physics/physics.ts', { GROUP: { SCENERY: 1 } });
stub('../src/physics/engine.ts', { material: noop, createBody: (body: object) => body, forEachContact: noop });
stub('../src/player/state.ts', { me });
stub('../src/netplay/net.ts', { net: { room }, onRoomReady: (callback: (r: typeof room) => void) => callback(room) });
stub('../src/physics/water-field.ts', { waterField: { surfaceAt: () => 0 } });
stub('../src/physics/flight.ts', { dropPoint: ({ x, z }: Vector) => new Vector(x, 5, z) });
stub('../src/render/fanfare.ts', { boing: noop });
stub('../src/render/splash.ts', { splash: noop });

const { listenForSprouts, spotsAhead, sprout } = await import('../src/adapters/mushrooms.ts');
listenForSprouts();
mock.method(performance, 'now', () => now);

function tick(ms: number) {
  now += ms;
  for (const entity of entities) entity.update?.({ now });
}

const caps = () => [...entities].filter((entity) => entity.kind === 'mushroom-cap');
const mushrooms = () => [...entities].filter((entity) => entity.kind === 'mushroom');
const send = (s: unknown, from: string) => receive({ t: 'mush', s }, from);

afterEach(() => {
  tick(20_000);
  me.body = null;
});

test('cluster placement follows the player and skips unsproutable ground', (t) => {
  assert.deepEqual(spotsAhead(), []);
  t.mock.method(Math, 'random', () => 0.5);
  placePlayer(10, 20, Math.PI / 2);
  assert.deepEqual(spotsAhead(), [5.5, 20, 2, 24.5, 0.5, 16, -3.5, 22, -6.5, 17]);
  t.mock.method(ground, 'sproutable', (x: number) => x !== 2);
  assert.deepEqual(spotsAhead(), [5.5, 20, 0.5, 16, -3.5, 22, -6.5, 17]);
});

test('incoming clusters reject malformed and out-of-bounds coordinates before spending the rate limit', () => {
  for (const invalid of [[1], Array(12).fill(1), [NaN, 0], [0, Infinity], [COSMETIC_BOUND, 0], [0, -COSMETIC_BOUND]]) {
    send(invalid, 'bounds');
    assert.equal(entities.size, 0);
  }
  send([COSMETIC_BOUND - 0.1, 1], 'bounds');
  assert.deepEqual(
    mushrooms().map((entity) => entity.mesh?.position.x),
    [COSMETIC_BOUND - 0.1],
  );
});

test('caps become solid at the end of the pop and disappear before the wilt', () => {
  send([1, 2], 'lifecycle');
  const [mushroom] = mushrooms();
  assert.ok(mushroom?.mesh);
  assert.equal(mushroom.mesh.scale.y, 0.001);
  tick(499);
  assert.equal(caps().length, 0);
  tick(1);
  assert.equal(caps().length, 1);
  assert.equal(mushroom.mesh.scale.y, 1);
  tick(18_900);
  assert.equal(caps().length, 0);
  assert.ok(entities.has(mushroom));
  tick(300);
  assert.equal(mushroom.mesh.scale.y, 0.5);
  tick(300);
  assert.equal(entities.size, 0);
});

test('the 41st mushroom evicts the oldest mesh and its solid cap', () => {
  for (let i = 0; i < 8; i++) {
    send(Array.from({ length: 5 }, (_, j) => [i * 5 + j, 0]).flat(), `grow-${i}`);
  }
  tick(500);
  const oldest = mushrooms()[0]!;
  const oldestCap = caps()[0]!;
  assert.equal(caps().length, 40);
  send([40, 0], 'overflow');
  assert.deepEqual(
    mushrooms().map((entity) => entity.mesh?.position.x),
    Array.from({ length: 40 }, (_, i) => i + 1),
  );
  assert.equal(entities.has(oldest), false);
  assert.equal(entities.has(oldestCap), false);
  assert.equal(caps().length, 39);
});

test('incoming cooldown is per sender and opens at 800 ms', () => {
  send([1, 0], 'first');
  tick(799);
  send([2, 0], 'first');
  send([3, 0], 'second');
  assert.deepEqual(
    mushrooms().map((entity) => entity.mesh?.position.x),
    [1, 3],
  );
  tick(1);
  send([4, 0], 'first');
  assert.deepEqual(
    mushrooms().map((entity) => entity.mesh?.position.x),
    [1, 3, 4],
  );
});

test('local cooldown blocks new clusters until 1,000 ms', (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  placePlayer(0, 0, 0);
  assert.equal(sprout(), true);
  tick(999);
  assert.equal(sprout(), false);
  assert.equal(room.send.mock.callCount(), 1);
  assert.equal(mushrooms().length, 5);
  tick(1);
  assert.equal(sprout(), true);
  assert.equal(room.send.mock.callCount(), 2);
  assert.equal(mushrooms().length, 10);
});
