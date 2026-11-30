# Alpha frame-time readings on HOTBOX

30 November 2026. Five-second Windows Chromium WebGPU hardware samples at 960 × 600 with the NVIDIA Ampere adapter and Node 26.13.0. All sixteen commands used rank 3, one exclusive ticket at a time, and completed on game tree `1f0f21c88c48fe35eb5303fcbb9e79176a208dfa` (proof checkout `b94b00a4`). The opening hardware ticket waited behind the seeded Gorge-to-ending run for 30m 23s. Every hardware sample ran alone in the bot queue.

CPU is main-thread time per completed game frame, including submission. GPU is the span from the first to the last fresh timestamp for a frame, including gaps between passes. Columns give average / p95 in milliseconds. HOTBOX Chromium's callback interval bottoms out around 18.2 ms even on a blank page, so compare CPU and GPU time. Draws, shadow draws and triangles are the tool's separate rendered-scene count. Load is busy logical CPUs at slot acquisition and the verdict.

## Hardware readings in route order

| Area | Command | Seed | CPU ms/frame avg / p95 | GPU ms/frame avg / p95 | Draws / shadow draws / triangles | Load start → end | Alone |
| --- | --- | --- | ---: | ---: | ---: | ---: | :---: |
| Fall / Camp | `npm.cmd run perf -- --hardware --seconds 5 --at 987,30.7,-163 --cam 987,32,-163 --look 995.835,31,-145.645 --json .look/frame-camp.json --verdict .look/frame-camp-verdict.json` | fresh room | 11.17 / 13.45 | 12.48 / 15.82 | 453 / 190 / 1,172,958 | 1.91 → 2.78 | Yes |
| Home | `npm.cmd run perf -- --hardware --seconds 5 --view home-green --json .look/frame-home-green.json --verdict .look/frame-home-green-verdict.json` | fresh room | 10.18 / 12.01 | 9.94 / 13.82 | 323 / 161 / 1,040,670 | 4.70 → 4.85 | Yes |
| Home | `npm.cmd run perf -- --hardware --seconds 5 --view roundhouse --json .look/frame-roundhouse.json --verdict .look/frame-roundhouse-verdict.json` | trade-fitted | 18.42 / 25.41 | 17.72 / 22.63 | 691 / 311 / 1,684,325 | 3.08 → 6.42 | Yes |
| Quarry / Far Head | `npm.cmd run perf -- --hardware --seconds 5 --view far-head --rail-seed trains-on --at 1379.8,25,-180.4 --json .look/frame-far-head.json --verdict .look/frame-far-head-verdict.json` | trains-on | 53.12 / 61.69 | 28.46 / 32.92 | 192 / 140 / 629,466 | 9.49 → 20.00 (under load) | Yes |
| Quarry / Far Head | `npm.cmd run perf -- --hardware --seconds 5 --view summit --rail-seed hook-earned --at 1081.32,25.7,41.14 --json .look/frame-summit.json --verdict .look/frame-summit-verdict.json` | hook-earned | 14.53 / 18.14 | 16.41 / 19.69 | 537 / 253 / 1,580,710 | 17.86 → 11.85 | Yes |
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

Home Roundhouse was heaviest among the samples the harness accepted for timing, at 18.42 ms CPU and 17.72 ms GPU per frame on average. Summit had a 73.08 ms callback interval and started near the load limit (17.86 of 20 busy CPUs). Far Head reached 20 busy CPUs and remains open for a quiet reading with its command above. No graphics errors were reported across the hardware samples.

The 18:05 UTC Far Head reread also finished under load (14.49 → 20.00 busy CPUs, exclusive, 169 s queued). It recorded CPU 46.00 / 53.85 ms, GPU 26.14 / 28.10 ms, 192 draws, 140 shadow draws and 629,466 triangles. Its worst callback interval was 184.29 ms. The original Far Head figures and Summit's 73.08 ms callback interval remain in the record. The reread provides no quiet replacement for either Quarry row.

## Camp arrival stutter

`node .look/proof-bound.mjs timed-stutter .look/timed-single.ts stutter --real`. One 1200 × 750 native-speed exclusive run. This probe records browser requestAnimationFrame intervals, so it gives the timing and location of visible-frame callback gaps without separating CPU and GPU. The fresh window starts during the fall and runs through ten seconds after touchdown. The natural reload skipped the fall and used the game's return-settled marker as its reference. Load 1.64 → 2.29, ran alone. The world tracked the page within 0.014 s on the fresh sample and 0.036 s after reload. Graphics errors were empty.

| Window | Callback samples | Worst interval | Intervals over 50 ms | Location |
| --- | ---: | ---: | ---: | --- |
| Fresh fall and first 10 s after touchdown | 920 | 417.1 ms | 16 | All during the fall, 8.215–4.370 s before touchdown. The worst ended 4.370 s before touchdown. |
| Reload, first 10 s after return settled | 450 | 395.8 ms | 11 | 3.331–5.988 s after return settled. The worst ended at +5.988 s. |

The reload also had 18 intervals over 50 ms before the return settled. The largest of those was 811.4 ms and ended 0.258 s before the marker, outside the post-return window. The fresh fall and the settled reload both showed callback stalls in this sample.

## What runs in the Camp stalls

Attribution remains open. The original probe timestamped rAF callbacks and return settlement. It collected no main-thread stacks, long-task entries or per-gap game marks. Its three worst fresh gaps were 417.1 ms ending at −4.370 s, 201.1 ms at −7.031 s and 164.6 ms at −6.125 s relative to touchdown. The three worst gaps after reload settlement were 395.8 ms at +5.988 s, 163.9 ms at +3.512 s and 128.6 ms at +4.129 s. The 811.4 ms reload gap ended 0.258 s before settlement. These are whole callback intervals, so their durations alone do not establish the function, repeatability or savings from a change.

A local copy of the real-speed probe adds a Chromium main-thread CPU profile starting before each navigation, a buffered long-task observer, and game performance marks and measures. It passed a syntax check. The unseeded `alpha-fresh-ending-3` ticket was waiting and HOTBOX was saturated with check and test workers, so this batch did not launch Chromium for attribution. No fix, hide or leave decision can be supported for a specific cause yet.

### Readings still owed

Run each command at `BOOGLE_BOT_RANK=3` with the exclusive slot available.

- Far Head quiet timing
  `npm.cmd run perf -- --hardware --seconds 5 --view far-head --rail-seed trains-on --at 1379.8,25,-180.4 --json .look/frame-far-head.json --verdict .look/frame-far-head-verdict.json`
- Summit quiet timing
  `npm.cmd run perf -- --hardware --seconds 5 --view summit --rail-seed hook-earned --at 1081.32,25.7,41.14 --json .look/frame-summit.json --verdict .look/frame-summit-verdict.json`
- Camp fresh and reload attribution
  `node .look/camp-attribution.ts stutter attribution-1 --real`

## Command verdicts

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

No bot overlap or expired load gate called for a repeat. Far Head's ending-load flag excludes it from the timing comparison. The earlier waiting-only Camp attempt opened no browser and was replaced by the completed capture above.

Not tested on a device. The iPad and phone readings stay with the owner.
