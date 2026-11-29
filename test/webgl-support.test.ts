import assert from 'node:assert/strict';
import test from 'node:test';
import { backendName, probeSceneSamples, waitForGL } from '../src/render/webgl-support.ts';

test('backend labels follow the initialized backend', () => {
  assert.equal(backendName({ isWebGPUBackend: true }), 'webgpu');
  assert.equal(backendName({ isWebGLBackend: true }), 'webgl2');
  assert.throws(() => backendName({}), /Unknown/);
});

for (const mode of ['complete', 'timeout', 'lost', 'stopped', 'failed']) {
  test(`GL fence releases its sync after ${mode}`, async () => {
    const sync = {};
    let polls = 0,
      flushes = 0,
      deletes = 0;
    const gl = {
      TIMEOUT_EXPIRED: 1,
      ALREADY_SIGNALED: 2,
      CONDITION_SATISFIED: 3,
      fenceSync: () => sync,
      isContextLost: () => mode === 'lost' && polls > 0,
      flush: () => flushes++,
      clientWaitSync(token: unknown, flags: number, timeout: number) {
        assert.deepEqual([token, flags, timeout], [sync, 0, 0]);
        polls++;
        if (mode === 'failed') return -1;
        return polls === 1 ? 1 : 3;
      },
      deleteSync(token: unknown) {
        assert.equal(token, sync);
        deletes++;
      },
    };
    const done = waitForGL(
      gl as unknown as WebGL2RenderingContext,
      () => mode === 'stopped' && polls > 0,
      mode === 'timeout' ? 0 : 2000,
    );
    if (mode === 'complete') await done;
    else await assert.rejects(done, /stopped|timed out|failed/);
    assert.deepEqual([polls, flushes, deletes], [mode === 'complete' ? 2 : 1, 1, 1]);
  });
}

test('HDR and depth must form a complete framebuffer at the selected sample count', () => {
  let complete = true,
    extension = true,
    sample = -1,
    failMSAA = false;
  const formats: number[] = [];
  const gl = {
    RGBA16F: 1,
    DEPTH_COMPONENT24: 2,
    FRAMEBUFFER_COMPLETE: 3,
    getExtension: () => extension,
    getInternalformatParameter: () => [4],
    getParameter: () => null,
    createFramebuffer: () => ({}),
    createRenderbuffer: () => ({}),
    bindFramebuffer() {},
    bindRenderbuffer() {},
    framebufferRenderbuffer() {},
    renderbufferStorageMultisample(_target: number, n: number, format: number) {
      sample = n;
      formats.push(format);
    },
    checkFramebufferStatus: () => (complete && !(sample && failMSAA) ? 3 : 0),
    getRenderbufferParameter: () => sample,
    deleteFramebuffer() {},
    deleteRenderbuffer() {},
  } as unknown as WebGL2RenderingContext;
  assert.equal(probeSceneSamples(gl, 4), 4);
  assert.deepEqual(formats, [1, 2]);
  failMSAA = true;
  assert.equal(probeSceneSamples(gl, 4), 0);
  complete = false;
  assert.throws(() => probeSceneSamples(gl, 0), /Incomplete/);
  extension = false;
  assert.throws(() => probeSceneSamples(gl, 4), /unavailable/);
});
