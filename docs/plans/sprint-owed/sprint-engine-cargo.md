# Modern cargo engine, round one

Open the asset stage at /character/?asset=engine-cargo&cargoView=turn&node=&reference=0&bounds=0. The eight-second inspection turn can be scrubbed. Use cargoView=standing or seated for Buddy, or pair for the production-light comparison. Stage captures and the front, side and back concept with character close-ups are in ../engine-eras/cargo/.

The GE ES44 informed the wide cab and walkway. The Class 66 informed the broad lamp-bearing face. The original screenshot came from HOTBOX's promo-scout/boiler-long-0-player-still.png. The generated reference exaggerates the hood length and changes the game camera slightly. Engine A's measured footprint and cab take precedence. The sill is hazard yellow. The cab leads toward -Z to place the hood behind it in the same footprint. This puts the cab face at A's coupling end, which matters if a later round wires it to wagons.

Round one adds an original GLB, its recipe and a character-stage entry. It moves no fixture or game rule. The stage adds the mirrored door and kit wheels. Both buffer ends project 0.3375 m beyond the frame. The horn reaches 3.834 m over rail level.

I opened the reference, four-view blockout, sixteen-view final inspection, both halves of the turn, both Buddy poses and the comparison. The roof clears standing Buddy. Seated Buddy faces the window, his feet above the floor. The two lamps and yellow sill are legible beside A. The hood end still looks plain.

Repairs: rotated A in the comparison to show its boiler. Added dark sunshades where the front looked like an empty opening, and tried a smaller bevel on the body. The sunshades visibly separate the panes. The bevel change did not eliminate the 32 degenerate body triangles. The decoded model has 16 non-manifold edges after positional welding, zero boundary edges, zero invalid normals and zero flagged coplanar overlaps. Three vertex-coloured mesh nodes, 5,804 triangles, 52,660 bytes. Node 26.13.0, Blender 5.3.0. Imported design dimensions come from engine.json. Inspection logs, per-view stage manifests and previous builds are retained under .look/cargo/. Generation cost unknown.

Sprint-end review is visual only. No game change, tests or world bump. Not tested on a device.

Owner question: should the hood rise closer to the cab roof to give the engine more freight weight in profile?
