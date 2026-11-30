# Alpha late-route proofs

The game ran on `79590994ce8b83287a0716320dff6cf4fc4adea8`, the fetched `origin/main` at setup, world v99. HOTBOX used Node 26.13.0 and Playwright's full Chromium. The stills use the production camera and HUD except for the explicitly framed coach view. Both viewports use desktop Chromium input. The harness seeded accepted server saves, staged some starting poses and used the shared bot queue. These are seeded observations of framing, state changes and confirmed rides. No pace, feel or audio verdict was taken.

The exact proof invocations follow. Each ran with `BOOGLE_BOT_RANK=3`. The first version of `.look/late.ts` is retained locally as `.look/late-v1.ts`. The runners and the other captures live under the ignored `.look/` directory.

~~~powershell
$env:BOOGLE_BOT_RANK='3'
node .look/late.ts notch bell island ring deep wall rim fitted
node .look/late.ts --real card
node .look/late.ts notch rim fitted deep
node .look/late-v3.ts rim fitted wall ride
node .look/late-v4.ts wall ride
node .look/late-v5.ts return fitted
~~~

## 1. Lantern Notch / Causeway — defect

From `notch-reached` the guest pressed **Take the lantern** by the arch. The lantern disappeared and the accepted room advanced to **Open the causeway's barrier at Bell Rock**. At the pickup spot there was a turquoise pointer with no destination name in either viewport. Turning toward the halt brought the tracks and buffers into view. The return cue gives a direction, but its visible face does not tell the player to board for Bell Rock. The sample shows the pickup as a room grant and the player's hands visibly empty.

On the same save, a staged board onto the Notch train was confirmed by the car's rider read. It carried the player back to the upper Bell Rock stand. The harness then staged the lower-deck pose at the construction flag and barrier. The upper-to-lower walk was unsampled. The lower-deck pose was outside the active gate prompt, so the live barrier press remained unverified. The separate `causeway-open` seed had the barrier down with **Build the causeway to the Original Island**. The `island-reached` train carried the guest across both sampled open-water spans and stood at the final halt with the guest still aboard. The inspected objective was **Ride to the Original Island** throughout, including at the final stand and at the meeting post on foot. These objective strings are view inspection reads. The ride stills show the yellow pennant, steam, rails and island ahead, plus the local **Sit** chip. The game did not display those inspection strings as an always-on HUD line.

From the final platform the walk to the post showed the lighthouse, palm trees and a yellow pennant inland. In reach, **Ring in** covered the middle of **End of the line** at both sizes, and the board ran off the left edge at 390 px. The post was actionable. Smallest proposed fixes are to label the existing Notch return cue with the Bell Rock destination, and to put the **Ring in** anchor above the board face in [leg-view.ts](../../src/entities/route-greybox/leg-view.ts). For the stale ride instruction, switch the reached-state objective to the existing **Meet at the post** wording after `route.reached` in the same view or the objective formatter in [works-lines.ts](../../src/entities/railway/works-lines.ts). Copy for the owner to look at is **Ride to the Original Island** after arrival at the halt. The Boogler's copy was preserved.

Commands on the sampled commit were the first batch, the third batch's `notch`, `.look/late-v4.ts wall ride`, and `.look/late-v5.ts return fitted`. The first pickup attempt stopped outside prompt range. The return ride reached Bell Rock before the lower-deck press timed out, so that case has no final health sample. The first ride attempt stopped in runner setup. The later runs supplied the live grant and ride evidence.

## 2. Original Island / thanks card — solo passes, needs a second player for the full row

The seeded inbound ride, final stand and meeting-post walk are in row 1. In the real-speed `island-reached` case, pressing **Ring in** changed the post to **Arrived!** and opened **You made it all the way back. Thanks for playing!**. The existing text fits on one line at 1200 × 750 and wraps to two lines at 390 × 844. The portrait **Close** button was entirely within the card and the viewport and accepted a click. The same tab reloaded into the room beside **Arrived!** with **Welcome back, player** and no replay of the thanks card. The inspected post-press objective became **All lines connected! Ride wherever you like.**

Command on the sampled commit was `node .look/late.ts --real card`, with the ride from `node .look/late-v4.ts wall ride`. The two-page proof command is `node .look/alpha-two-matrix.ts thanks --players 2 --real` in the sibling two-player proof worktree. It uses the late seed, observes both cards, closes them independently, then reloads both profiles. Fresh-room continuity is outside this run.

## 3. Crossing / Ring Island — defect

The `steel-kit` east-platform pose faced the cold works. **RINGWORKS** and the rail stack were visible at both widths. At 1200 × 750 the smaller **STEEL KIT** board was partly behind the turquoise signal and its support. At 390 × 844 the angle and supports hid more of that board and the first High Gorge frame was outside the view. The inspected objective was **Light the steel works: carry the kit from Ring Island's yard into the shed.**

From 8 m on the west-platform approach, the map table and rail-side signal were visible at both widths. The map labels were too small to read on that heading. The desktop view placed the gold-outline first frame to the left and the works across the tracks to the right. The works was outside the matching portrait frame and only a fragment of the first-frame area remained. Near the table, a loose kit-shaped prop lay across the printed face in the sampled desktop still. The route cue distinguishes places when the guest looks across the tracks, but the shot from straight down the platform does not tell a portrait guest which side to look toward. Smallest proposed fix is to put a compact two-direction cue on the table approach in [ring-map-table.ts](../../src/entities/railway/ring-map-table.ts), with the works/kit across the tracks and the frame on the platform side. Keep the authored signs and show the cue clear of the signal post.

Command on the sampled commit was the first batch's `ring` case. The paired leaf strike, last four footings and rivet need a second player. The paired runner command is `node .look/alpha-two-matrix-v4.ts ring --players 2 --warp-speed 2` in the sibling two-player proof worktree. No paired action was sampled in this report.

## 4. Quarry / Far Head — defect, needs a quiet machine for timing

Station 5 in the punch list is Q5, labeled **Station 8** in the running build. The `q5-stocked` save reaches the shot after the tag has already gone off. The earlier `sea-open` save supplied a live delivery. From about 8 m at the rim, the confirmed tag changed from **On the way / rails 24 of 24** to **Unloading**. Server stock went from 24 logs and zero rails to 24 logs and 24 rails. In the matching stills the close Station 8 bill and its flag mast obscured most of the tag from this heading. The 24-log plaque was legible over the bill. The rail plaque was partly hidden and its painted count was still zero in the sampled unload frame, while rails were visibly in transit. A nearby angle in the stocked save showed the rack more clearly but the service tag was already gone.

The `trains-on` restore put the next stock and bill at **Station 9: The pier**. The service read confirmed a line-2 train ran while the cart was off. Facing back along the track after the stand-off check showed the red engine running between the new platforms. The seeded rim and Far Head stills establish the service change and the rack handoff. They leave the first-time connection between the fit and what the guest sees unverified. The fit itself and the live Steam card are unsampled. Smallest proposed fix is to move the cart status tag sideways out of the foreground bill/mast's sightline on the rim approach in [cart-view.ts](../../src/entities/railway/cart-view.ts), then check both the status and stock plaques from there.

Commands on the sampled commit were the first and third batches' `rim fitted` cases, `node .look/late-v3.ts rim fitted wall ride`, and `node .look/late-v5.ts return fitted`. The quiet-machine timing command is `node .look/late-timing.ts --real rim` from `sea-open`. Retain the departure and accepted 24-rail delivery ticks and observe the whole cart trip at 1×. This report's intermediate warped samples give no duration.

## 5. White Wall — defect, needs a second player for the remaining checks

With the lap complete in `lap-ride`, a line-2 rider coach stood at **Wall head 5** on track 0. From a low camera on the waiting platform's side, both gold steps were lowered toward that platform, across the gap to the coach. Both viewports showed the steps. The far platform is visible across the track in the desktop shot.

The separate `wall-deep` seed supplied the shut deep span and its board. From the initial heading the deep-barrier panel was off screen in portrait and on the right in desktop. Turning from the same position brought the departures and **The works · Deep barrier** panel into view. At 1200 × 750 the panel showed **The crystal seeds 1/1 · Open the barrier** and **White Wall, section 6**. At 390 × 844 the right edge clipped part of the departure face and the end of **Open the barrier**. Smallest proposed fix is to rotate the works board toward the platform approach or move it closer to the barrier's visible side in [leg-view.ts](../../src/entities/route-greybox/leg-view.ts), then check the entire instruction from beside the lever at portrait width.

Commands on the sampled commit were the first batch's `deep wall` cases, the third batch's `deep` case, and `node .look/late-v4.ts wall ride`. The first standing-train attempts failed in diagnostics or runner setup. The two-player proof command is `node .look/alpha-two-matrix-v3.ts wall --players 2 --warp-speed 2` in the sibling two-player proof worktree. It follows the lap train from the Wall at High Gorge, boards two players at the lowered step and checks a homeward stand. Observe the late friend and crowd clearance on that ride and at the transfer.

## Stills

- [notch-return-390](alpha-proofs-late/notch-return-390.png) Turning toward the Notch tracks brings the buffers into view beside a turquoise pointer and an empty kit-shaped prop.
- [bell-upper-390](alpha-proofs-late/bell-upper-390.png) The rider's car stands at upper Bell Rock, beside the platform and a small Home stall board.
- [bell-barrier-390](alpha-proofs-late/bell-barrier-390.png) The lower-deck path leads beneath a yellow flag toward a partly visible red barrier.
- [causeway-span-one-390](alpha-proofs-late/causeway-span-one-390.png) The red engine and bench car run with sea to the right and the parallel track to the left.
- [causeway-span-two-1200](alpha-proofs-late/causeway-span-two-1200.png) From the bench car, the lighthouse and island greenery are visible ahead across the sea.
- [meeting-post-390](alpha-proofs-late/meeting-post-390.png) The Ring in chip sits across the clipped End of the line board.
- [thanks-1200](alpha-proofs-late/thanks-1200.png) The thanks text fits on one line above Close, with Arrived! below.
- [thanks-390](alpha-proofs-late/thanks-390.png) The thanks text wraps above the fully visible Close button.
- [thanks-reload-390](alpha-proofs-late/thanks-reload-390.png) Welcome back and Arrived! are visible after reload, with the card gone.
- [ring-east-390](alpha-proofs-late/ring-east-390.png) RINGWORKS, a turquoise signal, steel rails and part of the smaller kit sign fit on the east-platform approach.
- [ring-table-8m-1200](alpha-proofs-late/ring-table-8m-1200.png) The map table and signal sit between the outlined frame at left and the cold works across the tracks at right.
- [ring-table-8m-390](alpha-proofs-late/ring-table-8m-390.png) The table edge and signal are centered, with only a small part of the first-frame area at the left edge.
- [quarry-rim-status](alpha-proofs-late/quarry-rim-status.png) The Station 8 bill fills the foreground, with the mast hiding the service tag and the log count visible above the bill.
- [far-head-service](alpha-proofs-late/far-head-service.png) A red engine approaches between Far Head's platforms behind the cream track-layer machinery.
- [wall-platform-step](alpha-proofs-late/wall-platform-step.png) Two gold coach steps project toward the near platform at Wall head 5.
- [wall-deep-board-390](alpha-proofs-late/wall-deep-board-390.png) Turning toward the deep-span board brings its title into view while the right edge cuts off part of the barrier instruction.

Not tested on a device.
