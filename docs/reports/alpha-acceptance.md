# Alpha acceptance

## 1 December 2026 · sprint acceptance, world v100

The shipped game is merge `3577054f7`. HOTBOX ran the route from local main `c231b8ae8` with development-driver changes. Busy CPUs below are out of 20. Wall durations include startup and cleanup.

| Proof | Command | Seed | Result and last beat | Wall | Busy CPUs | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Passenger fleet | `npm run playthrough -- --from steel-home --to gorge --stall 600 --wall 3600 --name sprint-passenger-fleet` | steel-home | Pass, Gorge reached | 11m 51s | 4.20 → 11.46 | [Verdict](../../.look/playthrough/sprint-passenger-fleet/verdict.json) |
| Local fresh route, attempt 1 | `npm run playthrough -- --long --stall 1200 --wall 14400 --name sprint-accept-1` | Fresh | Health failure at Q3 track entry after glided home | 15m 45s | 12.54 → 5.12 | [Session](../../.look/playthrough/sprint-accept-1/session.jsonl) · [end still](alpha-acceptance/quarry-first-stop.png) |
| Quarry crossing, diagnostic | `npm run look -- --at "glided home" --room playthrough --rail-seed hook-taken --eval .look/sprint-quarry.mjs --until "document.body.dataset.crossingProof==='passed'" --wall 500 --warm 1 --size 1200x750 --name sprint-quarry-cross` | hook-taken and saved landing pose | Probe error printing the final position after crossing | 1m 07s | 8.53 → 2.89 | [Verdict](../../.look/sprint-quarry-cross-verdict.json) |
| Quarry crossing, corrected probe | Same command with `--until document.body.dataset.crossingProof --name sprint-quarry-cross-2` | Same | Pass, dry at 112 m with zero extra jumps, tick 2144 | 1m 12s | 11.53 → 5.71 | [Verdict](../../.look/sprint-quarry-cross-2-verdict.json) |

At tick 4422 the player glided home. The driver then waited 52 game seconds at (945, 19, 1) on the cart road. When the returning cart cleared the quarry it was still passing the walker's starting point. The player moved back toward the station, reversed and missed the first 10 m waypoint at tick 4904. The final view shows the player between the two tracks. The host had confirmed every predicted command. Driver commit `4f89058dc` waits off the rails on the apron until the car clears the entrance by 20 m. Commit `cc8cdff15` checks the six passenger boilers independently of the optional work train's dedicated slot. The optional seat hold, guided cave fit and Pause rows required no route input change. The longer-boiler route still delivers its first steel to Home.

**A fresh room on the live site, default URL, no flags — open.** The public page offered Jump in and served a bundled game in `rail-v100-boogle`. The route driver loads source modules from `/dev/look/bot.ts`, `/dev/look/bots/` and `/src/` for navigation, physics, prompts and replicated state. The local harness starts with `shot=play`, sets `debugcam=1`, `dpr=fixed` and a room query, accelerates the page clock and reads the host's local playdata directory for the verdict. A production-compatible driver would need normal browser inputs, navigation and prompt detection from rendered output, a way to establish an actually fresh room, and evidence of accepted goals and failures available to a guest. Engineering estimate: several weeks to implement and stabilize across twelve areas. An owner or guest can supply the live walk directly.

**The route completes unseeded on the shipped code (local) — pass.** The second fresh room reached the meeting post at 9,347.5 game seconds and closed the card at 9,349.1. It recorded 299 saves, zero water falls and zero errors. The runner observed 82 stationary intervals totaling 71 game minutes and three pushing intervals totaling nine game seconds. This was a warped shared run. Its elapsed time measures test execution only.

| Proof | Command | Seed | Verdict | Wall | Busy CPUs | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 1, local fresh route, attempt 2 | `npm run playthrough -- --long --stall 1200 --wall 14400 --name sprint-accept-2` | Fresh, world v100 | Pass, ending card closed | 2h 00m 50s | 4.06 → 18.94, shared, under load | [Verdict](../../.look/playthrough/sprint-accept-2/verdict.json) · [report](../../.look/playthrough/sprint-accept-2/report.txt) |

## Loop, room and friends

| Proof | Command | Seed | Result | Wall | Busy CPUs | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 1, host-rule loop | `npm run loop -- run` | Ordinary initial world, seven orders per party size | 28/28 finished all nine areas | 18m 51s | 17.24 → 20.00 | [Output](../../.look/sprint-loop.txt) |
| 2 and 3, first local restart probe | `node .look/sprint-keeps/run.mjs` | island-reached, two real-time browser profiles | Probe failed. The generic command API refused railway intents. Cargo was zero and the observer timed out waiting for the card. | 13m 01s | 20.00 → 6.09 | [Observations](../../.look/sprint-keeps/volume-tcmz5u/observations.jsonl) |
| 2 and 3, local restart and friends | `node --import ./test/helpers/rail-no-audit.ts .look/sprint-keeps/run2.mjs` | island-reached, seeded secret, hat and test positions | Pass, confirmed chop, safe return and Close on both pages | 8m 00s including 5m 47s in queue | 20.00 → 4.64 | [Comparisons](../../.look/sprint-keeps/volume-4xFxLI/observations.jsonl) · [carrier](alpha-acceptance/carrier-thanks.webp) · [watcher](alpha-acceptance/watcher-thanks.webp) |
| Area stills | `node --import ./test/helpers/rail-no-audit.ts .look/sprint-keeps/areas.mjs` | Saved poses with the stage seeds listed below | 11 WebGPU captures | 4m 27s | 6.61 → 16.75 | [Capture log](../../.look/sprint-areas-console.txt) |

The loop's canonical straight-line times for one through four players were 1:59:06, 1:52:09, 1:51:48 and 1:49:43. Its calibrated walking model gave 2:05:28, 1:58:50, 1:55:26 and 1:54:51. These are simulated route times.

In the local browser proof the watcher entered a room seeded after the final island's first train stop. The carrier joined second, acquired three logs with an accepted chop and left first. Both players left before process 35304 shut down with saving enabled. Process 49572 reopened the same volume. The carrier re-entered with the same profile and player ID, three logs, the equipped straw hat and the yard secret. The eight laid section counts stayed 4, 2, 2, 3, 3, 6, 1, 1. All twelve plot records and the route grants and gates matched. The departure point was (1010.263, 30.582, −170.040) and the return was 0.104 m away. The test positioned the two players at the meeting post. The carrier's arrival action opened the card on both pages, and each pressed Close. The profiles used real time throughout the reload. The already-completed rail construction and the positioned meeting-post approach limit the co-op claim.

The [host persistence proof](alpha-room-keeps.md) compared funded jobs, bills, balances and cargo. The [sprint suite report](sprint-end-verification.md) records 475 host tests passing with two skipped and all 446 network checks passing. The acceptance job reused those results.

**Live deploy and same-player return — open.** The first production sampling saw the public room at tick 367 with birth `4c54085ac697`. A later read saw the same birth and v100 at saved tick 8550, zero players, Pages build `1605f2abb` and host build `257f4719c`. No paired before/after recording shows a guest's goods, wardrobe, finds, position and bills through the production cutover. Local two-process evidence and the host tests cover those boundaries separately. Production was read only.

## Second walk by area

The unseeded playthrough recorded poses and telemetry at checkpoints. Its actual final frame shows the completed route log beside the meeting post. The first eleven area images below reconstruct saved poses on named stage seeds. Moving trains and carts resume from each seed's state, so these views can differ from the live frame. The two open-card images come from the separate local restart proof.

| Area | Checkpoint and visual observation | Still |
| --- | --- | --- |
| Fall / Camp | T1 track stood on, t1-laid. The player is beside the curved station tracks. | [Camp](alpha-acceptance/camp.webp) |
| Home | Boiler installed, boiler-long. The standing player sees the workshop and engine prompt. | [Home](alpha-acceptance/home.webp) |
| Quarry / Far Head | Quarry lever pulled, q3-done. The view from the platform looks along the laid rails. The earlier P1 driver stop is fixed and passed in the full room. | [Quarry](alpha-acceptance/quarry.webp) |
| Crossing / Ring Island | Ring joined, ring-joined. In the reconstruction the moving equipment obscures the lower frame and the final pose moved about 13 m. The unseeded room continued to steel. | [Ring](alpha-acceptance/ring.webp) |
| Stack / High Gorge | Gorge reached, gorge-reached. The coach stands beside the request-stop prompt. | [Gorge](alpha-acceptance/gorge.webp) |
| Bell Rock | Bell reached, bell-reached. The High Gorge request and the station board are visible over the water. | [Bell Rock](alpha-acceptance/bell.webp) |
| West landing | Bay cut section one frame reached, bay-open. The path climbs beside the board. | [West landing](alpha-acceptance/west.webp) |
| Canopy Town | Cloth taken, canopy-reached. Replaying the pose on the pre-pickup seed shows the cloth prompt. | [Canopy](alpha-acceptance/canopy.webp) |
| Port Quay | Port reached, port-reached. West landing is offered at the stop. | [Quay](alpha-acceptance/quay.webp) |
| White Wall | Section six laid, wall-closed. The Village request is visible beside the track. | [White Wall](alpha-acceptance/wall.webp) |
| Lantern Notch / Causeway | Lantern taken, notch-reached. A post fills the right side of the reconstructed view. The unseeded player returned through Bell Rock and built the causeway. | [Notch](alpha-acceptance/notch.webp) |
| Original Island / thanks card | The unseeded run ends facing the Arrived board. The paired proof shows both players, the card text and Close. | [Unseeded end](alpha-acceptance/unseeded-end.webp) · [card](alpha-acceptance/carrier-thanks.webp) |

No new player-facing P1–P3 fault was established. The two outstanding live checks require a guest or owner recording, or a production-compatible driver. Timing and feel on physical hardware remain open. Not tested on a device.

## Earlier v99 attempt

30 November 2026. Local HOTBOX, world v99. The lockfiles matched the previous checkout. Before the fresh-room run, heartbeat reported an empty bot queue, no active ship and 0.5 of 20 CPUs busy.

| Done means | Command | Seed | Verdict | Busy CPUs, start → end | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1, fresh room | `npm run playthrough -- --long --stall 1200 --wall 14400 --name alpha-accept-1` | Fresh | Health failure after the breaker, tick 7089 | 4.85 → 2.08 | [Report](../../.look/playthrough/alpha-accept-1/report.txt) · [session](../../.look/playthrough/alpha-accept-1/session.jsonl) |

At 2855–2860 game seconds, the bot's walk from the breaker to the outbound Village lever carried it away on the departing Camp train. It walked back, exhausting the 30-second walking budget 7.8 m short of the handle. At failure its position was (936.93, 18.45, −4.84). The driver now waits for the last car to clear that crossing.
