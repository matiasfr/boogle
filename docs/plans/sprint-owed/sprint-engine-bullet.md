# Bullet power car

In the asset viewer choose **Bullet power car: turntable** under Previz. The stage accepts `engineView=turn|standing|seated|compare` and `livery=pearl|boogle|lagoon|night`. Use Spin for the turntable. All four liveries use the same GLB, with named body and stripe colour keys in its sidecar. The door carries the same two keys. The stage owns its cloned geometry and materials.

The E5 suggested the low spoon bill. The 500 Series suggested the cockpit set into the roof. The first-round short red vehicle and its evidence are under [round-1](../engine-eras/bullet/round-1/). For the replacement, the [previz and three-view sheet](../engine-eras/bullet/) started with the real Home turntable still in docs/world/home-coach-train/after-table-still.png. The fresh lobby capture timed out. The drawing stretches the passenger window count across views; the build keeps a single broad crew window behind the sliding door.

The measured envelope is 9.72 m long including the rear coupling, 2.44 m wide and 2.96 m high. Engine A is 4.675 m by 2.31 m by 3.30 m. The 3.10 m front reach is measured from the forward bogie pivot to the tip. The rear bar is at rail height +0.52 m, as in couplings.ts. The wheel centres sit on 1 m gauge. The driver faces forward at z +0.63, with crew space behind; the side doorway is 1.15 m long. The standing and seated shots are actual stage Buddy poses. The seated view reduces glass opacity to show the driver.

- Roundhouse bridge: fits a single engine. table-bridge.ts gives 3.2 m width and half length TABLE.r minus 0.15 m; home-station.ts gives an 8 m radius. The 15.70 m deck leaves 5.98 m longitudinally and 0.76 m across.
- Works bay: fits. rotunda.ts gives 11 m depth and a 3.6 m wide by 4.6 m high door, leaving 1.28 m of depth.
- Home line 1: misses the current consist stopping place. Its stop is s=14, the engine centre offset is +4.2 and A's frame half-length is 2.0. Keeping the rear bar at s=16.2 puts this nose at 25.92, 5.15 m beyond the island deck end at 20.77. The previous estimate used the buffer face. These are static fits.

The first repair rounded the glazing perimeter and corrected the tip closure, removing two degenerate triangles. The second resampled the panels around the canopy, revised shading and placed the coupling at the game's bar height. Final decoded inspection with Blender 5.3.0 and Node 26.13.0 measured 6,620 triangles, 44,812 bytes, seven named meshes, zero flagged coplanars, degenerates, invalid normals, boundary or non-manifold edges. The canopy still has a slight ripple at the lower corners. The pale headlights lose contrast against pearl at game distance.

The inspected sheet includes clay, parts, wire and material passes. The WebGPU stills use studio light, exposure 1 and matched cameras for each comparison. The model has no gameplay registration or fixture changes. Dynamic clearance and door travel remain for wiring. Not tested on a device.
