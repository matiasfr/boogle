# Home's Round and Grant C8 on HOTBOX

All 21 inspected stills came from sequential Chromium WebGPU runs on HOTBOX at e3c548008. Each final capture verdict passed with advancing completed game frames and zero page, console or graphics errors. The 390 × 844 views use Chromium touch emulation. The hall approach passed under load. Audio, physical touch, controller input, a second player and real-time animation cadence were outside these checks. Not tested on a device.

## Home at phone width

![Four full phone frames showing the court, a plot choice, the station hall and the driver's doorway](home-round-phone.jpg)

The scaffolded statue sits in the middle of the ring road with MUSEUM legible beyond it. From the court the hall's posts frame a clear path through to the tracks. Its smaller sign text is indistinct at that distance. From the hall side, the driver's speech cue and green railway table are visible through the house door above the touch controls.

A camera square to the Seed Shed board shows its full face, including “+1 rider/min” and “168 / 150”. The neighbouring Horn Pavilion board falls outside that view. Facing both from 7 m shows both names but cuts off their outer edges. From the oblique hall approach the smaller lettering compresses. In an initial build-prompt view the floating “Hold to build” label covered part of the touch-camera instruction and the boards were out of frame. Visible draft copy for the owner includes “[Placeholder: PICK 1 OF 2]” and “[Placeholder: Bounce on mushrooms]”.

![Hold to build at the affordable Seed Shed board](home-phone-build-prompt.jpg)

In a follow-up 390 × 844 Chromium touch capture before the first camera drag, the full Hold to build sticker sits below the Seed Shed board. The camera instruction yields while the sticker is visible. The room offered the plot for 150 with 168 available.

## Forge doorway and workshop chair

![The workbench and pedestal through the doorway, then Buddy seated in side profile](home-forge-workshop.jpg)

From outside the finished forge, the steps and open threshold lead the eye to the workbench on the left, stacked logs at the back and the tool pedestal on the right. The doorway capture staged the camera and player at the entrance. In the side close-up the empty seat was a backless stool. After Interact, Buddy sat with legs over its edge and feet above the floor. The room confirmed the forge-workshop seat at local (2.7, 1.18, 0.5), yaw 3.14. Buddy faces the **front wall toward the outside rack**. The workbench is on the back wall. I kept the placement because this matches the [documented workshop orientation](../../game-design/place.md).

## Plot 3 build finish

![A real build hold followed by the timber frame and the finished room](home-round-build.jpg)

At the house-ready threshold, holding Interact bought the plot. The boards disappeared, the frame rose and the walls filled in. At 12.7 s the near wall filled most of the view. At 14.0 s the cutaway exposed the floor and green table on the left. The room reported ready, the plot done, and the driver's table and museum model reported the same laid stretches. The 12 samples across 14 seconds establish the finish. The exact one-frame table blend remains unverified.

## G27 crate reach

![Closed lookout crate from the ground, mossy scarf on the lookout ledge, and bucket on the tower slab](grant-c8-crates.jpg)

From the road at the lookout, a jump with repeated Open presses raised Buddy's feet from 17.05 to 18.60 m, still 1.40 m below the crate. Across 66 sampled frames the prompt never appeared and the crate stayed closed. That matches the [G27 reach rule](../../plans/grant-c8-batch.md). On a fresh run I placed Buddy on the lookout ledge 1.85 m from the crate. Walking forward opened it and showed “You got a mossy scarf!” with the first-wearable Pause hint. Repeating the bump from the first tower slab awarded a bucket. Both positive runs used movement alone after staging on the ledge or slab. Neither traced the climb.

## G25 glider card and G22 Pause hint

![Desktop and reduced-motion touch captures of both reward cards](grant-c8-cards.jpg)

On desktop (960 × 600), the glider card fits on two lines with the E dismissal glyph. The scarf card fits its title, description, Pause instruction, Esc and E. On the reduced-motion phone the scarf title and description wrap to two lines each. Both cards retain the full border, a visible dismissal arrow and about 12 px clearance above Ping. Grab and Jump stay clear. The phone Pause instruction omits the desktop Esc glyph. These layout runs staged the glider and station scarf through the production reward queue using their authored models and text. The first desktop glider run framed the card alone. The retained desktop view includes the roll above Buddy. The lookout and tower captures above separately exercised the hint through actual pickups.

## G32 boarding on foot

![Carrying the last logs to Q5, aboard just after departure, and riding onto the narrow bridge](grant-c8-boarding.jpg)

From q5-carry the bot carried the last logs to the frame. The departure harness staged Buddy on the rails 3 m behind the layer and used forward movement and jump to catch it. The fixed-camera run recorded platform contact at tick 39 of the 50-tick easing period, at 8.6 m/s. The train then left the frame. With the follow camera the catch registered at tick 3, at 1.22 m/s. The blue rider remained on the machine as it crossed the narrow deck over water. Both runs confirmed platform contact again four seconds after boarding. The run establishes a catch from the staged opening position.
