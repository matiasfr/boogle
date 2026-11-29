// Generated coverage: every committed record and placement participates, without named-record assertions.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadPrefabArtifact, loadLevelArtifact } from '../src/prefab/validate.ts';
import artifact from '../content/built/prefabs.json' with { type: 'json' };
import type { ColliderDef, Vec3, PrefabDef } from '../src/prefab/types.ts';
import { FORGE } from '../src/place/layout.ts';

function inside(point: Vec3, c: ColliderDef) {
  let [x, y, z] = point.map((n, i) => n - c.at[i]!) as [number, number, number];
  // Undo YXZ (yaw, then pitch, then roll); Local scenery, never lockstep math.
  const [yaw, pitch, roll] = c.rot ?? [0, 0, 0];
  [x, z] = [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
  [y, z] = [y * Math.cos(pitch) + z * Math.sin(pitch), -y * Math.sin(pitch) + z * Math.cos(pitch)];
  [x, y] = [x * Math.cos(roll) + y * Math.sin(roll), -x * Math.sin(roll) + y * Math.cos(roll)];
  switch (c.shape) {
    case 'box':
      return Math.abs(x) <= c.half[0] && Math.abs(y) <= c.half[1] && Math.abs(z) <= c.half[2];
    case 'sphere':
      return x * x + y * y + z * z <= c.r * c.r;
    case 'trunk-chain':
      throw new Error('Seat clearance on a leaning trunk needs a placed lean');
    case 'trunk':
      return x * x + z * z <= c.r * c.r && Math.abs(y) <= c.h / 2;
    case 'cylinder': {
      if (Math.abs(y) > c.h / 2) return false;
      if (c.rTop === c.rBottom) return x * x + z * z <= c.rTop * c.rTop;
      // Rapier builds a tapered cylinder as a regular polygon at each end.
      const radius = c.rBottom + (c.rTop - c.rBottom) * (y / c.h + 0.5);
      const sector = (2 * Math.PI) / c.segments;
      const angle = Math.atan2(z, x);
      const fromFace = angle - (Math.floor(angle / sector) + 0.5) * sector;
      return Math.hypot(x, z) * Math.cos(fromFace) <= radius * Math.cos(sector / 2);
    }
    case 'capsule':
      return x * x + z * z + Math.max(0, Math.abs(y) - c.halfHeight) ** 2 <= c.r * c.r;
    case 'trimesh':
      throw new Error('Seat clearance on trimeshes needs an authored floor authority');
  }
}

test('seat clearance uses the cylinder solid, including its tapered faces', () => {
  const cylinder = { shape: 'cylinder', at: [0, 0, 0], rBottom: 2, rTop: 1, h: 4, segments: 4 } as const;
  assert.equal(inside([1.4, 0, 0], cylinder), true);
  assert.equal(inside([1.4, 2, 0], cylinder), false);
  assert.equal(inside([1, 0, 1], cylinder), false);
  assert.equal(inside([0, 2.1, 0], cylinder), false);
  assert.equal(inside([1, 0, 1], { ...cylinder, rTop: 2 }), true);
});

test('prefab artifacts validate cylinder dimensions, cave groups and required collider arrays', () => {
  const key = 'test.cylinder';
  const cylinder = { shape: 'cylinder', at: [0, 0, 0], rBottom: 2, rTop: 1, h: 4, segments: 4, group: 'cave' };
  const record = { key, scope: 'place', visual: { none: true } };
  const load = (prefab: object) => loadPrefabArtifact({ ...artifact, prefabs: { [key]: prefab } });
  assert.deepEqual(load({ ...record, colliders: [cylinder] }).prefabs[key]?.colliders, [cylinder]);
  assert.throws(() => load({ ...record, colliders: [{ ...cylinder, segments: 2 }] }), /prefabs: cylinder needs/);
  assert.throws(() => load({ ...record, colliders: [{ ...cylinder, group: 'rock' }] }), /prefabs: unknown name rock/);
  assert.throws(() => load(record), /prefabs: expected array/);
  assert.throws(() => load({ ...record, layout: { kind: 'lighthouse' } }), /prefabs: expected array/);
});
test('every compiled record has valid geometry, names and clear seat exits', () => {
  const value = loadPrefabArtifact(artifact);
  for (const prefab of Object.values(value.prefabs)) {
    for (const attachment of Object.values(prefab.attach ?? {})) {
      if (attachment.kind !== 'seat') continue;
      assert.ok(!prefab.colliders.some((c) => inside(attachment.exit, c)), `${prefab.key}: exit inside collider`);
    }
    // A missing drawn mesh is explicit data, never a missing visual field.
    assert.ok('none' in prefab.visual || 'builder' in prefab.visual || 'asset' in prefab.visual);
  }
  for (const file of fs.globSync('content/built/levels/*.json')) {
    const level = loadLevelArtifact(JSON.parse(fs.readFileSync(file, 'utf8')), value.prefabs);
    for (const placement of level.placements) {
      const prefab: PrefabDef = value.prefabs[placement.prefab]!;
      for (const attachment of Object.values(prefab.attach ?? {})) {
        if (attachment.kind !== 'seat') continue;
        // Step 3's room levels use the owner's standing floor as y=0; the room golden proves its world frame.
        assert.ok(
          placement.pos[1] + attachment.exit[1] * (placement.scale?.[1] ?? 1) >= 0,
          `${placement.id}: exit below floor`,
        );
        // Floor extent comes from the existing room authority, not a per-prefab test or copied dimensions.
        assert.equal(level.place, 'workshop', 'a new place must supply its owning floor authority');
        assert.ok(Math.abs(placement.pos[0] + attachment.exit[0]) < FORGE.w / 2);
        assert.ok(Math.abs(placement.pos[2] + attachment.exit[2]) < FORGE.d / 2);
      }
    }
  }
});
