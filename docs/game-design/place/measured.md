# Place ? Measured runs and performance

[Place overview](../place.md)

## Measured

For the frozen alpha, see the [HOTBOX frame-time readings](../../reports/alpha-frame-times.md) and the [timed route proofs](../../reports/alpha-proofs-timed.md). The readings below are from earlier builds.

**Trees plus shipped rail cart, 4 November follow-up:** this supersedes the earlier tree-only
comparison below. Fresh main baseline was `37762c28`; while it ran, `origin/main` advanced to
`88c7c36b` with tooling/dependency changes only. The branch rebased onto that newer commit.
`git diff 37762c28 88c7c36b -- src dev/look` is empty: the measured main gameplay and bot are
identical to the rebase base. Installed the updated dependencies in this worktree.

| Beat                                    | Fresh main  | Rebased trees + cart |
| --------------------------------------- | ----------- | -------------------- |
| First path                              | 5:59.29     | 6:02.13              |
| Little guys / depot                     | 15:08.63    | 8:51.19              |
| **Path → little guys**                  | **9:09.34** | **2:49.06**          |
| Trains unlock                           | 24:19.33    | 18:01.81             |
| Pier / run ended                        | 27:09.04    | 20:51.53             |
| Entire bot, including the optional tour | 30:12.20    | 23:54.00             |

The hunger stretch loses **380.28 seconds (69%)**; **169.06 seconds (31%) remain**. First-path
time is effectively unchanged. The owner still needs to judge whether that remaining hauling
creates any desire for the little guys. No bills, carry quantities, forge rate, cart capacity,
cart speed, upgrade placement or tree yield were retuned. Both whole runs completed all expected
beats with zero runtime errors/water falls. Optional crystal/co-op marks were absent from the
after solo run. Both still waited **1:49 for Q5's second shipment**. Manifests:
[fresh main](../../../.look/evidence/1793779930035-76662/evidence.json),
[rebased run](../../../.look/evidence/1793781061236-48731/evidence.json).
Offline comparison: `npm run playthrough -- --compare .look/evidence/1793779930035-76662/run .look/evidence/1793781061236-48731/run`.

Q5 uses the existing real-input fixture at **1×**, unchanged 24-log/24-rail bill and starts:
solo at the forge; two-player strategies one at each end. Authority-clock seconds, one valid
trial per strategy. The split still manually loads 16 rails, carries nine, boards and dismounts
with actual input. It recorded zero lost-contact samples and reached the existing **13 m/s**.

| Q5 strategy |                                              Fresh main seconds |                                                 Rebased seconds |
| ----------- | --------------------------------------------------------------: | --------------------------------------------------------------: |
| Solo        | [73.74](../../../.look/evidence/1793780071338-83449/evidence.json) | [73.78](../../../.look/evidence/1793781272448-58229/evidence.json) |
| Two walkers |  [72.94](../../../.look/evidence/1793780369968-3328/evidence.json) | [71.45](../../../.look/evidence/1793781363546-62608/evidence.json) |
| Split       | [67.42](../../../.look/evidence/1793780252718-95180/evidence.json) | [66.98](../../../.look/evidence/1793781452107-65856/evidence.json) |

Split beat walkers by **4.47 seconds** and solo by **6.80 seconds** in the after trials. The
small before/after changes are within observed variation. This fixture sources logs from the
cart and does **not chop**, so it checks integration/strategy timing, not nearer-tree harvesting.

**Historical rebase proof, superseded for compatibility by the 5 November cleanup:** the rebase retained `placeRailCart`, `placeCartRide`, cart call/load/ride messages and automatic
rail waiting in the bot, within the `placeCoopTrees1` peer/message identity. Legacy beam grips
are now filtered by that identity too. Tree-capable peers missing a cart capability still get
the existing corresponding fallback; non-tree-version peers cannot alter this railway through
old messages or claimed cart/beam presence. Checks against the combined gameplay:

- [Tree co-op](../../../.look/evidence/1793780766888-34935/evidence.json): finite final payout,
  duplicate receipt, pending-snapshot reservation, saves, both cart capabilities, old reset/chop/
  cart messages, and old-version ride/beam presence all passed.
- [Automatic cargo](../../../.look/evidence/1793780784091-35405/evidence.json): both loaded 16 logs
  and 16 rails; a follower's pickup during an unload snapshot conserved 16 rails with no stale
  flight duplication.
- [Whole manual trip](../../../.look/evidence/1793780986987-46094/evidence.json): follower whistled,
  loaded and rode; both reached 13 m/s, with zero rider-contact losses and 12 rails at both racks.
  Maximum sampled peer gap was 1.276 m / 0.35 m/s, within the existing fixture bounds.
- [Absent rail capability](../../../.look/evidence/1793781558252-70669/evidence.json): both delivered
  16 logs / zero automatic rails. [Absent ride capability](../../../.look/evidence/1793781619949-74526/evidence.json):
  both stayed at 9 m/s, lost no rider contact and delivered 12 rails.
- [world-inputs](../../../.look/evidence/1793780762686-34768/evidence.json) passed. `npm run check`
  passed 293 tests, lint/typecheck, registry and build after installing main's dependencies.

Retained failures: the [first main walkers trial](../../../.look/evidence/1793780156815-92379/evidence.json)
delivered in 68.48 s but failed world-clock health by about 3 s, so its timing is excluded above.
The [first manual-cart eval](../../../.look/evidence/1793780856034-38596/evidence.json) timed out waiting
for the whistle target. A repeat passed without a gameplay change; its cause was not reproduced.
The fixture now prints target/position/cart state if that timeout returns. Initial check failures
were missing newly landed tooling dependencies and a fixture presence-spread type error; both
were resolved. No failures remain in the final selected runs.

Opened new PNGs: both full-bot end stills; main solo/split Q5 stills; rebased solo/walk/split Q5
stills; `rebased-tree-coop-still.png`; both `rebased-auto-rails-still.png` views; and both
`rebased-cart-trip-repeat-still.png` views. The Q5 board visibly reaches 24/24 logs and rails;
the rail shelf is empty after the conserved pickup while logs remain; the rider stays on the
unloaded cart deck in both trip views. The tree assertion view is obscured by neighbouring
crowns and does not establish felling quality. End stills contain debug overlays. Capture health
and numeric continuity passed; real-time feel/audio, device performance, actual old binaries and
the owner's hunger judgment remain unverified. Earlier tree-only stills/timings are historical.

**Earlier trees-only comparison, 4 November (historical):** broker runs on this worktree, compared with
`npm run playthrough -- --compare <before>/run <after>/run`.
The [before manifest](../../../.look/evidence/1793776901007-75675/evidence.json) and
[after manifest](../../../.look/evidence/1793778563313-67800/evidence.json) identify the tested trees;
both completed every expected beat. These are one run each, not human first-play times.

| Beat                                  | Before   | Universal ordinary trees + two hardwoods |
| ------------------------------------- | -------- | ---------------------------------------- |
| Equipped starter / awake              | 2:05     | 1:28                                     |
| First path                            | 6:38     | 6:02                                     |
| Awake → first path                    | 4:33     | 4:34                                     |
| Proper axe                            | 7:12     | 6:35                                     |
| Pack                                  | 9:49     | 7:09                                     |
| Forge lit                             | 12:37    | 7:48                                     |
| Depot / little guys                   | 15:53    | 8:51                                     |
| **First path → depot hunger stretch** | **9:14** | **2:48**                                 |
| Trains unlock                         | 26:56    | 19:52                                    |
| Pier / end                            | 29:45    | 22:42                                    |

The exact path→depot interval fell **554.4 → 168.4 seconds**, a **386-second (70%) reduction**.
Only about **2 minutes 49 seconds**, roughly one third of the historical eight-minute stretch,
remains. The earlier first path mostly reflects a shorter opening walk in this run: work after
waking was effectively unchanged. No bills, carry limits, upgrade placement or cart quantities
were retuned to recover the missing hunger. The owner still needs to answer:
**“Did you still want the little guys to take over, and did they help?”**

An [initial after run](../../../.look/evidence/1793778199663-52346/evidence.json) failed one required
arrival across the gorge and fell in water three times. The bot now compares walkable route
lengths to eligible trees, rejects low river-shelf approaches and abandons repeated no-yield
swings. The final run had zero water falls/errors/missed expected beats, one tumble and two
recorded missed-train events. Optional crystal and co-op beats were not marked in that solo run.

**Frame samples:** same fixed village view, daylight 0.26, 960×600, Apple Metal WebGPU hardware,
three passes, 180 CPU/GPU samples each. Standing before/after use the same eval and cost action;
dense additionally settles all 390 non-great trees before sampling. Short captures are not a
benchmark or device-wide performance claim.

| Sample                                                                   | CPU avg / p95 ms | GPU avg / p95 ms | Frame typical / p95 ms | Draws / triangles |
| ------------------------------------------------------------------------ | ---------------- | ---------------- | ---------------------- | ----------------- |
| [Before](../../../.look/evidence/1793777154862-90665/evidence.json)         | 3.91 / 4.20      | 1.70 / 2.00      | 16.7 / 17.4            | 247 / 657,427     |
| [Standing after](../../../.look/evidence/1793779277620-20495/evidence.json) | 3.77 / 4.20      | 1.83 / 1.97      | 16.7 / 17.2            | 251 / 685,685     |
| [390 felled](../../../.look/evidence/1793779314159-24160/evidence.json)     | 4.39 / 4.90      | 1.64 / 2.29      | 16.7 / 17.5            | 253 / 686,021     |

Standing tree collision is **391 shapes before and after**, but **30 → 391 static bodies**:
the 362 decorative colliders already existed on one compound body in this checkout. Afterward
they have removable individual bodies. The dense scene counted 1,088 static bodies / 2,379
shapes globally versus 714 / 2,005 in the standing fixture. Rendering remains instanced;
the extra draws are fixed species/notch batches, not one draw per tree.

**Acceptance and visual evidence:** the
[solo fixture](../../../.look/evidence/1793779375555-31306/evidence.json) passed clipped payouts,
mid-tree upgrade, full bag, repeat rebound, partial/felled reload, accepted in-flight inventory,
the starter great beam, all catalog fall footprints and a player inside a settling log. At a
zero preferred yaw, 375 trees found safe long falls and 16 used compact collapse. All 32 sampled
great-tree approach headings retained a long fall. The
[two-player fixture](../../../.look/evidence/1793779500291-45408/evidence.json) passed pending-snapshot
reservation, duplicate receipts, simultaneous final payout, legacy reset/chop isolation and
snapshot/local-save restoration. Its earlier opening-handshake timeout was fixed in the fixture.
[world-inputs](../../../.look/evidence/1793779541900-48677/evidence.json) passed the existing core smoke
contract; it is not itself a place-harvest test.

Opened the [decorative stump](../../../.look/evidence/1793778890091-81388/evidence.json),
[hardwood one](../../../.look/evidence/1793778823191-80022/evidence.json),
[hardwood two](../../../.look/evidence/1793778836256-79170/evidence.json),
[rebound](../../../.look/evidence/1793778949498-82879/evidence.json),
[full bag](../../../.look/evidence/1793778971540-83879/evidence.json) and
[bite](../../../.look/evidence/1793779004999-81378/evidence.json) PNGs, plus consecutive video frames
for all three contacts. The chopped scenery tree leaves a pale stump and bare log clear of the
path; both hardwoods read as broad, forked, ridged-bark trees among conifers without paint bands.
The rebound lifts the blade back with a tiny fixed scuff; the bite emits splinters and wood with
a visible notch; the full bag pulls the hand back toward the bundle without wood or a notch.
Standing/dense village stills show clear routes. Solo/co-op assertion stills are partly occluded
by neighbouring crowns, so they are not the visual proof of felling. End-of-bot stills were also
opened. Audio balance, real-time feel, handheld performance, human species recognition and
hunger remain unverified. Actual old-binary play and crash/reconnect races were not exercised;
legacy messages and same-generation snapshot restoration were.

**Separate capacities, Checkpoint A (18 November 2026, main at `248a76dc`, world v60):** `npm run playthrough -- --to
Q3 --wall 1500`, one bot, a test runner on Windows (load 1 to 8); the game clock in seconds from the start, from
`report.txt` (the bot's own `PLAY` lines run about 9 s earlier). This route takes the pack and the proper axe at the
forge and has the climb and glide before Q3, so it does not line up row for row with the round-4 table below; that
table stays as design history. [Record](../../plans/separate-capacities.md#2-steps) (Checkpoint A).

| Beat                   | Time               | From the record                                                  |
| ---------------------- | ------------------ | ---------------------------------------------------------------- |
| At the machine (woke)  | 92                 |                                                                  |
| T1 funded              | 136                |                                                                  |
| **Station 1 laid**     | 206                |                                                                  |
| T2 funded              | 314                |                                                                  |
| **Station 2 laid**     | 395                |                                                                  |
| Great beam seated      | 427                |                                                                  |
| **Station 3 funded**   | 551                | 156 s from Station 2 laid, of it four log trips of 8 (32): 124 s |
| **First path open**    | 681 (11:21)        | T3 laid                                                          |
| Second jump            | 782                |                                                                  |
| Pack frame             | 849                |                                                                  |
| **Forge lit**          | 892 (14:52)        |                                                                  |
| Proper axe             | 908                |                                                                  |
| Q1 funded, laid        | 943, 1007          |                                                                  |
| Q2 funded, laid        | 1273, 1386         | rails off the forge rack 8 at a time: 2 takes for Q2             |
| Hook                   | 1406               |                                                                  |
| Glided home            | 1451               |                                                                  |
| Q3 funded, **Q3 laid** | 1885, 1968 (32:48) | 1 rail take: the bot carried 6 left over from Q2                 |

Before Station 3's funding every tree took 10 presses (1 a hit), after it 5 (the keener edge). The default 300 s wall
timed out first, during the wait before Q3, without a bot failure. A bot that already knows the way, so a floor, not a
person's time.

**Historical round-4 baseline below:** its grove distances and rung estimates predate universal
ordinary chopping. Keep it as design history, not the current pacing measurement.

`npm run playthrough`: a bot at a person's stroke rate that already knows the way, walking, never sprinting. So a floor for a first-timer, not an estimate; nothing here is a person's time yet. Seconds from its start; `node dev/economy/model.ts round4` said 6.4, 10.7 and 22.1 min for the first three milestones before it was run.

| Beat                           | Time                       | The work before it                                            |
| ------------------------------ | -------------------------- | ------------------------------------------------------------- |
| At the machine                 | 81                         | the long way, 431 m                                           |
| Station 1 laid                 | 115                        | 20 s chop and carry                                           |
| Station 2 laid                 | 201                        | 75 s                                                          |
| Felled the great tree          | 326                        |                                                               |
| **First path open**            | 357 (5:57)                 | station 3: 136 s                                              |
| Second jump                    | about 6:14                 | 13 s over the new deck                                        |
| Proper axe                     | 384                        | a walk across the new path                                    |
| Pack frame                     | 528                        | forge frame, 24 logs: 141 s                                   |
| Forge lit                      | 689 (11:29)                | walls and chimney, 32 logs: 159 s                             |
| Depot (line 2, station 1 laid) | 859                        | 158 s                                                         |
| Stations 2, 3, 4 laid          | 919, 977, 1110             | 44, 45, 117 s                                                 |
| The climb and the glide        | adds about 2:40 by the end | the hook after station 2, the lever, the tower                |
| **Far Head open**              | 1380 (23:00)               | station 5: 238 s; these rows' times are from before the climb |
| Walked home                    | 1533                       |                                                               |
| **Trains**                     | 1597 (26:37)               | boiler to the camp                                            |
| The pier out, the end          | 1772 (29:32)               | 27 s to carry its kit                                         |

**Mixed-cart model, 3 November:** `node dev/economy/model.ts round4 --json` retains the historical arithmetic; `node dev/economy/model.ts round4-cart --json` changes only Q4/Q5 to the 16 m rack carry and charges supply time. These are solo estimates in seconds from model start, not bot measurements.

| Model beat    |  Before | Mixed cart | Change |
| ------------- | ------: | ---------: | -----: |
| Q3 laid       |  875.46 |     875.46 |   0.00 |
| Q4 laid       |  970.74 |     966.01 |  -4.73 |
| Q5 laid       | 1230.02 |    1216.15 | -13.87 |
| Trains unlock | 1365.45 |    1351.58 | -13.87 |

This intentionally conservative variant starts each frame with the cart at camp and an empty forge, charges every shipment before the player's final carries, and credits no existing stock or overlap. Road lengths are 361/469 m; supply wait is `rails / 2 + (2 * batches - 1) * road / 9 + batches * 9.3`, with 24 logs/16 rails per cart and 3 s camp loading, 3 s forge departure and up to 3.3 s unloading. Q4/Q5 supply waits are 57.41/186.93 s; short-carry work is 16.71/25.06 s instead of 78.85/221.13 s. The small net gain exposes the cost of a second Q5 trip under that cold-start assumption. Real play can overlap delivery, production and carrying; the bot comparison below is the observation. The model also omits the ability detours. Train unlock is Q5 completion plus `546 / 5.6 + 190 / 5.6 + 4` for the trip home and boiler; the model's `trains.openS` includes the pier and must not be used as the unlock time.

**Mixed-cart full bot, 3 November:** measured through the local broker, same bills and full route. These station beats mark the **start of laying**, unlike the model's completed stations. Seconds from the saved game clock:

| Bot beat         |  Before | Mixed cart |  Change |
| ---------------- | ------: | ---------: | ------: |
| Q3 starts laying | 1047.62 |    1046.70 |   -0.92 |
| Q4 starts laying | 1160.03 |    1121.60 |  -38.43 |
| Q5 starts laying | 1452.20 |    1342.55 | -109.65 |
| Trains unlock    | 1578.42 |    1468.75 | -109.67 |

Both runs completed every expected bot action with no page or graphics errors. `npm run playthrough -- --compare .look/evidence/1793772548990-11068/run .look/evidence/1793774348050-66816/run` reproduces the comparison. The after bot uses frontier deliveries from Q4; earlier behavior is unchanged. Its walking share fell from 85% to 77%, but stationary time rose from 4:49 to 7:01, including a **1:49 Q5 shipment wait**. Thus the route is shorter overall, while the retained 16-rail capacity still leaves a noticeable second-trip wait. No capacity, speed, bill or forge-rate retune was made to hide that tradeoff. Whether seeing the shipment arrive feels like earned relief still needs the owner's playtest; this bot already knows where to go.

**Committed-build repeat:** `1793776017482-40382` tested clean commit `150d782e`, with all expected actions, no errors/falls and an inspected end still. The repeat includes more startup waiting; do not replace the first measured run or hide that variance. Raw checkpoint seconds and changes from the same baseline:

| Bot beat         | Baseline | Committed repeat | Change |
| ---------------- | -------: | ---------------: | -----: |
| Q3 starts laying |  1047.62 |          1088.38 | +40.77 |
| Q4 starts laying |  1160.03 |          1163.27 |  +3.23 |
| Q5 starts laying |  1452.20 |          1384.27 | -67.93 |
| Trains unlock    |  1578.42 |          1510.52 | -67.90 |

The repeat is already 41.68 s behind the first after-run at Q3. From Q3 to trains it takes 422.13 s, versus baseline 530.80 s and the first after-run 422.05 s: the affected interval improves by 108.67 s on the repeat. Q5 still waits 1:49; total stationary time is 7:54. Offline comparison: `npm run playthrough -- --compare .look/evidence/1793772548990-11068/run .look/evidence/1793776017482-40382/run`. The trusted harness changed between measurement rounds, with its exact version recorded in each manifest; these are observations, not a deterministic performance guarantee.

**Each rung, before and after** (from `layout.ts` and the model's sums; bills held fixed): the axe doesn't cut much time (a 24-log job 65 m out, 80 s to 77 s, 3%) and isn't meant to: **12 presses to 5**, 8 logs in 2 swings where it took 4, 1.6 trees to 2.4. The pack: the forge's 32-log bill 170 m out, **4 trips to 2, 253 s to 129 s (49%)**, with line 2's first bill (22 pieces) also down to 2. The cart: station 3's logs, 350 m to the trees against 16 m to the rack, **223 s to 104 s for the job's walking (53%)**.

**The train, door to door, Far Head to the village:** on foot 546 m, 98 s walking, 57 s sprinting. By train, measured with a called train at the far end (the worst wait): 31 s wait, 2 s to board, 3 s of dwell, 31 s ride: **68 s**. Already there: about 36 s. So it beats walking by 31 to 63%, and beats non-stop sprinting only when it's already near; the fair reason for it is cargo, and the sit. A missed train costs a return trip of about 70 s, less if you call it back at once. Camp to village: 18.6 s riding against 34 s walking.

Cost: not measured on an iPad this round. M1 Max held 60 fps in every capture (not a benchmark).
