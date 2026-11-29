import '../dev/sim/hooks.ts';
import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { PLAYER_R } from '../src/constants.ts';
import { searchLandings } from '../src/place/return-spot.ts';
import type { BodyOptions } from '../src/physics/engine.ts';

async function flatDeck(t: TestContext, x = 0) {
  const physics = await import('../src/physics/engine.ts');
  const { GROUP } = await import('../src/physics/physics.ts');
  const { createPosePolicy } = await import('../src/place/pose.ts');
  await physics.physicsReady;
  function scenery(options: BodyOptions) {
    const body = physics.createBody({ ...options, group: GROUP.SCENERY });
    physics.addBody(body);
    t.after(() => physics.removeBody(body));
  }
  function box(cx: number, cy: number, cz: number, hx: number, hy: number, hz: number) {
    scenery({ position: { x: cx, y: cy, z: cz }, shapes: [{ kind: 'box', hx, hy, hz }] });
  }
  box(x, 9.5, 0, 10, 0.5, 10);
  physics.stepFixed();
  const policy = createPosePolicy(
    () => 10,
    () => true,
    () => false,
    physics,
  );
  assert.ok(policy.standableAt(x, 10, 0));
  return { policy, box, scenery, physics };
}

test('a nearby-ground fallback clears a ceiling over its head sphere', async (t) => {
  const { policy, box, physics } = await flatDeck(t);
  // Block the saved spot; the entire first ring has a ceiling at 12.0.
  // A player restored there reaches 12.1 m.
  box(0, 11, 0, 0.55, 1, 0.55);
  box(0, 12.15, 0, 10, 0.15, 10);
  physics.stepFixed();
  assert.equal(policy.standableAt(0, 10, 0), null);
  assert.equal(policy.standableNear(0, 10, 0, [1.4]), null);
});

test('an exact return uses the current deck height', async (t) => {
  const { policy } = await flatDeck(t);
  const saved = { x: 0, y: 9.51, z: 0 };
  const search = searchLandings([saved]);
  const probes = { settled: () => true, standable: () => policy.standableAt(0, saved.y, 0), near: () => null };
  search.step(0, probes);
  const result = search.step(0.1, probes);
  assert.equal(result.kind, 'land');
  assert.ok(Math.abs(result.at.y - 10) < 0.00001);
});

test('a support sweep starting inside a boulder still rejects the return', async (t) => {
  const { policy, box, physics } = await flatDeck(t);
  box(0.7, 75, 0, 0.45, 68, 1);
  physics.stepFixed();
  assert.equal(policy.standableAt(0, 10, 0), null);
  assert.equal(policy.safe({ x: 0, z: 0, yaw: 0 }), false);
});
test('a tangent head sphere can return beside a thin shelf', async (t) => {
  const { policy, box, physics } = await flatDeck(t, 10);
  box(10 + PLAYER_R + 0.5, 11.65, 0, 0.5, 0.05, 2);
  physics.stepFixed();
  assert.ok(policy.surfaceAt(10, 10, 0, 1.4));
  assert.ok(policy.standableAt(10, 10, 0));
});

for (const kind of ['compound', 'trimesh', 'heightfield'] as const) {
  test(`a return clears the head sphere below a ${kind} surface`, async (t) => {
    const { policy, physics, scenery } = await flatDeck(t);
    if (kind === 'compound') {
      scenery({
        position: { x: 0, y: 12, z: 0 },
        shapes: [
          { kind: 'box', hx: 3, hy: 0.1, hz: 3, offset: { x: 0, y: 0.1, z: 0 } },
          { kind: 'box', hx: 0.1, hy: 1, hz: 3, offset: { x: -2.9, y: -1, z: 0 } },
        ],
      });
    } else if (kind === 'trimesh') {
      scenery({
        position: { x: 0, y: 12, z: 0 },
        shapes: [{ kind: 'trimesh', vertices: [-8, 0, -8, 8, 0, -8, 8, 0, 8, -8, 0, 8], indices: [0, 2, 1, 0, 3, 2] }],
      });
    } else {
      scenery({
        position: { x: -8, y: 12, z: 8 },
        shapes: [
          {
            kind: 'heightfield',
            heights: [
              [0, 0],
              [0, 0],
            ],
            cell: 16,
          },
        ],
      });
    }
    physics.stepFixed();
    assert.equal(policy.standableAt(0, 10, 0), null);
  });
}
