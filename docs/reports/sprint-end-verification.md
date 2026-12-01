# Boogle sprint-end verification on HOTBOX

## Baseline and fixtures

Fetching GitHub put origin/main at `57e90eb5f`, an ancestor of local main. The merge was a no-op. The world reset landed in `0c301d782`. It moves both save and transport namespaces to v100 and records the reason in the namespace history. The recorded fixtures landed in `88e0e371e`.

All five ECS recorder commands and the seven prefab recording files ran. The railway golden passed 278/278, tick order 13/13, M12 32/32 and host trace 1/1. The schema, op and prefab invocation passed 262/266 before upkeep. The four failures were the hall geometry capture, compiled prefab portability and two prefab seat captures. The corrected seat recording passed 42/42 and changed no accepted seat poses. Only the schema header, the railway golden header and the compressed host trace changed. Normalizing the namespace in the trace preserved all commands, systems and hashes. The earlier combined-tip recording already contained the sprint rule changes. Comparison with the repository’s prefab numerical comparator preserved the existing fixtures, including the curio’s in-tolerance native floating-point result.

## Baseline failures and fixes

| Failing check on the combined tip | Kind and owner | Disposition |
| --- | --- | --- |
| Browser entry timed out in account-look, account-rooms, arrival and boogler-tag. Atlas also lacked the opening-story tile. | Real boot fault, Home seat hold. Separate outdated atlas scenario, atlas tooling. | The first startup exception was `prefabs: unknown or mismatched prefab railway.seat-post-control`. Compiled the missing record in `a753330f4`. The prefab portability unit and `npm run prefabs -- --check` both detect it without a browser. The latter now runs in land, `7c1b4273b`. The opening-story tile had already retired on GitHub main in `b15534ffc`. `1d119274e` exercises the current railway story. |
| Home sign refresh after the catalog fix | Real startup fault, Home seat hold | `relabel('sign', [])` raised `prefabs: missing label text sign` during initial refresh. `32a0f21f3` uses the existing blank line until display rows arrive. |
| Prefab portability, hall works sign, drawn geometry census, level-check, welcome-back-review | Compiled prefab drift and test upkeep, Home seat hold | `a753330f4` compiled the catalog and supplied the new seat target and welcome callbacks in the harnesses. |
| Economy prototype page freshness and trade economy page freshness | Generated-page upkeep, Garage G-f and cargo | Refreshed the source fingerprints in `fe96f855a`. |
| Prefab seat IDs and poses, bench and stool contention | Test setup, cargo | `1e0822792` supplies the cargo marker and preserves the existing 71 IDs, poses and contention checks. |
| Bad world fleet rejection, checker throw-site census, broken leg/yard/route/fleet rejection | Test setup, cargo | `1e0822792` corrupts the intended passenger row and adds distinct fixtures for the new cargo/siding guards. |
| Fleet size, gate 12 passenger join timing, coupling batch capacity, network line-two fleet | Test upkeep, cargo | `1e0822792` accounts separately for six passenger rows and the dedicated cargo row. It preserves the passenger join deadline and mirror comparisons. |
| Horizontal line samples after deck heights were introduced | Intermediate test upkeep, seat hold review | `b23831df7` compares the pinned horizontal x/z coordinates explicitly. |
| Backlog next-step length | Documentation upkeep, engine assets | `b26305bb5` shortened the two over-budget entries. |
| Asset manifest for engine-bullet-c.py | Asset upkeep, engine model candidates | The output binary hash was unchanged. The recorded source hash depended on line endings. The engine model job retired this candidate, and the final asset gate passes. |
| Malformed steel kinds, lines, parts and revisions | Timing, railway steel host | The busy baseline hit the 120-second timeout. The standalone rerun passed in roughly 10 seconds. The final complete server run passed it. |

The interrupted baseline scenario run finished five failures, interrupted its sixth case and never started the remaining 27. The orchestrator canceled it once the boot failure was established. After repairs, account-look passed on desktop and phone, and arrival, atlas and the desktop/iPad HUD harvesting checks passed.
## Frozen checkpoint

All four suites ran sequentially on the clean tree at `32a0f21f342a82f9805cd95d6598f6d3a7c424a3`. The baseline was `88e0e371e`.

| Command | Baseline | Frozen checkpoint |
| --- | --- | --- |
| `npm run check` | Unit 3,094 passed, 14 failed, 1 skipped. Registry, level-check, assets and prefabs also failed when run individually. Lint, types and Vite build passed. | Passed. Unit 3,130 passed, 0 failed, 1 skipped. Registry, level-check, assets, prefab freshness and production build passed. |
| `npm --prefix server test` | 472 passed, 0 failed, 1 timed out, 2 skipped. The timed test passed in isolation. | 475 passed, 0 failed, 0 cancelled, 2 skipped. |
| `npm run test:net` | 445 passed, 1 failed. Cargo row count fixed. Intermediate complete run 446/446. | First full run stopped after 195 passes and 1 failure at the eight-second Q3 mirror check. The isolated jump/replace proof passed 25/25. Both clients were ready with line-two sections [1,1,1,0,0,0,0]. |
| `npm run scenarios` | 0 passed, 5 failed before cancellation, 28 unfinished. | All 33 ran. 14 passed, 19 failed, 0 skipped. |

### Browser comparisons

On fresh local stacks at the frozen checkpoint, 12 of the 15 HTTP-429 cases passed cleanly. In total, 26 of 33 scenarios have a clean pass at this commit. The other seven also failed individually on the fetched GitHub v99 commit `57e90eb5f`.

| Scenario | First divergence and owner |
| --- | --- |
| occupied-camp, one-hand, particles, pause, reconnect-edit, room-replace, roster, second-tab, shared-kinds, smoke, splash, world-inputs | Aggregate local test setup. The gameplay assertions passed, and all 12 passed cleanly after restarting the local stack in small groups. Room replacement included occupied, lobby and absent players. |
| account-rooms | Pre-existing account driver. The seeded room retained a wallet of 189 but the driver carried zero logs. In v99 the stage landing moved the actor back to the first plot mid-test. On expiry, the original PID was retained, the room refused, and the PIN restored access. The test also expected account metadata that the PIN promotion keeps in memory until a successful boot, as of `1155b09c2`. |
| boogler-talk-pad | Pre-existing controller driver. The standard controller closed the dialogue and released movement, but the wrapped controller callback remained. The probe overwrote the callback that the conversation checks when releasing its hold. The axes and hat cases inherited the stale grab. Same 11 failures in both builds. |
| caves | Pre-existing classic-island ball test. All eight throws ended outside and the ball read Y=17.67 at a pond with water level 3, on both builds. The cave walk passed. Home toy ground was introduced in `014863baa`; the production ball uses Home bounds and respawns outside them. |
| look-lab | Pre-existing Windows renderer fault. The high/ultra presets and SSGI/TAA layers reported incompatible multisampling when the sea pipeline compiled. Both builds reproduced in the documented stills and bench modes on separate fresh stacks. The repo records this three.js r187 race in `8e7027cf8`. |
| mushroom-bounce | Pre-existing Seed Shed scenario. The fixed classic-island grass location returned no plantable ground on either build. Since `014863baa`, the live toy accepts ground around Home’s green. |
| pause-wardrobe | Player-visible pre-existing Pause layout fault. On both builds the 844 × 390 notched landscape viewport had 71 px of body overflow and clipped the colour row. The card itself fit the safe area. The works header from `592d6bc27` on November 27 measures 70.69 px. Temporarily hiding it reduced scroll to 1 px, and restoring it restored the same 71 px on both commits. |
| town-buy | Aggregate seed helper setup. The helper opened the populated store with a two-room cap and refused the new seed with HTTP 507. In clean stacks both builds bought exactly one plot and agreed on its price and restart tick. Both kept an occupant in the middle of the completed walk-in house; the occupant could walk away. The v99 Horn Pavilion drew. The v100 Seed Shed remained at kind 0 with the partner on the board. |

The telemetry defaults are 40 new page-load sessions per IP per hour and 240 POSTs per IP per minute, shared across rooms and players on that address. Shared networks and frequent reloads can reach the hourly cap. A continuously open tab is one session and normally batches every five seconds. The client stops at 3,500,000 bytes and the server caps a session at 4 MiB. The scenario runner’s local stack raises the POST allowance but retains the new-session limit.

The push workflow for a `ship/**` branch runs zero of the 33 rendered scenarios. Its conditional network job invokes `npm run test:net`. Post-deploy Smoke runs its own live round-trip and browser boot probe. See `.github/workflows/ci.yml` and `.github/workflows/smoke.yml`.
## Follow-up checks and landed upkeep

The full `npm run test:net` rerun on `32a0f21f3` passed **446/446**. Its replacement checkpoint recorded played tick 2362/hash 2735345614, seeded tick 1757/hash 924662276 and restored tick 2440/hash 1414126463.

The direct dry command `node dev/ship-check.ts` checks the diff against origin/main, registry, lost typography, lint, types, compiled prefabs, affected unit tests and affected levels. An initial PowerShell invocation error passed only the first letter of the script path. The corrected invocation reached the gate and identified five misencoded marks across the engine-bullet and engine-diesel handoffs. `b41cf7770` recoded the two middle dots, two multiplication signs and one plus/minus sign to UTF-8. The repository does not define an npm alias named ship-check.

| Upkeep | Evidence and landed commit |
| --- | --- |
| Account rooms | On v99 the player was left 45 m from the selection at the house-ready landing, with Hold to build selected. Waiting for the actual stage landing before choosing the tree, and refreshing the promoted account before expiring its session, preserve all room and identity checks. After the fix the player chopped five logs, rejoined with five and recovered the same account. `89516e894`. |
| Controller dialogue | Restored the original callback immediately after counting repeat input. Every assertion passed for standard buttons, axes and the hat. `9a5c46c89`. |
| Seed Shed mushroom bounce | Moved the scenario’s planting site to documented open ground within 38 m of Home's Round. Both peers saw the mushrooms and their disappearance. The focused local bounce reached 6.56 m above the cap. `a84f099bc`. |
| Town purchase | On v99, giving the Seed Shed the first accepted purchase reproduced the v100 missing toy. With the partner on its old board the stall was hidden, then became visible after stepping clear. The revised driver watches from outside the build footprint, checks that the house finishes safely around the player inside it, and still requires the player to walk out. This follows the runtime’s lift-or-wait collision contract. The helper uses the same 1,000-room capacity as the local server. The focused purchase, cross-tab cost, reload, solid house and walk-away proofs passed. `4324ed9ab`. |

The final checkpoint includes the revised engine assets at `a5aa2804d`, `e7f1a464b` and `dc1e5da90`. The scenario fixes landed at `4324ed9ab`. The engine wiring plan landed during its unit phase, so that partial run was stopped. The final gameplay verification ran on its successor `89e5182c592c357bdbfd960b81bff02c6a3dc948`. The full check on this pin caught a Windows-specific asset fingerprint issue after the unit, registry and level checks had passed.

## Gameplay pin and asset rebuild

The clean gameplay checkout was `89e5182c592c357bdbfd960b81bff02c6a3dc948`. The server completed 475 passes, zero failures, zero cancellations and two skips. Network completed all 446 checks successfully on its first run on this pin. The rendered scenario runner completed 33 distinct scenarios, with 30 passing, three failing, zero skips and zero HTTP 429s. The account, arrival and smoke scenarios demonstrate that the game boots. All four repaired v99 scenario drivers passed. A fresh stack served each group using `npm run scenarios -- --out <group-directory> <scenario names>`. The two documented Look Lab modes used separate stacks. The serialized dry gate passed on this pin.

| Remaining failure in priority order | First divergence on final gameplay pin | Attribution |
| --- | --- | --- |
| `look-lab` | The sea pipeline bound a multisampled texture (1) to a single-sample layout (0) on Windows. High and Ultra failed in stills and bench, and the SSGI and TAA layers failed in bench. | Renderer / three.js r187. Reproduced at v99; recorded in `8e7027cf8`. |
| `pause-wardrobe` | The You page overflowed by 71 px in notched 844 × 390 landscape. Players have to scroll to reach the clipped colour row. | Pause / current works display. Reproduced at v99, traceable to the November 27 header in `592d6bc27`. |
| `caves` | Eight throws ended outside the cave. The pond check read Y=17.67 with water level 3. | Classic-island scenario / Home beach ball. Reproduced at v99. The Home ground and bounds date to `014863baa`. |

On the gameplay pin, `npm run check` passed lint, types, 3,130 unit tests (one skip), registry and level checks, then failed the asset check on the two newly revised engine recipes. The bullet entry recorded a CRLF Python working copy and the electric entry recorded a CRLF final newline. Reproducing those byte sequences yielded precisely the old hashes. The corrected build helper canonicalizes CRLF to LF in Python, glTF text and JSON sidecars before hashing. It preserves binary recipes byte for byte. A focused check verified mixed endings, sidecars, sensitivity to actual text edits, and binary data containing CRLF.

The asset fix landed as `489e8e274e2b4c3981b3120722c7f376e9952d1e`. `npm run assets -- --scratch .look/sprint-asset-hash engine-bullet engine-electric` rebuilt both original Windows working copies in isolation. Full-file SHA-256 comparisons and complete manifest entry comparisons matched for both. The bullet source fingerprint is `1195d5fbcdf414e6`, GLB fingerprint `510314d12f25d2a3` (3,406 triangles). The electric values are `eca162dc858553ce` and `81eb71458c6a09d9` (2,121 triangles). The standalone `npm run assets -- --check` passed with 18 fresh assets. The land check passed.

## Release candidate results

Local main is `489e8e274e2b4c3981b3120722c7f376e9952d1e`. The full check and the dry pre-ship gate passed on this exact commit. The game boots. The scenario verdict remains **30 passed / 3 failed**. All three failures predate the sprint. Every requested suite completed on its assigned final pin.

| Command | Before fixes (`88e0e371e`) | Final result | Verified commit |
| --- | --- | --- | --- |
| `npm run check` | Failed. 3,094 unit passes, 14 failures, 1 skip. | Passed. 3,130 unit passes, zero failures, 1 skip. Lint, types, registry, 30 level reports, all 18 assets, 396 compiled prefabs and production build passed. | `489e8e274` |
| `npm --prefix server test` | 472 passed, 1 timeout, 2 skipped. | 475 passed, zero failed or cancelled, 2 skipped. | `89e5182c5` |
| `npm run test:net` | 445 passed, 1 failed. | 446 passed, zero failed. | `89e5182c5` |
| `npm run scenarios` | Five failed before cancellation, 28 unfinished. First complete combined run was 14 passed and 19 failed on `32a0f21f3`. | 30 passed, 3 failed, zero skipped, in fresh stack groups. | `89e5182c5` |
| `node dev/ship-check.ts` | The first completed invocation of the guard on the frozen tree found the engine handoffs' encoding fault. | Passed. Registry, 127 lint files, typecheck, 333 affected test files and level checks. | `489e8e274` |

Only the two manifest source hashes, their build-time normalization and four documents differ between the gameplay pin and the final candidate. All gameplay, shipped assets and browser scenario drivers are identical across those two commits. The gameplay results carry across this diff and any later docs-only head. The final full check and dry-gate results apply directly to the release pin. The fresh-room acceptance run and the separate looks belong to the next checkpoint.

`git diff --stat 89e5182c5..main` at handoff:

```text
 assets/built/manifest.json        |  4 ++--
 dev/assets/manifest.ts            | 13 ++++++++-----
 docs/agents/orchestrator-state.md |  1 -
 docs/backlog.md                   |  2 +-
 docs/plans/engine-eras-wiring.md  |  2 ++
 docs/plans/sprint.md              |  2 ++
 6 files changed, 15 insertions(+), 9 deletions(-)
```
