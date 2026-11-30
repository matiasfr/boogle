# Alpha frame-time readings on HOTBOX

**Open.** No frame-time samples were captured. The Camp command entered the exclusive queue at 16:01:13 UTC on 30 November 2026 and was stopped at 16:27:05 UTC while its ticket was still waiting. The seeded Gorge-to-ending playthrough held the slot for that entire wait. I applied the 25-minute cutoff to the time spent behind that playthrough, which had been running for about 30 minutes by then. The queue classifies it as a seeded segment. No area commands started.

The command verdict below is based on the stopped process and its waiting ticket. The raw JSON says `running` because the process ended before the harness issued a verdict. HOTBOX Chromium's callback interval bottoms out at about 18.2 ms even on an empty page. Compare main-thread CPU and GPU timestamp spans for the hardware readings when available. No area can be ranked by frame cost and no stall or graphics error could be assessed from this batch.

## Commands and status

All commands use Node 26.13.0 and `BOOGLE_BOT_RANK=3`. Hardware reads use a five-second exclusive sample.

| Area | Command | Seed | CPU ms/frame | GPU ms/frame | Draws / triangles | Load start → end | Ran alone | Verdict |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- |
| Fall / Camp arrival | `node .look/proof-bound.mjs timed-stutter .look/timed-single.ts stutter --real` | Fresh fall and reload | — | — | — | — | — | Stopped in queue after 25m 52s. No browser opened. |
| Fall / Camp | `npm.cmd run perf -- --hardware --seconds 5 --at 987,30.7,-163 --cam 987,32,-163 --look 995.835,31,-145.645 --json .look/frame-camp.json --verdict .look/frame-camp-verdict.json` | fresh room | — | — | — | — | — | Open. Did not start. |
| Home | `npm.cmd run perf -- --hardware --seconds 5 --view home-green --json .look/frame-home-green.json --verdict .look/frame-home-green-verdict.json` | fresh room | — | — | — | — | — | Open. Did not start. |
| Home | `npm.cmd run perf -- --hardware --seconds 5 --view roundhouse --json .look/frame-roundhouse.json --verdict .look/frame-roundhouse-verdict.json` | trade-fitted | — | — | — | — | — | Open. Did not start. |
| Quarry / Far Head | `npm.cmd run perf -- --hardware --seconds 5 --view far-head --rail-seed trains-on --at 1379.8,25,-180.4 --json .look/frame-far-head.json --verdict .look/frame-far-head-verdict.json` | trains-on | — | — | — | — | — | Open. Did not start. |
| Quarry / Far Head | `npm.cmd run perf -- --hardware --seconds 5 --view summit --rail-seed hook-earned --at 1081.32,25.7,41.14 --json .look/frame-summit.json --verdict .look/frame-summit-verdict.json` | hook-earned | — | — | — | — | — | Open. Did not start. |
| Crossing | `npm.cmd run perf -- --hardware --seconds 5 --view pier-head --rail-seed deck-laid --at 1405.49,25.7,-358.59 --json .look/frame-pier-head.json --verdict .look/frame-pier-head-verdict.json` | deck-laid | — | — | — | — | — | Open. Did not start. |
| Ring Island | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed steel-lit --at 1418.07,9.55,-815.73 --cam 1418.07,10.6,-815.73 --look 1422.66,9.8,-829.99 --json .look/frame-ring-island.json --verdict .look/frame-ring-island-verdict.json` | steel-lit | — | — | — | — | — | Open. Did not start. |
| Stack / High Gorge | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed gorge-reached --at -84.32,4.55,-1980.31 --cam -84.32,5.6,-1980.31 --look -80.58,6,-1999.96 --json .look/frame-high-gorge.json --verdict .look/frame-high-gorge-verdict.json` | gorge-reached | — | — | — | — | — | Open. Did not start. |
| Bell Rock | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed bell-reached --at -55.8,5.55,-850.08 --cam -55.8,6.6,-850.08 --look -54.5,9,-829 --json .look/frame-bell-rock.json --verdict .look/frame-bell-rock-verdict.json` | bell-reached | — | — | — | — | — | Open. Did not start. |
| West landing | `npm.cmd run perf -- --hardware --seconds 5 --rail-seed bay-reached --at 793.28,5.55,-9.3 --cam 793.28,6.6,-9.3 --look 784.05,5.6,-21.12 --json .look/frame-west-landing.json --verdict .look/frame-west-landing-verdict.json` | bay-reached | — | — | — | — | — | Open. Did not start. |
| Canopy Town | `npm.cmd run perf -- --hardware --seconds 5 --view canopy --json .look/frame-canopy.json --verdict .look/frame-canopy-verdict.json` | canopy-reached | — | — | — | — | — | Open. Did not start. |
| Port Quay | `npm.cmd run perf -- --hardware --seconds 5 --view port --json .look/frame-port.json --verdict .look/frame-port-verdict.json` | port-reached | — | — | — | — | — | Open. Did not start. |
| Port Quay | `npm.cmd run perf -- --hardware --seconds 5 --view quayRoundhouse --json .look/frame-quay-roundhouse.json --verdict .look/frame-quay-roundhouse-verdict.json` | port-reached | — | — | — | — | — | Open. Did not start. |
| White Wall | `npm.cmd run perf -- --hardware --seconds 5 --view wall --json .look/frame-wall.json --verdict .look/frame-wall-verdict.json` | wall-closed | — | — | — | — | — | Open. Did not start. |
| Lantern Notch | `npm.cmd run perf -- --hardware --seconds 5 --view notch --json .look/frame-notch.json --verdict .look/frame-notch-verdict.json` | notch-reached | — | — | — | — | — | Open. Did not start. |
| Original Island | `npm.cmd run perf -- --hardware --seconds 5 --view ending --json .look/frame-ending.json --verdict .look/frame-ending-verdict.json` | island-reached | — | — | — | — | — | Open. Did not start. |

Not tested on a device. The iPad and phone readings stay with the owner.
