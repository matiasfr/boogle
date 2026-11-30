# Crease bullet train

Open **Kit ? Crease bullet train**. The stage draws the actual GLB. The crew door slides for the standing view, and the seated view places Buddy behind the front glass. The `engineView` values are `turntable`, `standing`, `seated`, `compare` and `coastliner`. The `livery` values are `pearl`, `boogle`, `lagoon` and `night`. The named body and stripe paint regions are defined in engine-bullet.json. The cheek facet follows the body colour in every livery. The copper edge stays copper.

[Concept and built model](../engine-eras/bullet/match.png) · [Four liveries](../engine-eras/bullet/liveries.png) · [All inspection and stage stills](../engine-eras/bullet/).

## Reference and build

The owner selected concept 2. The archived [concept](../engine-eras/bullet/concept.png) supplied the geometry, proportions and lamp shapes. The [orthographic sheet](../engine-eras/bullet/three-view.png) supplied the side-window rhythm and the flat coupled end. Its front elevation flattens the cheek creases, so the three-quarter concept governs their relief.

Built-in imagegen prompt, one reference sheet:

> Stylized-concept orthographic modelling sheet. Image 1 is the identity and geometry reference for the exact train. Show its FRONT, LEFT SIDE and BACK in one horizontal row on one ground line, same scale, orthographic, flat light. Preserve long low pointed nose with twin sharp cheek creases flowing to roof, framed wrap windscreen, TWO slim pale diagonal flush lamps in the cheeks, white shell, blue lower ribbon and narrow copper edging rising aft, black skirt, crew door and seven framed windows down each side. Clean uninterrupted roof: omit fans, exhaust and grille. Empty smooth tip. No perspective or labels.

Broad flat panels form the crown and cheeks. The windscreen and flush lamps are cut into the panel layout. The shell, glazing, interior, sliding doors and two skirted bogies are separate meshes. The origin is at rail height on the centreline, the gauge is 1 m, and the rear drawbar centre is 0.52 m above the rail. A, B and C were removed from the build and viewer. Their evidence stays in the plan folders, with the previous canonical bullet stills in round-3.

## Clearances

The decoded asset measures **11.800 m long, 2.554 m wide over the handles, 2.980 m high**. The body alone is 2.50 m wide and the tip extends 3.54 m ahead of the front bogie pivot.

- The 15.70 × 3.20 m Roundhouse bridge fits a single unit. Centred, it clears each end by 1.95 m and each side by 0.323 m.
- The works bay is 11.00 m deep, 0.80 m too short. The 3.60 × 4.60 m door clears the body.
- At Home line 1 the stop is s = 14 m. Keeping A's rear coupling point at s = 16.20 m puts this nose at 28.00 m. The 18 m deck ends at 20.77 m, so the nose overruns by 7.23 m. These are static measurements from table-bridge.ts, rotunda.ts, cars.ts and home-station.ts. Placement and boarding physics belong to wiring.

## Inspection

Two repairs. The first broadened the cheek planes and lamps and extended the glazing around the cab. The second tapered the lenses, lifted and swept the outer windscreen sill and extended the cab transition toward the crew door. The built mesh has 3,344 triangles in 39,388 bytes, hash `0aafbc600863de74`. Blender 5.3.0 reimport on Node 26.13.0 found zero degenerate triangles, invalid normals or potentially visible coplanar pairs. The welded inspection reports 16 boundary and 44 non-manifold edges on the shell, plus four non-manifold edges on each door. The stage verifies appearance and poses only. No gameplay fixture changes. Not tested on a device.

The model carries the blue and copper line from the tip to the rear kick. The remaining visual difference is the angular transition from the nose into the windscreen and the less rounded cheek reflections. Round-three variants and this model were never wired into the game.
