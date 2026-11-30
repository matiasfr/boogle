import fs from 'node:fs';
import * as THREE from 'three/webgpu';
import { sourceFunction, sourceModule } from '../../dev/level/source.ts';
import * as layout from '../../src/place/layout.ts';
import * as home from '../../src/place/home-station.ts';
import { boxAt, place } from '../../src/render/box-plan.ts';
import * as catalog from '../../src/sim/railway-lines.ts';
import * as train from '../../src/sim/railway-train.ts';
import * as rows from '../../src/sim/railway-rows.ts';
import * as queries from '../../src/sim/railway-queries.ts';
import * as trainQueries from '../../src/sim/railway-queries-trains.ts';
import * as lineQueries from '../../src/sim/railway-queries-line2.ts';
import * as ring from '../../src/sim/railway-ring-layout.ts';
import * as line2Layout from '../../src/sim/railway-line2-layout.ts';
import * as path from '../../src/entities/railway/line2-path.ts';
import * as rowPath from '../../src/entities/railway/row-path.ts';
import * as haltMap from '../../src/entities/railway/halt-map.ts';
import * as leverPlace from '../../src/entities/railway/lever-place.ts';
import { STACK_WEST_LEVER } from '../../src/entities/route-greybox/stack-halts.ts';
import { runLine, gorgeStop } from '../../src/sim/railway-lap.ts';
import { lineSlots } from '../../src/sim/railway-trains.ts';
import { HEAD_OFFSET, PLAYER_R, SEA } from '../../src/constants.ts';
import type { Box } from '../../src/render/box-plan.ts';
import type { Body, Shape } from '../../src/physics/engine.ts';
import type { OwnedView } from '../../src/render/owned-view.ts';
import artifact from '../../content/built/prefabs.json' with { type: 'json' };
import workshop from '../../content/built/levels/workshop.json' with { type: 'json' };
import gorge from '../../content/built/levels/gorge.json' with { type: 'json' };
import kitLevel from '../../content/built/levels/halt-kit.json' with { type: 'json' };
import * as validation from '../../src/prefab/validate.ts';
import { names } from '../../src/prefab/names.ts';
import type { buildSeedWorld } from '../../src/sim/railway-seeds.ts';

export async function createHaltHarness(seed: () => ReturnType<typeof buildSeedWorld>) {
  const bodies: unknown[] = [],
    sets: Box[][] = [],
    levers: ReturnType<typeof import('../../src/entities/railway/request-lever.ts').createRequestLever>[] = [];
  const active = new Set<Body>();
  const createOwnedView = sourceFunction<typeof import('../../src/render/owned-view.ts').createOwnedView>(
    'src/render/owned-view.ts',
    'createOwnedView',
    {
      THREE,
      owners: new WeakMap(),
      addBody: (b: Body) => active.add(b),
      removeBody: (b: Body) => active.delete(b),
    },
  );
  const owner = createOwnedView();
  const addStatic = (
    shape: Shape,
    at: { x: number; y: number; z: number },
    q: THREE.Quaternion,
    _group?: number,
    owned?: OwnedView,
  ) => {
    // Old yaw quaternions have positive w; decomposition can choose -q. At a half-turn use positive y:
    // an ULP perturbation of atan2 can put the tiny w on either side of zero without changing the rotation.
    const flip = Math.abs(q.w) < 1e-12 ? q.y < 0 : q.w < 0;
    bodies.push({ shape, at: [at.x, at.y, at.z], rotation: q.toArray().map((n) => (flip ? -n : n)) });
    const b = { position: new THREE.Vector3(at.x, at.y, at.z), quaternion: q.clone() } as unknown as Body;
    owned?.addBody(b);
    return b;
  };
  const flat = (color: string) => new THREE.MeshBasicNodeMaterial({ color });
  const dropSet = (boxes: Box[]) => {
    sets.push(boxes);
    return {
      mesh: new THREE.Mesh(new THREE.BoxGeometry(), flat('#ffffff')),
      snap() {},
      drop() {},
      clear() {},
      update() {},
    };
  };
  const plaqueText: string[] = [];
  const builders = new Map(names.builders.map((name) => [name, () => new THREE.Group()]));
  sourceModule(fs.readFileSync('src/prefab/builders/halt-parts.ts', 'utf8'), {
    registerBuilder: (name: string, build: () => THREE.Group) => builders.set(name, build),
  });
  sourceModule(fs.readFileSync('src/prefab/builders/halt-ramp.ts', 'utf8'), {
    THREE,
    flat,
    registerBuilder: (name: string, build: () => THREE.Group) => builders.set(name, build),
  });
  const leverModule = sourceModule<typeof import('../../src/prefab/builders/halt-lever.ts')>(
    fs.readFileSync('src/prefab/builders/halt-lever.ts', 'utf8'),
    {
      registerBuilder: (name: string, build: () => THREE.Group) => builders.set(name, build),
      THREE,
      document: {
        createElement: () => ({
          getContext: () => ({
            fillRect() {},
            strokeRect() {},
            beginPath() {},
            // The plaque's arrow: its tip's x says which end it points to (16 left, 240 right).
            moveTo: (x: number) => plaqueText.push(x < 128 ? '<' : '>'),
            lineTo() {},
            closePath() {},
            fill() {},
            fillText: (s: string) => plaqueText.push(s),
          }),
        }),
      },
    },
  );
  sourceModule(fs.readFileSync('src/prefab/builders/halt-attachment.ts', 'utf8'), {
    THREE,
    flat,
    roadPlaque: () => ({ mesh: new THREE.Group(), dispose() {} }),
    registerBuilder: (name: string, build: () => THREE.Group) => builders.set(name, build),
  });
  const runtime = sourceModule<typeof import('../../src/prefab/instantiate.ts')>(
    fs.readFileSync('src/prefab/instantiate.ts', 'utf8'),
    {
      THREE,
      compiled: validation.loadPrefabArtifact(artifact),
      workshop,
      gorge,
      names,
      ...validation,
      builders,
      staticBody: addStatic,
    },
  );
  const { createRequestLever: makeLever } = sourceModule<typeof import('../../src/entities/railway/request-lever.ts')>(
    fs.readFileSync('src/entities/railway/request-lever.ts', 'utf8'),
    {
      haltKitPlacements: validation.loadLevelArtifact(kitLevel, validation.loadPrefabArtifact(artifact).prefabs)
        .placements,
      instantiate: runtime.instantiate,
      leverControl: leverModule.leverControl,
    },
  );
  const createRequestLever: typeof makeLever = (...args) => {
    const lever = makeLever(...args);
    levers.push(lever);
    return lever;
  };
  const createHaltKit = sourceFunction('src/entities/railway/halt-kit.ts', 'createHaltKit', {
    createOwnedView,
    Euler: THREE.Euler,
    boxAt,
    place,
    tagStepSupport: (b: unknown) => b,
    segmentStepSupport() {},
    instantiate: runtime.instantiate,
    placements: validation.loadLevelArtifact(kitLevel, validation.loadPrefabArtifact(artifact).prefabs).placements,
  });
  const createHaltAttachment = sourceFunction('src/entities/railway/halt-kit.ts', 'createHaltAttachment', {
    instantiate: runtime.instantiate,
    placements: validation.loadLevelArtifact(kitLevel, validation.loadPrefabArtifact(artifact).prefabs).placements,
  });
  const createUpPlatforms = sourceFunction('src/entities/railway/up-platforms.ts', 'createUpPlatforms', {
    THREE,
    createHaltKit,
    GROUP: { SCENERY: 1 },
    STONE: '#bdb8ac',
    BASE: '#9a9184',
    EDGE: '#f2d36a',
    WOOD: '#a9794c',
    POST: '#7f5630',
    ROOF: '#c4453a',
    PLANK: '#a97a45',
    thump() {},
  });
  const dependencies = [
    { place, box: (x: number, z: number, m: THREE.Matrix4, color: string) => boxAt(x, 0, z, m, color) },
    layout,
    { boardMaterial: (m: unknown) => m },
    { dropSet, dustRing() {} },
    home,
  ];
  const me: { body: null | { position: THREE.Vector3 } } = { body: null };
  const calls: unknown[] = [];
  const { createRailwayHalts } = sourceModule<typeof import('../../src/entities/railway/halts-view.ts')>(
    fs
      .readFileSync('src/entities/railway/halts-view.ts', 'utf8')
      .replace(/await Promise\.all\(\s*\[[\s\S]*?\],?\s*\)/, 'dependencies'),
    {
      THREE,
      dependencies,
      createRiders: () => ({ update() {}, restore() {} }), // Cosmetic crowd does not alter the captured halt kit.
      ...catalog,
      ...train,
      ...queries,
      ...trainQueries,
      ...lineQueries,
      ...ring,
      ...line2Layout,
      ...path,
      ...rowPath,
      ...haltMap,
      ...leverPlace,
      STACK_WEST_LEVER,
      // The deck as drawn, at rest at the seed's head (railhead-state.ts; the haul is railhead-view.ts's).
      railheadDrawn: { u: 0, settled: true, live: true },
      railheadEnd: () => ring.RING_HEAD[queries.ringHead(seed().w)]!.u / 100,
      account: rows.account,
      aperture: rows.aperture,
      lineRow: rows.line,
      railRow: rows.rail,
      trainRow: rows.train,
      worksRow: rows.works,
      lineSlots,
      runLine,
      gorgeStop,
      HEAD_OFFSET,
      PLAYER_R,
      SEA,
      me,
      createUpPlatforms,
      createHaltKit,
      createHaltAttachment,
      createRequestLever,
      GROUP: { SCENERY: 1 },
      clank() {},
      thump() {},
      forEachStatic() {},
      uiSound() {},
      roadPlaque: () => ({ mesh: new THREE.Group(), dispose() {} }),
      createIslandBoards: () => ({
        add: () => -1,
        redraw() {},
        set() {},
        heldMarks: () => 0,
        bytes: () => 0,
        goldMarks: () => [],
        gliderMark: () => false,
        faces: () => [],
      }),
      createBoxBatch: () => ({ mesh: new THREE.Group() }),
      createRingMapTable: () => ({ inspect: () => null }),
    },
  );
  const halt = await createRailwayHalts(
    {
      read: { world: () => seed().w, tickNow: () => seed().t, pid: 'golden' },
      callTrain: (id: number, dir: number) => {
        calls.push([id, dir]);
        return true;
      },
    } as unknown as Parameters<typeof createRailwayHalts>[0],
    owner,
  );
  return { active, bodies, calls, halt, levers, me, owner, plaqueText, sets };
}
