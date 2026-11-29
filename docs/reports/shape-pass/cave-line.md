# Cave line at the West bend

The seaward wall still follows the slip at 6.5 m from the chord. The opposite wall moves from 6.5 to 9 m. Five sandstone beds step in from the walls on each chord, with a short, darker lip at each mouth. The crown opens to 12 m above sea level on the approach. Each bed meets the next chord at its own distance round the elbow. The West level owns the solids. The cave view fits the visible facets and wet-foot courses to those compiled placements.

## Matched views

HOTBOX Chromium WebGPU, `cave-mid`, 65° vertical FOV, baseline `394f22ae5`. Desktop frames are 1200 × 750 and the emulated touch viewport is 390 × 844. Each capture waited for the cave dressing to mount. The numbers are whole-frame draw calls and triangles.

| Camera | Before | After |
| --- | ---: | ---: |
| Approach | [265 / 848,510](../../plans/shape-pass/cave-line/before-approach.png) | [276 / 856,346](../../plans/shape-pass/cave-line/after-approach.png) |
| Inside the vault | [234 / 825,670](../../plans/shape-pass/cave-line/before-vault.png) | [230 / 825,434](../../plans/shape-pass/cave-line/after-vault.png) |
| Exit to sea | [227 / 797,874](../../plans/shape-pass/cave-line/before-exit.png) | [225 / 799,266](../../plans/shape-pass/cave-line/after-exit.png) |
| Touch approach | [198 / 729,330](../../plans/shape-pass/cave-line/before-touch.png) | [190 / 730,146](../../plans/shape-pass/cave-line/after-touch.png) |

The near lip frames the rails on desktop and touch. From inside, the courses turn with the tracks and daylight stays visible past the inside shoulder. The approach gained 11 draws against the planning allowance of eight. The vault and wet feet use two resident meshes. The live captures include passing traffic and cannot isolate its contribution.

## Clearance and recovery

The clearance sweep used the rendered cave path and its two axle positions, every 5 cm from station 40 to 85 m, in both running directions including the crossover. A single conservative rectangle enclosed the cab eaves, the long engine and buffers, and a full two-layer crate deck. Each sample used separating axes against every compiled wall and checked the lowest overhead solid intersecting the envelope.

| Minimum gap to a solid | Before | After |
| --- | ---: | ---: |
| Outward track to inside wall | 2.094 m | 2.420 m |
| Returning track to inside wall | 3.242 m | 3.242 m |
| Overhead on either track | 3.675 m | 3.785 m |

The saved views show the rail sightline. Loaded clearance was sampled geometrically. The separate level-check crossover assertion uses its original planning envelope and reports 3.40 m side and 3.705 m overhead at station 55. The route flood reaches the cave platform from both water marks and checks the walks from the commons and apron. The regenerated fixtures cover the 16 cave solids and retirement of the six old box draws.

The fitted lining reaches at most 0.120 m inside the wall plane, leaving at least 2.30 m to the loaded envelope. A player started swimming beyond the slip toe at station 62 and followed the slope to station 37, arriving dry with body centre at 5.350 m. The same climb worked with a second guest standing partway up the slip. An earlier navigation probe swam underneath the platform to the target coordinates, so the recovery check required a dry arrival at platform height.

Both targeted leg 4 geometry tests passed. All 29 level-check reports passed on the regenerated geometry. Review stamp `f7a5b9d94093` covers the two West fixtures. The approach sign still reads “Sea cave (placeholder)” for the owner’s copy review. Not tested on a device.

## West elbow ceiling joint

From inside the bend, a pale edge crossed the dark crown where the incoming and outgoing beds overlapped. Each of the seven through-going beds now meets its partner at a mitre. Both ends use the same bevel profile and meet halfway across the 3 cm height difference. Removing fourteen hidden caps of twelve triangles takes the vault from 1,992 to 1,824 triangles in the same single mesh and draw. Only the generated view vertices changed.

I opened both HOTBOX Chromium WebGPU stills from `port-reached`, looking from (796, 7, 69) toward (794, 12, 76). The diagonal across the crown disappears, the side courses turn continuously, and daylight remains visible at the mouth. Both captures reported zero graphics errors. [Matched view, before above and after below](../../plans/shape-pass/cave-line/elbow-mitre.jpg).
