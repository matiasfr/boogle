# Electric streamliner, round 1

Open **Electric streamliner** in the asset viewer. Its whole-asset entry assembles both doors and four kit wheels. Set `electricView=standing`, `seated` or `pair` to see the cab or the comparison with the fitted steam engine. The stage's Spin control turns the engine for inspection.

The starting still was [engine A on the line](../cutscenes-for-everyone/boiler-show-train.png). The [previz](../engine-eras/electric/previz.png) fixes the ivory belt and the [three-view sheet](../engine-eras/electric/reference.png) shows the collector and lamps in detail. The Re 4/4 I supplied the rounded forehead idea and the EF58 the sweep into the nose. The sheet stretches the wheelbase and narrows the door. Engine A's dimensions take precedence at both landmarks.

The [pair](../engine-eras/electric/pair.png) uses a single camera and studio light. The electric's roof diamond reads from the side, while the tall black screen dominates from ahead. The [turntable](../engine-eras/electric/turntable.png) shows the square rear and the interrupted waist stripe there. The [cab](../engine-eras/electric/cab.png) shows the actual Buddy standing beside the stool and seated with the near door open. The shown poses are static.

Two repairs followed the first stage. The seated anchor was too low, so the stage now adds the measured hip offset above the seat. The first skirt read as a straight plank, so the mesh now follows each axle with a pressed half-round cover and the windscreen sides meet its rounded front. The GLB measures 36,508 bytes, 2,422 triangles, with three vertex-coloured meshes. Nose overhang is 0.12 m, or 0.148 m including the lamp faces. A's buffers still define both ends.

[Inspection](../engine-eras/electric/inspection.png) used Blender 5.3.0 and Node 26.13.0, orthographic 5.5 m about (0, 1.8, 0). The decoded GLB has zero invalid normals, degenerate triangles and detected coplanar pairs. The window is a deliberate exterior skin, and the mesh includes solids that share edges after welding. The recipe depends on `assets/src/engine.json` for the cab, frame, wheels and stool. Meshopt output hash `62a356d0b05e7817`. Scratch blockout, first build, stage settings and full views are in `.look/electric/`.

The end-of-sprint look is the viewer pair and cab. No player-facing change, fixture or world-version update. Not tested on a device.
