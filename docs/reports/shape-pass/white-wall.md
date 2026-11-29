# White Wall shape pass

## Baseline on Music Man

Captured on `dd5dad00ea1d9bf712222e6cca2d7319b802df27` before any geometry changes. The room started from `wall-closed` and advanced 562 ordinary sim ticks to place the next south-wall run within reach. Each viewport loaded the same host save. The player rode the moving passenger car of train 15. The route inspection reported `riding: true` on both approaches. Moving to the Gorge for the return views used a staging teleport.

| View | Desktop 1000 × 650, draws / triangles | Touch 390 × 844, draws / triangles |
| --- | ---: | ---: |
| Under the first south headland | [247 / 575,738](../../plans/shape-pass/white-wall/before-ride-desktop.png) | [177 / 566,219](../../plans/shape-pass/white-wall/before-ride-phone.png) |
| Back toward the north headland from the joined Gorge rim | [537 / 1,016,853](../../plans/shape-pass/white-wall/before-headland-desktop.png) | [224 / 551,073](../../plans/shape-pass/white-wall/before-headland-phone.png) |

All four captures used WebGPU at the game's default 62° vertical FOV. Counts include the whole rendered frame. The desktop rider's eye was (−632.404, 6.35, 694.792) and the portrait eye was (−631.141, 6.35, 696.629), both looking at (−747, 43, 580). At the joined Gorge the eye was (−283, 86.8, −1804), looking at (−425, 63, −1500). The current train-facing bank has a block course at the waterline and narrow projecting bands above it. The Gorge view shows the tall square end of the northern headland. Portrait crops the toe and most of the open water. The console emitted a Three.js warning about a missing position attribute during the original scene's residency change. All four captures had advancing rendered frames. The phone viewport used Chromium touch emulation on Music Man. Not tested on a device.

## Original clearances

The horizontal clearance is the minimum from the sampled Leg 5 railway centreline (every 0.5 m) to the compiled collider triangles intersected with the sea-level plane. The last column is the largest absolute vertical normal component over every side triangle, excluding the standing caps. The controller's standing threshold is 0.55. All six original caps have 54 standing triangles at 120 m.

| Headland, moving out from Port Quay | Clearance at sea level | Largest absolute side normal Y |
| --- | ---: | ---: |
| South 2 | 40.30 m | 0 |
| South 1 | 61.50 m | 0 |
| Canopy south | 115.02 m | 0.4453 |
| Canopy north | 189.10 m | 0.5101 |
| North 2 | 62.99 m | 0 |
| North 1 | 21.83 m | 0 |

The baseline level check passed all 29 reports. It measured 7.97 m vertically over the bay line, a 0.005 m lateral mismatch on each joined track and a 10.00 m Quay rack-to-frame carry. Its collider flood reached all eight named Gorge targets from the water. All 15 tests in the existing Leg 5 and Leg 6 rule suites passed. The baseline Port Quay–to–Wall bot ended after five minutes when a page navigation destroyed its execution context. The harness recorded a failure before confirming the final beat.

## Implementation scope

The implementation plan starts with these camera and contact baselines. The next step is to shape the six physical profiles and draw their triangles at both distances, then refit the chalk courses to those beds and repeat the captures, route and footing checks.

The four outer cliffs are fixed trimeshes in [wall-lands.ts](../../../src/content/prefabs/wall-lands.ts). [Leg 5](../../../src/content/levels/leg5.ts) places each at the identity transform. The other two cliffs are separate colliders in the same prefab as Canopy island, owned by [canopy-lands.ts](../../../src/content/prefabs/canopy-lands.ts). The runtime reads their coordinates from the [compiled catalogue](../../../content/built/prefabs.json). The [Leg 5 checker](../../../dev/level/route-leg5.ts) requires the original outer prism vertex count and full-height rim. Changing the six physical profiles requires these additional files. The geometry changes, after counts, undercut contacts, and comparisons of return and swim recovery remain pending.
