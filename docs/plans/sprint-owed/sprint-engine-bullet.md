# Bullet power car, round 3

Open **Bullet power car: turntable** under Previz. The stage accepts `engineView=turn|standing|seated|compare|coastliner` and `livery=pearl|boogle|lagoon|night`. Turn uses the viewer's Spin control. The four liveries repaint body and stripe vertex colours, including the door skins. There is no gameplay registration.

[The evidence folder](../engine-eras/bullet/) holds the revised design sketch, the 16-view GLB inspection, both Buddy poses, turntable, rear, the two comparisons with A, the matched Coastliner view and the livery sheet. Round 2 stills and the original screenshot-based concept are archived under round-2.

The E5-inspired bill keeps its low tip. Four straight runs from the brow to the tip give it distinct changes of plane. Flat normals and a constant shoulder chamfer carry the light across them. Body-coloured framing encloses two front windscreen panes and the cab-side glazing. Four crew windows follow the sliding door. The rear has a raised gangway surround, an inset vestibule and the coupling bar below. Pearl keeps the ultramarine stripe and the headlights have charcoal bezels.

The final envelope is 12.30 m long over the rear coupling, 2.44 m wide, 2.96 m high. Engine A is 4.675 by 2.31 by 3.30 m. The nose reaches 3.10 m beyond the front bogie pivot. The rear bar centre is at rail +0.52 m; gauge is 1.00 m.

- **Roundhouse turntable** — a single bullet fits. TABLE.r in home-station.ts is 8 m; table-bridge.ts sets the deck length to twice the radius less 0.30 m and the width to 3.20 m. Length clearance is 3.40 m and width clearance is 0.76 m.
- **Works bay** — the 3.60 by 4.60 m opening clears the body; the 11 m depth is 1.30 m short (rotunda.ts).
- **Home line 1** — retaining the coupling point at 16.20 m (stop 14 m, engine centre offset 4.20 m, A half-length 2.00 m) puts the nose at 28.50 m. The 18 m island deck ends at 20.77 m in home-station.ts. Overrun is 7.73 m. These measurements describe static fits.

Two repair passes. The first marked the door jambs and handle after the closed door disappeared into the window row, gave the interior its own lining and narrowed the floor where it protruded into the nose. The second fixed the shoulder bevel angle so its four-corner panels stay planar as the nose tapers. At game distance beside the Coastliner, the framed windscreens, hard edges and skirt treatment read as one family. The bullet's boxy gangway looks plain from the rear. The seated close-up uses lighter glass to show Buddy's forward sightline. The standing shot shows clearance inside the open doorway.

Blender 5.3.0 reimported 2,584 triangles in seven named meshes. Built GLB is 29,692 bytes, hash 9e3fb8cbbedb9ab8. No degenerate faces, invalid normals, boundary or non-manifold edges, or flagged coplanar pairs. Stage captures use WebGPU studio light and exposure 1. No fixtures change. Dynamic clearances and device rendering remain unverified. Not tested on a device.
