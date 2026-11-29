// driven by: npm run smoke:webgl2
// Look owns the local room, completed-frame sample and console/page error checks.
const { renderer, webglInfo, scene, gpuDone } = (await import(
  '/src/render/scene.ts' as string
)) as typeof import('../../../src/render/scene.ts');
const { emit, particleCounts } = (await import(
  '/src/render/particles.ts' as string
)) as typeof import('../../../src/render/particles.ts');
const info = webglInfo();
const gl = renderer.domElement.getContext('webgl2');
for (const phase of ['interactive', 'room']) {
  if (!performance.getEntriesByName('boot:' + phase).length) throw new Error('Missing boot:' + phase);
}
if (window.boogle.gfx !== 'webgl2' || !gl || !info) throw new Error('Missing WebGL 2 context');

const color = new window.boogle.THREE.Color('#ffcb51');
for (let i = 0; i < 8; i++) emit({ x: 900 + i, y: 32, z: 20, life: 30, size: 0.2, shape: 'chip', color });
const frame = window.boogle.prof!.last.frames;
await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
await gpuDone();
const frames = window.boogle.prof!.last.frames - frame;
const counts = particleCounts();
let chips = 0;
scene.traverse((object) => {
  const position = (object as import('three/webgpu').Sprite).geometry?.getAttribute('particlePosition');
  if (!position || !object.visible) return;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    if (
      Number.isInteger(x) &&
      x >= 900 &&
      x < 908 &&
      position.getY(i) === 32 &&
      position.getZ(i) === 20 &&
      position.getW(i) > 0
    )
      chips++;
  }
});
const error = gl.getError();
console.log('SMOKE ' + JSON.stringify({ info, frames, chips, live: counts.soft, draws: counts.draws, error }));
if (frames <= 0 || chips !== 8 || counts.soft < 8 || counts.draws !== 1 || error !== gl.NO_ERROR)
  throw new Error('WebGL 2 draw or chip output failed');
export {};
