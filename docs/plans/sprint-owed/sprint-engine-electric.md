# Electric streamliner, round 3

Select **Electric streamliner** in the asset viewer. Its default is Alpine teal. The [four liveries](../engine-eras/electric/liveries.png) use one GLB, including the doors, on the same camera. The viewer accepts `livery=Alpine`, `Boogle`, `Night Mail` or `Wisteria`. Add `electricView=pair`, `standing` or `seated` for [engine A alongside](../engine-eras/electric/pair.png) or [Buddy in the front cab](../engine-eras/electric/cab.png). The viewer's Spin control orbits the engine. [Four angles](../engine-eras/electric/turntable.png).

The [front, side and three-quarter sketch](../engine-eras/electric/reference.png) set the angular windscreen and raised collector before modelling. The [previz](../engine-eras/electric/previz.png) places it in the [railway still](../cutscenes-for-everyone/boiler-show-train.png). The Siemens Vectron suggested the upright faceted cab, the Bombardier TRAXX the flat equipment sides. The [round 2 design](../engine-eras/electric/round-2/turntable.png) retains the superseded lights and livery for comparison.

Set `electricView=diesel` for the [matched Coastliner comparison](../engine-eras/electric/diesel.png). The upright glass, slim ice-white lamps and raised collector make the electric read as the newer engine. Its short crash nose leaves the long, low silhouette for the bullet.

| Rail-local envelope, metres | Length over ends | Rail to highest point | Width including steps |
| --- | ---: | ---: | ---: |
| Electric | 8.70 | 4.380 | 2.500 |
| Fitted engine A | 4.675 | 3.295 | 2.310 |

The crash fairing reaches 0.33 m beyond its underframe at each end. Coupler tips add 0.02 m, at 0.52 m above rail to match the train drawbar. Four axles run on the 1 m gauge. The four side doors, two bogies and pantograph have independent nodes. The main enamel and accent have named regions and corresponding vertex swatches on the moving doors.

| Existing space | Dimensional fit |
| --- | --- |
| Home Roundhouse bridge | Fits the 15.70 × 3.20 m deck. Home table radius is 8 m and the deck ends 0.15 m inside each rim. See [bridge](../../../src/entities/railway/table-bridge.ts) and [Home layout](../../../src/place/home-station.ts). |
| Works bay | Fits a 3.60 m wide, 4.60 m high door and an 11 m deep bay. Raised-collector clearance is 0.22 m. See [rotunda dimensions](../../../src/place/rotunda.ts). |
| Home road 1 island at its present stop | Miss. The stop is at s14.00. Keeping the 0.60 m gap after the 1.60 m half-flatbed puts the electric's rear at s16.20 and its forward end at s24.90. The 18 m deck ends at s20.77. The rear doors meet the deck and the forward doors are past it. The steps clear the platform edge laterally by 0.40 m. See [car spacing](../../../src/entities/railway/cars.ts), [train stops](../../../src/sim/railway-train.ts) and [Home island](../../../src/place/home-station.ts). |

The [inspection sheet](../engine-eras/electric/inspection.png) shows front, side, back and three-quarter in clay, part colour, wire and Workbench material. Node 26.13.0, Blender 5.3.0. Meshopt GLB hash `47855578ec33d01e`, 65,284 bytes, 4,954 triangles, ten named meshes. No invalid normals, degenerates or detected coplanar pairs. The wraparound screen is a front-facing skin so the occupant can see out. Colour is judged from the WebGPU stage. The source image, blockout, earlier media, GLB and full-resolution stage settings are in `.look/electric3` with the round 3 captures and in `.look/electric` for the original game still.

The first front view exposed gaps where the LED lenses crossed the cheek facets. Splitting each lens at the facet edges restored continuous strips. The second repair brought the crash fairing forward and wrapped the glazing around each cab corner. The [head-on view](../engine-eras/electric/head.png) shows the raised diamond clearly. The underframe equipment boxes still merge into the chassis shadow at game distance.

The sprint end owes the asset viewer pair, the cab and four paint schemes. The game has no electric placement or rule changes. Boarding, bogie movement and stopping on a live line await wiring. Not tested on a device.
