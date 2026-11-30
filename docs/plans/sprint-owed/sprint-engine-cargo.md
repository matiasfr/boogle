# Modern cargo freight diesel

The asset viewer's Modern cargo engine uses a 9.30 m deck, two three-axle trucks, a front crew cab and a narrow machinery hood with outside walkways. The GE ES44AC supplied the design references for the safety nose, hood and flared radiator. The mesh is original. No gameplay fixtures or rules change in this round.

## Looks

Use /character/?asset=engine-cargo&node=&cargoView=turn&reference=0&bounds=0. The turn runs for eight seconds. Other cargoView values are standing, seated and pair. The livery query takes boogle, coast, orchard or alpine. The stage dresses the body and stripe independently and uses translucent cab glass. Engine A is the real fitted steam asset in the pair view.

The new previz uses the archived game's boiler-long-0-player-still.png as its scene reference. Its camera is closer than the still. The front, side and rear reference exaggerates the grille count and changes the paint coverage between views. The recipe follows its stepped safety nose, flared tail and two truck groups. All current PNGs are in ../engine-eras/cargo/. Previous stills are in round-1/ there.

## Measured fit

| Vehicle | Over couplers | Height over rail | Overall width |
| --- | ---: | ---: | ---: |
| Freight | 9.940 m | 4.032 m | 2.750 m |
| Steam A | 4.675 m | 3.295 m | 2.310 m |

Both couplers extend 0.32 m beyond the new deck. Gauge is 1.0 m, the coupling centre 0.52 m above the rail (couplings.ts). The floor is 1.36 m, the seat top 1.99 m. The door opening between the posts is 1.08 m wide and clears standing Buddy. The two ladders reach the walkways. Each truck spans three axles 0.82 m apart.

- **Roundhouse turntable**. The centred engine fits the 15.70 by 3.20 m bridge on Home's 8 m radius table. Side clearance is 0.225 m per side. Sources are src/entities/railway/table-bridge.ts and src/place/home-station.ts.
- **Works bay**. Fits centred in the 11 m bay, through its 3.60 by 4.60 m opening. The existing copy centre at radius 17.9 puts the near coupler at 12.93 m, 1.07 m past the nominal door radius. The existing flatbed at 22.1 m overlaps a locomotive at that parking mark. Source is src/place/rotunda.ts.
- **Pier stop**. The deck runs from 719 to 741 m. Holding A's rear deck end fixed at 726.5 + 4.2 - 2.0 = 728.7 m puts the couplers at 728.38 and 738.32 m. The locomotive fits beside the platform with 0.275 m clearance to its near edge. At Q6 completion the track layer's near end is at 742 - 2.4 - 3.7 - 1.5 = 734.4 m. That stopping arrangement misses by 3.92 m of physical overlap, before the required clearance. This is static arithmetic, not a running consist test. Sources are halt-map.ts, cars.ts, machine-layout.ts, line2-view.ts, railway-line2-layout.ts and railway-works-layout.ts.

## Inspection

Opened the four blockout angles and the final sixteen-view inspection sheet. The crew cab rises above a narrow waist and the two radiator fans clear the rear grille. In WebGPU the three-quarter views show the ladders, sill stripe and six journals. The doorway close-ups show Buddy standing beneath the lintel and seated facing the raked windshield. The comparison shows the radiator reaches well behind A and the freight nose stands higher than its boiler. The dark fuel tank still blends into the running gear in the production-light comparison.

One repair pass shortened the hood at the crew bulkhead, closed the triangular side glass, gave the radiator a rear grille and separated the running gear with cast equalizers, lighter journals and tank bands. Axle cap and cab panel changes cleared all 56 flagged coplanar triangle pairs. Final reimport has zero invalid normals, degenerates, boundary or non-manifold edges. The GLB stores 6,320 triangles. Instancing one shared 316-triangle wheelset again gives 6,636 assembled. Size is 58,468 bytes, SHA-256 3d37006a443e16f13eb4dcd022f718096bd4218788161b5dc8525e522b4a4c88. Blender 5.3.0, Node 26.13.0. Revision images, manifests and tool logs are retained in .look/cargo2/. Generation cost unknown.

The end-of-sprint look is the game-distance view and cab sightline on a device. Not tested on a device.

Should the rear radiator flare extend farther over the walkways so the freight silhouette reads more clearly at game distance?
