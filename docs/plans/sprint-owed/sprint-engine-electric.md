# Electric streamliner, round 2

Select **Electric streamliner** in the asset viewer. Its default is Alpine teal. The [four liveries](../engine-eras/electric/liveries.png) use one GLB, including the doors, on the same camera. The viewer accepts `livery=Alpine`, `Boogle`, `Night Mail` or `Wisteria`. Add `electricView=pair`, `standing` or `seated` for [engine A alongside](../engine-eras/electric/pair.png) or [Buddy in the front cab](../engine-eras/electric/cab.png). The viewer's Spin control orbits the engine. [Four angles](../engine-eras/electric/turntable.png).

The [original game still](../cutscenes-for-everyone/boiler-show-train.png) anchors the [new previz](../engine-eras/electric/previz.png). The [three-view sheet](../engine-eras/electric/reference.png) shows the low collector, wraparound brow and truck side frames. The Japanese EF58 suggested the swept nose and the Swiss Re 4/4 I the rounded cab forehead. The sheet replaces the previz's louvres with uninterrupted enamel. The superseded [first design](../engine-eras/electric/round-1/pair.png) is archived.

| Rail-local envelope, metres | Length over ends | Rail to highest point | Width including steps |
| --- | ---: | ---: | ---: |
| Electric | 8.70 | 3.782 | 2.500 |
| Fitted engine A | 4.675 | 3.295 | 2.310 |

The shell reaches 0.26 m beyond its underframe at each end. Coupler tips add 0.09 m, at 0.52 m above rail to match the train drawbar. Four axles run on the 1 m gauge. The four side doors, two bogies and pantograph have independent nodes. The main enamel and accent have named regions and corresponding vertex swatches on the moving doors.

| Existing space | Dimensional fit |
| --- | --- |
| Home Roundhouse bridge | Fits the 15.70 × 3.20 m deck. Home table radius is 8 m and the deck ends 0.15 m inside each rim. See [bridge](../../../src/entities/railway/table-bridge.ts) and [Home layout](../../../src/place/home-station.ts). |
| Works bay | Fits a 3.60 m wide, 4.60 m high door and an 11 m deep bay. See [rotunda dimensions](../../../src/place/rotunda.ts). |
| Home road 1 island at its present stop | Miss. The stop is at s14.00. Keeping the 0.60 m gap after the 1.60 m half-flatbed puts the electric's rear at s16.20 and its forward end at s24.90. The 18 m deck ends at s20.77. The rear doors meet the deck and the forward doors are past it. The steps clear the platform edge laterally by 0.40 m. See [car spacing](../../../src/entities/railway/cars.ts), [train stops](../../../src/sim/railway-train.ts) and [Home island](../../../src/place/home-station.ts). |

The [inspection sheet](../engine-eras/electric/inspection.png) shows front, side, back and three-quarter in clay, part colour, wire and Workbench material. Node 26.13.0, Blender 5.3.0. Meshopt GLB hash `4718440772e5ffc4`, 64,132 bytes, 4,604 triangles, ten named meshes. No invalid normals, degenerates or detected coplanar pairs. The wraparound screen is a front-facing skin so the occupant can see out. Colour is judged from the WebGPU stage. The source image, blockout, earlier media, GLB and full-resolution stage settings are in `.look/electric` and `.look/electric2`.

The first cab view exposed an unlined opposite wall and the jamb obscured Buddy's head. The cab repair added lining and moved the seat within the front cab. The roof repair raised the flat equipment plinth into a glazed housing beneath the folded diamond. Both were recaptured. The narrow bright seams at the doors remain visible close up. The pantograph is visible more clearly from the side than head-on.

The sprint end owes the asset viewer pair, the cab and four paint schemes. The game has no electric placement or rule changes. Boarding, bogie movement and stopping on a live line await wiring. Not tested on a device.
