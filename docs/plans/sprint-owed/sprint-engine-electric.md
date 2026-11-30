# Electric wedge

The selected wedge replaces the twin-cab model in the asset viewer. The [match](../engine-eras/electric/match.png) puts the picked concept beside the WebGPU model. The same raked windscreen meets the long window band, and the stripe runs down the cheek into the lamps. The near lamp sits more horizontally, the drop in the stripe is steeper and the glazing is flatter and lighter. The model has the raised single-arm collector requested for the electric.

## Size and clearance

| Dimension | Metres |
| --- | ---: |
| Length over nose and rear drawbar | 10.140 |
| Width over door handles | 2.492 |
| Rail to painted roof | 2.760 |
| Rail to fixed supports with collector removed | 2.930 |
| Rail to raised collector | 3.742 |

Gauge is 1.00 m. The rear drawbar centre is 0.52 m above rail. Both front crew doors cover a 1.00 m opening, with the seat facing the screen. Each door, each bogie and the collector has a separate node.

- **Home Roundhouse turntable.** Fits centred on the 15.70 by 3.20 m deck with 0.354 m per side. See [bridge](../../../src/entities/railway/table-bridge.ts) and [Home layout](../../../src/place/home-station.ts).
- **Works bay.** Fits the 11 m depth and 3.60 by 4.60 m opening. Length allowance is 0.86 m, overhead clearance with collector raised is 0.858 m. See [rotunda](../../../src/place/rotunda.ts).
- **Home line 1 stop.** Misses. Holding the coupling end at s16.20 (stop s14, 1.60 m half-flatbed, 0.60 m gap) places the nose at s26.34, 5.57 m past the platform end at s20.77. The doorway spans s22.46 to s23.46 and also misses the deck. This is a dimensional check. See [island](../../../src/place/home-station.ts) and [cars](../../../src/entities/railway/cars.ts).

## What was opened

The [concept](../engine-eras/electric/concept.png) and [three-view](../engine-eras/electric/three-view.png) agree on the nose, belt, side door and flush lamps. The sheet makes the rear blunter and supplies its glazing. The original sets the nose facets. I opened the four-angle blockout before adding the side windows and collector.

The [turn](../engine-eras/electric/turn.png) and [face](../engine-eras/electric/face.png) show the skirt over the wheels and both framed cheek lights. The [raking clay view](../engine-eras/electric/raking.png) shows the facets in the silver cheeks. The [comparison with A](../engine-eras/electric/side.png) and [Coastliner comparison](../engine-eras/electric/coastliner.png) show the electric's low roof and taller contact strip. [Seated Buddy](../engine-eras/electric/seated.png) clears the lintel and looks ahead, with the near crew door removed. [Four liveries](../engine-eras/electric/liveries.png) use the same body and accent regions. The viewer defaults to Silver and also accepts Boogle, Night Mail and Wisteria.

The first repair lengthened the cheek lamp along its plane, sharpened the stripe kick, lined the cab and brought the seat into the doorway sightline. The next turn revealed floor and ceiling corners outside the tapered shell. The second repair trimmed those parts and opened up the comparison camera.

The [inspection](../engine-eras/electric/inspection.png) covers all 16 views. Blender 5.3.0 reimported 1,564 assembled triangles. The GLB stores 1,312 triangles, including one shared 252-triangle bogie mesh used twice. It is 33,132 bytes. Normals are valid and there are zero degenerate triangles. The inspector flags three internal front-bogie/equipment triangle pairs behind the skirt. Body, door, glass and paint boundaries are intentionally open panel skins. No gameplay fixture or rule changes. Not tested on a device.

## Reference prompt

The built-in imagegen tool received the picked PNG as the identity and geometry reference, with this prompt:

> Image 1 is the identity and geometry reference. Draw this exact wedge train in three orthographic elevations: front, side, back at one scale on one ground line, flat light, no perspective. Preserve the compact chamfered wedge nose, one continuous wraparound windscreen with a dark border extending into the framed window band, rounded crew door frame, silver-white shell, dark wheel skirt, red stripe dipping toward two narrow inset light bars on nose cheeks. Only change: replace rooftop exhaust and grille with a single raised electric pantograph on a low base; rest of roof clean. Neutral plain background, no labels.
