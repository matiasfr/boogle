# Saltpan · Shape Pass Step 10

The salt flat rolls into the water through two shallow drainage mouths on the eastern and south-eastern arcs. The crust at 3 m elevation, darker wet toe and resident salt band follow the same 54-section shore. The boarding stones retain the pitch of each platform and leave a joint where adjacent chords turn.

## Plan as built

1. Capture the approach and wet bank from a detached baseline at `5fe99c891` and record the original level pieces.
2. Bake a dry rim and submerged toe from the map outline. Replace the 54 rectangular beach ramps with the sloping sides of the land collider. Use those triangles for the distant shore and retain card 23’s crust shader over the dry top.
3. Compare compiled records and both camera pairs, walk the freight floor and wet return, then check a returning guest and the Cave route.

The profile uses a 5 m inset at the brow and an 8 m extension to the toe, 2 m below sea level. Each drainage mouth pulls both rings back another 10 m over four segments. The near band and rocks already follow the compiled rim. Both distance tiers share the bank draw. Its wet colour uses the existing backdrop batch.

## Footing

All 32 retained level pieces, including both platform runs, steps and rail bed, matched the baseline records exactly. The level basis, origin, extras, marks, pads, posts and reserves also matched. The Saltpan halt is 95.99 m inside the compiled dry rim. The leg checker reached both platforms from water on the east and west, reached the flats from the outward platform and verified both freight marks. Its halt-distance assertion now reads the compiled dry rim. No unit-test assertions changed.

## Matched views

Chromium WebGPU on HOTBOX, default FOV, `port-reached`. The desktop pair reads top to bottom and the touch pair left to right. Both guests stood at (555, 4.35, 691) for the baseline captures. Capture waited for the resident shore rocks. The approach camera looked down the boarding lane from (556.7, 5.93, 670.42). The wet-side camera looked across the eastern cut from (714, 5.4, 745). Counts cover the whole frame including moving trains and residents.


| View | Before draws / triangles | After draws / triangles |
| --- | ---: | ---: |
| [Approach, 1000 × 650](../../plans/shape-pass/saltpan/deck-desktop.jpg) | 257 / 611,863 | 225 / 535,541 |
| [Approach, 390 × 844](../../plans/shape-pass/saltpan/deck-phone.jpg) | 176 / 542,243 | 167 / 525,891 |
| [Wet bank, 1000 × 650](../../plans/shape-pass/saltpan/shore-desktop.jpg) | 406 / 976,221 | 406 / 975,623 |
| [Wet bank, 390 × 844](../../plans/shape-pass/saltpan/shore-phone.jpg) | 276 / 652,595 | 211 / 618,985 |

I opened all four pairs. From the approach, the white crust stays below the deck and the pale stones follow the bend. From the wet side, the straight grey face gives way to a pale slope with a darker waterline that turns inland at the drainage mouth. The far skyline stays level in both sizes. Another guest is visible at the waterline in the final portrait view. Residency, trains and guests affect the frame totals.

## Movement

In a two-guest room, the first guest walked from the stop to the work floor at (575, 720), then crossed the flat to the bank at (678.34, 2.46, 737.85). The second guest saved on the bank at (678.71, 2.37, 738.10), reloaded while the first guest remained and settled at (677.52, 3.02, 738.67) with zero vertical speed to the displayed precision. A planned swim straight into the eastern drainage mouth stalled near its waterline on both the solo and two-guest attempts.

With directional input from the same water start at (696, 0.45, 738), the solo guest climbed through the drainage mouth, crossed the dry flat at (666.28, 3.45, 738.00), walked through the work floor and returned beside the boarding platform at (551.98, 3.45, 700.76). A separate recovery started in the eastern water at (710, 0.45, 700). Both the solo rider and a guest joining the same room came up the bank and reached the work floor. The solo rider finished at (552.01, 3.45, 700.79). The guest reached (551.57, 3.45, 701.46), 1.57 m from the shared destination, just outside the harness’s 1.4 m arrival radius. These walks used one teleport to stage each start.

On the rebased branch a solo guest swam in from the eastern water, walked through the work floor and boarded the platform at (555.16, 4.35, 691.72). All seven movement targets passed. Two full Canopy-to-Port runs lost their browser context to navigation during development. The focused leg 4 walks establish Saltpan footing. The full route to Port remains unverified on this branch.

The leg 4 geometry tests and existing cave-resident test passed. All 29 level-check reports passed. Not tested on a device.

## Full Canopy-to-Port segment

HOTBOX Chromium WebGPU completed `playthrough --from canopy-reached --to port` on `bd4dbab91`. The segment includes all three Cave sections, the Saltpan freight stop, arrival at Port Quay and the return train to the West landing. The Canopy checkpoint was tick 23,374. The bot reached Port at tick 30,879 (1,092.4 game seconds) and stepped off at West at tick 31,687 (1,155.9 game seconds). That is 8,313 ticks, zero recoveries, zero respawns or teleports, and zero logged or graphics errors. The bot wait took 831.33 wall seconds with a 2,400-second bound.

The preceding attempt reached Port at tick 32,300, then hit its 900-second wall limit before the return checkpoint. Its wait lasted 944.03 game seconds and logged zero errors. Neither attempt lost its browser context. These durations identify the runs and do not measure player pacing.
