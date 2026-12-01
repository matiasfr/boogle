// Owner-requested old-code golden: execute the halt view with recording render/physics boundaries.
// Terrain-clean step 5 repins terrain-following ramp transforms; catalogs, boxes and request arguments stay fixed.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import * as THREE from 'three/webgpu';
import { prefabGolden } from './helpers/prefab-golden.ts';
import * as catalog from '../src/sim/railway-lines.ts';
import * as rowPath from '../src/entities/railway/row-path.ts';
import { buildSeedWorld } from '../src/sim/railway-seeds.ts';
import { laySection } from '../src/sim/railway-seed-legs.ts';
import { Leg } from '../src/sim/railway-components.ts';
import { legId } from '../src/sim/railway-queries-route.ts';
import { RAIL_LEGS } from '../src/sim/railway-route.ts';
import { createHaltHarness } from './helpers/prefab-halts.ts';

test('halt kit placements, colliders, lever plaques and ordered prompts match the committed catalog stage', async () => {
  let seed = buildSeedWorld('trains-on');
  const { active, bodies, calls, halt, levers, me, owner, plaqueText, sets } = await createHaltHarness(() => seed);
  const states: unknown[] = [];
  const snapshot = (name: string) => {
    me.body = null;
    bodies.length = plaqueText.length = 0;
    halt.restore();
    const info = halt.inspect();
    const pier = info.halts.find((h) => h.name === 'Pier')!,
      west = info.upPlatforms.find((h) => h.pair === 5)!;
    const pastPier = !['trains-on', 'q6-done'].includes(name);
    assert.equal(west.up, pastPier, `${name}: no west platform or crossing before Q7`);
    assert.equal(pier.lever[0]!.chained, pastPier, `${name}: east lever chains when service boards west`);
    assert.equal(pier.lever[1]!.on, pastPier, `${name}: only the west lever asks for the homeward train after Q7`);
    const knobs = [...info.halts.flatMap((h) => h.lever), ...info.ringLevers];
    const targets = knobs.map((p) => {
      me.body = { position: new THREE.Vector3(p.x, p.y, p.z) };
      return halt
        .targets()
        .map(({ id, verb, at, blocked }) => ({ id, verb, at: at.toArray(), blocked: blocked ?? null }));
    });
    states.push({
      name,
      bodies: [...bodies],
      activeBodies: active.size,
      halts: info.halts,
      ringLevers: info.ringLevers,
      upPlatforms: info.upPlatforms,
      plaqueText: [...plaqueText],
      targets,
    });
  };
  snapshot('trains-on');
  for (const stage of ['q6-done', 'deck-laid', 'gap-footed', 'ring-joined', 'gorge-mid'] as const) {
    seed = buildSeedWorld(stage);
    snapshot(stage);
  }
  laySection(seed);
  snapshot('stack-3');
  laySection(seed);
  snapshot('gorge-reached');
  const boxValues = sets.map((boxes) =>
    boxes.map((b) => ({ ...b, local: b.local.toArray(), color: b.color.toArray() })),
  );
  // Mesh transforms include both plaque sizes and their side/orientation, plus all ramp placements.
  owner.root.updateWorldMatrix(true, true);
  const meshes: unknown[] = [];
  owner.root.traverse((o) => {
    if (o instanceof THREE.Mesh)
      meshes.push({
        matrix: o.matrixWorld.toArray(),
        geometry: o.geometry.type,
        parameters: Reflect.get(o.geometry, 'parameters'),
        castShadow: o.castShadow,
        receiveShadow: o.receiveShadow,
      });
  });
  // v48 heavy-load seed timing changes only stack-3 Pier.calling; geometry and ordered prompts stay exact.
  // v62 (greybox leg 2): the catalog's ns and bay halts are built (reindexed, a head each), and at gorge-mid the kit
  // riding ahead moves the trains, so stack head 3's up lever stands down (no request standing), its handle with it;
  // no other state or geometry moves.
  // Greybox leg 2 step 4: the ns and bay lines' eight levers (each built halt's outward platform, each head's homeward
  // one) are made, stood down at these stages (their lines have no open stop): meshes only, no prompt or request.
  const fixture = 'test/fixtures/prefab-halts.json';
  const actual = JSON.parse(JSON.stringify({ catalogs: catalog.RAIL_HALTS, boxValues, meshes, states }));
  if (process.env.GOLDEN === '1') fs.writeFileSync(fixture, JSON.stringify(actual, null, 2) + '\n');
  prefabGolden(actual, JSON.parse(fs.readFileSync(fixture, 'utf8')), 'halts');
  // Capture actual accepted local request arguments before changing the lever/interaction construction path.
  for (const p of [...halt.inspect().halts.flatMap((h) => h.lever), ...halt.inspect().ringLevers]) {
    me.body = { position: new THREE.Vector3(p.x, p.y, p.z) };
    for (const target of halt.targets()) target.run?.();
  }
  const requests = 'test/fixtures/prefab-halt-requests.json';
  if (process.env.GOLDEN === '1') fs.writeFileSync(requests, JSON.stringify(calls, null, 2) + '\n');
  assert.deepEqual(calls, JSON.parse(fs.readFileSync(requests, 'utf8')));
  // Leg 3 adds both directions at two heads and one homeward lever at Canopy. Step 6: every later halt of a row line
  // gains a homeward lever (row-path.ts rowHomewardLever): the ns and bay lines' Bell Rock and Canopy.
  // Leg 4 adds the West landing's outward lever and both sides at its three later stops.
  // The Wall adds six stops beyond the quay, each served in both directions.
  // The two ending halts each gain an up and a down platform lever.
  assert.equal(levers.length, 63); // High Gorge gains the outward handle when the Wall joins.
  for (const [k, leg] of RAIL_LEGS.entries())
    if (catalog.legBuilt(k)) seed.w.mut(Leg, legId(seed.w, k))!.laid = leg.sections.length;
  halt.restore();
  const bay = catalog.RAIL_LINES.findIndex((l) => l.id === 'bay');
  const closed = catalog.RAIL_HALTS.findIndex((h) => h.line === bay && h.closesAt !== undefined);
  const bell = catalog.RAIL_HALTS.findIndex((h) => h.line === bay && h.name === 'Bell Rock');
  const unservedCalls: unknown[] = [];
  for (const [haltId, wanted] of [
    [bell, true],
    [closed, false],
  ] as const) {
    assert.ok(haltId >= 0);
    for (const [side, dir] of [
      ['up', -1],
      ['down', 1],
    ] as const) {
      const h = catalog.RAIL_HALTS[haltId]!;
      const s = (h.platformS ?? h.s) / 100 - (h.end?.kind === 'stub' ? 0 : 8.5);
      const at = rowPath.rowWorld(bay, s, dir * rowPath.ROW_PLATFORM, { x: 0, z: 0 });
      me.body = { position: new THREE.Vector3(at.x, rowPath.rowY(bay, s) + 1.35, at.z) };
      calls.length = 0;
      for (const target of halt.targets()) target.run?.();
      if (wanted) assert.deepEqual(calls, [[haltId, dir]], `${h.name} ${side}`);
      else unservedCalls.push(...calls);
    }
  }
  owner.dispose();
  assert.equal(active.size, 0);
  assert.deepEqual(unservedCalls, [], 'closed head must offer neither request');
});

test('hall works sign has no legacy station post at the prefab position', async () => {
  const { collectTrackGeometry } = await import('../dev/level/track-geometry.ts');
  const faces = await collectTrackGeometry();
  const posts = faces.filter(
    (f) =>
      f.piece.startsWith('Home/station/') && f.points.every(([x, , z]) => Math.hypot(x - 910.179, z - 6.121) < 0.15),
  );
  assert.ok(faces.some((f) => f.piece.startsWith('Home/station/')));
  assert.equal(posts.length, 0);
});
