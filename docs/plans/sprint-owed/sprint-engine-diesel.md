# Sprint engine diesel

## Round two

Open **Kit ? Coastliner diesel**. The viewer defaults to Coast teal with a saffron chevron. Select the whole asset with `/character/?asset=engine-diesel`. The viewer accepts `dieselView=turn|standing|seated|compare` and `livery=coast|boogle|night|alpine`. The Spin control turns the assembly. The two named vertex-colour regions are `paint_body` and `paint_stripe`. The doors slide independently and the two bogies have their own centres. The driver sits up front, facing +Z. Round two is viewer-only.

The Siemens Charger's faceted nose informed the brow and lamp placement. The Stadler Class 68 informed the stance, enclosed engine room and radiator bank. The starting game still was `docs/plans/cutscenes-for-everyone/boiler-show-train.png`. The generated study shows more axles in its side view than in its perspective view. The recipe uses two axles per bogie and two roof fans. A taller rear exhaust stays visible above the roof. The seat top is 1.95 m above the rail. The doorway is 1.08 m wide with 1.79 m above its 1.35 m floor. The back drawbar sits at 0.52 m and the wheels run at ±0.50 m.

### Size and facilities

Lengths include couplings. Height is measured from the rail and width includes the grilles.

| Model | Length | Height | Width |
| --- | ---: | ---: | ---: |
| Engine A | 4.675 m | 3.295 m | 2.310 m |
| Coastliner diesel | 9.040 m | 3.910 m | 2.774 m |

- **Roundhouse deck fits.** The centred diesel clears the 16 m bridge ends by 3.48 m and the 3.2 m deck edges by 0.21 m. The narrower 2.8 m end boards are beyond the locomotive. See `roundhouse-view.ts` and `table-bridge.ts`.
- **Empty works bay fits, existing copy placement misses.** The clear doorway is 3.6 m wide and 4.6 m high above the yard. The copy's rail origin is 0.24 m above the yard, leaving 0.45 m overhead. The 9.72 m between the inner door face at 14.60 m and the back wall at 24.32 m accommodates the engine alone. At today's 17.90 m centre it runs from 13.38 to 22.42 m, projecting out through the doorway. The Strong flatbed starts at 20.50 m, overlapping the locomotive envelope by 1.92 m. See `src/content/prefabs/roundhouse.ts`, `src/place/rotunda.ts` and `rotunda-view.ts`.
- **Quarry stopping place fits.** The down platform runs from Quarry -12 to +8 m. The players' car stops at -4 m. The existing locomotive centre is 4.20 m ahead of that mark, putting the diesel's ends at -4.32 and +4.72 m. Even moving the locomotive centre forward by 2.52 m to allow its longer half-length keeps its front at +7.24 m. The platform edge at 1.65 m leaves 0.26 m beside the widest grille. These are straight-track envelope calculations from `src/place/layout.ts`, `halts-view.ts` and `cars.ts`. Dynamic curves and boarding collision belong to wiring.

### Evidence

The [comparison](../engine-eras/diesel/compare.png), [four liveries](../engine-eras/diesel/liveries.png), [standing](../engine-eras/diesel/standing.png), [seated](../engine-eras/diesel/seated.png), [turntable](../engine-eras/diesel/turn.png), [inspection](../engine-eras/diesel/inspection.png), [previz](../engine-eras/diesel/previz.png) and [reference sheet](../engine-eras/diesel/three-view.png) are retained. Round one's stills are in the adjacent round-1 directory. The blockout and sixteen-view inspection used fixed four-way cameras. The WebGPU captures used the studio rig, exposure 1 and a common camera for all four liveries. Exact queries, the blockout, the first assembly and the repair evidence remain under `.look/diesel-r2`.

One repair wrapped the windscreen corners, separated overlapping panel faces and lightened the bogie sideframes. The authored-pose scan went from 16 candidate coplanar pairs to zero. Both trucks and the exhaust are visible at game distance. The blank rear is quieter than the nose, and the closed door still interrupts the stripe. The exported GLB is 37,928 bytes, hash `2db98aab4ce0a449`. It stores 2,572 mesh triangles and draws 3,432 with both instances of the bogie. The decoded Blender 5.3.0 inspection found no invalid normals, degenerates or boundary edges. Welding the touching components yields 19 non-manifold edges. No gameplay fixture changes. Not tested on a device.

Should the nose project farther ahead of the windscreen, or does the short wedge have the right passenger-diesel silhouette?
