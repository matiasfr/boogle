import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three/webgpu';
import * as catalog from '../src/sim/railway-lines.ts';
import * as rowPath from '../src/entities/railway/row-path.ts';
import { gorgeStop } from '../src/sim/railway-lap.ts';
import { trainStops } from '../src/sim/railway-queries-trains.ts';
import { buildSeedWorld } from '../src/sim/railway-seeds.ts';
import { createHaltHarness } from './helpers/prefab-halts.ts';

test('High Gorge and Wall head 5 levers offer both directions in the joined room', async () => {
  let seed = buildSeedWorld('awake');
  assert.ok(trainStops(seed.w, catalog.LINE2).length <= gorgeStop + 1, 'Line 2 is unjoined at construction');
  const { active, calls, halt, me, owner } = await createHaltHarness(() => seed);
  seed = buildSeedWorld('arrived');
  assert.ok(trainStops(seed.w, catalog.LINE2).length > gorgeStop + 1, 'Line 2 is joined at restore');
  halt.restore();
  const gorgeId = catalog.RAIL_HALTS.findIndex((h) => h.line === catalog.LINE2 && h.stop === gorgeStop);
  const handles = halt.inspect().ringLevers.filter((p) => p.halt === gorgeStop && p.on);
  assert.deepEqual(handles.map((p) => p.dir).sort(), [-1, 1], 'both High Gorge handles serve the joined room');
  for (const p of handles) {
    me.body = { position: new THREE.Vector3(p.x, p.y, p.z) };
    const prompt = halt.targets().find((a) => a.id === `railway-request-${gorgeId}-${p.platform}`);
    assert.ok(prompt?.run && !prompt.blocked, 'Gorge knob offers its signed call');
    calls.length = 0;
    prompt.run();
    assert.deepEqual(calls, [[gorgeId, p.dir]]);
  }
  // The other former terminus is Wall head 5. Its original knobs now call opposite ways on Line 2.
  const cave = catalog.RAIL_LINES.findIndex((l) => l.id === 'cave');
  const wall = catalog.RAIL_HALTS.find((h) => h.line === cave && h.name === 'Wall head 5')!;
  const wallId = catalog.RAIL_HALTS.findIndex((h) => h.line === catalog.LINE2 && h.name === wall.name);
  for (const dir of [-1, 1] as const) {
    const at = rowPath.rowWorld(cave, (wall.platformS ?? wall.s) / 100, -dir * rowPath.ROW_PLATFORM, { x: 0, z: 0 });
    me.body = { position: new THREE.Vector3(at.x, rowPath.rowY(cave, (wall.platformS ?? wall.s) / 100) + 1.35, at.z) };
    calls.length = 0;
    for (const target of halt.targets()) target.run?.();
    assert.deepEqual(calls, [[wallId, dir]], `Wall head 5 direction ${dir}`);
  }
  owner.dispose();
  assert.equal(active.size, 0);
});
