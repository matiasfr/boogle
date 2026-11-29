The command fails on page or console errors (including graphics errors), an unexpected backend, an unavailable completed-frame counter or no completed game frames during its final one-second sample. `prof.last.frames` counts frames after the game's render call returns, not browser rAF callbacks or GPU presentation. Old deployed builds without that counter fail explicitly; use an updated build. A successful run only establishes capture health. State what the inspected evidence does and does not establish.

**Graphics backend.** The game automatically falls back to WebGL 2. Captures expect WebGPU by default.
`--query forceWebGL=1` expects GL2; callers can set `GameOpts.expectedBackend` explicitly. Run `npm run smoke:webgl2` for the local GL2 room and particle check. Rendered scenarios, including `world-inputs`, run on the owner's Mac weekly or on command rather than CI; `smoke` also runs
with `npm run check:gpu` or `npm run ship -- --gpu`. `?dpr=fixed` (always passed) keeps adaptive resolution off. Every
run prints `renderer backend: ...` and `gfx errors: ...`; an entry there is a bug to fix. Rendering rules:
`src/render/README.md`.

**Pause menu in a still.** A still taken under the pause menu prints `note: the pause menu is open in <still>`. The harness's own drawing pages (contact sheets, curve plots) open in a context of their own, because a new page in the game's context ends its pointer lock, which opens the menu (dev/look/lib.ts `scratchPage`). Don't hide the menu with an injected style; find what opened it.

To ask what's in the world rather than see it: `npm run inspect -- --browser`, or `window.boogle.inspect()` from `--eval` and `g.eval`, not reads of the rest of the `window.boogle` grab bag.
