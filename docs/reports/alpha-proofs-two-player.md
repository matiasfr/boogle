# Alpha two-player proofs

The browser runs used HOTBOX, Node 26.13.0 and full Chromium, with independent profiles in one accepted local server save. They ran on `455effe2730b37c063fabba13d557ed9a3bc5757`, whose game tree matched `6c8d0f92dcb6698475a7dce744b151be7422d635` (world v99). The initial queue-blocked attempts were on `306a7e19f319087c7e37d8d2330811aabe658e02`. A staged position put a player near the relevant target. Inputs and room changes thereafter went through the game. Paired stills show player 1 on the left and player 2 on the right. Busy logical CPUs are the Windows load measure. Clock rates below are capture health diagnostics. No pace, feel or audio verdict was taken.

## 1. Crossing / Ring Island — passes

The earlier `ring-set-12` save gave a live wagon delivery that the `gap-footed` save had already supplied. Both clients read zero on the rack at tick 10408. The third load brought six footings. At ticks 11315–11316 both pages read six in the rack and six in the unloading animation, and both showed **Shoulder a footing**. Player 1 used two for the last two bents. Both replicas then read four remaining at tick 11400. Near the gold strut, both showed **Knock out the pawl** before player 1 pressed it, and both cleared the prompt at the sampled tick 11461. The rack action after staging back failed to appear, so this segment ended before the four weights and the rivet.

In the staged `gap-footed` run, player 1 put the last four on the jib. Both views sampled the leaf at 19.5° before the last weight, moving after the last weight, and flat before offering **Strike the rivet**. Player 1 used that prompt and both showed the joined bridge and the **Ring Island** announcement. Both recorded the accepted join at tick 11985, with zero on the rack and no work prompt remaining through tick 12081. The staged run was shared, with acquisition load 7.81. Both pages and the server achieved 2.00×, with peak page deficits 0.538 and 0.222 s and peak world deficits 0.050 s. Both final samples were tick 12084.

The earlier wagon segment was shared, with acquisition load 3.51. Both player clocks and the server achieved 2.00×, with peak player deficits 0.034 and 0.068 s and peak world deficits 0.050 s on each page. It finished at tick 11605 on both pages.

- [Wagon delivery](alpha-proofs-two-player/ring-wagon.jpg) shows large white footings obscuring much of player 1’s view during unloading, with **Shoulder a footing** visible in both views.
- [Leaf down at the rivet](alpha-proofs-two-player/ring-rivet.jpg) shows the flat orange leaf and **Strike the rivet** on both pages.
- [Ring joined](alpha-proofs-two-player/ring-joined.jpg) shows the shared **Ring Island** announcement and the gold effect at the joint.

Before that, the direct seeded bot stopped at **Request stop: to Railhead**, which differed from the driver's expected text. At load 4.59 (shared) it ended at tick 11771 on both pages, with the second page clock 7.978 s behind. A staged `gap-footed` attempt at load 8.98 (shared) ended at tick 12240 on both pages, with final clock deficits 5.689 and 12.192 s. Neither attempt counts as proof.

## 2. Quarry / Far Head reward cards — passes on the sampled viewports

The shared card and independent dismissal worked for all six kinds at 1200 × 750 and for the pack at 390 × 844. For the five pickups, player 1 pressed the available action, both room reads showed the claimed reward, and both pages showed its card. Player 1 dismissed first, leaving the second card visible. Player 2 then dismissed it and both released the reward input hold. No visible control was covered in the inspected desktop pairs. The portrait repeat used browser-trusted touchscreen taps at the down arrows on the two pages. The card rectangle was x 16–374, y 528–594 CSS px on both pages, above Ping, Grab and Jump. No measured button rectangle intersected it.

| Pickup | Save | Both cards / first dismissed / both dismissed (capture tick) | Shared | Load at acquisition |
| --- | --- | --- | --- | ---: |
| Proper axe | `forge-lit-last` | 1599 / 1606 / 1614 | yes | 4.82 |
| Pack frame | `q1-done` | 1726 / 1735 / 1741 | yes | 3.97 |
| Second jump | `q4-done` | 2244 / 2251 / 2259 | yes | 4.57 |
| Hook shot | `q3-done` | 2055 / 2064 / 2073 | yes | 7.76 |
| Glider | `q5-done` | 3439 / 3448 / 3455 | yes | 5.05 |
| Pack frame, 390 × 844 | `q1-done` | 1749 / 1757 / 1762 | yes | 7.26 |

The five pickup runs and the portrait repeat held 2× on both page clocks, a maximum sampled world-tick gap of one, and peak world deficits at most 0.067 s. The first desktop probe failed on its position formatter and player 2 ended 3.290 s behind. The first portrait probe captured both cards but tried to tap their decorative DOM arrow through the touch overlay. The follow-up sent a touchscreen event at the arrow’s actual coordinates and dismissed both.

For Steam on `boiler-camp`, player 2 carried and fitted the boiler by regular interactions. Both pages showed the engine cut at tick 3472 and **You got steam!** at tick 3543. Player 1’s dismissal left player 2’s card up at tick 3551, and player 2 then dismissed it. The run was shared, with acquisition load 4.33. Both pages ended at tick 3556, achieved 2.00×, and had peak clock deficits of 0.064 and 0.071 s and peak world deficits of 0 and 0.033 s. The stock driver’s first run ended before the fit with player 2’s clock 1.580 s behind (shared, load 11.77, final world tick 3346 on both). The first staged run captured the cut and passed its clocks (shared, load 3.75, final tick 3858 on both). Its card probe was case-sensitive and missed the lower-case title.

- [Steam cut](alpha-proofs-two-player/steam-cut.jpg) shows both cameras on the red engine with figures at the track.
- [Steam cards](alpha-proofs-two-player/steam-card.jpg) shows both cards under the raised boilers.
- [Desktop pack](alpha-proofs-two-player/pack-desktop.jpg) shows both cards and lit pack models by the forge.
- [Portrait pack](alpha-proofs-two-player/pack-portrait.jpg) shows both cards above Ping, Grab and Jump.
- [Hook shot](alpha-proofs-two-player/hook-card.jpg) shows both cards and a raised hook model on the cliff platform.
- [Second jump](alpha-proofs-two-player/jump-card.jpg) shows both cards and the purple reveal over the pickup.
- [Glider](alpha-proofs-two-player/glider-card.jpg) shows both cards on the summit with sea below.
- [Proper axe](alpha-proofs-two-player/axe-card.jpg) shows both cards at the porch edge. The staged avatars partially overlap.

## 3. Port Quay — needs a quiet machine

The `quay-garage` attempts both opened the post on both pages. The corrected run seated both players at the plot and player 2 held **Hold to build** on Harbour Foghorn House. Both raw reads recorded plot 64 bought at tick 30369 for 150 Boogles, with the strongbox going from 2720 to 2570 and the buy prompts clearing. Player 2 brought the North–south line to the quay, then fitted Quick. The raw pair read 12 steel before the install and 11 after, with **Quick boiler Installed** on both screens at tick 30602. Closing the garage returned both to **Look at the engine** at the post. Away from the post neither had a prompt.

The first attempt staged the buy at the wrong coordinates and ended with page clock deficits of 4.476 and 5.121 s. The corrected attempt ended 1.939 and 2.339 s behind at the requested 2×. The world-tick samples ended together at 30680 and 30646 respectively, with a one-tick peak gap in each run. Both were shared, with acquisition loads 4.31 and 3.95. The failed clock gate excludes these readings and stills from acceptance. On a quiet machine, rerun the corrected `quay` command from the log below.

## 4. White Wall — needs a quiet machine

Both profiles entered the `lap-ride` save with the lap already built. The second opened after the first, within startup. Both were staged at the High Gorge homeward platform. The first look timed out waiting for a standing coach with a lowered step. In the retry, player 1 pressed **Request stop: to Village** at the homeward lever and the request latched. The later reads showed the request clear, but the lowered-step predicate never passed on the two pages. The runs did not establish which side opened, a shared doorway boarding or a homeward transfer.

Both runs were shared, with acquisition loads 7.00 and 4.92. The first ended at tick 37340 on both pages, 46.368 and 42.725 s behind on page clocks. The retry ended at tick 38006 on both pages, 49.345 and 53.793 s behind. Both sampled world-tick gaps peaked at one tick. Neither clock run qualifies. Repeat the `wall` command on a quiet machine, observing the first actual homeward stand and boarding on both pages before following the transfer. The owner recipe below uses the same seeded approach.

## 5. Thanks card — passes

From `island-reached`, player 1 pressed **Ring in**. Both profiles showed “You made it all the way back. Thanks for playing!” at tick 37508. At tick 37531 the first **Close** had removed player 1’s card and player 2’s card still showed its **Close** button. Player 2 could close it. Both reloaded individually in their original profiles, returned to the **Arrived!** board and showed no replay at tick 37794. The Boogler’s wording was read as shown and left intact.

The real-speed run was shared, with acquisition load 1.71. Before reload, both pages finished at tick 37539 with a maximum sample gap of one tick and world clock deficits of at most 0.163 s. After reload they finished at tick 37797 with a maximum gap of one tick and world clock deficits of at most 0.035 s. Both renderers completed WebGPU frames with no captured errors.

- [Both cards](alpha-proofs-two-player/thanks-cards.jpg) shows both cards above the **Arrived!** board.
- [Player 1 closed](alpha-proofs-two-player/thanks-one-closed.jpg) shows the clear left view and **Close** still on the right.
- [Both reloaded](alpha-proofs-two-player/thanks-returned.jpg) shows both pages at the board with no cards and **Welcome back, Guest** on the right.

## 6. Home cargo and return — passes

At Home on `awake`, player 2 chopped next to the tree and took one log. Player 1 stayed facing the Station 1 board. At tick 358 both clients’ accepted account reads had one log on player 2’s back. Closing player 2’s actual browser page removed them from player 1’s room presence. Opening a new page in the same still-open browser profile restored the same identity, the one log and the same body position (963.969, 30.450, −149.592 m). The host stayed running. Both reads agreed on zero stock, zero delivered and zero allocation before and after the absence. The visible board on player 1’s page read **Station 1 logs 0/24** at both paired captures, ticks 358 and 492.

The real-speed run was shared, with acquisition load 7.03. Before the close the pages finished at tick 360 with a maximum sampled gap of two and world clock deficits of at most 0.179 s. After the reopen the pages finished at ticks 496 and 495 with a maximum sampled gap of one and world clock deficits of at most 0.106 s. Both rendered WebGPU frames with no captured errors.

- [Before closing](alpha-proofs-two-player/home-loaded.jpg) shows the Station 1 bill and player 2 near the trees with a log.
- [After reopening](alpha-proofs-two-player/home-returned.jpg) shows the same bill, log and tree position with **Welcome back, Guest**.

The separate host-restart check would be `node --import ./test/helpers/rail-no-audit.ts --test --test-name-pattern='an empty railway keeps' server/test/railway-buy-host.test.ts`. It checks host cargo and bills across process restart. A browser restart proof also needs the same private save volume and a return-position check after restarting its authority. [What the host check covers](alpha-room-keeps.md#host-proof)

## Commands and retained logs

The original setup used `git fetch origin`, `git switch -c codex/alpha-proofs-two-player origin/main` and `npm.cmd ci`, with the requested Node and GitHub CLI directories first on PATH. The initial seeded `playthrough` command was rejected before admission. Its direct-look replacement and the first thanks attempt timed out while queued behind the capacity-1 ticket. The commands below preserve their stage, viewport and clock settings. The follow-up commands used the existing seed-audit preload where shown, with the same seed rules and the ordinary server save. Full logs and the runners are in the worktree’s ignored `.look/` directory.

```powershell
& 'C:/Program Files/Git/usr/bin/timeout.exe' 380s node dev/look/playthrough.ts --players 2 --warp-speed 2 --from gap-footed --to ring-joined --wall 310 --name alpha-two-ring
& 'C:/Program Files/Git/usr/bin/timeout.exe' 280s node dev/look/look.ts --players 2 --warp-speed 2 --rail-seed gap-footed --query 'shot=play&railFrom=ring&railStop=ring-joined' --eval dev/look/evals/railway-ring-bot.ts --until window.__placeDone --hud --size 1200x750 --seconds 2 --frames 5 --wall 180 --name alpha-two-ring-direct
& 'C:/Program Files/Git/usr/bin/timeout.exe' 150s node .look/alpha-two.ts thanks --players 2 --real
& 'C:/Program Files/Git/usr/bin/timeout.exe' 2880s node .look/alpha-two-matrix.ts thanks --players 2 --real
& 'C:/Program Files/Git/usr/bin/timeout.exe' 2880s node --import ./test/helpers/rail-no-audit.ts dev/look/look.ts --players 2 --warp-speed 2 --rail-seed gap-footed --query 'shot=play&railFrom=ring&railStop=ring-joined' --eval dev/look/evals/railway-ring-bot.ts --until window.__placeDone --hud --size 1200x750 --seconds 2 --frames 5 --wall 180 --name alpha-two-ring-direct-retry
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix.ts ring --players 2 --warp-speed 2
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix.ts home --players 2 --real
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts dev/look/look.ts --players 2 --warp-speed 2 --rail-seed boiler-camp --query 'shot=play&fitterCardMs=15000' --eval dev/look/evals/railway-boiler-fit.ts --until window.__boilerShot --hud --size 1200x750 --seconds 12 --frames 12 --wall 240 --name alpha-two-steam
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix.ts pack --players 2 --warp-speed 2
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v2.ts pack --players 2 --warp-speed 2
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v2.ts quay --players 2 --warp-speed 2
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v2.ts pack --players 2 --warp-speed 2 --touch
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v3.ts quay --players 2 --warp-speed 2
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v3.ts wall --players 2 --warp-speed 2
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v3.ts pack --players 2 --warp-speed 2 --touch
foreach ($caseName in @('wagon','steam','hook','jump','glide','axe','wall')) {
  & 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v4.ts $caseName --players 2 --warp-speed 2
}
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v4.ts ring --players 2 --warp-speed 2
& 'C:/Program Files/Git/usr/bin/timeout.exe' 3000s node --import ./test/helpers/rail-no-audit.ts .look/alpha-two-matrix-v5.ts steam --players 2 --warp-speed 2
```

## Owner-session recipes

For two people, start the local game with `npm.cmd run dev`. Open the seed query once in player 1’s profile, then invite player 2 into that same room in a separate profile. Opening the seed query twice creates separate rooms.

- **Ring Island.** Use `?from=deck-laid` to watch the wagon’s last delivery and `?from=gap-footed` for the pawl, weights and rivet. Keep both views at the worksite for the prompt and rack read after each action.
- **Rewards.** At the forge, open the pack shelf from `?from=q1-done`. For Steam, fit the boiler at the saddle. In portrait, tap the down arrow on each page in turn. Listen for the cues in a device or owner session.
- **Port Quay.** From `?from=quay-garage`, have player 2 hold **Hold to build** at the first plot, tap the North–south line chip at the Roundhouse and hold **Install** on Quick. Compare both steel reads and prompts before and after.
- **White Wall.** With a friend in `?from=lap-ride`, take the homeward coach from High Gorge’s north platform. Try the same lowered step together, disembark and transfer toward Home.
- **Thanks card.** From `?from=island-reached`, press **Ring in** once. Press **Close** on one page and check the other. Close the second and reload each original profile.
- **Home.** From `?from=awake`, have the guest chop and wait on safe ground with a log. Close their page, let player 1 see them leave, then reopen the same room in the guest’s original profile. Compare the position, carried log and Station 1 bill.

Not tested on a device.
