export function backendName(backend: { isWebGLBackend?: boolean; isWebGPUBackend?: boolean }) {
  if (backend.isWebGLBackend) return 'webgl2';
  if (backend.isWebGPUBackend) return 'webgpu';
  throw new Error('Unknown graphics backend');
}

const outstanding = new WeakMap<WebGL2RenderingContext, number>();
export async function waitForGL(gl: WebGL2RenderingContext, stopped: () => boolean, timeoutMs = 15000) {
  if (stopped() || gl.isContextLost()) throw new Error('Graphics stopped');
  const pending = outstanding.get(gl) ?? 0;
  if (pending >= 8) throw new Error('Too many pending GPU fences');
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) throw new Error('Cannot create GPU fence');
  outstanding.set(gl, pending + 1);
  const deadline = performance.now() + timeoutMs;
  try {
    gl.flush();
    while (!stopped() && !gl.isContextLost()) {
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) return;
      if (status !== gl.TIMEOUT_EXPIRED) throw new Error('GPU fence failed');
      if (performance.now() >= deadline) throw new Error('GPU fence timed out');
      await new Promise<void>((resolve) => setTimeout(resolve, 8));
    }
    throw new Error('Graphics stopped');
  } finally {
    outstanding.set(gl, outstanding.get(gl)! - 1);
    gl.deleteSync(sync);
  }
}

// Probe the scene pass before three creates targets. Preserve the backend's binding cache.
export function probeSceneSamples(gl: WebGL2RenderingContext, requested: number) {
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('HDR color attachment unavailable');
  const formats = [gl.RGBA16F, gl.DEPTH_COMPONENT24];
  const supported = formats.map(
    (format) => gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) as Int32Array,
  );
  const previous = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
  const bound = gl.getParameter(gl.RENDERBUFFER_BINDING) as WebGLRenderbuffer | null;
  const frame = gl.createFramebuffer();
  const buffers = formats.map(() => gl.createRenderbuffer());
  try {
    if (!frame || buffers.some((b) => !b)) throw new Error('Cannot allocate framebuffer');
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame);
    for (const samples of new Set([requested, 0])) {
      if (samples && !supported.every((counts) => counts.includes(samples))) continue;
      for (const [i, format] of formats.entries()) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, buffers[i]!);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, 4, 4);
        gl.framebufferRenderbuffer(
          gl.DRAW_FRAMEBUFFER,
          i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
          gl.RENDERBUFFER,
          buffers[i]!,
        );
      }
      if (gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE)
        return gl.getRenderbufferParameter(gl.RENDERBUFFER, gl.RENDERBUFFER_SAMPLES) as number;
    }
    throw new Error('Incomplete HDR/depth framebuffer');
  } finally {
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, previous);
    gl.bindRenderbuffer(gl.RENDERBUFFER, bound);
    gl.deleteFramebuffer(frame);
    for (const buffer of buffers) gl.deleteRenderbuffer(buffer);
  }
}

export function glInfo(gl: WebGL2RenderingContext, samples: number) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    backend: 'webgl2',
    vendor: String(gl.getParameter(info?.UNMASKED_VENDOR_WEBGL ?? gl.VENDOR)),
    renderer: String(gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)),
    attributes: Number(gl.getParameter(gl.MAX_VERTEX_ATTRIBS)),
    textures: Number(gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)),
    textureSize: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)),
    uniformBlocks: Number(gl.getParameter(gl.MAX_VERTEX_UNIFORM_BLOCKS)),
    samples,
  };
}
