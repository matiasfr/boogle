# Home hall and station · Option B

The five pairs of existing posts now carry a ridge 1.25 m above the eaves. Each bay has a tie, king post, two rafters and two pegged knees. Each roof face has a shallow oriented box collider with the same position, dimensions and rotation as the rendered face. Sandstone flags, dressed treads and post shoes use the existing station batch. The permanent apron flags finish 12 mm short of the retiring kerb and the served ramp.

[Matched WebGPU stills at native resolution](home-hall-b.jpg). The first row looks from the landing at (903, 19.85, 14) toward (914, 19.8, 7). The second looks from the Round at (891, 22, 18) toward (913, 21, 8). All eight captures used the q5-stocked room state. The desktop landing shows the Boogles sign and both boards in daylight. From the Round the pitched red plane stands above all four openings. The fixed 390 px landing crop cuts off board text in both exposures. The new knees sit above the lettering.

| Isolated submitted geometry | Desktop | 390 px |
| --- | ---: | ---: |
| Colour pass | +1 draw / 1,044 triangles | +1 draw / 1,044 triangles |
| Colour plus one sun-shadow pass | +2 draws / 2,088 triangles | +2 draws / 2,088 triangles |

These are assembly counts. The timber batch has 42 boxes. The existing station batch gains 15 hall flags, ten tread stones, nine apron flags, two goods threshold steps and ten shoes, and loses the original roof box. Each box has 12 triangles. In both viewports the frame probe observed this mesh drawn once by the orthographic sun camera and once by the perspective camera. The net ceilings are met even when both passes draw the whole assembly.

The strict geometry scan exercised the actual truss instance matrices through the updated Home capture fixture. It found zero likely visible overlaps and zero new findings across 6,816 pieces. Five downward physics rays across the two roof faces and ridge hit within 0.03 mm of the expected upper surface. A player dropped from 27 m settled on the roof in both viewports.

The unserved walk took eight rails from the forge, entered and exited each of the four front bays, passed through the goods door in both directions and crossed the apron. An initial return caught on the slab lip. Two 0.115 m threshold rises inside the width of the door resolved it. The player returned with all eight rails. The station drew 106 box instances unserved and 91 served. The difference matches the fifteen retiring kerb pieces. In the served run the player walked up the ramp, jumped aboard the passenger car, jumped back across the boarding edge, and returned down the ramp to the apron. The ramp meets the last course of flags with no kerb showing through. [Apron in both service states](home-hall-b.apron.jpg).

The branch passed the ship check, including lint, typecheck, the level check and 348 tests with zero skips. The review-stamp command reported that this branch needs no independent review stamp.

Headless Chromium WebGPU at both sizes, not tested on a device.
