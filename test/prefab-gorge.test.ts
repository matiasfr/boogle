import type { Builder } from '../src/prefab/builders.ts';
import { gorgeSurfaces } from '../src/entities/route-greybox/gorge-surfaces.ts';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { stubPrefabBuilders } from './helpers/prefab-builder-stubs.ts';
import { compiled, definitions } from '../src/prefab/catalogue.ts';
import { PLAYER_R } from '../src/constants.ts';
import { emptyMassing, prefabGolden, recordMatrices } from './helpers/prefab-golden.ts';
// Owner-requested migration proof: execute the real draw boundary with recording physics, without a renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three/webgpu';
import { sourceFunction, sourceModule } from '../dev/level/source.ts';

import type { Shape } from '../src/physics/engine.ts';

import * as validation from '../src/prefab/validate.ts';
import { names } from '../src/prefab/names.ts';
import artifact from '../content/built/prefabs.json' with { type: 'json' };
import workshop from '../content/built/levels/workshop.json' with { type: 'json' };
import gorge from '../content/built/levels/gorge.json' with { type: 'json' };

test('raised Gorge crests clear the whole old walkable rim', () => {
  for (const side of [-1, 1]) {
    const bank = definitions[side < 0 ? 'greybox.gorge-north' : 'greybox.gorge-south']!.colliders![0]!;
    assert.ok(bank.shape === 'trimesh');
    // Clip each triangle to the old top plane. Its nearest point to an old standing
    // capsule lies at an original vertex or where an edge crosses the plane.
    const point = (index: number) => new THREE.Vector3().fromArray(bank.vertices, index * 3);
    let raised = 0;
    for (let i = 0; i < bank.indices.length; i += 3) {
      const corners = bank.indices.slice(i, i + 3).map(point);
      if (corners.every((p) => p.y <= 0.5)) continue;
      raised++;
      const clear = (p: THREE.Vector3) =>
        assert.ok((side * p.x - 0.5) * 200 >= PLAYER_R, 'crest crosses the old rim clearance');
      for (const [j, p] of corners.entries()) {
        if (p.y >= 0.5) clear(p);
        const q = corners[(j + 1) % 3]!;
        if ((p.y - 0.5) * (q.y - 0.5) < 0) clear(p.clone().lerp(q, (0.5 - p.y) / (q.y - p.y)));
      }
    }
    assert.ok(raised > 0);
  }
});

test('Gorge collider and placement values match the old massing', async (t) => {
  const matrices = recordMatrices();
  const colliders: unknown[] = [];
  const record = (shape: Shape, at: THREE.Vector3, q?: THREE.Quaternion) => {
    colliders.push({ shape, at: at.toArray(), rotation: q?.toArray() });
  };
  const createOwnedView = sourceFunction<typeof import('../src/render/owned-view.ts').createOwnedView>(
    'src/render/owned-view.ts',
    'createOwnedView',
    { THREE, owners: new WeakMap(), addBody() {}, removeBody() {} },
  );
  const builders = stubPrefabBuilders();
  sourceModule(fs.readFileSync('src/prefab/builders/greybox-box.ts', 'utf8'), {
    THREE,
    material: () => new THREE.MeshStandardNodeMaterial(),
    registerBuilder: (name: string, build: Builder) => {
      builders.set(name, build);
      return build;
    },
  });
  const runtime = sourceModule<typeof import('../src/prefab/instantiate.ts')>(
    fs.readFileSync('src/prefab/instantiate.ts', 'utf8'),
    { THREE, artifact, compiled, definitions, workshop, gorge, names, ...validation, builders, staticBody: record },
  );
  const boxes = sourceModule<typeof import('../src/entities/route-greybox/boxes.ts')>(
    fs.readFileSync('src/entities/route-greybox/boxes.ts', 'utf8'),
    {
      ...runtime,
      artifact,
      compiled,
      definitions,
      ...validation,
      ...emptyMassing,
      THREE,
      gorgeSurfaces,
      mergeGeometries,
    },
  );
  const owner = createOwnedView();
  const authored = runtime.gorgePlacements;
  const { mesh, solids } = await boxes.drawGreyBoxes(owner, authored);
  const placements = Array.from({ length: mesh.count }, (_, i) => {
    const matrix = matrices.get(mesh, i);
    const colour = matrices.colour(mesh, i);
    return { matrix: matrix.toArray(), colour: colour.toArray() };
  });
  // The goldens below read the returned batch, which Gorge hides: these are the two meshes the scene draws instead.
  const drawn = (name: string) => owner.root.children.find((child) => child.name === name);
  const untrimmed = drawn('gorge:untrimmed-surfaces');
  const trimmed = drawn('gorge:trimmed-surfaces');
  assert.ok(untrimmed instanceof THREE.InstancedMesh, 'the untrimmed boxes are attached');
  assert.ok(trimmed instanceof THREE.Mesh, 'the trimmed slabs are attached');
  assert.ok(untrimmed.visible && trimmed.visible, 'both drawn meshes are visible');
  assert.equal(mesh.visible, false, 'the source batch is not drawn twice');
  const surfaces = gorgeSurfaces(authored);
  // A placement takes one batch slot per builder instance (one when it lists none); a trimmed one leaves the batch.
  const trimmedSlots = authored.reduce((n, p) => {
    const visual = compiled.prefabs[p.prefab]!.visual;
    return n + (surfaces.has(p.id) && 'builder' in visual ? (visual.instances?.length ?? 1) : 0);
  }, 0);
  assert.ok(surfaces.size > 0 && trimmedSlots > 0, 'Gorge has trimmed slabs');
  assert.equal(untrimmed.count, mesh.count - trimmedSlots, 'every untrimmed box is drawn once');
  assert.ok(trimmed.geometry.getAttribute('position').count > 0, 'the trimmed slabs have geometry');
  t.diagnostic(
    `Gorge: ${authored.length} authored, ${mesh.count} visible, ${solids} bodies, ${owner.root.children.filter((child) => child instanceof THREE.InstancedMesh).length} batches`,
  );
  for (const [file, value] of [
    ['test/fixtures/prefab-gorge-colliders.json', colliders],
    ['test/fixtures/prefab-gorge-placements.json', { boxes: mesh.count, solids, placements }],
  ] as const) {
    const bytes = JSON.stringify(value, null, 2) + '\n';
    if (process.env.GOLDEN === '1') fs.writeFileSync(file, bytes);
    prefabGolden(JSON.parse(bytes), JSON.parse(fs.readFileSync(file, 'utf8')), file);
  }
  matrices.restore();
  owner.dispose();
});
