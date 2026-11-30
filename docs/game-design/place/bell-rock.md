# Place ? Bell Rock, the incline and the bay cut

[Place overview](../place.md)

**Bell Rock upper platform (23 November 2026).** The bay line rounds a 60 m radius bend at the upper halt. The platforms and end ramps follow the bend. The Canopy barrier stands on the outward platform's first frame, beside the rack where the bay train delivers the first kit.

**Greybox leg 2: Bell Rock, Home's West landing, the Gorge's incline platforms (13 November 2026;
[greybox-leg2-massing](../../archive/plans/greybox-leg2-massing.md)).** The first massing was layout only: grey boxes, labelled
pads and boards, no rails, no rules, nothing to press. Its labels were placeholders.

Static Bell Rock and West landing geometry is authored in `src/content/levels/leg2.ts`, compiled to the Bell/West
level JSON, and instantiated through the prefab runtime (prefab-data step 7). Pads share the existing cube batch;
their boards use label attachments referencing unchanged copy in `leg2-layout.ts`. Bell Rock's two banks are
trimesh collider records. The horizon draws their rim, brow and submerged toe from those same triangles. The level report reads compiled
placements, collider records and examiner marks; it does not import the TypeScript layout at runtime. Resident
distances still follow the area owner. New static legs use level files.

**Bell Rock** is two lands on every map, cut through north to south, and the cut is sea. All the rock that is drawn
is solid. **The lower level** stands in the cut on posts: the north-south line's unlaid bed (a dark slab, no rails),
a 40 m east platform and a 48 m west platform. Their boards sit on crossheads and stringers. Water enters the
west bank behind the working deck, with broad sandstone shoulders beneath the curved upper crossing.
West of the platforms stands an open deck 52 m by 16 m with two outlined stall pads, each with
a board: "Stall: High Gorge (placeholder)" and "Stall: Ring Island (placeholder)" over "Not connected yet". A slipway
climbs out of the water to the west platform's north end, the one way up from the sea. A ramp with a pale parapet
runs up the cut's west wall to **the upper level**: a deck 1.9 m over the west rock with three more pads (Home,
Canopy Town, Port Quay), a "Market board (placeholder)" overhead at the ramp's head, a short ramp down to the rock,
and the bay line's two unlaid bed halves bridging the cut, a platform each side of each half, with end ramps down
to the rock. The east rock and the pinnacle's foot are reached by the bridge only. The incline serves the lower halt, and the bay line serves the upper halt once laid.

**Home's West landing** is a staked survey site on the shelf under the commons' west cliff. Until the build that
starts the Bell Rock line, every room sees five timber stakes along the bed's first 20 m and the existing
"LINE TO BELL ROCK / UNDER CONSTRUCTION" board beside the shore path's foot, facing the path. No grey platforms,
bed, end ramp or apron stand over the arrival dock. The bay and cave catalog roots remain; their halts are shut
and they have no trains. The shore path is the way between the landing and the commons. The duplicate grey stair,
its posts and both parapets were removed in start-area S1 (15 November): they crossed the path and read as a
competing way into town. The bare cliff cannot be walked up. The [owner's Q1/Q2 answers](../../plans/start-area.md#owner-answers-15-november)
set the future station's trigger and terrain rule; S5/S6 wait for the owner's walk under the [alpha wrap-up](../../plans/alpha-wrap-up.md#what-happens-to-each-committed-effort).

**West landing after the bay build and leg 4 step 4.** From the bay platforms, walk around the shared
root to the cave apron on the cliff side. Both cave platforms run to s 40. A slipway at the water-side
platform gives swimmers a way up. Beyond the platforms the sandstone hood follows the curve of the row
from s 45 to s 80, with both ends open and the crossover beneath its roof.

**High Gorge** gains the incline's two 40 m platforms beside the north-south row, level with the stack line's
south platform. Not tested on a device.

**The incline and the bay cut, drawn (19 November 2026; [greybox-leg2](../../plans/greybox-leg2.md), step 4).** The
two lines leg 2's rules run are drawn from the room's rows, as the stack line is (`route-greybox/leg-view.ts`, one
view for every built leg). Each line's deck, two tracks and sea bents run as far as its laid sections (a laying
section grows over its 30 s lay clock), with buffers at both ends, its turnouts, a signal post at each passed
section end, a 25 m platform each side of its head with a sea ramp, and the open section's frame, bill, rack and
"KIT" plate. Trains run on the outward track and stand at a line's start on the outward platform: a homeward train
takes the start's crossover on its way in (`railway/row-path.ts`). The end board reads "LINE TO BELL ROCK / UNDER
CONSTRUCTION" at each line's end until it reaches Bell Rock. **The incline** leaves High Gorge through a 165 m bore
in the south stack, 8 m clear under a dark lining, with a pale frame round each mouth and an unlaid bed for its
floor, as Bell Rock's and the West landing's are: riding home, the split opens out of the dark; riding out, the sea
does. The bay line's bed runs on over Bell Rock's rock where the line climbs onto it. The barrier stands on the incline's first frame (a red panel on two posts,
lifted once opened with the powered pick); the old pad behind the south platform is empty. Each gated frame takes
kit while its barrier is shut. A full frame waits and starts laying when the barrier opens. Line 2's kit car sets the
incline's kit on its first rack, on line 2's south platform, and the rest on an unlabelled pile beside it (High
Gorge's yard), which the `ns` trains take on. **Bell Rock** gains the seeds post on the lower deck ("Take the crystal
seeds", refused with "The incline isn't laid yet"), the Canopy barrier on the upper deck, shut ("Needs the crystal
seeds" before pickup, "No line beyond yet" until its section is current), a stall counter on the High Gorge and Ring Island pads once the incline is laid and on Home's once the bay cut
is, each pad then reading "Connected", and from the incline's last lay a board at the end of the upper
in-half platform: "LINE TO HOME (WEST LANDING) / BUILT FROM HOME". **The West landing** is unstaked (step 2): its two
platforms, bed, end ramp and apron, where the bay cut's first kit appears on the rack. The bay and cave rack decks
stand on three timber bents each, with the dry fill set back beneath the boards. Each built halt of the two
lines has a request lever on its outward platform and each head a second on its homeward platform, and a plain
departure board listing the line's open stops. Leg 2's objective texts go to the play record only. All copy is
placeholder. Not tested on a device.
