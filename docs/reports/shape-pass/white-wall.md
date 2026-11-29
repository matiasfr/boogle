# White Wall shape pass

The first south headland now shows three harder chalk spurs above a recessed wet foot. Lower beds turn with the shoreline and a pale band dips across the high face. Broken rim chalk and small grass tufts follow the rolled crown. On the way back from the joined Gorge, the north headland slopes down toward the water on both sides of its crest. Its blunt rectangular end has gone. The Gorge rim hides the toe from this angle, particularly in portrait. [White Wall chalk palette ruling](../../decisions-look.md#d-2026-11-25-white-wall-chalk).

## Shape and footing

The four outer headlands keep their surveyed roof footprints and reach 120 m at the crest. Their outer rims now dip to 65–86 m. The two Canopy headlands keep every original 120 m standing triangle and their existing cleft contacts. Below those rims their open-water backs draw in by different amounts. The cut tapers away where the Canopy chalk kit meets the island.

The horizon and resident mesh read the same oriented triangles from each compiled collider. The horizon carries them in its shared, shadowless draw until the resident area is ready. The near mesh then follows the same placement visibility and occupied-body check as its solid. The optional wet-face kit follows the two actual triangles of each bay. No part of the solid's visible shell depends on a kit fetch.

| From Port Quay | Sea-level clearance before → after | Maximum toe setback | Lowest crown | Maximum absolute side normal Y |
| --- | ---: | ---: | ---: | ---: |
| South 2 | 40.30 → 42.42 m | 12.58 m | 86 m | 0.4618 |
| South 1 | 61.50 → 63.49 m | 10.07 m | 76 m | 0.3845 |
| Canopy south | 115.02 → 117.41 m | 17.66 m | 120 m | 0.5173 |
| Canopy north | 189.10 → 191.11 m | 12.48 m | 120 m | 0.5101 |
| North 2 | 62.99 → 65.14 m | 12.58 m | 80 m | 0.4617 |
| North 1 | 21.83 → 25.20 m | 15.10 m | 65 m | 0.5298 |

Sea-level clearance measures the horizontal distance from the centreline, sampled every 0.5 m, to the triangles cut by the water plane. Toe setback measures the full lip-to-foot horizontal displacement at surveyed stations. All side triangles stay below the controller's 0.55 standing threshold. Rapier rays at swimmer height hit all 648 wet-face samples within 0.1 mm of the authored contact. From 0.30 m outside those contacts, 582 upward rays met the underside of the lip. The remaining samples lie on or beside the deliberately uncut Canopy cleft faces. [Water-height view beneath the South 2 lip](../../plans/shape-pass/white-wall/after-wet-foot.png).

A 1 m grid over the original caps found the same 315,926 standing locations in both builds. The two Canopy caps returned the same heights. On the four outer crowns an old high pose can settle as much as 54.85 m lower. In six separate Rapier drops from the old 120.45 m body height, one per headland, the player-sized body came to rest on its crown. Across 324 sampled toe stations, a 60 Hz vertical jump sweep reached 1.09 m from a 0.5 m start before the air jump and 2.37 m with a charged second jump. The glider only sustains descent. The nearest hook was at least 387.84 m away horizontally, beyond its 24 m range. These are geometry and trajectory checks. The full controller did not drive those 16,524 trajectories.

Across 49,242 Rapier samples per build, the closest solid to the two track centres at rail, +1.8 m and +3.6 m heights went from 19.83 to 20.97 m and from 23.83 to 24.87 m. The rail-to-rail bay clearance stayed 7.97 m, both Gorge track joins stayed within 0.005 m laterally and the Quay rack-to-frame carry stayed 10.00 m. The level checker retained all six section lengths, platforms and trunk reserves, reached all eight named Gorge targets from the water and reached both Canopy Wall platforms from all four swim starts.

## Matched looks on Music Man

The sequence was to record the original contact and cameras, reshape the compiled solids, fit both draws and the kit to them, then repeat the route and contact checks. The baseline used commit `dd5dad00ea1d9bf712222e6cca2d7319b802df27`. Both builds loaded the same pre-change `wall-closed` server save, advanced 562 ordinary ticks. Train 15's passenger car reported `riding: true` in both riding views. The return used a staging teleport to the joined Gorge rim.

| View | Before, draws / triangles | After, draws / triangles | Difference |
| --- | ---: | ---: | ---: |
| Riding beneath South 2, desktop | [247 / 575,738](../../plans/shape-pass/white-wall/before-ride-desktop.png) | [247 / 575,363](../../plans/shape-pass/white-wall/after-ride-desktop.png) | +0 / -375 |
| Riding beneath South 2, phone | [177 / 566,219](../../plans/shape-pass/white-wall/before-ride-phone.png) | [178 / 566,024](../../plans/shape-pass/white-wall/after-ride-phone.png) | +1 / -195 |
| North 1 from the joined Gorge, desktop | [537 / 1,016,853](../../plans/shape-pass/white-wall/before-headland-desktop.png) | [527 / 1,014,545](../../plans/shape-pass/white-wall/after-headland-desktop.png) | -10 / -2,308 |
| North 1 from the joined Gorge, phone | [224 / 551,073](../../plans/shape-pass/white-wall/before-headland-phone.png) | [224 / 551,929](../../plans/shape-pass/white-wall/after-headland-phone.png) | +0 / +856 |

Desktop was 1000 × 650 and portrait was 390 × 844 in Chromium touch emulation. Both used WebGPU and the default 62° vertical FOV. The desktop rider's eye was (−632.404, 6.35, 694.792), the portrait eye was (−631.141, 6.35, 696.629) and both looked toward (−747, 43, 580). The Gorge eye was (−283, 86.8, −1804), looking at (−425, 63, −1500). Counts cover the whole frame, including the train, water and other resident scenery. The train and clouds continued moving. The train positions at the paired count samples differed by 0.05 m on desktop and 0.15 m on the phone viewport. A Three.js warning about a missing position attribute also appeared on the original changing-residency scene. No frame timing was used. Not tested on a device.

## Verification

All 145 selected Leg 5/6, Canopy kit, occupancy and wildlife tests passed. The ship check passed registry, lint, typecheck, artifact freshness, all 1,125 test cases in the 98 selected files and all 29 level reports. Substituting the original prefab catalogue made the new recessed-toe check fail on all four outer prisms. Only the five headland prefab definitions changed. The Canopy island mesh, both Wall placement transforms and the other level records compared equal after excluding the two new dressing ranges.

In a live WebGPU room, all 3,780 distant triangles matched the compiled solid triangles after conversion to renderer precision. At South 2 and Canopy north, arriving inside the rock kept the placement and distant face hidden. Clearing the rock enabled the near face. Leaving the area restored the far face in each case. Two independent guests saw each other standing at the joined Gorge. In a second run, guest one opened the Notch gate from the closed-Wall save and received accepted request 2. Guest two then joined and read the open gate from the host.

The baseline Port Quay–to–Wall bot lost its Vite connection before confirming the final beat. The final solo run used the warped clock with development hot reload disabled. It opened the deep span, rode the joined line and reached Wall home with zero recoveries, water falls or logged errors. The host recorded 240 depot pickups and 240 frame deliveries. The bot recorded game commit `56904151` with one uncommitted path at startup. The three-person freight manoeuvre and physical device play were not tested.
