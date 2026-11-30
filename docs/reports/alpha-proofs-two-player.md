# Alpha two-player proofs

Attempted on HOTBOX with Node 26.13.0, from `306a7e19f319087c7e37d8d2330811aabe658e02` (fetched `origin/main`, world v99). The two browser attempts queued behind the `alpha-bay-mid-canopy` run. Its held ticket requested capacity 1, which limits the machine to one active job. Neither attempt acquired a slot. Acquisition load and `shared` are therefore unavailable for all six rows. The blocker was queue capacity. No page opened, so there are no paired stills, warp samples, ticks, observed defects or player-visible passes.

For the owner-session steps, start the local game with `npm.cmd run dev`. Append the seed query to its printed URL for player 1, then use that room’s invite in a separate Chromium profile for player 2. Opening the seed query a second time creates another room.

## 1. Crossing / Ring Island

**Needs a quiet machine.** The seeded playthrough CLI rejects two players before startup with `Two-player runs start fresh; the seeded bot is solo`. The direct two-player look from `gap-footed` timed out in the queue. The placeholder check was never reached.

In a local owner session, open `?from=gap-footed` in the first profile and invite the second into that same room. Keep the second at the crossing while the first opens the pawl and finishes the weighting and rivet. Watch the wagon's last four reach the rack, the leaf response and the rivet from each page. Compare the rack count and available action at the worksite after each event. Check the rack as soon as both profiles enter. The seed builder can leave the third load’s last four already on the rack when the fourteenth footing is set. Use `?from=deck-laid` to witness that delivery if it has already happened, and return to `gap-footed` for the rest. `leaf-raised` starts with all four on the rack and the wagon gone.

## 2. Quarry / Far Head reward cards

**Needs the owner's session.** No kind was exercised. The repo has pre-claim starting points for all six kinds, with some requiring a staged approach from the save. Two-player reach from those saves remains unverified.

| Reward | Starting point and action |
| --- | --- |
| Axe | Start from the `forge-lit-last` look save. Deliver the final lighting logs, wait for the axe to cool, and press **Open** at the pedestal. |
| Pack | Start at `?from=q1-done`, go to the forge shelf and press **Open**. |
| Double jump | Start at `?from=q4-done`, go to the cliff pickup and take the second jump. |
| Hook | Start from the `q3-done` look save and take the hook at the pillar. The `hook-earned` save already includes the claim. |
| Glider | Start at `?from=q5-done`, climb to Needle Bell and take the glider from the summit device. |
| Steam | Start from `boiler-camp`, take the boiler to the saddle and press **Fit the boiler**. The existing two-page driver is below. |

Run each pickup with two independent profiles at 1200 × 750, and again at 390 × 844 with touch emulation. Record both cards alongside the controls and whether the shared cut appeared on each page. Dismiss player 1's card and check that player 2 can still dismiss their own and use the controls. Listening remains the owner's.

```powershell
& 'C:/Program Files/Git/usr/bin/timeout.exe' 300s node dev/look/look.ts --players 2 --warp-speed 2 --rail-seed boiler-camp --query 'shot=play&fitterCardMs=15000' --eval dev/look/evals/railway-boiler-fit.ts --until window.__boilerShot --hud --size 1200x750 --seconds 12 --frames 12 --wall 180 --name alpha-two-steam
```

## 3. Port Quay

**Needs the owner's session.** Start player 1 at `?from=quay-garage` and invite player 2. Stand both by Port Quay's Roundhouse post. Have player 2 make the buy, tap a different line chip to bring its copy to the quay table, then select an affordable part and hold **Install**. Read both screens' steel counts before the purchase and after the fit, and check the same line's installed part on each page after the hold. Close the garage on both and check the interaction prompt at the posts. The seed already brings steel home. The earlier Quay plan's two-tab fit used a witness at Home and recorded a failed 2× clock-capacity check. It does not cover this run. [Port Quay Roundhouse](../plans/port-quay-roundhouse.md)

## 4. White Wall

**Needs the owner's session.** Have player 1 open `?from=lap-ride` and invite player 2 after player 1 enters. From High Gorge's north platform, board the incoming Wall train through the same door. Watch the lowered step from both views as they board and disembark. Ride the homeward direction and make the transfers toward Home, with both riders attempting to clear the same door. The seed already completed the lap and called the Wall train. [The lap jump-in](../game-design/dev-menu.md#jump-in)

## 5. Thanks card

**Needs a quiet machine.** The `island-reached` runner ended in the queue. The seed stops before the meeting post press. In a local owner session, open `?from=island-reached`, invite a second profile to the same room and have both stand near the post. On player 1 press **Ring in**. Check that both pages show “You made it all the way back. Thanks for playing!” Press **Close** on player 1, verify player 2 still has a **Close** button, then close and reload both pages individually in their existing profiles. Check after each finishes joining. The line above was read from the card source. No copy changes.

## 6. Home cargo and return

**Needs a quiet machine.** The nearest seed is `awake`. In a local owner session open `?from=awake`, invite player 2 to the same room and have player 2 chop until the HUD shows carried logs. Leave player 2 standing on safe ground long enough for the pose save. Record the position, cargo and current T1 bill on both pages. Close player 2's page and wait for them to disappear on player 1. Reopen the same room in player 2's existing profile with player 1 still present. Record the natural return position, cargo and both visible bills. Keep the server running throughout this reading.

For the separate host process restart reading, the existing cargo and bill check is below. A browser pose reading through a restart would also need the same two-profile sequence with a deliberate restart on the same private save volume. [What the host check covers](alpha-room-keeps.md#host-proof)

```powershell
node --import ./test/helpers/rail-no-audit.ts --test --test-name-pattern='an empty railway keeps' server/test/railway-buy-host.test.ts
```

## Commands run

Node and GitHub CLI were prepended to PATH using the requested Windows directories. Setup used `git fetch origin`, `git switch -c codex/alpha-proofs-two-player origin/main` and `npm.cmd ci`. Repo routing used `npm.cmd run map -- --kind review`, `npm.cmd run models`, `npm.cmd run inflight` and `npm.cmd run checks-for`. Evidence attempts were:

```powershell
& 'C:/Program Files/Git/usr/bin/timeout.exe' 380s node dev/look/playthrough.ts --players 2 --warp-speed 2 --from gap-footed --to ring-joined --wall 310 --name alpha-two-ring
& 'C:/Program Files/Git/usr/bin/timeout.exe' 280s node dev/look/look.ts --players 2 --warp-speed 2 --rail-seed gap-footed --query 'shot=play&railFrom=ring&railStop=ring-joined' --eval dev/look/evals/railway-ring-bot.ts --until window.__placeDone --hud --size 1200x750 --seconds 2 --frames 5 --wall 180 --name alpha-two-ring-direct
node --check .look/alpha-two.ts
& 'C:/Program Files/Git/usr/bin/timeout.exe' 150s node .look/alpha-two.ts thanks --players 2 --real
```

The CLI rejection was a tooling result with no acquisition load (end sample 3.15 busy logical CPUs). The direct look left a `running` verdict with a dead PID after its outer timeout. The scratch runner is local under `.look/`. No further runs were queued behind the capacity-1 ticket.

Not tested on a device.
