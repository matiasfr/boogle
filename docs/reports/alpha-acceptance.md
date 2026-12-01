# Alpha acceptance

30 November 2026. Local HOTBOX, world v99. The lockfiles matched the previous checkout. Before the fresh-room run, heartbeat reported an empty bot queue, no active ship and 0.5 of 20 CPUs busy.

| Done means | Command | Seed | Verdict | Busy CPUs, start → end | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1, fresh room | `npm run playthrough -- --long --stall 1200 --wall 14400 --name alpha-accept-1` | Fresh | Health failure after the breaker, tick 7089 | 4.85 → 2.08 | [Report](../../.look/playthrough/alpha-accept-1/report.txt) · [session](../../.look/playthrough/alpha-accept-1/session.jsonl) |

At 2855–2860 game seconds, the bot's walk from the breaker to the outbound Village lever carried it away on the departing Camp train. It walked back, exhausting the 30-second walking budget 7.8 m short of the handle. At failure its position was (936.93, 18.45, −4.84). The driver now waits for the last car to clear that crossing.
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
