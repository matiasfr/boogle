# Two-player proofs on Music Man

## Steam card and fresh two-player Q6 · Music Man · 2026-11-29

Both proofs started from clean `origin/main` at `f4bd520d614e6ced26750bcb42b595151d424385`, using Node 26.13.0 and Chromium WebGPU on Metal.

### Fresh route through Q6

```sh
BOOGLE_BOT_CONCURRENCY=1 BOOGLE_BOT_MAX_LOAD=6 caffeinate -dimsu npm run playthrough -- --players 2 --to Q6 --warp-speed 2 --long --name quiet-mac-q6
```

**PASS, under load at finish.** The verdict recorded 763.050 wall s and an additional 663.837 s in queue. The 2× clock sample covered 748.70 wall s and 1497.40 game s. Both bots reached “Q6 laid” at tick 15041 and finished at tick 15073. Their railway hashes matched across all 1,799 shared server-step samples. No bot `NEVER:` marks, harness errors or graphics errors. Both end stills show the Q6 completion mark.

| Mark | Observed |
| --- | --- |
| Q1 laid | Leader tick 6121 |
| Q4 laid | Both tick 9389 |
| Sea-jamb and sea gate | Leader cleared `hook: sea-jamb` at 953.3 game s and reached the sea gate at tick 9632 |
| Far Head | Leader tick 11366 |
| Boiler, then TRAINS | Leader ticks 12373 and 12961 |
| Friend put away the boiler card | Follower at 1294.5 game s |

The exclusive run started at load 4.42 and finished at 7.45. Interim one-minute load samples reached 8.78. Both world clocks achieved 2.00× with peak deficits of 0.083 and 0.000 game s against the server. The browser clocks reported transient peak deficits of 7.774 and 1.752 game s at ticks 7231 and 2410, then recovered. The surrounding samples at ticks 9620 and 9640 showed at most 0.003 game s of positive browser-clock deficit around the sea gate. Largest peer tick gap was 3. Server peak clock deficit was 0.003 game s.

The Windows “picked nothing, too far, 26.0 m” miss from #2247 did not reproduce on this build at 2×. This establishes route completion and peer agreement on the Mac. The cause of the earlier failure remains open because the build, platform and warp rate differed. The load and transient drift preclude a timing or feel claim.

### Friend's Steam card

Two live players at 1× from the `boiler-camp` seed, using `dev/look/evals/railway-boiler-fit.ts`. The eval stages the fitter near the boiler and drives the usual take and fit interactions. These are the friend's views. Desktop was captured at 1200 × 820. Touch was emulated at 390 × 844, and the portrait exports are scaled proportionally to a 1200 px long edge.

| View | Inspected still |
| --- | --- |
| Desktop, normal | “You got steam!”, “Trains run both lines.” and the E hint fit below Buddy with no HUD overlap. [Still](cutscenes/steam-friend-desktop-normal.png) |
| Desktop, reduced | Both lines fit below Buddy with no HUD overlap. The still precedes the dismiss hint. [Still](cutscenes/steam-friend-desktop-reduced.png) |
| Phone, normal | The caption covers Buddy's torso, with both lines, eyes and boiler visible. It clears Ping, Grab, Glide, Hook and Jump. [Still](cutscenes/steam-friend-phone-normal.png) |
| Phone, reduced | The caption and dismiss chevron fit above the touch controls. The caption covers most of Buddy's torso and sits just below the eyes. The boiler remains visible. [Still](cutscenes/steam-friend-phone-reduced.png) |

The desktop normal-motion trace recorded one forge turn and 6.98 s of boiler camera before the friend's card held input. The eval recorded one forge cue per page, at 4.51 s for the friend and 4.50 s for the fitter. With reduced motion, the eval saw no boiler camera or preceding boiler flourish and reported the friend's card 3.17 s after the trains edge on desktop and 3.12 s on the phone. Those are browser trace readings from the capture runs. Audible output, real-time motion quality and dismissal by physical touch remain unverified.

The first normal-motion phone attempt failed when the fitter's Steam card appeared with the boiler camera still active. Both pages tracked 1× with peak world-clock deficits of 0.083 and 0.275 game s. The normal-motion phone retake produced readable framing, but both page clocks and tick readouts reset mid-run before recovering to tick 3467. Use that still for layout only. Two normal desktop attempts and one reduced-motion phone retake were interrupted by Chromium loopback errors during clamshell sleep transitions despite `caffeinate`. The later captures had no page, console or graphics errors.

Not tested on a device.

## Friend reward card on touch — 2026-11-29

Two WebGPU Chromium players on Windows, with touch emulated at 390 × 844. The finder woke the track layer. The friend received one multi-axe card, with its prompt above Ping, Grab and Jump. The still shows a touch held on Grab. Zero pointer-down events reached the button, and lifting the finger dismissed the card. Not tested on a device. [Friend holding Grab](friend-card-grab.png)

The original runs used origin/main at `db4b30888`. The occupied first-fall retakes used `31802cc5d`. The runs use two independent Chromium profiles, WebGPU via Metal, and the local room host. Each capture logs the world tick immediately before and after the screenshot RPC. Both pages run at 1×. No device was tested.

## Camp guest gift

`BOOGLE_BOT_MAX_LOAD=6 timeout 900 node dev/look/owed-proofs/run.ts camp camp-guest`

[Two-player sheet](../../plans/lane-b-next-halts/camp-guest-two-player.jpg). Page 1 is Friend, page 2 is Guest. The harness staged the approach, used the Camp bin's normal pickup and gift interactions, then moved the cameras to the platform and hall.

- **1903–1904, gift.** Both pages show Guest beside the log bin with the transfer in progress and a count of 8 on the bin marker. Both had accepted 8 queued, 0 aboard and named Guest as donor.
- **1906–1907, platform.** The camera is aimed at the authored Camp works panel. Neither page draws the platform display while the gift is queued. Both pages already have the same eight-queued works rows. The halt-view gate ties the platform and its display to trains running. The missing display remains a finding in this seed.
- **2127–2128, hall.** Both pages visibly agree on “Thanks · Guest” and “On the way · 0 queued   8 aboard.” The upper rows are cropped. The log bill remained 0/24 in both pages' board data.

The harness clock passed. The server and both pages achieved 1.00×, with worst world-clock deficits of 0.066 and 0.129 game s. Both pages rendered, reported no graphics or page errors, and ended on tick 2138. The exclusive slot started at load 5.69 and the sampled load was 6.99–7.78 during capture, including the browser work. No other harness overlapped. A preliminary capture failed at a camera probe and was replaced by this run. Delivery at the works and first-fall timing were outside this capture.

## Camp guest gift through delivery · 2026-11-29

One `camp-guest` room on Music Man, with Friend on the left and Guest on the right of each desktop pair. Guest lifted the eight logs and reacquired the bin's “Give to works” prompt. The harness pressed it at tick 1902 while the seed's stocking cart was on its home leg, before the next pickup. The server and both Chromium WebGPU pages achieved 1.00×. The exclusive slot started at load 5.88 after 330 s in queue. The final load was 7.46 and both pages completed about 60 frames/s in the final sample. Peak world-clock deficits were 0.096 s for Friend and 0.113 s for Guest. The harness passed with no graphics or page errors.

| Check | Friend | Guest |
| --- | --- | --- |
| Queued, ticks 1903–1904 | “On the way” / “8 logs queued.” Read 8 queued, 0 aboard and logs 0/24. | Same text and counts in the first pair. [Queued pair](camp-gift-queued-first.png) |
| Aboard, ticks 2129–2137 | Rack sign gone. Hall showed 0 queued and 8 aboard. Read Q2 pin 1 and logs 0/24. | Same rack, hall and bill readout. [Rack cleared](camp-gift-rack-cleared.png) · [Hall aboard](camp-gift-aboard.png) |
| Delivered, ticks 2482–2483 | Cart in DROP with pin cleared. Read 8 delivered, logs 8/24, 0 queued and 0 aboard. Hall showed “Thanks · Guest” and removed the cargo row. | Same readings, Thanks and cargo-row removal. The still cuts through the count on both pages. [Hall after delivery](camp-gift-delivered.png) |
| Guest at 390 × 844, ticks 1908–1909 | Stayed at 600 × 390 and read 8 queued, 0 aboard. | “8 logs queued” fits. “On the way” clips at both viewport edges. The sign covers Friend's head. The matched view after pickup shows Friend's face. [Guest portrait pair, queued left](camp-gift-390.png) |

- **P2 fixed.** The portrait face shrinks and lifts. From the same giving camera at 390 × 844, both lines fit with about 45 px on either side of the board and 50 px above Friend’s head. Its top edge overlaps the bottom of the name tag. [Before and after](camp-sign-phone.png). The [desktop platform view](camp-sign-platform.png) shows the full-size heading and count, with logs passing across the lower line during the gift. Two pages at 2× warp for framing only. The landing was not separately captured.
- **P3 proof gap.** The hall framing crops the bill in the clock-passing run. Delivery and zero cargo are backed by both page readouts, and the hall still shows the persistent Thanks and the missing cargo row. The painted 8/24 remains unverified in a readable still. The short wait after pickup bounds the observed clear to the sampled interval. The exact first painted frame on each page and the cause of the earlier Windows mismatch remain unverified. Friend's sign was present in the first Mac pair.

All three attempts used Node 26.13.0 and the same bounded invocation, with the runner at the revisions below.

```sh
. "$HOME/.nvm/nvm.sh" && nvm use
BOOGLE_BOT_MAX_LOAD=6 caffeinate -dimsu timeout 900 node dev/look/owed-proofs/run.ts camp camp-guest --single-attempt
```

1. `bf423c0a7` passed the clock. Guest lifted 8 logs, then the bin prompt was absent at the attempted press. The attempt ended before a gift.
2. `0b3868efb` passed the clock and produced the five inspected 1200 px stills above. The delivery count was cut off by the hall camera.
3. `24f2cc5ea` retook the sequence with the camera aimed at the full hall board. Both pages lost their live world tick after the aboard pair and before delivery. The harness clock failed and the retake was excluded.

Not tested on a device.

## Ring Island Ring-Toss

`BOOGLE_BOT_MAX_LOAD=6 timeout 900 node dev/look/owed-proofs/run.ts ring`

[Two-player sheet](../../plans/lane-c-part14/ring-toss-friend-landing.jpg). Player 1 throws and player 2 observes. The harness built the pavilion using accepted seed actions, staged the players at the terrace and aimed a quick toss through the game's launch code.

- **18005–18007, held.** The ring hovers above and beside the thrower's rendered hand on page 1. The remote mesh reports the same held position to its centimetre precision on page 2, where the pavilion edge and carried prop partially cover it. The mesh matches the thrower's nominal hand anchor even though the rendered hand is elsewhere.
- **18017–18018, landing.** Both pages show the ring around scoring post 0. Page 2's screenshot was taken 56–139 ms after its ringer cue. One pale dust puff is visible at the post on page 2, distinct from the cyan player effects. The page logged one ringer cue and one 880 Hz triangle oscillator start with its audio context running. This establishes one clank scheduled on the friend's page. Individual dust particles were not counted.
- **18032, rest.** Both pages still show the ring on the same post. Mesh centres agree to 0.003 m at approximately (1394.26, 11.00, −859.79) m. The landing dust has cleared.

The 1× harness clock passed with world-clock deficits of 0.061 and 0.117 game s and no capture health errors. Exclusive slot start load was 5.90. Load during capture was 8.81, including the browser work, with no overlapping harness. These are views and clock checks. Speaker output and display cadence were unmeasured.

## Two players at one landing spot

[Three two-page strips](natural-arrival-two-player.jpg). Friend is page 1 on the left and Guest is page 2 on the right. Rows target arrival, 0.5 s, 1.5 s and 5 s. The labels mark screenshot request times. The tick ranges below bracket both screenshot calls. Physics poses were sampled between captures for displacement. Both pages recorded zero movement input in the measured windows.

| Route | Command | Clock check |
| --- | --- | --- |
| First fall onto an occupied footprint | `BOOGLE_BOT_MAX_LOAD=6 timeout 400 node dev/look/owed-proofs/run.ts stacked fall-on` | Three passes. Both pages held 1× and ended on tick 246 in each run. |
| Camp reload onto an occupied save | `BOOGLE_BOT_MAX_LOAD=6 timeout 400 node dev/look/owed-proofs/run.ts stacked reload` | Pass at the final sample. The reload reset page 2's performance clock. The world-tick guard warned at a 15.665 game s deficit during the transition. Both pages finished on tick 264. |
| Fall-through respawn beside an occupied spawn | `BOOGLE_BOT_MAX_LOAD=6 timeout 400 node dev/look/owed-proofs/run.ts stacked respawn` | Pass. Peak world-clock deficits were 0.010 and 0.029 game s. Both pages ended on tick 226. |

**First fall.** Friend waited at the footprint after Guest's opening cart committed. Guest landed through the normal first fall. Before the fix, the original run threw Friend 29.27 m horizontally at peak and 9.59 m up. In the instrumented repeat, the friend's proxy for Guest chased the falling pose at about 20 m/s downward. Neither body teleported near impact. The proxy remained solid below the 30 m/s relocation threshold. Step 547 gave Friend its first horizontal velocity, and step 548 raised it to (+27.77, −36.27) m/s in x/z. Replaying the earlier no-shove trial's archived poses on a flat floor reproduced the difference: the proxy chased larger increments at 39.4 and 45.0 m/s, tripping the relocation mask as it entered the body. The archived run had frame samples; its original contact masks were not recorded.

The fixed build checks how far the proxy descends across eight physics steps. A descent of one body height (1.70 m) within that interval renews the occupied-landing protection. Three consecutive runs placed both local bodies at the same x/z. In each run, Friend's peak displacement from touchdown through 5 s was 0.000 m in all axes. Guest moved 0.000 m horizontally and settled 0.006 m vertically. Both players had zero movement input. All three clock checks passed.

The sheet uses run 2. At ticks **184–185**, Guest is still descending above Friend on page 1 while the local landing is already visible between the title pieces on page 2. At **189–190**, the two overlap and landing dust partly covers page 2. At **199–200**, both pages show Guest down beside Friend's feet. At **234–235**, Guest is upright on the shared footprint and the act title appears on page 2.

**Reload.** Guest reloaded the same browser profile after Friend took the saved spot. Pose samples briefly showed the same x/z under the loading cover, Guest 0.40 m above Friend. Guest then chose an offset 1.40 m away. In the four rows (ticks **202–205**, **207–209**, **216–221**, **252–254**), the players remain side by side from the first visible arrival. Friend moved **0.00 m** after placement. Guest moved **0.00 m** horizontally and settled **0.001 m** vertically after the visible arrival. The first row is the settled landing. No still shows the covered candidate.

**Respawn.** The first staging attempt was intercepted by the terrain net and stayed on its original footprint. For the retained run, the harness staged Guest at y = −26 m just after the terrain net. The game's ordinary fall-through handler then chose a free placement 1.40 m from Friend. At **164–167** page 1 still shows the arriving player on the approach side of Friend while page 2 shows the new position. At **168–171**, **178–182** and **213–215** both show the same clear landing. Friend moved **0.00 m**. Guest moved **0.028 m** horizontally and dropped **0.750 m** by 5 s, with **0.785 m** maximum vertical excursion from the raised spawn. A naturally reached below-world trigger remains unseen.

The first-fall retakes acquired the exclusive slot at loads 2.65, 5.06 and 5.83. The retained reload and respawn runs started at 4.88 and 4.07. The offsets identify screenshot requests and local pose samples. Display cadence and game performance were unmeasured.

## Real-speed route looks

The retained route batch ran on `bb4b1026d` plus the harness changes. It acquired one exclusive slot at one-minute
load **5.78**, with no load-gate override. Cases opened serially in fresh local rooms with two independent Chromium
profiles and Metal WebGPU. The harness sets the server and pages to 1×. The preload accelerates the seed driver's
offline preparation by skipping its read-only ECS audit. The live host validates the prepared saves and runs the
usual rules. The per-row loads below include the browser work.

`BOOGLE_BOT_MAX_LOAD=6 timeout 2700 node --import ./test/helpers/rail-no-audit.ts dev/look/owed-proofs/run.ts route`

### Port Quay platform to High Port

[Two-player sheet](port-quay-walk.jpg). `walk quay` selects this case on its own. The `port-reached` start puts Friend
on the outward platform. Page 1 uses Friend's follow camera. Page 2 uses a side view centered on Friend, with Guest
standing at the start. Guest's nearby frame prompt stays on that page as its camera moves. Friend used keyboard
movement with scripted camera steering and stopped for each still. Both placements finished before the walk began.

| World ticks | Views | Load |
| --- | --- | ---: |
| 26009–26010 | Friend stands on the outward platform at 3.90 m. Guest sees Friend beside the High Gorge works board. | 16.35 |
| 26034–26035 | Friend reaches the planks at 3.35 m. Guest sees the crossing laid across the formation. | 16.35 |
| 26061–26062 | Friend stands at the far end at 3.35 m. Guest sees the apron between Friend and the ramp. | 17.36 |
| 26099 | Friend faces up the ramp from its foot at 3.02 m. Guest sees Friend on the approach. | 17.36 |
| 26285 | Friend crests at 55.00 m. Guest sees the ramp meet the green top between the sandstone edges. | 18.89 |
| 26307–26308 | Friend stands on the open top at 55.00 m. Guest sees Friend inland of the cliff edge. | 19.06 |

**P2 fixed.** Friend walked every leg with zero jumps. After the stills, Friend was placed at three old standing
positions. The mid-ramp, former rim and inland top positions grounded at 29.07, 53.92 and 55.00 m respectively.
Friend walked onward from each. The run used the port-reached seed before the Wall rails are laid.

The 1× clock passed and both pages ended at tick 26479. Both WebGPU pages advanced without graphics or page errors.
The slot stayed exclusive and started under load (21.76 after the load gate timed out). These views verify footing;
they do not establish travel time or rendering performance.

### Canopy White Wall outward platform ramp

[Two-player sheet](canopy-wall-ramp.jpg). `walk canopy` selects this case on its own. The `wall-closed` seed mounts the
White Wall halt. Friend starts on the isle floor and follows the outward ramp's centerline with keyboard movement.
Guest stands at the foot and provides a side view.

| World ticks | Views | Load |
| --- | --- | ---: |
| 33515–33518 | Friend faces the ramp from the isle floor at 12.00 m. Both views show the platform above the ramp. | 10.30 |
| 33528–33529 | Friend is on the slope at 13.09 m. Guest's view shows Friend partway up the run. | 10.30 |
| 33541–33542 | Friend is on the 13.90 m deck. Guest's reverse angle shows Friend clear of the slope. | 10.30 |

The ramp worked on this line without a jump, snag, slide back down, or turnback. The
[leftover](../../agents/orchestrator-leftovers.md) was correct that the 2 m flood had left this walk unproven.
The homeward platform, bay halt ramps and inter-station walk were outside this capture.

The case opened at load 7.04 within the batch's exclusive slot. The server and both pages achieved 1.00×, with peak
world-clock deficits of 0.040 and 0.220 game s. Both ended at tick 33552 with frame counters advancing and no graphics
or page errors.

### Boarding at the Port Quay departure deadline

[Two-player sheet](port-quay-deadline-boarding.jpg). The boarding and clearance retakes and the Notch retake used the
command below and acquired their exclusive slot at load **5.68**. `train board` selects this case on its own.
The first batch's train cases stopped at a harness bug that selected the car from a different inspection result.
The retake selects the train by its slot in a single inspection.

`BOOGLE_BOT_MAX_LOAD=6 timeout 1800 node --import ./test/helpers/rail-no-audit.ts dev/look/owed-proofs/run.ts route-trains`

The `train-port-quay` seed stages the normal approach from `port-reached`. The train stood at tick **26854**.
Friend started at the edge of the platform and pressed forward and jump at **26895**, nine ticks before the
base dwell expired. Guest stayed on the platform.

| World ticks | Views | Load |
| --- | --- | ---: |
| 26860–26861 | Both pages show the train standing, its cab doors closed, and the nearby “Take logs” prompt. Guest's view includes the route board with West landing, Saltpan Halt and Port Quay. | 7.00 |
| 26901–26902 | Friend is carried on the open player flatbed and sees “Request stop: Saltpan Halt,” above the kit board that partly covers the avatar. Guest sees Friend above the flatbed beside the cab and still sees “Take logs.” | 6.76 |
| 26909–26910 | Both pages show the departing consist. Friend is still riding and sees “Sit.” Guest still sees the platform prompt. Both door angles remained at 0°. | 6.76 |

The train departed at **26904**, exactly 50 ticks after arrival. This matches the
[standing and departure checks](../../../src/sim/railway-trains.ts) and the spacing caveats in
[Current rules](../../decisions-rail.md#current-rules). Boarding is physical here. The flatbed is open and the
[engine cab doors](../../../src/entities/railway/train-view.ts) stay closed by design. We did not operate the lever,
sit, or test another carriage. The bot's separate 800 ms carried criterion is in its
[route controller](../../../dev/look/bots/railway-legs.ts).

The 1× clock passed. The server and both pages achieved 1.00×, with peak world-clock deficits of 0.007 and 0.237
game s. Both ended at tick 26920, with frame counters advancing, no graphics or page errors, and no harness overlap.

### Port Quay departure with a player on the track

[Two-player sheet](port-quay-occupied-track.jpg). This was the second case in `route-trains`. `train clearance` selects
it on its own. The same approach and train stood at tick **26854**. Friend was staged on the departing rail,
2.5 m beyond the last car's center, and gave no movement input. Guest remained beside the rack.

| World ticks | Views | Load |
| --- | --- | ---: |
| 26860–26863 | Friend stands between the rails and sees the route board beside the car. There is no interaction prompt on Friend's page. Guest sees the cab and “Take logs.” | 6.61 |
| 26895–26898 | Friend is still at the same position in the path of the train. The cab doors remain closed on both pages. The hold lamp is off. | 6.48 |
| 26910–26914 | The train is moving homeward on both pages. Friend is pushed along the rail, about 1.32 m from the staged position by the after-still read on page 1, and is still off the car. Guest sees it start past the route board. | 6.48 |

The accepted row was running at the first departure still. Its stamped 26910 was a replan. A separate Node replay of
the same seed advanced the unoccupied train from standing to running at **26904** and reset the running leg at
**26910** with nonzero starting speed. The rendered occupied run was already 0.73 m along its departure at the
26910 read, consistent with the same release. The [live departure rule](../../../src/sim/railway-trains.ts)
checks dwell, wake, spacing and the rail block ahead. It has no player-occupancy timeout. The
[Canopy route bot](../../../dev/look/bots/railway-legs.ts) has a timeout for its own wait on a train clearing a
platform. That timeout and a longer follow-up of the physical push were outside this capture.

The case opened at load 6.76 inside the exclusive slot. The server and both pages achieved 1.00×, with peak
world-clock deficits of 0.055 and 0.187 game s. The last reads were ticks 26925 and 26924. Both pages advanced
completed frames without graphics or page errors.

### Lantern Notch arrival and platform sightline

[Two-player sheet](lantern-notch-arrival.jpg). This was the last case in `route-trains`. `train notch` selects it
on its own. `train-lantern-notch` stages the ordinary outward approach on `notch-reached` with the lantern still
available. Friend was placed once on the moving player car with its initial velocity and was carried through all
retained shots. Page 1 uses the follow camera. Guest stays on the platform. Page 2 samples the other track's
sightline with a camera 2.5 m above rail height, then switches to a standing-height platform view beside the
landward end. The other-rail camera is a sightline check. Normal arrivals use the outward track. The homeward leg
leaves over the crossover after the stand.

| World ticks | Views | Load |
| --- | --- | ---: |
| 35819–35823 | About 79 m out at the start of the first capture. The cab and left pier fill the center of Friend's view. The other rail has a clear view of the opening, with the reticle on the pier and the lantern itself hidden. | 8.67 |
| 35827–35832 | About 61 m out. Neither view shows the yellow lamp. The right view shows the crossover leading toward the near pier. | 8.67 |
| 35837–35845 | About 39 m out. Friend sees Guest at the halt beyond the cab. The other rail still looks into the near pier at the lantern's bearing. | 8.67 |
| 35853–35859 | About 17 m out. The platform board comes into view on Friend's page. The lamp remains behind the pier in the other-rail view. | 8.67 |
| 35868–35874 | About 4.5 m out. Guest is alongside the car on page 1. The right view shows sparkles in the opening, with the lamp body still hidden. | 9.26 |
| 35886–35891 | The train stood at tick 35885. Friend sees “Request stop: Canopy Town” and the cab still in front. The lamp first appears in the sampled clear platform sightline at eye (−1584.20, 9.50, −979.35) m, just past the near pier's right edge. | 9.26 |

**P3.** This confirms the [leftover's occlusion](../../agents/orchestrator-leftovers.md) at the sampled near-pier
sightlines. The lamp itself never came into view from the live outward rider or the other rail's sampled viewpoint.
The yellow cap and post were visible from the forward part of the platform. The full walk to the lantern and the
first clear point along that walk, pickup, and a live arrival along the homeward rail were outside this capture.

The case opened at load 6.68 inside the same exclusive slot. The server and both pages achieved 1.00×, with peak
world-clock deficits of 0.062 and 0.082 game s. Both ended at tick 35902 with completed frames advancing and no
graphics or page errors. No other harness overlapped.

### High Gorge four-rider arrival

[Two-player sheet](high-gorge-rider-shuffle.jpg). `shuffle` selects this case on its own. The `gorge-reached` seed
advanced by the usual host rules to 300 ticks before an outward train carrying exactly four riders reached High Gorge.
Page 1 looks along the platform from the engine end. Page 2 looks across from the other end of the platform.

| World ticks | Views | Load |
| --- | --- | ---: |
| 18952–18956 | Both pages frame the occupied coach and two riders waiting on the platform. Both replicas read four aboard. | 9.24 |
| 18963–18967 | The train has stood since 18961. Both replicas now show two riders aboard. The two waiters have disappeared from their platform spots. | 9.24 |
| 18972–18975 | Figures are moving inside the near end of the coach in both views. | 9.24 |
| 18980–18983 | Both views show the blue- and red-hatted pair coming out at the near end, close together. | 9.24 |
| 18990–18993 | The pair walk away side by side. The larger view on page 2 shows that they are out on the platform. | 9.24 |

**P3.** The capture starts with four riders aboard and shows two visible exits. The
[arrival and boarding rules](../../../src/sim/railway-sys-trade.ts) discharge the arriving riders and immediately
board the waiting riders. The [view](../../../src/place/folk.ts) animates the net count difference. A separate replay of the seed records four alighting at tick 18961 and two aboard
after the stand. The two waiting avatars disappear from the platform at the stand. A four-person visible exit through an empty platform and the leftover's
exact head-clearance claim were outside this capture. The frames show the two visible riders close together and
cannot resolve their closest approach or display cadence.

The case opened at load 11.75 under the same exclusive slot. Both pages and the server achieved 1.00×. The
world-clock deficits peaked at 0.040 and 0.116 game s. Both pages ended at tick 19004, with completed frames advancing
and no graphics or page errors.

## High Gorge empty-platform doorway clearance · 2026-11-29

**Unproven.** The Music Man job used origin/main `cd8477c4b` and the `gorge-reached` seed. The harness advanced the seed with ordinary host rules at one tick per step and looked for an outward High Gorge arrival with four riders and zero waiters. It first looked for a save 300 ticks ahead of arrival and then checked the approach and final running tick across three train cycles. Rider and queue state came from the host’s normal queries.

| Attempt | Host result one tick before arrival |
| --- | --- |
| Cycle 1 | Arrival 18961 had four riders, one waiter 300 ticks out and two waiters one tick out. Arrival 17388 had an empty platform and two riders. |
| Cycle 2 | Arrival 25240 had an empty platform and two riders. The largest outward load was three, at arrivals 23205 and 24599. |
| Cycle 3 | Arrival 28879 had an empty platform and two riders. The largest outward load was three, at arrivals 27409 and 30161. |

Both pages remained unopened because seed preparation found no eligible arrival. There are no new exit counts or stills from either page. Figure overlap, wall penetration, footing and agreement across pages remain unverified. The earlier **P3** still stands for the occupied-platform case: the two immediate boardings cancel two exits in the view’s count delta. This replay adds no new player-visible finding.

Ran the following command twice in sequence, first with the 300-tick filter and then with the final-tick scan. The exclusive slot opened at loads 14.72 and 28.12. No capture or live clock check ran.

`caffeinate -dimsu timeout 700 node --import ./test/helpers/rail-no-audit.ts dev/look/owed-proofs/run.ts shuffle empty`

## Crossing’s rare visitor · 2026-11-29

Two independent Chromium WebGPU pages shared one room on Music Man. Friend is left and Guest is right. The `gorge-reached` seed advanced through ordinary host rules to tick 19000. Both players were staged on line two’s crossing and the cameras looked down from outside the deck edge. The ray’s schedule began its first surface window at 19200 and its second at 21600. [First-pass pairs](crossing-visitor-first-pass.png)

The table records the ray mesh’s centre in world metres (x, y, z) and yaw in radians. Each position and heading comes from that page’s rendered-frame probe at the listed world tick. The paired screenshots were requested together and the tick ranges bracket both requests. The mover clock is fractional within a world tick.

| World tick (still range) | Friend position / yaw | Guest position / yaw | Distance |
| --- | --- | --- | ---: |
| 19250 (19250–19251) | (1388.190, 0.180, −570.924) / 0.176012 | (1388.199, 0.180, −570.874) / 0.175545 | 0.05161 m |
| 19330 (19330–19331) | (1389.764, 0.180, −557.647) / 0.061890 | (1389.764, 0.180, −557.645) / 0.061877 | 0.00159 m |
| 19420 (19420–19421) | (1389.765, 0.180, −542.374) / −0.061721 | (1389.766, 0.180, −542.392) / −0.061570 | 0.01848 m |
| 21804, Guest’s first sample after restaging (21804–21806) | (1389.903, 0.180, −545.105) / −0.039486 | (1389.903, 0.180, −545.094) / −0.039570 | 0.01035 m |

Both pages visibly showed the ray at all three first-pass checkpoints. The largest separation in those paired readings was **0.052 m**. Both showed the next pass at ticks 21747–21748, then Guest alone reloaded. Guest’s natural spawn was (1355.91, 25.47, −170.64) m. After the cover lifted, the harness put Guest back on the crossing. Its first uncovered ray sample there agreed with Friend to **0.010 m**. The fixed comparison camera missed the ray in both immediate reload stills because it was aimed behind the ray’s new position. The later water-level pair shows it on both pages at ticks 21810–21813, with “Welcome back, Guest” on the returning page. Across all logged same-integer-tick screenshot bounds, the largest difference was **0.207 m** immediately before that water-level capture, when the pages’ estimated mover clocks differed by about 1.22 ticks. The following bound was 0.008 m apart. [Water-level pair](crossing-visitor-water-level.png)

**P3 · Deck-edge visibility.** From water level the ray is visibly below the planks and in front of the pile line. Neither page shows a clear wing emerging through a pile in this sample. The side-on projection overlaps the piles behind it, so clearance over the full pass remains open. The documented deck-view occlusion is plausible from this geometry. No P1 or P2 reproduced at the sampled crossing positions. The unassisted first uncovered frame at the natural spawn, continuity through an in-place transport drop, reduced motion, audio, display cadence and performance remain unverified.

`caffeinate -dimsu timeout 900 node --import ./test/helpers/rail-no-audit.ts dev/look/owed-proofs/run.ts visitor final`

The retained run took the exclusive slot at load 9.51. First-pass capture loads were 12.05, 10.66 and 10.12. Before reload load was 2.79 and both later pairs were at 2.73. The final harness clock check passed, with the server and both pages’ world ticks advancing at 1.00× over the run. Guest’s page performance counter restarted at reload, causing a transient drift warning when its world tick was unavailable. Both pages ended at tick 21824. Both rendered WebGPU frames and reported zero graphics errors. These observations establish the sampled positions and views.

Three preliminary runs used the same command, the first two without `final` and the third with `return`. The first was interrupted before its clock verdict. The second passed its final clock check but its reload probe timed out. The third passed its clock check but the probe failed while reading the spawn vector. The stills above are from the completed run.

Not tested on a device.

### High Gorge occupied-platform exchange · 2026-11-29

[Two-player capture](high-gorge-doorway-clearance.jpg). At tick 18963 both clients showed four active exiting figures (seats 0–3) and two boarding figures (seats 0–1) after the arrival at 18961. In the final right-hand frame the red rider is on the step, the purple rider has reached the deck and the orange rider is farther along it. The capture ends during the exchange. Across the four tested Gorge layouts, the minimum separation between the first four visible exit paths was 0.60 m.

[Starting flow and guide framing on HOTBOX](2026-11-29-starting-flow-and-guides.md)

[Home's Round and Grant C8 on HOTBOX](2026-11-29-home-round-and-grant-c8.md)

- [Crossing ray from the west deck edge, reduced motion and reconnect · HOTBOX · 2026-11-30](2026-11-30-crossing-ray.md)

| HOTBOX proof report | Outcome |
| --- | --- |
| [Friend glider, Canopy walks and real-speed reloads · 2026-11-30](2026-11-30-friend-glider-and-canopy-proofs.md) | Both card layouts, four ramps and a station-to-station route passed. Gorge, swim and train landings were safe. Both train returns failed the facing check. |
