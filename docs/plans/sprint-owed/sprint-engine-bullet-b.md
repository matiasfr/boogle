# Variant B, the long duck-bill

Choose **Bullet B - Long duck-bill** in Kit. The root uses the same camera and pose stage as the original bullet. The stage accepts `engineView=turn|standing|seated|compare|coastliner` and `livery=tide|boogle|iris`. Gameplay has no reference to this model.

[The sketch, raking-light sheet, inspection and stage stills](../engine-eras/bullet-b/) cover the new direction. The E5 and N700S inspired the paddle-shaped cheeks, slim lights and high flush cockpit. Tide pairs petrol blue with ivory; a coral line follows the curve from carriage to bill. Red/gold and iris/mint use the same two repaintable colour regions.

The hull has 46 rings at 0.25 m intervals, each with 32 superellipse samples. Height falls along a cubic curve and the cheeks widen after the waist before closing at the tip. Surface derivatives supply the normals. The glazing is recessed 4 mm. Repaint colours, door placement, seat position, bogie positions and shape controls are in the sidecar.

Single-engine static fits, based on the same references as sprint-engine-bullet:
- Length 11.60 m, width 2.46 m, height 2.90 m. A is 4.675 by 2.31 by 3.30. Tip 4.12 m beyond the forward bogie, rear coupling at rail +0.52 m, 1 m gauge.
- Fits the 15.70 by 3.20 m Roundhouse bridge, with 4.10 m longitudinal and 0.74 m lateral clearance.
- Clears the 3.60 by 4.60 m works doorway. Too long for the 11 m bay by 0.60 m.
- With the Home line 1 rear coupling still at s=16.20, the nose is at 27.80. It overruns the island deck end at 20.77 by 7.03 m.

Two repairs. The first raking-light capture showed a shoulder crease where the ring angles bunched around the glazing. Fixed-angle rings now keep their positions and the pane perimeter interpolates points and normals on their edges. The second pass removed collapsed cut cells at the back of the windscreen and closed the ends in transverse strips. At both low light angles the broad reflection runs up the bill without the shoulder wrinkle. Three quantized end-cap triangles remain degenerate: two at the flat crown of the rear end and one on the inner tip closure. None lies on the visible curved cheek or canopy. No invalid normals, boundary edges, non-manifold edges or flagged coplanar pairs.

Blender 5.3.0, Node 26.13.0. The inspected and staged GLB has 7,520 triangles, seven nodes and 49,292 bytes; hash 8ec663bd5005e75b. The matched WebGPU stills use studio light and exposure 1. Buddy clears the sliding doorway and looks ahead from the cockpit. The seated inspection lightens the glass. I prefer the front three-quarter: the cheek lights pick out the flare and the low nose looks fast. The high canopy is quieter in strict side view.

No fixture changes. Dynamic clearance and device performance remain unverified. Not tested on a device.
