# Sprint engine diesel

Open Hood diesel under Kit in the asset viewer. The assembled model uses the actual wheel kit and the same axles as A. The viewer accepts dieselView=turn, standing, seated and compare. Turn uses the viewer's Spin control. The preview has no gameplay registration.

## Round one

The source still is docs/plans/cutscenes-for-everyone/boiler-show-train.png. The two concept crops under docs/plans/engine-eras/diesel show an EMD F-unit brow, an ALCo RS-1 machinery hood and a single ivory accent. The generated sheet omits the back window and changes the cab length between views. Engine A's measured geometry governs both.

The frame is 4.0 m long with buffers reaching 2.3375 m from its centre. Nose and lamp overhang is zero. The cab floor is 1.295 m over rail height, the roof underside is 3.195 m and the stool top is 2.095 m. The two axle centres are 1.0625 m fore and aft. These landmarks come from engine.json and engine.py, both dependencies of the recipe. The hood width (1.44 m) and height (1.11 m) were chosen from the concept.

The four blockout views were opened before fittings. The final inspection sheet shows all sixteen clay, part, wire and material views. Blender 5.3.0 reimported 4,010 triangles in three named meshes, with zero boundary edges, degenerate triangles or invalid normals. The topology weld found 16 non-manifold body edges and 8 door edges. The closed panels meet along shared edges. The coplanar scan found zero candidate pairs. The GLB is 30,480 bytes, hash ea167f585b3ace5b, built with Node 26.13.0. It contains vertex colours and no authored materials.

The WebGPU viewer images show the single headlight, two fans and an open doorway. The standing figure clears the roof. The seated figure's head is higher and its feet reach the footrest. In the comparison the shared roof and buffer beams tie the two engines together. The square exhaust almost disappears against the cab and the wheels are very dark. There were no post-inspection model repairs. The retained stage queries and inspector metrics are under .look/diesel. No gameplay fixtures move. End-of-sprint verification includes a device look at the cab silhouette. Not tested on a device.

Should the short exhaust stand higher so it reads separately from the cab in the side silhouette?
