# Causeway from carriage height

The two rail beds now sit on a 0.25 m timber deck. Two longitudinal stringers bear on crossheads and paired 1.2 m piles at 30 m centres. The earlier crossing used a 0.5 m slab and 0.5 m posts at 20 m centres. At Bell the stringers begin on a full-width bearing where the lower bed ends. A second bearing closes the run beneath the island buffer end. Both draw with the section that owns them.

The plan was to compare the island approach, replace the crossing in the existing route box batch, then check the crossing before laying and on the return. All production edits are in `leg-view.ts`. The solid deck still uses the same width, path, height and occupant clearance checks. The rails, junctions, island platforms, ramps and meeting post use their existing placements.

## Matched views

The fixed camera is 6.75 m above sea level, looking toward Original Island from (−9, 6.75, −185). The 65° vertical field of view and the accepted `island-reached` save match within each pair. Desktop shows the crosshead projecting past the stringers and open water beneath both rails. The viewpoint is beside the line at carriage height.

| View | Before, draws / triangles | After, draws / triangles |
| --- | ---: | ---: |
| Desktop, 1200 × 750 | [394 / 1,026,389](../../plans/shape-pass/causeway/before-desktop.png) | [363 / 1,015,861](../../plans/shape-pass/causeway/after-desktop.png) |
| Portrait, 390 × 844 | [289 / 908,064](../../plans/shape-pass/causeway/before-phone.png) | [289 / 909,348](../../plans/shape-pass/causeway/after-phone.png) |

The desktop target was (−22, 3.2, −160). Portrait aims farther toward the landing at (−18, 3.2, −151) so both piles in the nearest bent fit the narrow frame. The thicker pair and the water beyond it are visible in portrait.

These counts include the whole WebGPU frame and shadow pass. Train positions and the visible station pieces can differ between samples. Timing under load was excluded. The portrait uses Chromium touch emulation. Not tested on a device.

## Reveal and return

From the same desktop eye, the unlaid crossing on `wall-closed` shows open water all the way to the island platforms. The platforms' own piles remain visible. The frame measured 319 draws and 990,414 triangles. [Unlaid crossing](../../plans/shape-pass/causeway/unlaid.png)

On `island-reached` a solo player started at the beach marker, used the meeting prompt, walked up the landward ramp to the lever and jumped onto the returning train. Car inspection confirmed the player stayed aboard slot 7 for 0.9 s after releasing forward input. The still shows the occupied flatbed over the new bents. An earlier direct navigation attempt from the platform to the marker stopped at its starting position. The level check independently passed its routes from both platforms to the marker and swimmer recovery to the island halt ramp. [Return train](../../plans/shape-pass/causeway/return.png)

All 15 leg 5 and 6 rule tests passed. The level check passed all 29 reports. The ship check passed registry, lint, typecheck and 1,104 test cases. The longer `wall-closed` to ending playthrough reached its 300 s limit waiting for line 1 at stop 9, before the Causeway. Continuous travel from the Wall through the ending remains unverified.
