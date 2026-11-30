# Alpha opening proofs

All game observations ran on `845271286abb6e2276a755796ce9005056d2d82d`, the fetched `origin/main` at setup, world v99. HOTBOX used Node 26.13.0 and Playwright's full Chromium. The proof matrix used the repository's look stack, bot queue, accepted server saves, production HUD and camera. Selected cases advanced WebGPU frames with empty graphics and page error lists. Solo warps and stills establish framing and state. No pace, feel, audio, arrival-stutter or physical-device verdict was taken.

The commands below are the invocations as run, from the worktree. The local `.look/matrix-v1.ts` through `matrix-v5.ts` and their matching case files retain the successive harness versions. `.look/matrix.ts` is the final version. These are runner files in the ignored directory. Setup used `git fetch origin`, `git switch -c codex/alpha-proofs-opening origin/main` and `npm.cmd ci` after PowerShell blocked the `npm.ps1` shim.

## 1. Fall / Camp — defect

With eight logs and the rack behind the player on the Station 1 side of tree 4, both 1200 × 750 and 390 × 844 showed **Logs full** and eight filled cargo slots. The red intake pennant, rack and board were outside the frame. A scripted turn brought the pennant into view, even with the trunk taking most of the left side in portrait. From the other side of the tree, both widths did show the pennant while facing the tree. The handoff gap depends on the approach.

The bot walked to the rack and its back emptied automatically. From an accepted save with 16 logs already delivered, the guest supplied the last eight and jumped onto the track-layer flatbed as the 24-log job started. The two later line-one intakes at Station 2 and Station 3 each automatically took a guest's log and advanced the accepted delivered count to one. Both showed a rack and count board on the staged approach. Station 3's red pennant was clear, while Station 2's mustard flag and rack were easier to see than the red intake marker in the sampled angle. In the separate two-handed boiler haul at Camp, the saddle had a dashed gold outline and **Fit the boiler** was available. A first-time human's unaided route choice remains unverified.

Smallest proposed fix is an off-screen direction cue derived from the existing active intake marker while the loaded-tree chip is selected. Keep **Logs full**. The marker origin is already available in [view.ts](../../src/entities/railway/view.ts), and the tree target is in [sources.ts](../../src/entities/railway/sources.ts).

Commands on the sampled commit

~~~powershell
node .look/matrix.ts
node .look/matrix.ts
node .look/matrix.ts landscape forge works rider t3
node .look/matrix.ts forge campfinish
~~~

- [Tree, desktop](alpha-proofs-opening/camp-tree-desktop.png) shows eight filled slots and “Logs full” against the trunk, with forest ahead.
- [Tree, portrait](alpha-proofs-opening/camp-tree-portrait.png) shows the same chip and full cargo row, with the rack outside the frame.
- [Turned toward Camp](alpha-proofs-opening/camp-turned-portrait.png) shows the red pennant and rack past the tree trunk.
- [Rack deposit](alpha-proofs-opening/camp-rack.png) shows the empty-backed player beside the loaded rack and the train behind.
- [Aboard the layer](alpha-proofs-opening/camp-train.png) shows the player on the flatbed with “Sit” and a partially covered Station 1 board.
- [Boiler haul](alpha-proofs-opening/camp-boiler.png) shows the carried boiler, the outlined saddle and “Fit the boiler.”

## 2. Fall / Camp, 568 × 320 — defect

At 568 × 320 in Chromium touch mode, a player held a ball and carried a log. The look supplied a staged interactable and a persistent **Logs full** notice through the production notification lane so the native Drop and Toss controls appeared together. The notice visibly overlaps the upper-left of Drop. Their bounding rectangles overlap by about 20 × 20 px, with the notice drawn above Drop. Toss is separate from those two but its button extends 18 px beyond the top edge. Arrival stutter was skipped as requested.

Smallest proposed fix is a short-landscape layout for the Drop and Toss offsets with a reserved horizontal gap for the notification lane. The relevant rules are in [railway.css](../../src/entities/railway/railway.css), [held.css](../../src/features/held.css) and [notify.css](../../src/ui/notify.css).

Commands on the sampled commit

~~~powershell
node .look/matrix.ts
node .look/matrix.ts
node .look/matrix.ts landscape forge works rider t3
~~~

- [Landscape controls](alpha-proofs-opening/landscape-controls.png) shows the notice over the Drop circle and Toss clipped at the top edge.

## 3. Home — defect

At the Village halt on Home, pressing the line-one lever toward Camp showed **Stop requested** with a greyed chip while the train was inbound. At the first observed outbound stand at tick 3693 the chip was actionable again and the lever's `over` read was false. The separate signal was still down in that still. At tick 3744 the train was running toward Camp and the chip remained actionable. The held feedback therefore ends at the stand, ahead of departure.

In the `q6-done` run the harness placed the guest over the outbound car's deck at the halt, and the game reported that the car was carrying the player. The cord first offered Quarry. The guest let the train pass it, then pressed **Request stop: Far Head** when the train was 7.12 m past Quarry along the line. The train's accepted request mask became 32 with the guest still aboard. This covers asking for the next eligible stop after a pass. The first Quarry opportunity was deliberately skipped.

Smallest proposed fix is to retain the platform's served-request feedback for the matching train's stand, then clear it on departure in [halts-view.ts](../../src/entities/railway/halts-view.ts). Keep **Stop requested**.

Commands on the sampled commit

~~~powershell
node .look/matrix.ts
node .look/matrix.ts
node .look/matrix.ts landscape forge works rider t3
~~~

- [Home request](alpha-proofs-opening/home-requested.png) shows “Stop requested” above the greyed Camp request chip, with part of a red train in the foreground.
- [Home stand](alpha-proofs-opening/home-standing.png) shows the red engine at the platform and the enabled Camp request chip.

## 4. Quarry / Far Head cuts — defect

The shut Quarry gate's lever view at 1200 × 750 showed the stock area to the left of the gate, with part of the bill behind the structure. At 390 × 844 the upright and flagpole dominate the frame and the stocks are almost entirely off the left edge. In the live opened cut the entire arch top and both uprights stayed in frame at both widths. The layer's long arm reached into the opening, with its bright end still inside the arch in the sampled frames. The open portrait cut omits the nearby stock area on the left.

In the live Far Head handoff, the boiler and pedestal remained clear at both widths. The shed occupies much of the desktop left side, with a pine trunk and yellow crane leg to the right. In portrait the yellow leg drops out of frame, the shed edge remains, and the cable exits the top. The hoist read 1.60 m of lift late in the cut and the suspended boiler fits. The crane arm is outside the frame at both widths, so its extension cannot be judged from the cut.

Smallest proposed fix is a portrait Quarry reframe that keeps the stock side of the gate in view with the arch. For the forge, widen or raise the handoff lens enough to establish where the cable hangs from. Use the existing shot framing in [line2-view.ts](../../src/entities/railway/line2-view.ts) and [forge-cut.ts](../../src/entities/railway/forge-cut.ts).

Commands on the sampled commit

~~~powershell
npm.cmd run look -- --rail-seed hook-earned --query shot=play --eval .look/gate.ts --until window.__placeDone --hud --size 1200x750 --frames 7 --seconds 4 --name alpha-gate-1200 --wall 120
node .look/matrix.ts
node .look/matrix.ts
node .look/matrix.ts landscape forge works rider t3
node .look/matrix.ts forge
node .look/matrix.ts forge campfinish
node .look/matrix.ts forge
~~~

The first matrix exceeded the seed writer's default two-room cap. The first two forge setups ran past the approach before the watcher was ready or used an incorrect camera module read. One subsequent setup had no live tree at either of its chosen IDs. The successful forge run saved Q5 one log short and had the guest deliver that log after the page mounted. It sampled the actual live cut.

- [Quarry shut, portrait](alpha-proofs-opening/gate-shut-portrait.png) shows the lever, chain and gate upright, with just a fragment of the stock area at left.
- [Quarry open, desktop](alpha-proofs-opening/gate-open-desktop.png) shows the whole arch, the layer arm, the stock area at left and the lever platform at right.
- [Quarry open, portrait](alpha-proofs-opening/gate-open-portrait.png) shows the complete arch and the arm end, with the left side of the layer cropped.
- [Forge lift, desktop](alpha-proofs-opening/forge-lift-desktop.png) shows the suspended boiler between the shed and the yellow crane leg, with the cable leaving the top edge.
- [Forge lift, portrait](alpha-proofs-opening/forge-lift-portrait.png) shows the complete boiler and pedestal, the shed edge and a cable continuing out of frame.

## 5. Quarry / Far Head, breaker to Works — defect

The look staged each leg at an 8 m stand-off and walked the last metres facing the target. This measures the first selected prompt on those headings using horizontal distance to the authored landmark centre. It does not measure unguided navigation between the landmarks.

| Landmark | View at 8 m | First selected prompt in the walk |
| --- | --- | --- |
| Breaker, from the halt side | The raised hammer and pedestal are visible beside the shed, and the edge of the works board names the breaker. There is no pickup chip. | **Take the breaker** at 5.94 m, absent at the previous 6.13 m sample. |
| Stall seam, from the west, after taking the breaker | No strike chip. A passing freight car fills the right foreground and the seam itself is difficult to pick out in the sampled still. | **Strike the seam** at 3.59 m, absent at 3.61 m. |
| Kiln, from the west, after striking the throat | The load ghosts give the cradle and hopper a visible cue, without a fill chip. | **Fill the kiln** at 4.08 m, absent at 4.26 m. The empty-handed chip read **Bring logs and stone** with **logs 0/16  stone 0/16**. |

Before the throat strike, a diagnostic pose 3.50 m from the kiln had the bare loading frame and no prompt. The harness placed the player there to test the provider without assuming a walking route through the shut throat. The lack of feedback is the defect on this build. Smallest proposed fix is the in-progress blocked state in [works-view.ts](../../src/entities/railway/works-view.ts), using the existing kiln prompt shape to explain the throat prerequisite.

Commands on the sampled commit

~~~powershell
node .look/matrix.ts
node .look/matrix.ts
node .look/matrix.ts landscape forge works rider t3
~~~

- [Breaker at 8 m](alpha-proofs-opening/breaker-eight-metres.png) shows the hammer and pedestal past the platform and a clipped works board on the right, without a pickup prompt.
- [Kiln after opening](alpha-proofs-opening/kiln-open-prompt.png) shows gold load outlines, the 0/16 bill and the blocked empty-handed fill chip.

Not tested on a device.
