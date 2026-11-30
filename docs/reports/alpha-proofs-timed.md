# Alpha timed proofs

HOTBOX, Node 26.13.0, local Chromium WebGPU and the production railway. The sampled game tree is from `c8bd4b934fc93e0fe47a2c0308337a3553cce886`. Every run uses queue rank 3. Load columns are busy logical CPUs at slot acquisition and at the verdict. A shared reading overlapped another bot job.

## 1. Port Quay Roundhouse — passes

`node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v3.ts quay --players 2 --warp-speed 2`, from `quay-garage`. Player 2's hold bought plot 64 for 150 Boogles at tick 30345. Both pages showed the plot's floor and posts. Player 2 brought the North–south line onto the table and both pages showed it selected by tick 30414. Player 2 held Install for Quick; both pages showed **Quick boiler Installed** and the same pool change from **12 to 11 steel** by tick 30554. Both showed the engine prompt again after closing the view.

The queue was empty before launch. Load 9.40 → 0.66, shared false. Both pages achieved 2.00×. Peak page deficits were 0.171 and 0.347 game s. They ended at −0.002 and +0.002 game s with both state mirrors at tick 30584. Peak world-tick gap was one tick. Both WebGPU pages completed frames with empty health error lists.

- [Purchase on both pages](alpha-proofs-timed/quay-purchase.jpg) shows the two blue players and the new floor and upright posts from opposite sides of the lot.
- [Install on both pages](alpha-proofs-timed/quay-installed.jpg) shows the red engine on the table, North–south selected and the green Installed label for Quick.

## 2. White Wall with a late friend — passes through Stack head 3

In the earlier v4 log, both room mirrors reached tick 38002, from 35348 at stage-in, with at most one tick between pages. The page warp clocks separately reached 1.63× and 1.60× against the requested 2×. The stop lever changed from latched to clear. The earlier runner staged the pair around tick 35348. A seed-only train schedule reconstruction puts the first requested homeward stand at tick 35018, about 33 game seconds earlier. Both room mirrors kept advancing. The earlier logs do not name the train that cleared the second request. The timed runner takes the first witnessed coach stand after both guests reach the platform, records every stand separately from the step predicate, and re-requests the stop when the call clears.

`node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-wall-timed.ts wall --players 2 --warp-speed 2`, from `lap-ride`. Both visible pages recorded three homeward stands with engine, flatbed and kit car before the first homeward rider coach. The coach stood at tick 39157. At tick 39161 both pages read the two right-hand steps at −90° toward the occupied west platform, with both left-hand steps stowed at 0°. Both attempted the front right step and stayed off the coach as it departed. The first approach placed the players down on the track bed beside the platform. The retry starts their jump farther back on the platform.

At 2×, load 3.29 → 0.32, shared false. Both mirrors ended at tick 39232 with one tick peak gap. Peak page deficits were 38.392 / 29.674 s and end deficits were 38.392 / 29.638 s, so the clock check failed. Both pages completed WebGPU frames with empty health error lists.

- [Coach standing](alpha-proofs-timed/wall-step.jpg) shows the red coach alongside the tan platform in both views. The crowd and player models obscure most of the step area.
- [First boarding attempt](alpha-proofs-timed/wall-attempt.jpg) shows the two blue players below the platform edge as the coach starts away.

The same command with `--warp-speed 1` saw the same types of train stand and the same step sides. Player 1 rode away on the coach roof and received **Request stop: Stack head 3** (tick 39248). Player 2 stayed on the track after the jump attempt (tick 39258). At those per-page samples, player 1 was at **(−64.45, 6.00, −1953.04)** and player 2 at **(−63.05, 3.92, −1954.58)** in world metres. The positions were sampled ten room ticks apart; the paired still was taken at tick 39258. This run used direct staging near the lip followed by repeated forward jumps aimed at the coach centre. The staged starts had slightly different heights (4.26 m and 4.33 m), and the intended player flatbed sits beside the dedicated rider coach. My judgment is that the roof/track split is more likely specific to the runner's coach-directed jump than evidence that players cannot board the regular flatbed. The slipping risk is visible, but normal boarding from the platform and the actual transfer still need a witness. That attempt left normal flatbed boarding and the homeward transfer open.

The queue was empty at launch and another bot joined during the 1× retry. Load 3.88 → 2.01, shared true. The sampled page clock deficits were 0.000 s on both pages at 1×. Peak world-clock deficits were 0.143 and 0.060 s with one tick peak gap. Both mirrors ended at tick 39262. The clock check passed and both WebGPU pages completed frames with empty health error lists.

[Real-speed boarding retry](alpha-proofs-timed/wall-retry.jpg) shows player 1 upright on the red coach roof with the stop prompt, and player 2 on the track with the train ahead.

### Follow-up at 1×

`BOOGLE_BOT_RANK=3 node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-wall-timed.ts wall --players 2 --warp-speed 1` on `lap-ride`, game tree `0a7cc39d`. The second browser joined after the first and both were staged on the marked west platform before the call. Slot 6 was the first homeward train with a rider coach observed after both players were in place. It stood around tick 39157. Player 1 read the two coach right-side steps at −90° at tick 39160; player 2 saw the same at 39167. The left steps stayed at 0°.

Both players walked from the platform mark to separate spots at the flatbed boarding edge and reached it grounded at tick 39190. Each used one forward hop. Player 1 registered aboard player flatbed `railway:train6-1` at 39194 and player 2 at 39195. The crowd bunched beside the coach and obscured parts of the steps. Both planned walks and hops cleared the crowd on the first approach. Each page showed both players standing on the flatbed with **Sit** as the train pulled out (paired capture at tick 39219).

Player 1 used the onboard **Request stop: Stack head 3**. Both pages still registered the players on the flatbed at the homeward stand (ticks 39533 and 39527). They stepped off by ordinary input onto the west platform and were grounded at ticks 39541 and 39540, respectively. The paired still at tick 39548 shows both ashore. This proves the homeward train-to-platform transfer at the first requested halt. The prebuilt seed and short boarding run leave a full circuit, an interchange to a second service, and a friend joining mid-ride unsampled.

Load 4.68 → 3.49 busy logical CPUs, shared true. Both pages and the server ran at 1.00×. Page-clock deficits were 0.000 s on both pages. Peak world-clock deficits were 0.110 and 0.102 s; both mirrors finished at tick 39552 with a peak gap of one tick. Both pages completed WebGPU frames and reported no health errors.

- [High Gorge stand](alpha-proofs-timed/wall-lap-steps.jpg) shows the open incline sign, crowd on the west platform and the red coach beside the empty flatbed in both views.
- [Flatbed departure](alpha-proofs-timed/wall-lap-departure.jpg) shows the green and purple players standing side by side on the flatbed, with the seated crowd visible through the coach windows.
- [Stack head 3](alpha-proofs-timed/wall-lap-stack-head.jpg) shows both players shoulder to shoulder on the platform, with part of the stopped train at the edge of the views.


## 3. Station 8 cart — passes

`node .look/late-timing.ts --real rim` on `sea-open`. The loaded cart departed at tick 2447. Both accepted depot counts were 24 at tick 2781. The 334 rule ticks give **33.4 s** from loaded departure to accepted delivery at 1×. The page used native 1×. The first run did not sample a clock pair (load 3.04 → 6.57, shared true). The instrumented repeat, `node .look/late-timing-clock.ts --real rim`, matched both ticks and took 33.398 s on the page, a −0.002 s deficit (load 4.14 → 1.15, shared true). Both runs completed WebGPU frames with no graphics errors. The earlier empty leg and the unload animation are outside the measured interval.

[Delivery still](alpha-proofs-timed/cart-delivered.png) shows rails on the left and the 24-log plaque beyond the foreground Station 8 board, which obscures much of the unloading area. The visible rail plaque still shows 0 during the unload animation.

## 4. Camp touchdown to first accepted log — passes

`node .look/timed-single.ts <desktop|portrait> <case> --real`, fresh room and browser context each time. The production opening bot walked and chopped. The probe polled every 25 ms for the fall director's down state and the first accepted log with the pending count clear. All six runtimes were native 1× and shared with the long bot. The clock column compares elapsed page time to accepted world-tick progression over the measured interval. A negative difference means the end tick was sampled ahead by part of a tick. The first desktop probe retained only the acceptance tick.

| View and run | Touchdown to log | Touchdown → accepted tick | Clock deficit | Load start → end |
| --- | ---: | ---: | ---: | ---: |
| Desktop 1, 1200 × 750 | 16.186 s | — → 325 | — | 3.27 → 3.63 |
| Desktop 2 | 16.325 s | 170 → 333 | +0.025 s | 3.82 → 3.97 |
| Desktop 3 | 16.412 s | 169 → 333 | +0.012 s | 2.27 → 2.95 |
| Portrait 1, 390 × 844 | 16.324 s | 168 → 331 | +0.024 s | 2.14 → 2.93 |
| Portrait 2 | 16.257 s | 167 → 330 | −0.043 s | 2.11 → 2.98 |
| Portrait 3 | 16.426 s | 169 → 333 | +0.026 s | 2.64 → 3.43 |

Median **16.325 s desktop** and **16.324 s portrait**. These are scripted walks and inputs on HOTBOX.

- [Desktop deposit](alpha-proofs-timed/camp-desktop.png) shows the player and two villagers at the red-pennant rack, with a log in flight and the Station 1 board at 2/24.
- [Portrait deposit](alpha-proofs-timed/camp-portrait.png) shows the player and one villager beside the rack, with the smaller Station 1 board at 2/24 behind them.

## 5. Camp arrival frame times and stutter — still open

`node .look/proof-bound.mjs timed-stutter .look/timed-single.ts stutter --real`. This is one exclusive run containing a fresh 1200 × 750 fall and the reload of that same page. The frame sampler is ready in the ignored runner. It records rAF intervals through the fresh fall and 10 s after touchdown, then through a natural reload's arrival and 10 s after the return settles. The exclusive capture was deferred when the long playthrough started. There are no frame counts, worst-frame values or capture loads for this item. Step 7's per-area HOTBOX captures are also outstanding. The repository's hardware capture entry point is `npm.cmd run perf -- --hardware --seconds 5 --view <area-view>`; the full area/seed list has yet to be selected.

## 6. Home Roundhouse Install — passes

`node .look/timed-single.ts garage --real` used the existing garage rollout input sequence with timestamps, at 1200 × 750 on `cradle-fitted`. The Install hold began at tick 5028, the accepted upgrade appeared at 5041, the rollout began at 5091, the loaded turn completed at 5188, and the wagon was clear of the table on line 2 at 5230. The accepted ready tick was 5231. Hold to visible rollout finish took **20.21 s** on the page, or 202 rule ticks (20.2 s). The loaded turn carried the wagon without reversing. Load 2.03 → 2.90, shared true. Over the health-and-action sample, the world advanced 27.50 s against 27.54 s on the page, a 0.041 s deficit. WebGPU completed frames with no graphics errors.

[Rollout still](alpha-proofs-timed/home-rollout.png) shows the player beside the clear turntable and the red engine and cars on the track under the crane.

## 7. Home moving Line 1 train reload — defect

`node .look/timed-single.ts reload --real` and `node .look/timed-single.ts reload reload-2 --real`. The `gorge-reached` fixture provided a previous grounded save. The harness staged the player above the Line 1 passenger flatbed, then verified the player stayed standing and the moving deck carried them more than 3 m before reload. The saved ride named `line1:0` (Village) on both attempts, though Camp was nearer at departure.

Both returns landed standing at **(929.85, 19.47, 3.75)** on the Village platform. Both saved grounded poses were **(−84.319, 3.900, −1980.309)** at **0.512 rad**. The second saved ride sighting was **(1006.273, 30.999, −149.042)** with destination `line1:0`. The restored yaw was 0.51 rad after rounding. The yaw was 1.67 rad from the works board bearing and 0.16 rad from the track bearing. The repeat measured the board anchor just 4 mm horizontally from the player's centre. The still shows the player's model overlapping the board. The staged grounded pose established the save and the staging drop put the player aboard. The moving ride was recorded and restored by the usual pagehide and reload path. Both runs selected the same platform point, virtually centred on the board. My judgment is that the placement and saved-yaw fallback are reproducible player-facing problems with this destination, independently of the initial boarding staging. Placement settled at 9.136 s and 8.477 s after reload, before the loading cover lifted at 12.963 s and 11.564 s, respectively. The first uncovered positions already matched the final position, with zero movement during 85 and 103 uncovered samples. The separate late fade path did not appear. Its timing remains open. The natural-reload command is `node .look/timed-single.ts reload reload-2 --real`; reproducing a return after the cover deadline will require a controlled delay to the arrival.

| Attempt | Load start → end | Shared | Clock check |
| --- | ---: | --- | --- |
| 1 | 2.52 → 3.92 | true | Probe exited on facing before collecting a clock pair |
| 2 | 2.72 → 2.76 | true | 0.005 s deficit at 1× after reload (ticks 17300 → 17401), no graphics errors |

[Return still](alpha-proofs-timed/home-return.png) shows the pink player partly behind the works board on the red-roof platform, with the train on the far track.

Not tested on a device.
