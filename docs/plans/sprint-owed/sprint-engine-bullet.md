# Bullet power car, model round 1

Open **Bullet power car: turntable** in the asset viewer. The stage accepts `engineView=turn|standing|seated|compare`. It draws the actual GLB in the painted-toy preset with both kit axles. Standing and seated views remove the door on Buddy's side. Comparison uses the same camera and light for both engines. The eye-level standing pose clears the roof; the seated pose leaves a smaller gap.

The [references and stage stills](../engine-eras/bullet/) include the screenshot-based concept, orthographics, close-ups, a sixteen-view inspection, the assembled turntable, both poses and two matched comparisons. The reference started with [the real Home turntable still](../../world/home-coach-train/after-table-still.png) after a fresh capture timed out at the lobby. The concept joins the nose and waist stripe. The built nose carries that stripe to a single lamp. The 0 Series inspired the rounded tip, the E5 the descending shoulder. The original cab and buffer envelope set the proportions.

The nose extends 0.28 m beyond the frame, leaving 0.0575 m to the buffer face. The original axle coordinates, rear coupling, doorway, stool height and floor come from engine A's sidecar. That sidecar is an extra build dependency. The stored right door mirrors across the centreline. Front visibility is through the opening between the dark brow and sill.

Two repairs. Inset the rear wall joints after the geometry scan found four coplanar triangle pairs. After the first stage look, broadened the dark window surround to read at game distance and separated the door panel seams. The final 18,592-byte mesh has 1,310 triangles, zero flagged coplanar pairs, degenerate faces or invalid normals. The welded body reports four non-manifold edges. The roof still reads rather flat from the side.

Round 1 changes the asset stage only. No gameplay fixture moves. Track clearance is inferred from the retained buffer envelope; moving clearance, door motion and device rendering remain unverified. No device test.

