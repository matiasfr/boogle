import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Color, MathUtils, type WebGPURenderer } from 'three/webgpu';
import { createParticlePool, type Particle } from '../src/render/particle-pool.ts';

function setup(now = () => 100) {
  // No compute or compile methods: a call to either fails the test.
  const pool = createParticlePool(
    {
      backend: { isWebGLBackend: true },
      hasInitialized: () => true,
      inspector: { nodeFrame: { time: 0 } },
    } as unknown as WebGPURenderer,
    now,
  );
  const geometry = pool.object.geometry;
  return {
    pool,
    pos: geometry.getAttribute('particlePosition'),
    col: geometry.getAttribute('particleColor'),
    look: geometry.getAttribute('particleLook'),
  };
}
const red = new Color(1, 0, 0),
  green = new Color(0, 1, 0),
  blue = new Color(0, 0, 1);
const birth: Particle = { x: 0, y: 1, z: 0, life: 1, size: 1, color: red };
test('a sleeping tab clears expired scales before the next burst', () => {
  let now = 0;
  const { pool, pos } = setup(() => now);
  pool.emit(birth);
  pool.update(0.01);
  now = 5000;
  pool.update(0.05);
  assert.equal(pos.getW(0), 0);
  assert.equal(pool.counts().soft, 0);
  pool.emit(birth);
  pool.update(0.01);
  assert.deepEqual([pos.getW(0), pos.getW(1)], [0, 1]);
});
test('warm-up selects the backend after adapter rejection and preserves early births', async () => {
  const renderer = {
    backend: { isWebGLBackend: false, isWebGPUBackend: true },
    hasInitialized: () => false,
    inspector: { nodeFrame: { time: 0 } },
  };
  const pool = createParticlePool(renderer as unknown as WebGPURenderer, () => 0);
  const particle = { ...birth };
  pool.emit(particle);
  particle.x = 12;
  pool.emit(particle);
  pool.update(0.1);
  assert.equal(pool.counts().queued, 2);
  renderer.backend = { isWebGLBackend: true, isWebGPUBackend: false };
  await pool.prepare();
  pool.update(0);
  const position = pool.object.geometry.getAttribute('particlePosition');
  assert.deepEqual([position.getX(0), position.getX(1), pool.counts().soft], [0, 12, 2]);
});
function close(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-5, `${actual} != ${expected}`);
}

test('seeded confetti follows drag, gravity, spin and authored colour, size and alpha curves', async () => {
  const { pool, pos, col, look } = setup();
  await pool.prepare();
  MathUtils.seededRandom(43);
  const speeds = Array.from({ length: 110 }, () => 1 + MathUtils.seededRandom() * 4);
  for (const vx of speeds)
    pool.emit({
      ...birth,
      shape: 'quad',
      vx,
      vy: 2,
      gravity: 4,
      drag: 2,
      spin: 3,
      sizeCurve: [1, 2, 0],
      alphaCurve: [1, 0.5, 0],
      colorCurve: [red, green, blue],
      fade: 1,
      shrink: 1,
      grow: [1, 2],
    });
  pool.update(0.25);
  for (const [i, vx] of speeds.entries()) {
    close(pos.getX(i), vx * Math.exp(-0.5) * 0.25);
    close(pos.getY(i), 1 + (2 * Math.exp(-0.5) - 1) * 0.25);
    close(pos.getW(i), 1.25 * 0.75 * 1.5);
    close(col.getX(i), 0.5);
    close(col.getY(i), 0.5);
    close(col.getW(i), 0.75 * 0.75);
    close(look.getY(i), 0.75);
  }
  pool.update(0.5);
  close(col.getZ(0), 0.5);
  pool.update(0.25);
  assert.equal(pool.counts().soft, 0);
  for (let i = 0; i < 720; i++) assert.equal(pos.getW(i), 0);
  for (const attr of [pos, col, look]) assert.ok(attr.array.every(Number.isFinite));
});

test('settled chips stop spinning, bounced chips lose lateral speed, floor spray dies immediately', () => {
  const { pool, pos, look } = setup();
  const chip: Particle = { ...birth, y: 0.01, vy: -2, vx: 4, floor: 0, rotation: 1, spin: 3, shape: 'chip' };
  pool.emit({ ...chip, settle: true, bounce: 1 });
  pool.emit({ ...chip, bounce: 0.5 });
  pool.emit(chip);
  pool.update(0.1);
  close(pos.getY(0), 0);
  close(pos.getW(2), 0);
  close(look.getY(0), Math.sin(1) * 0.35);
  pool.update(0.1);
  close(pos.getX(0), 0.4);
  close(pos.getX(1), 0.54);
  close(pos.getY(1), 0.1);
  close(look.getY(0), Math.sin(1) * 0.35);
  pool.update(0.09);
  assert.equal(pool.counts().soft, 1);
  close(pos.getW(1), 0);
});

test('only puffs drift on the wind field and axe glints pop over their first 16% of life', () => {
  const { pool, pos, col } = setup();
  pool.emit({ ...birth, x: 2, z: 3, shape: 'puff' });
  pool.emit({ ...birth, x: 2, z: 3, shape: 'dust' });
  pool.emit({ ...birth, shape: 'glint' });
  pool.update(0);
  close(pos.getW(2), 0.35 * 1.8);
  close(col.getW(2), 0.35);
  pool.update(0.16);
  close(pos.getX(0), 2 + (1.05 + 0.85 * Math.sin(-2 * 0.18 - 3 * 0.07)) * 0.16);
  close(pos.getX(1), 2);
  close(pos.getW(2), 1.8);
  close(col.getW(2), 1);
});

test('admission drops excess births and replaces exactly the oldest slots, clearing their old scales', () => {
  const { pool, pos } = setup();
  for (let batch = 0; batch < 3; batch++) {
    for (let i = 0; i < 260; i++) pool.emit({ ...birth, x: batch * 256 + i });
    assert.equal(pool.counts().queued, 256);
    if (batch === 2) for (let i = 0; i < 48; i++) assert.equal(pos.getW(i), 0);
    pool.update(0);
  }
  const counts = pool.counts();
  assert.deepEqual(
    [counts.soft, counts.admitted, counts.dropped, counts.replaced, counts.draws, counts.uploadBytes],
    [720, 768, 12, 48, 1, 3 * 720 * 48],
  );
  for (let i = 0; i < 720; i++) assert.equal(pos.getX(i), i < 48 ? 720 + i : i);
  pool.update(2);
  assert.equal(pool.counts().draws, 0);
  pool.emit({ ...birth, life: 0 });
  pool.update(0);
  assert.equal(pos.getW(48), 0);
  assert.ok(Object.values(pool.counts()).every(Number.isFinite));
});
