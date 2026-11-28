import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three/webgpu';

import { townId } from '../src/sim/railway-queries-trade.ts';
import { railRoom } from './helpers/rail-room.ts';
import { createRailway } from './helpers/rail.ts';
import { createTownReader, laidStretches, townLookOf } from '../src/entities/town/town-read.ts';
import type { ReadWorld } from '../src/sim/railway-rows.ts';
import { QJob, Town } from '../src/sim/railway-components.ts';
import { LINE2_STATIONS } from '../src/sim/railway-line2-layout.ts';
import { HALTS, LINKS, PLOT_ROOMS, lineAt } from '../src/place/layout.ts';
import { sourceFunction } from '../dev/level/source.ts';
import artifact from '../content/built/prefabs.json' with { type: 'json' };

test('Port Quay offers both previews while saving and clears them when its reader disconnects', () => {
  let ready = true;
  const me = { body: { position: new Vector3(1.2, 1, 4) } };
  const labels: number[] = [];
  const fences: boolean[] = [];
  const world = {
    lookup: () => 64,
    single: () => 0,
    get: (_: unknown, id: number) => (id === 64 ? { at: -1, kind: 0 } : { boogles: 20 }),
  };
  const create = sourceFunction<typeof import('../src/entities/town/outer-town-boards.ts').outerTownBoards>(
    'src/entities/town/outer-town-boards.ts',
    'outerTownBoards',
    {
      THREE: { Vector3 },
      me,
      Plot: {},
      Till: {},
      paintBoard() {},
      createHangoutBuilding: () => ({ preview() {}, construction() {}, interior() {} }),
      instantiate: () => ({ root: new Group(), setEnabled() {}, relabel() {} }),
      offerLines: (_: string, kind: number) => {
        labels.push(kind);
        return [];
      },
      plotFence: () => (shown: boolean) => fences.push(shown),
      createChoiceCues: () => (offered: boolean, _ready: boolean, focus: number) => (offered ? focus : 0),
      plotsStaked: () => [0],
      plotPrice: () => 150,
      railwayWorldRead: () => ({ ready: () => ready, world: () => world, tick: () => 0, trade: () => ({}) }),
      interactTarget: () => view.targets[1],
    },
  );
  const view = create(
    {} as Parameters<typeof create>[0],
    { floor: 0, nx: 0, nz: 1 },
    (u, l, y) => new Vector3(u, y, l),
    4,
    12,
    ['Harbour Foghorn House', 'Quay Buoy-Alley'],
    'quay.plot.',
  );
  assert.equal(view.update(0).preview, 13);
  assert.deepEqual(
    view.targets.map((t) => [t.id, t.blocked, t.run]),
    [
      ['quay.plot.12', 'Need 130 more Boogles', undefined],
      ['quay.plot.13', 'Need 130 more Boogles', undefined],
    ],
  );
  view.update(0);
  assert.deepEqual(labels, [12, 13]);
  ready = false;
  assert.equal(view.update(0).preview, 0);
  assert.equal(view.targets.length, 0);
  assert.deepEqual(fences, [true, true, false]);
});

test('affordable plot previews change on four-second boundaries and a focused board wins while saving', () => {
  const preview = sourceFunction<
    (a: number, b: number, focused: number, ready: boolean, seconds: number, still: boolean) => number
  >('src/entities/town/choice-plot-cues.ts', 'choicePreview', {});
  assert.deepEqual(
    [0, 3.999, 4, 7.999, 8].map((t) => preview(10, 11, 0, true, t, false)),
    [10, 10, 11, 11, 10],
  );
  assert.equal(preview(10, 11, 0, true, 4, true), 10);
  assert.equal(preview(10, 11, 11, false, 8, true), 11);
  assert.equal(preview(10, 11, 0, false, 0, false), 0);
});

test('a friend in the overlap lights the nearest topper and leaves it beyond 2.2 metres', () => {
  type Point = { x: number; y: number; z: number };
  const side = sourceFunction<(p: Point, a: Point, b: Point) => number>(
    'src/entities/town/choice-plot-cues.ts',
    'friendBoard',
    {},
  );
  const a = { x: 0, y: 5, z: 0 },
    b = { x: 2.4, y: 5, z: 0 };
  assert.equal(side({ x: 1, y: 6, z: 0 }, a, b), 1);
  assert.equal(side({ x: 1.4, y: 6, z: 0 }, a, b), 2);
  assert.equal(side({ x: 0, y: 6, z: 2.2 }, a, b), 1);
  assert.equal(side({ x: 0, y: 6, z: 2.201 }, a, b), 0);
  assert.equal(side({ x: 0, y: 9, z: 0 }, a, b), 0);
});

function checkRingAndPurchase(reducedMotion: boolean) {
  const friend = { entered: true, colorIdx: 1, avatar: { position: new Vector3(2.4, 1, 0) } };
  const pops: number[] = [];
  const create = sourceFunction<typeof import('../src/entities/town/choice-plot-cues.ts').createChoiceCues>(
    'src/entities/town/choice-plot-cues.ts',
    'createChoiceCues',
    {
      reducedMotion,
      remotes: new Map([['friend', friend]]),
      COLORS: ['#ff0000', '#19c3b3'],
      friendBoard: sourceFunction('src/entities/town/choice-plot-cues.ts', 'friendBoard', {}),
      choicePreview: sourceFunction('src/entities/town/choice-plot-cues.ts', 'choicePreview', {}),
      splash: (x: number) => pops.push(x),
      chordSound() {},
      farGain: () => 1,
      knock() {},
    },
  );
  const boards = [1, 2].map((kind, i) => {
    const root = new Group(),
      ring = new Mesh(undefined, new MeshStandardMaterial());
    ring.name = 'friend-ring';
    root.add(ring);
    for (const name of ['choice-topper', 'choice-bunting']) {
      const part = new Group();
      part.name = name;
      root.add(part);
    }
    root.position.x = i * 2.4;
    return { root, kind, ring };
  });
  const update = create({ cleanup() {} }, boards);
  update(true, false, 0, 0, 0);
  assert.deepEqual(
    boards.map((b) => b.ring.visible),
    [false, true],
  );
  assert.equal(boards[1]!.ring.material.color.getHexString(), '19c3b3');
  friend.avatar.position.x = 0;
  update(true, true, 0, 0, 1);
  assert.deepEqual(
    boards.map((b) => b.ring.visible),
    [true, false],
  );
  update(false, false, 0, 2, 2);
  update(false, false, 0, 2, 3);
  assert.deepEqual(
    boards.map((b) => b.ring.visible),
    [false, false],
  );
  return pops;
}

test('the rendered ring follows the friend colour and the winning board pops once on acceptance', () => {
  assert.deepEqual(checkRingAndPurchase(false), [2.4]);
});

test('a reduced-motion purchase skips the moving splash', () => {
  assert.deepEqual(checkRingAndPurchase(true), []);
});

test('plot caching survives unrelated ticks and refreshes each delivery input without mutating older reads', () => {
  const seeded = (wood: number, stone: number) => {
    const w = createRailway();
    Object.assign(w.mut(Town, townId(w, 0))!, { wood, stone });
    const room = railRoom({ w, t: 0 });
    const client = room.join('reviewer', 'reviewer', 0);
    room.ready();
    return { room, read: client.adapter.read };
  };
  let current = seeded(0, 0);
  const reader = createTownReader(() => current.read);
  const first = reader.look()!.plots;
  current.room.run(10);
  assert.strictEqual(reader.look()!.plots, first, 'new ticks without freight reuse the projection');
  current = seeded(0, 0);
  assert.strictEqual(reader.look()!.plots, first, 'another world with the same freight reuses the projection');

  current = seeded(8, 0);
  const timber = reader.look()!.plots;
  assert.deepEqual(timber, { wood: 8, stone: 0, staked: [0] });
  assert.notStrictEqual(timber, first);
  assert.strictEqual(reader.look()!.plots, timber);

  current = seeded(8, 1);
  const stone = reader.look()!.plots;
  assert.deepEqual(stone, { wood: 8, stone: 1, staked: [0] });
  assert.notStrictEqual(stone, timber);
  assert.strictEqual(reader.look()!.plots, stone);
  assert.deepEqual(first, { wood: 0, stone: 0, staked: [] });
  assert.deepEqual(timber, { wood: 8, stone: 0, staked: [0] });
});

// The driver's train set (docs/brainstorms/first-house-resident.md, step 5): the one laid-stretch reader both model
// tables draw sees a stretch the room lays, and the train set draws more for it, bright on the shared clock.
test('a newly laid stretch reaches the shared reader and grows the driver’s train set', () => {
  const lookAt = (laid: boolean) => {
    const w = createRailway();
    if (laid) Object.assign(w.mut(QJob, w.lookup(QJob, 0)!)!, { completion: 1, end: 900 });
    return townLookOf(w as unknown as ReadWorld, 1000);
  };
  const before = [...laidStretches(lookAt(false))],
    after = [...laidStretches(lookAt(true))];
  assert.deepEqual(after.slice(0, before.length), before, 'what was down stays down, in the same order');
  assert.deepEqual(after.slice(before.length), [
    { line: 1, lo: LINE2_STATIONS[0]!.fromCm / 100, hi: LINE2_STATIONS[0]!.toCm / 100, end: 900 },
  ]);
  const fit = sourceFunction<typeof import('../src/entities/town/model-railway.ts').fitTrainSet>(
    'src/entities/town/model-railway.ts',
    'fitTrainSet',
    {},
  );
  const plan = sourceFunction<typeof import('../src/entities/town/model-railway.ts').planTrainSet>(
    'src/entities/town/model-railway.ts',
    'planTrainSet',
    { lineAt },
  );
  const look = sourceFunction<import('../src/entities/town/model-railway.ts').TrainSetLook>(
    'src/entities/town/model-railway.ts',
    'LOOK',
    {},
  );
  const [solid] = artifact.prefabs['town.driver-table'].colliders as { shape: string; at: number[]; half: number[] }[];
  assert.equal(solid?.shape, 'box');
  const box = sourceFunction<typeof import('../src/entities/town/model-railway.ts').tableBox>(
    'src/entities/town/model-railway.ts',
    'tableBox',
    {},
  )(solid!);
  const room = PLOT_ROOMS.plot3;
  const lines = LINKS.map((l) => l.line);
  const at = fit(lines, room.yaw, box, 0.08);
  const draw = (stretches: typeof before, tick: number) => {
    const bits: { x: number; z: number; glow: number }[] = [];
    const { n } = plan(
      stretches,
      lines,
      HALTS,
      [],
      at,
      box.top,
      tick,
      look,
      (x, _y, z, _sx, _sy, _sz, _yaw, _c, glow) => bits.push({ x, z, glow }),
    );
    assert.equal(n, bits.length);
    for (const b of bits) {
      assert.ok(Math.abs(b.x - box.x) <= box.hx && Math.abs(b.z - box.z) <= box.hz, 'every bit on the baseboard');
    }
    return bits;
  };
  const was = draw(before, 1000),
    now = draw(after, 1000);
  assert.ok(now.length > was.length, `the table grows: ${was.length} -> ${now.length} bits`);
  assert.ok(now.some((b) => b.glow > 0) && !was.some((b) => b.glow > 0), 'the newest stretch is bright');
  assert.ok(!draw(after, 900 + look.freshTicks).some((b) => b.glow > 0), 'and dries on the shared clock');
});
