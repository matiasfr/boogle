# West landing · Option B

Both boarding edges retain their surveyed footprint and 4.9 m walking height. Each deck has one continuous floor and 32 crossboards resting on two stringers. Five transverse bents carry each platform. The end bents have alternating longitudinal and transverse timber courses. The piles extend to the original support depth of −8 m.

The build reused the rack aprons’ boarded-deck prefab. The west artifact comparison found all 63 other placements and all five reserves identical to the baseline. A capsule regression test crosses all four bays of each platform and checks contact with both piles of every bent. The original slab failed the passage check.

| Isolated west massing | Before | After | Delta |
| --- | ---: | ---: | ---: |
| Visible unit boxes | 119 | 217 | +98 |
| Solid bodies | 42 | 88 | +46 |
| Draws per massing pass, desktop and 390 px | 1 | 1 | 0 |
| Triangles per massing pass, desktop and 390 px | 1,428 | 2,604 | +1,176 |

The figures come from the instantiated production batch. Each unit box has twelve triangles. The two signs use their original geometry. Both viewport widths submit the same west mesh.

The [matched WebGPU views](west-b.jpg) use the bay-open room and default lens. The rack-seat eye is at (808.5, 4.45, −7) facing (801, 4.05, −4). The seaward eye is at (775, 3.4, −32) facing (783, 4.1, −19). Desktop captures are 1200 × 750 and touch-emulated captures are 390 × 844. Not tested on a device.

The desktop rack view shows the new timber at the right end of the existing apron. The portrait crop mostly shows the apron itself. From the seaward end, both crops show daylight between the piles beneath the alternating courses. The adjacent rail bed is visible on the right.

## Acceptance

The live player walked from mid-deck to both lever reserves, took four rails from the rack, crossed from A to B with a held jump and arrived carrying all four. The player swam across the seaward bay of each platform in both directions and climbed the cave slip from water to the 4.9 m deck. The mid-bay probe on the landward shelf encountered terrain at s = 25 m. The separate capsule test isolates the eight platform openings from that terrain.

**Guest-present reload failed at both outer ends on both builds.** Before reloading, the browser stored a standing record at s = 39 m on each platform, with feet at y = 4.8999 m. After a full reload and return settlement, the player stood near (903, 14) from A and (1012.64, −146.10) from B. Repeating the check with the original west artifact from `260004d82`, and verifying its 2 m slab in the browser, reproduced both destinations. The return behavior therefore remains an open acceptance item shared with the baseline.

Level-check passed. Strict z-fighting reported zero likely-visible findings. Ship-check passed registry, lint, typecheck, all 430 affected tests with zero skips, and level-check. Review-stamp identified the two west fixtures and the level test for independent review under stamp `52cb579b756c`.
