# WebGL 2 fallback acceptance on HOTBOX

Tested the first contribution, four paired views and a real-time two-player recovery on Windows. The production railway served the room locally through the look harness. Baseline source was `6a9b5fdad` (includes #3015).

## First contribution

Each solo route started in a new room with the first fall enabled. The production bot used the resident's axe offer, dismissed the reveal, chopped, carried logs and unloaded at T1. Both session logs identify the first deposit as `mine: true`, `authority: server`, `material: logs`, `station: T1`. Both finished T1 with 24 logs delivered. Times in the first four columns are game seconds.

| Backend | Awake mark | First accepted chop | First accepted deposit | Touchdown to deposit | T1 completion tick | Game / wall seconds during bot | Completed frames/s, final sample | Busy logical CPUs at start → end |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Forced WebGL 2 | 44.2 | 48.4 | 52.2 | 21.2 | 554 | 74.80 / 42.65 | 18.8 | 4.29 → 20.00 of 20 |
| WebGPU | 63.2 | 67.3 | 71.0 | 17.2 | 733 | 72.62 / 56.48 | 34.4 | 19.94 → 18.46 of 20 |

Zero page, console or Three graphics errors in both route verdicts. These runs preceded the GL link change. The real-time GL route after the change completed T1 with 24 delivered, 1,608 completed frames, no bot, page or console errors, framebuffer multisamples 4 and `gl.getError() = 0`. Host CPU averaged 85.43% during that run.

## GL findings and fix

The unfixed loss dialog offered Reload but had zero room-link inputs. The existing read-only room-link helper now adds the complete current URL between the notice and Reload.

The first four GL views each returned `INVALID_VALUE` (1281) even though the application's console-error count was zero. Chromium warned that `getProgramParameter` polled a deleted program. Three r187 queues a completion poll with `requestAnimationFrame` and its pipeline destructor can delete the program before the callback. One deliberate loss during pending compilation also threw from Three's `_completeCompile`. The workaround uses Three's native synchronous link path on GL. Boogle still schedules its warm-up in batches. A driver can block during a link, so these runs leave the impact on frame pacing open.

## Equipment

Windows 11 Home build 26200 on HOTBOX, Intel Core i9-10900K, 20 logical CPUs, NVIDIA GeForce RTX 3080 (PCI 0x2206), NVIDIA driver 610.88, Playwright full Chromium 156.0.8078.4, headless, fixed DPR 1, ANGLE Direct3D11 vs_5_0 ps_5_0. The GL debug vendor was `Google Inc. (NVIDIA)`.

| GL capability | Measured |
| --- | ---: |
| Maximum texture dimension | 16,384 px |
| Vertex attributes | 16 |
| Texture units, vertex / fragment / combined | 16 / 16 / 32 |
| Uniform vectors, vertex / fragment | 4,095 / 1,024 |
| Uniform blocks, vertex / fragment | 12 / 12 |
| Uniform-buffer bindings / maximum block size | 24 / 65,536 bytes |
| Maximum samples | 8 |
| Actual scene framebuffer multisamples, 1× / 4× | 0 / 4 |

The sample probe bound the actual scene draw framebuffer and queried `gl.SAMPLES`. Single-sample rendering used `msaa=0` in the loss/rejoin run. All four area views used the desktop default.

## Two-player loss and rejoin

The forced-GL player had 0 delivered logs and 0 completed stations before loss. The notice appeared above the game with a visible Reload button and a selectable field containing the exact URL. During the outage the WebGPU friend took the axe, harvested and completed T1. Both the friend's replica and the returned GL replica showed **24 delivered, 1 completed station**, and tree slots 0–7 at **10, 10, 4, 0, 2, 10, 10, 10**. The slots all held 10 before loss. The GL player retained PID `0e7336bf63` and the same full URL. Its connection changed from `kvw4v1o7ye` to `3bt91fjy6n`.

The rejoined page reported WebGL 2, 56 completed frames at inspection and 18.81 completed frames/s over the subsequent sample. Raw GL error was 0 before loss and after rejoin. The friend recorded zero page/console errors. The recovering player recorded zero page errors and one expected Three console error reporting the deliberate device loss. Host CPU was 61.75% through the notice and 63.13% across the full run. I opened the dialog still and verified the notice, link field and yellow Reload button were distinct and legible. [Recovery dialog](../plans/webgl-support/step6-recovery.jpg)

## Matched stills

Opened all nine committed JPEGs. Each observation below applies to the linked still. The recovery still is in the preceding section. No committed view showed a pink overlay or a broken sky. Cold and warm boot samples are listed separately.

| View | WebGPU observation | GL2 observation | CPU %, GPU / GL | Completed frames/s, GPU / GL |
| --- | --- | --- | ---: | ---: |
| Submerged posts | [WebGPU](../plans/webgl-support/step6-water-gpu.jpg) — Foreground posts stand out against the blue water and the far row fades under the crossbeams. | [GL2](../plans/webgl-support/step6-water-gl.jpg) — The same posts and overhead edges remain visible through the blue attenuation. | 87.80 / 100 | 13.61 / 11.93 |
| Ring shore | [WebGPU](../plans/webgl-support/step6-ring-gpu.jpg) — The rail leads to the cutting, with a continuous pale beach and a caustic pattern in the shallows. | [GL2](../plans/webgl-support/step6-ring-gl.jpg) — The track, zigzag path and wet band align, with the light pattern visible in the foreground. | 80.34 / 100 | 18.44 / 12.75 |
| High Gorge | [WebGPU](../plans/webgl-support/step6-gorge-gpu.jpg) — Both lines of the town sign fit against the cliffs and sky. | [GL2](../plans/webgl-support/step6-gorge-gl.jpg) — Both lines and the thin dark border remain sharp against the pale plot shapes. | 26.69 / 33.78 | 54.57 / 55.04 |
| Canopy | [WebGPU](../plans/webgl-support/step6-canopy-gpu.jpg) — The tall trunks and crowns separate clearly from the chalk walls, sea and distant silhouettes. | [GL2](../plans/webgl-support/step6-canopy-gl.jpg) — The same trunks, wall edges and narrow approach remain distinct at this distance. | 96.12 / 100 | 25.02 / 28.81 |

All eight final view samples advanced completed frames and recorded zero page, console and graphics errors. Each final GL sample returned 0 from the context. The early Canopy-seeded GL run raised 1281 at all four views. Its paired WebGPU job reached the warm reload but exceeded the 300 s wall before capture. The final matched pairs use the faster awake seed. The first awake Gorge pair clipped the left side of the sign (CPU 88.35% GPU, 100% GL), so the committed pair uses a centered camera.

| View | Player staging (x,y,z) | Eye → target | FOV |
| --- | --- | --- | ---: |
| Posts | 785,12,0 | (780,−2,0) → (830,−3,0) | 62° |
| Ring | 1400,21,−850 | (1490,100,−720) → (1400,10,−850) | 62° |
| Gorge | −86,6,−2019 | (−87.4,6.2,−2010.2) → (−93.515,5.7,−2013.81) | 44° |
| Canopy | −1070,15,−319 | (−700,180,−620) → (−1060,20,−300) | 62° |

## Boot to interactive

| Run | Cold (ms) | Host CPU | Warm reload (ms) | Host CPU |
| --- | ---: | ---: | ---: | ---: |
| WebGPU, exclusive browser slot | 11,309.5 | 45.58% | 8,357.5 | 29.36% |
| GL2, exclusive browser slot | 18,286.4 | 35.45% | 10,201.2 | 50.72% |
| WebGPU, shared-machine capture | 20,774.1 | 79.47% | 19,835.7 | 83.00% |
| GL2, shared-machine capture | 57,202.3 | 100% | 27,925.1 | 100% |

The exclusive runs used a 12-busy-CPU gate on this 20-thread machine. GL waited 121.61 s and exceeded the load-wait budget at acquisition. Actual CPU during all four exclusive boot intervals was below 60%. WebGPU waited 0.78 s. The readings are single local development boots. The loaded runs supply correctness evidence only.

## Reproducing the measurements

Run from the repository root on HOTBOX with Node 26.13.0. `timeout` below is Git for Windows' `usr/bin/timeout.exe`. The playthrough commands are repository entry points. The other commands used temporary TypeScript drivers in this worktree's ignored `.look/` directory.

```sh
timeout 320 node dev/look/playthrough.ts --to t1-done --query 'intro=1&forceWebGL=1' --name step6-route-gl --wall 260
timeout 320 node dev/look/playthrough.ts --to t1-done --query 'intro=1' --name step6-route-gpu --wall 260
timeout 350 node .look/step6.ts route gl
timeout 360 node .look/final.ts views gpu
timeout 360 node .look/final.ts views gl
timeout 400 node .look/final.ts recovery gl
BOOGLE_BOT_MAX_LOAD=6 BOOGLE_BOT_LOAD_WAIT_MS=120000 timeout 520 node .look/board.ts views gl
BOOGLE_BOT_MAX_LOAD=6 BOOGLE_BOT_LOAD_WAIT_MS=120000 timeout 520 node .look/board.ts views gpu
```

The drivers used `startStack()`, `launch()`, and `Game.open()` from `dev/look/lib.ts`, fresh browser contexts, ordinary local rooms and real clocks. Views used the `awake` server save from `writeRailSeed`. Warm boot used `page.reload()`, the normal lobby entry and the same browser context. Cold means first navigation in a new browser process and profile. OS and driver caches could already be warm. Both timings run from navigation start to the page's `boot:interactive` mark. Playwright's harness routes the favicon, so its cache behaviour can differ from an ordinary browser.

For each still the driver staged the body near the subject, set the debug camera, waited 6.5 s and captured a 1200 × 750 JPEG at quality 90. Each pair used the same scene state at entry, camera, FOV and DPR. Room clocks and moving actors were independent. CPU percentages are host-wide busy time from differences in Windows logical CPU time counters over the capture interval, including residency and settling. Completed frames/s use a separate one-second sample. After each GL still the driver awaited `gpuDone()`, read `webglInfo()`, and sampled `gl.getError()`.

The recovery driver opened two isolated contexts in one room without warp, forced GL and `msaa=0` only on the losing player, called the canvas's `WEBGL_lose_context.loseContext()` and compared the visible read-only input with the complete pre-loss URL. The other player ran `play({solo:true})` from `dev/look/bots/railway.ts` through T1. The driver clicked the actual Reload button, entered through the lobby, waited for `railReady()`, read railway counts on each client and sampled completed frames on the returned page.

## Coverage limits

These scripted runs establish desktop gameplay and rendering correctness for this configuration. Quiet boot timings, where available, are single observations. A backend speed ratio, frame-pacing guarantee, or device floor would require separate measurements. GL-only mobile hardware, a desktop integrated GPU, real touch and audio, and Safari were untested. Not tested on a device.

The existing startup notice lines that say WebGPU is required remain flagged for the owner's voice in the support plan.
