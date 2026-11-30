# Alpha frame-time readings on HOTBOX

30 November 2026. Five-second Windows Chromium WebGPU hardware samples at 960 × 600 with the NVIDIA Ampere adapter and Node 26.13.0. All sixteen commands used rank 3, one exclusive ticket at a time, and completed on game tree `1f0f21c88c48fe35eb5303fcbb9e79176a208dfa` (proof checkout `b94b00a4`). The opening hardware ticket waited behind the seeded Gorge-to-ending run for 30m 23s. Every hardware sample ran alone in the bot queue.

CPU is main-thread time per completed game frame, including submission. GPU is the span from the first to the last fresh timestamp for a frame, including gaps between passes. Columns give average / p95 in milliseconds. HOTBOX Chromium's callback interval bottoms out around 18.2 ms even on a blank page, so compare CPU and GPU time. Draws, shadow draws and triangles are the tool's separate rendered-scene count. Load is busy logical CPUs at slot acquisition and the verdict.

## Hardware readings in route order

| Area | Command | Seed | CPU ms/frame avg / p95 | GPU ms/frame avg / p95 | Draws / shadow draws / triangles | Load start → end | Alone |
| --- | --- | --- | ---: | ---: | ---: | ---: | :---: |
| Fall / Camp | `npm.cmd run perf -- --hardware --seconds 5 --at 987,30.7,-163 --cam 987,32,-163 --look 995.835,31,-145.645 --json .look/frame-camp.json --verdict .look/frame-camp-verdict.json` | fresh room | 11.17 / 13.45 | 12.48 / 15.82 | 453 / 190 / 1,172,958 | 1.91 → 2.78 | Yes |
| Home | `npm.cmd run perf -- --hardware --seconds 5 --view home-green --json .look/frame-home-green.json --verdict .look/frame-home-green-verdict.json` | fresh room | 10.18 / 12.01 | 9.94 / 13.82 | 323 / 161 / 1,040,670 | 4.70 → 4.85 | Yes |
| Home | `npm.cmd run perf -- --hardware --seconds 5 --view roundhouse --json .look/frame-roundhouse.json --verdict .look/frame-roundhouse-verdict.json` | trade-fitted | 18.42 / 25.41 | 17.72 / 22.63 | 691 / 311 / 1,684,325 | 3.08 → 6.42 | Yes |
| Quarry / Far Head | `npm.cmd run perf -- --hardware --seconds 5 --view far-head --rail-seed trains-on --at 1379.8,25,-180.4 --json .look/frame-far-head.json --verdict .look/frame-far-head-verdict.json` | trains-on | 10.48 / 12.20 | 9.23 / 10.58 | 192 / 140 / 629,466 | 2.45 → 2.95 | Yes |
| Quarry / Far Head | `npm.cmd run perf -- --hardware --seconds 5 --view summit --rail-seed hook-earned --at 1081.32,25.7,41.14 --json .look/frame-summit.json --verdict .look/frame-summit-verdict.json` | hook-earned | 14.69 / 16.89 | 13.35 / 17.19 | 537 / 232 / 1,580,710 | 2.74 → 3.74 | Yes |
| Crossing | `npm.cmd run perf -- --hardware --seconds 5 --view pier-head --rail-seed deck-laid --at 1405.49,25.7,-358.59 --json .look/frame-pier-head.json --verdict .look/frame-pier-head-verdict.json` | deck-laid | 13.16 / 16.28 | 11.23 / 15.12 | 261 / 159 / 656,188 | 4.83 → 3.71 | Yes |
| Ring Island | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed steel-lit --at 1418.07,9.55,-815.73 --cam 1418.07,10.6,-815.73 --look 1422.66,9.8,-829.99 --json .look/frame-ring-island.json --verdict .look/frame-ring-island-verdict.json` | steel-lit | 11.79 / 14.44 | 9.10 / 11.22 | 189 / 117 / 546,706 | 3.06 → 1.40 | Yes |
| Stack / High Gorge | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed gorge-reached --at -84.32,4.55,-1980.31 --cam -84.32,5.6,-1980.31 --look -80.58,6,-1999.96 --json .look/frame-high-gorge.json --verdict .look/frame-high-gorge-verdict.json` | gorge-reached | 12.41 / 15.13 | 8.70 / 10.27 | 187 / 109 / 459,328 | 2.81 → 1.80 | Yes |
| Bell Rock | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed bell-reached --at -55.8,5.55,-850.08 --cam -55.8,6.6,-850.08 --look -54.5,9,-829 --json .look/frame-bell-rock.json --verdict .look/frame-bell-rock-verdict.json` | bell-reached | 14.37 / 17.15 | 14.29 / 16.19 | 389 / 194 / 1,268,434 | 2.15 → 1.43 | Yes |
| West landing | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed bay-reached --at 793.28,5.55,-9.3 --cam 793.28,6.6,-9.3 --look 784.05,5.6,-21.12 --json .look/frame-west-landing.json --verdict .look/frame-west-landing-verdict.json` | bay-reached | 16.03 / 18.59 | 14.95 / 17.17 | 494 / 232 / 994,412 | 2.58 → 3.17 | Yes |
| Canopy Town | `npm.cmd run perf -- --hardware --seconds 5 --view canopy --json .look/frame-canopy.json --verdict .look/frame-canopy-verdict.json` | canopy-reached | 13.22 / 16.14 | 9.46 / 11.69 | 200 / 79 / 506,407 | 2.31 → 1.39 | Yes |
| Port Quay | `npm.cmd run perf -- --hardware --seconds 5 --view port --json .look/frame-port.json --verdict .look/frame-port-verdict.json` | port-reached | 14.20 / 16.60 | 9.23 / 11.66 | 364 / 193 / 612,650 | 3.47 → 1.49 | Yes |
| Port Quay | `npm.cmd run perf -- --hardware --seconds 5 --view quayRoundhouse --json .look/frame-quay-roundhouse.json --verdict .look/frame-quay-roundhouse-verdict.json` | port-reached | 17.75 / 20.95 | 16.82 / 18.63 | 572 / 283 / 971,802 | 1.71 → 3.43 | Yes |
| White Wall | `npm.cmd run perf -- --hardware --seconds 5 --view wall --json .look/frame-wall.json --verdict .look/frame-wall-verdict.json` | wall-closed | 13.52 / 16.45 | 8.51 / 10.65 | 179 / 114 / 553,686 | 1.89 → 1.74 | Yes |
| Lantern Notch | `npm.cmd run perf -- --hardware --seconds 5 --view notch --json .look/frame-notch.json --verdict .look/frame-notch-verdict.json` | notch-reached | 12.73 / 14.76 | 8.12 / 9.57 | 152 / 77 / 540,367 | 2.60 → 1.10 | Yes |
| Original Island | `npm.cmd run perf -- --hardware --seconds 5 --view ending --json .look/frame-ending.json --verdict .look/frame-ending-verdict.json` | island-reached | 16.77 / 20.33 | 14.61 / 16.68 | 397 / 170 / 763,368 | 2.00 → 2.58 | Yes |

Home Roundhouse was heaviest at 18.42 ms CPU and 17.72 ms GPU per frame on average. The quiet Quarry repeats on `04f74025` had worst callback intervals of 19.22 ms (Far Head) and 19.35 ms (Summit), with no graphics errors. Earlier Far Head runs averaged CPU/GPU 53.12/28.46 ms and 46.00/26.14 ms and both ended at 20 busy CPUs. The earlier Summit sample started at 17.86 busy CPUs, averaged 14.53/16.41 ms CPU/GPU and peaked at a 73.08 ms callback interval.

### Far Head process snapshots

Heartbeat reported no ship and 1.2 busy CPUs before launch. Percentages below are percentage points of one logical CPU, taken during the camera warm-up and immediately after the five-second window. The initial, pre-command leading process was `dotnet` at 100%.

| Process | Identifying command line | Before, 20:13:55 UTC | After, 20:14:07 UTC |
| --- | --- | ---: | ---: |
| Chromium renderer | `chrome.exe --type=renderer --enable-unsafe-webgpu --remote-debugging-pipe` | 104% | 89% |
| Unreal AutomationTool | `dotnet AutomationTool.dll -WaitForUATMutex BuildCookRun -platform=Wasm -clientconfig=Shipping` | 98% | 95% |
| Chromium GPU process | `chrome.exe --type=gpu-process` | 82% | 39% |

These snapshots omit other processes at 5% of a core or less. The view with trains running completed at 2.45 → 2.95 busy CPUs. It did not reproduce the earlier saturation.


## Camp arrival stutter

`node .look/proof-bound.mjs timed-stutter .look/timed-single.ts stutter --real`. One 1200 × 750 native-speed exclusive run. This probe records browser requestAnimationFrame intervals, so it gives the timing and location of visible-frame callback gaps without separating CPU and GPU. The fresh window starts during the fall and runs through ten seconds after touchdown. The natural reload skipped the fall and used the game's return-settled marker as its reference. Load 1.64 → 2.29, ran alone. The world tracked the page within 0.014 s on the fresh sample and 0.036 s after reload. Graphics errors were empty.

| Window | Callback samples | Worst interval | Intervals over 50 ms | Location |
| --- | ---: | ---: | ---: | --- |
| Fresh fall and first 10 s after touchdown | 920 | 417.1 ms | 16 | All during the fall, 8.215–4.370 s before touchdown. The worst ended 4.370 s before touchdown. |
| Reload, first 10 s after return settled | 450 | 395.8 ms | 11 | 3.331–5.988 s after return settled. The worst ended at +5.988 s. |

The reload also had 18 intervals over 50 ms before the return settled. The largest of those was 811.4 ms and ended 0.258 s before the marker, outside the post-return window. The fresh fall and the settled reload both showed callback stalls in this sample.

## What runs in the Camp stalls

`BOOGLE_BOT_RANK=3 node .look/camp-attribution.ts stutter attribution-1 --real` completed once at 1×, exclusive, load 3.51 → 3.61. The 1200 × 750 probe recorded Chromium's 2 ms main-thread CPU samples, buffered long tasks and game performance marks. CPU samples were aligned to rAF timestamps using CDP's navigation-start clock. The profiled run reproduced gaps in the same phases as the original 417.1 ms fall and 395.8 ms after-settlement gaps. The original gaps had no stacks, so the attribution below describes the reproduced stalls. The fresh window recorded 917 callback intervals, 21 over 50 ms, all before touchdown. The reload window recorded 413 intervals, 22 over 50 ms after settlement and another 18 before it. WebGPU reported no graphics errors.

| Profiled window | Gap and end relative to touchdown or settlement | Main-thread evidence |
| --- | --- | --- |
| Fresh fall | 326.5 ms at −3.955 s | ~288 ms under `compileRest` / `compileSome` / Three `compileAsync`, including `updateMatrixWorld` and `needsRenderUpdate`. A 298 ms long task falls inside the gap. |
| Fresh fall | 127.6 ms at −4.281 s | ~128 ms in the adjacent warm-up batch, including scene matrix traversal and render-node binding updates. |
| Fresh fall | 127.4 ms at −6.444 s | ~103 ms in the same warm-up path, including matrix traversal and node updates. |
| Reload settled | 488.0 ms at +7.037 s | ~468 ms in scene traversal and render preparation for `compileAsync`, including Three's `project`, `updateMatrixWorld` and node updates. A 480 ms long task falls inside the gap. |
| Reload settled | 146.2 ms at +4.029 s | ~133 ms in `compileRest` / `compileAsync`, including bind-group creation and node updates. |
| Reload settled | 145.4 ms at +4.773 s | ~135 ms in the same warm-up, including transforms and compile calls. |
| Reload before settlement | 906.8 ms at −0.257 s | ~760 ms under coast `bake`, including `bakeRegion`, `boxBlur`, `distanceTo` and texture packing. `syncAvatar` → water-field query → `sampleAt` triggered the bake after the `boot:warmup-complete` mark. The long task measured 906 ms. |

- **Fix the post-entry warm-up scheduling.** [compileRest](../../src/render/precompile.ts#L587) refreshes world transforms, ranks objects and sends batches into [compileSome](../../src/render/precompile.ts#L517). This is initial work repeated in several chunks on every page load. Budget the traversal and compilation batches against the frame and defer distant chunks during the fall or immediately after a return. A first pass is roughly one to three files. The largest attributed slices were about 288 ms fresh and 468 ms after reload, ceilings for work that could move out of those frames. Total compile work still has to run.
- **Fix the synchronous coast bake on lookup.** [sampleAt](../../src/render/water/coast.ts#L444) calls [sync](../../src/render/water/coast.ts#L403), which rebuilds region data on a shore revision. This sample showed a rebuild on first use during reload. A fix-sized first pass could schedule the initial bake before publishing the returned pose, with a review of its caller in [syncAvatar](../../src/entities/player/view.ts#L20) and the water lookup. The measured removable main-thread slice was about 760 ms. Precomputing simply moves that wait, and off-thread or incremental work would need a separate design and a physics check.
- **Leave the small residuals pending further evidence.** GC accounted for about 31 ms inside the coast gap. The profile does not establish a separate recurring save, decode or runtime regression there.

### After the fix

Both fixes are on main (30 November, `src/render/precompile.ts` and `src/render/water-render.ts`; the builder’s profiles on HOTBOX’s desktop GPU, one run each, read by the orchestrator, not repeated). The warm-up builds a few objects a frame, sized by how long the last batch took, and the coast is baked in the lobby’s warm-up draw.

| Window | Worst gap before | Worst gap after | Gaps over 50 ms after |
| --- | ---: | ---: | ---: |
| Fresh fall | 435.4 ms | 20.1 ms | 0 |
| The ten seconds after a reload settles | 451.8 ms | 36.8 ms | 0 |
| Reload, before it settles (behind the loading screen) | 851.7 ms | 1,344.3 ms | 17 |

Touchdown on a fresh fall came 1.69 s sooner (22.96 s to 21.27 s from navigation); a reload settled within 5 ms of before. The coast bake still takes about 0.73 s; it now ends before the warm-up completes instead of 0.3 s before the player appears. The 12 frames of the fall show nothing missing or black; they were taken before a last lint-driven change to how each batch is scheduled, which was profiled again and not looked at again. A slow phone, where the warm-up shrinks to one object a frame, and the WebGL fallback were not run.

### Readings still owed

No capture commands remain from this batch. The possible fixes and their savings are unverified. The original unprofiled gaps cannot be matched to exact historical stacks.


## Command verdicts

- `far-head-quiet` — verdict: pass on 04f74025, load 2.45 → 2.95, queued 1 s, 2026-11-30T20:13:24.503Z to 2026-11-30T20:14:07.874Z
- `summit-quiet` — verdict: pass on 04f74025, load 2.74 → 3.74, queued 1 s, 2026-11-30T20:14:43.331Z to 2026-11-30T20:15:23.443Z
- `attribution-1` — verdict: pass on 04f74025, load 3.51 → 3.61, queued 1 s, 2026-11-30T20:15:53.521Z to 2026-11-30T20:16:48.295Z

- `far-head-reread` — verdict: pass on 1097a045, load 14.49 → 20 (UNDER LOAD), queued 169 s, 2026-11-30T18:00:47.123Z to 2026-11-30T18:05:07.843Z; passed under load: not evidence of timing or feel
- `camp` — verdict: pass on b94b00a4, load 1.91 → 2.78, queued 1823 s, 2026-11-30T16:29:55.281Z to 2026-11-30T17:00:48.260Z
- `home-green` — verdict: pass on b94b00a4, load 4.7 → 4.85, queued 1 s, 2026-11-30T17:00:49.599Z to 2026-11-30T17:01:15.668Z
- `roundhouse` — verdict: pass on b94b00a4, load 3.08 → 6.42, queued 1 s, 2026-11-30T17:01:17.088Z to 2026-11-30T17:03:27.441Z
- `far-head` — verdict: pass on b94b00a4, load 9.49 → 20 (UNDER LOAD), queued 1 s, 2026-11-30T17:03:29.497Z to 2026-11-30T17:04:35.358Z; passed under load: not evidence of timing or feel
- `summit` — verdict: pass on b94b00a4, load 17.86 → 11.85, queued 203 s, 2026-11-30T17:04:52.560Z to 2026-11-30T17:08:55.285Z
- `pier-head` — verdict: pass on b94b00a4, load 4.83 → 3.71, queued 1 s, 2026-11-30T17:08:56.822Z to 2026-11-30T17:10:01.703Z
- `ring-island` — verdict: pass on b94b00a4, load 3.06 → 1.4, queued 1 s, 2026-11-30T17:10:03.089Z to 2026-11-30T17:11:23.424Z
- `high-gorge` — verdict: pass on b94b00a4, load 2.81 → 1.8, queued 1 s, 2026-11-30T17:11:24.710Z to 2026-11-30T17:12:58.288Z
- `bell-rock` — verdict: pass on b94b00a4, load 2.15 → 1.43, queued 1 s, 2026-11-30T17:12:59.606Z to 2026-11-30T17:14:41.060Z
- `west-landing` — verdict: pass on b94b00a4, load 2.58 → 3.17, queued 1 s, 2026-11-30T17:14:42.342Z to 2026-11-30T17:16:33.660Z
- `canopy` — verdict: pass on b94b00a4, load 2.31 → 1.39, queued 1 s, 2026-11-30T17:16:35.003Z to 2026-11-30T17:18:32.563Z
- `port` — verdict: pass on b94b00a4, load 3.47 → 1.49, queued 1 s, 2026-11-30T17:18:33.862Z to 2026-11-30T17:20:42.349Z
- `quay-roundhouse` — verdict: pass on b94b00a4, load 1.71 → 3.43, queued 1 s, 2026-11-30T17:20:43.640Z to 2026-11-30T17:22:58.192Z
- `wall` — verdict: pass on b94b00a4, load 1.89 → 1.74, queued 1 s, 2026-11-30T17:22:59.504Z to 2026-11-30T17:25:30.814Z
- `notch` — verdict: pass on b94b00a4, load 2.6 → 1.1, queued 1 s, 2026-11-30T17:25:32.475Z to 2026-11-30T17:28:09.335Z
- `ending` — verdict: pass on b94b00a4, load 2 → 2.58, queued 1 s, 2026-11-30T17:28:10.621Z to 2026-11-30T17:30:58.363Z
- `timed-stutter` — verdict: pass on b94b00a4, load 1.64 → 2.29, queued 1 s, 2026-11-30T17:30:59.473Z to 2026-11-30T17:31:52.469Z

Both quiet Quarry rereads and the Camp attribution capture finished alone. The earlier waiting-only Camp attempt opened no browser.

Not tested on a device. The iPad and phone readings stay with the owner.
