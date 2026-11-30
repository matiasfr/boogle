# Village train return

Both Village halts share the map stand in the centre of the island platform. The exact-centre jump marker qualifies as checked in `haltLandings`. Its floor passes the scenery capsule test because the mounted works face has no collider. That put the player 4 mm from the anchor and triggered the saved-yaw fallback.

The plan was to trace the successful candidate, reject the fixture in the existing search, then compare ordinary standing-train reloads and audit the catalogue. In `src/entities/railway/arrival.ts` the personal halt search now requires clearance from the mounted board for both the exact point and every nearby probe. The 1.85 m radius includes the 1.05 m half-width, up to 0.345 m of mount offset, and the 0.45 m player radius. At Village the first usable ring is 3 m. The existing facing code then has a bearing. A halt without a mounted board uses its track bearing.

## Class check

I compared all 57 candidate points on Line 1, Line 2, NS, Bay and Cave with Home/Place, stack and row departure board placements. Exactly two halt IDs have a centre within 1 m of a board — `line1:0` and `line2:0`, both Village. Both use the corrected path. The other catalogued centres were at least 2.56 m from the measured board anchors.

I also compared route frame, rack and lever positions. Raw platform centres coincide with or lie within 0.34 m of a row lever at `ns:1`, `bay:1`, `bay:4`, `cave:2`, `cave:4`, `cave:6`, `cave:7` and the joined Line 2 entries `line2:11` and `line2:13`. All those centres are unchecked. The existing search skips them and samples from 3 m out. Every accepted point also requires standing height, floor support and capsule clearance from solid scenery. Actual ring selections can vary with the mounted world and occupants. The code audit and two destinations below do not establish live coverage of every fixture at every construction stage.

## Observed reloads

The before image comes from the second original gorge-reached run. After runs used the same seed, stood on the moving flatbed for at least 3 m, then reloaded through the normal save path. The Village player landed at (932.85, 19.47, 3.75), 2.996 m from the board, 0.00 rad off its bearing. Placement settled under cover and the maximum visible displacement was 0.00 m over 107 desktop and 118 portrait samples. No late veil transition occurred.

- [Village before, 1200×750](alpha-proofs-timed/village-return-before.png) — the edge of the black sign runs through the red player's body under the canopy.
- [Village after, 1200×750](alpha-proofs-timed/village-return-desktop.png) — a clear strip of platform separates the player and sign, with the red locomotive beyond.
- [Village after, 390×844](alpha-proofs-timed/village-return-phone.png) — the sign and player are both visible above the touch controls, separated by open platform.
- [Camp after, 1200×750](alpha-proofs-timed/village-return-camp.png) — the pink player stands by the ramp, with the works board under the shelter to the left.

Camp (`line1:1`) returned 3.00 m from the marker, 5.64 m from its works board, 0.00 rad off target. All 97 uncovered samples matched the final position. The late veil path and a live return via `line2:0` were unverified. Not tested on a device.

## Review stamp

`node dev/review-stamp.ts .` printed:

> Nothing under src/sim, src/net, src/world, src/ecs, server/src or their tests since origin/main: no review stamp needed.
