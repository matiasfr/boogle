# Place ? Second track and Ring Island

After the work engine joins, it hauls ordinary Quarry stone to the Village. Outward Quarry stone, including gifts for Ring Island, stays on the passenger service. The work engine also collects unreserved logs and rails at Quarry and Far Head for an open build rack. Players carry the supplies from rack to frame.

[Place overview](../place.md)

### The second track, drawn (10 November 2026, generic-lines step 2)

**Running-side steps 3–6 (14 November, local branch; not shipped).** The server now accepts outbound
Quarry requests from the south platform and homeward requests from the north. Far Head, the Railhead and Ring
Island use original-side/outbound and offset-side/homeward platforms; at the open far end both ways use the original
side, moving with the Railhead. Track geometry and train rules are unchanged. Catalog and views share the rotunda's v45 reset and now agree on right-hand running. The Pier remains
homeward-only; after Q7 its piled west platform and crossing serve the return train and its east lever chains.
Retained terminal trains keep their original platform authority until the whole departure clears. See the
[step 3 report](../../archive/plans/running-side-step3-report.md) for the contract and remaining work. Step 4 (the views) is
built on the same branch: "Trains keep to the right, and the lever you pull is on your train's platform" above. Tools and bots follow the same sides and retained authority (step 6).

**A train's vehicles stand apart along the track they are drawn on** (owner, 14 November: "on certain stops,
especially with curves, the train car clips the train engine"; `car-spacing.ts`). A train's place is metres along its
line; the offset track, 4 m inside a bend, is shorter than the line there, so an up train's cars used to close up: the
engine's deck stood 0.68 m into the first car on line 1's bend and 0.98 m into it at the Quarry's stop. Each vehicle
now stands its offset along its own track from the first car, and where a bend is still too tight for two decks'
inside corners the coupling stretches until they clear by 0.1 m (the engine's buffers counted): at most 0.27 m
anywhere under way, 0.20 m at the Quarry's stop on today's track and 0.06 m on its offset track, nothing at the other
stops. Buffers count: none stands in a deck or in another buffer (0.02 m at least between them). **A train on an up
track is set across along the line's smooth heading** (`lineSmoothAt`): the line's own heading steps at each metre
point, and along it a car 4 m beside the line stood back at every metre of a bend (0.58 m at the Quarry), a judder;
rails and other fixed things keep the stepped heading the sim's platforms are pinned to, and both lie on one curve. The two readings agree to 3 cm along both offset tracks and to 1 cm at every platform and crossing. **Wheels are not on the drawn rails round a bend**, on either track: each rail is a straight box 2 to 4 m long (today's track sets it at its middle's heading), so a wheel stands up to 12 cm off one on line 1's own track, 15 cm on line 2's, 16 cm and 12 cm on their offset tracks (`test/train-wheel-rail.test.ts` pins these so they get no worse). Rails that bend, or shorter ones on bends, are the track view's piece model (the gantry carries one rail pair a panel) and are not done. **The Quarry's bend is eased on
the offset track** (`layout.ts` `upFull`, `track-ease.ts`): 4 m inside the line's 6.5 m bend it was a bend of under 3 m;
now it starts its turn earlier and ends it later (s 156 to 200), running between 3.91 and 4.35 m from the line, and
turns no tighter than 10 m (10.4 m measured every 0.01 m, as the rails read it and as a train does). Rails, bed and trains follow it; the offset platform (the track within 0.1 m of where it was
beside it), the plank crossing, the levers and the stopping marks are where they were. **A drawbar and buffers are drawn at each coupling** (`couplings.ts`): a dark iron bar from one headstock to the next and a pair of buffers on each car's end facing it (the engine's own are on its model), following the cars as drawn and stretching with the gap; no solid, no state, two instanced draws for every train. On straight track nothing
moves. Local view and Place data; bodies, seats and the cab's cutaway follow the same poses;
the sim's train, its stops and its extent are unchanged. Not tested on a device.

Both lines are drawn double track ([generic-lines](../../plans/generic-lines.md), step 2): the offset track runs 4 m left of
the original in the +s direction. Right-hand running puts outward trains on the original and homeward trains on the offset
from merge to merge, line 1 s 36–182 and line 2 s 34–556, easing in and out over a 20 m
stub turnout at each end, so the turntable, both Village platforms, the Camp end and the pier stay one track. Far Head
has a departure crossover at s 490–512, original track to offset, while it is line 2's end. Every place the two tracks
part is drawn as points ([turnouts](../../plans/turnouts.md), steps 3 and 4): Home's two (J4, J6), the Camp end (J5), the
pier's root (J9, taken up with the old merge when Q7 relays the pier) and both ends of Far Head's crossover (J7, J8),
each with long timbers under both roads, wing and check rails and an uncut frog. Each has two switch blades that lie
for the road the next train through its toe takes, a homeward train's or a crossing one's, and rest for the through
road otherwise (turnouts step 6), with a lever on its headblocks abeam the toe (J8's stands across the track, Far
Head's platform being on its headblocks' side). After Q7's relay J9 is plain double track again. On the ridge, gorge and sea trestles
the deck spans both tracks (7.6 m) on bents that reach out under the offset track. The track layer lays both tracks of
each panel in one trip: the gantry lifts the top two pairs off its stack, seats today's track's pair, lets go, crosses
4 m and sets the offset track's pair down, so its stack empties by two a panel (bills, panel counts and timing are
unchanged; the beam is 7.0 m). Quarry and Far Head each get an offset platform outside the new track (Quarry's s 154–174.5,
clear of the Q4 frame, with no ramp off that end) and a plank crossing over both tracks: at Far Head by today's
platform's end ramp, at the Quarry (whose two platforms overlap along the line) just before the offset platform's start
ramp, its planks running on to a pad at that ramp's foot so you step straight onto it (the ramp starts level with the planks'
top since 18 November, not 0.26 m below them on the ground; it rises 0.50 m at about 5°); they drop in with the original halt and have their homeward lever and signal, without a second board. To make room the hook pillar p2 and its
walk stand 11 m out at s 89.5 (the hook device moved with it, accepted there by the server; the walk rises round
the pillar's far side from t0, so t0 still needs the hook), p1's lip ends at the
wider deck's edge, both line-2 gates span both tracks (slab 10.4 m, centred 2 m left) and the ridge trestle's left
lamps stand at its new edge. Trains use both tracks under v45 (running-side); the original drawing step needed no `WORLD_NS` bump; not tested on a
device.

**The crossing, retimed (14 November 2026; owner playtest: "it feels like it's teleporting too quickly to the other
track to lay it down").** Cause: the hand's whole down-track cycle took the first 80% of a double panel and the 4 m crossing
the next 9%. A panel lasts 0.33 s on line 2's fast stretches (Q5 and Q6, 9 m/s) and 0.6 s on line 1 (5 m/s), so the
crossing took 0.03 to 0.05 s: two drawn frames at 60 Hz, up to 3.2 m in one frame, measured on Q5. Now the down pair is
seated by 64% of the panel, the crossing takes 32% of it on a trapezoid ease (a quarter speeding up, a quarter
braking) with a 0.6 m hop, and the hand is back over the stack 27% into the next panel. Measured on Q5: the crossing
is drawn over six frames (0.1 s), at most 0.92 m a frame, and the way back over five; on line 1 it is about 0.19 s. The
hand's place is still a pure function of where the head is along the panel, so nothing lags the accepted panels: both
pairs are down at the panel's commit as before, and a reload, a hidden tab or a reconnect shows it exactly where it
would be. Laying speed, panel counts and the machine's own run are the sim's and unchanged. One hand still serves two
tracks in a third of a second, so at Q5's speed it is a quick swing, not a slow one: the wing below, a hand standing
over each track with no crossing, is the fix for that. View only (`machine-panels.ts` `DOUBLE_BEATS`, `UP_CROSS`;
look: `--rail-seed q5-held` with `dev/look/evals/track-layer-cross.ts`). Not tested on a device.

**The wing, modelled (11 November, behind `?layer=wing`).** The second hand is a built model, `assets/src/track-wing.py`
(`assets/built/track-wing.glb`, 2,636 triangles, 32 KB): a post with a header on a truck that sets down on the up rails once the
gap beside the flatbed is 1.8 m and lifts as it closes, a three-stage telescoping arm from the flatbed header's end to the post
(above head height, 3.55 m up), and a platform for the up stack that slides between the tracks, carrying its own beam, trolley,
hoist and jaws at the 5.8 m reach. Orange frame, cream moving parts, as the machine. View only: no collider ("after a yes the
wing is solid" is a later step), no rule, wire or `WORLD_NS` change, nothing without the flag. The owner can turn it and scrub
it in the asset viewer: `/character/?asset=track-wing` ([brief](../../brainstorms/track-layers-double.md#the-wing-model-11-november-2026)). Not tested on a device.

**Line 2 goes out: the views of v27 (11 November 2026, R4a; [ring-island-build1](../../plans/ring-island-build1.md), step 4a; owner/designer calls 53-65).**
The rules went out to Ring Island in v27 (Q7, the Railhead, Ring Island, three trains); this is what a player sees of
them. **The Pier is on the east side** of the down track, from Q6: its platform (s 719-741, lat +1.65 to +4.15), shelter,
bench, board, signal mast and one-handle lever (plaqued Village) mirror the old west ones, the one ramp up from the
trestle's deck at the landward end (s 713-719), and the pier rack on its seaward edge. Nothing stands on the west
side. Past the platform's north end the pier head's side deck shrinks to a **pad** (s 741-746) that carries the jib, 0.68 m
under the platform's north end (a drop going out, a plain jump coming back); the jump-ins land on the platform's
south end. South of the ramp a **piled deck** (s 703-713, lat +1.8 to +6.0) carries **Station 7**'s frame (the
sim's, s 710), its log rack, the rails' shelf and its box; Q7's kit unloads there from the train that stands at the
Pier, and the frame, rack and shelf stand once the pier is laid. **After the crossing's finale (14 November; owner: "the
supports are there, but I don't know what to do next ... I missed those resources").** While Station 7 is the open
stretch and short, its bill's big line says where the kit is, **On the rack** (logs or rails lie on the rack or
shelf beside it) or **On the way** (a train still brings it; the cart tag's words), over the usual have/need line, and
the rack and the shelf give off the works' gold motes while the frame still wants what lies on them (off under
reduced motion). Station 6's bill takes the same two lines once trains run. The finale's shot is unchanged: its
hand-back still faces the sea, with the frame about 19 m behind you. Draft UI copy; Local view. **Q7's double deck** is laid over bents 1-6 a panel at
a time (planks across both tracks, both tracks' rails, stringers, a 1.5 m plank footway along its east edge from the
pad to where the railhead's walkway begins; solid as it is laid), with a finger board "Railhead" at the pad's corner.
When Q7 is done the pier's **offset track** drops in from the old merge out to the pier head as plain double track (the
turnout before s 556 is taken out of the picture). Trains run past the pier head on the ring's own path (the layout's
line does not reach it), take the offset track's 4 m offset from the open end's stub (the Pier's, the railhead's, sliding
a bent with `head`) or crossover (Far Head's, Ring Island's), and a train Q7 turns at the Pier eases onto the down
track instead of jumping across (it once jumped 4 m for a tick). The levers of the **Railhead** (east: way home, live
once Q7 is laid, sliding with the railhead and offering no prompt while it moves; west: chained until the rivet) and
**Ring Island** (east: way home, live from the rivet; west: chained) are drawn on those platforms; a chained lever's
plaque names the halt that opens next. The laying machine stays parked at the pier head while the deck drops in, then leaves the scene once Q7 is laid: line 2 runs through where it stood. The halt displays name the Railhead once Q7 is laid and light Ring Island once the rivet is struck. Not tested on a device.

**The railhead and the gap (11 November 2026, R4b; step 4b; calls 14, 16, 49, 51).** Once Q7 is laid line 2 runs on
from the pier head over **bents 7-13** (u 140-260 m, bowing down 4% to 14.7 m), and every metre a train can stand on has
its deck and rails drawn. The next bent's two sockets glow on the sea floor and a taller gold-topped stake marks it;
stakes at the bents after it are a line of small orange posts running on toward the island. Each footing the jib sets
goes up on its rope, out over the stakes and down into a socket with a splash; the second stands the bent (posts, braces,
cap), the span (planks, stringers, both tracks' rails, the side walkway) drops onto it from the old end outward, and
the railhead's **platform, rack, jib and buffers travel together** along the new span. The platform is 25 m long, 0.9 m
over the deck, east of the down track (lat +1.8 to +6.3) with a yellow safe line; **its 25 m stay behind as the side
walkway** (deck height, 4.5 m wide, from u 95). A rider stays aboard the pitched car through the haul; someone standing
on the span just ahead steps up onto it. The drawn boards follow the same interpolated body as a remote rider.
The deck ends on a yellow and black striped beam and buffers on both tracks (a pair of points 50 to 30 m
short of the end puts the offset track on the down track; the offset track runs on to its own buffer, so nothing has to appear
when the rivet makes the line a through one: the buffers and the stripes go then). The wagon's loads hop to the rack
(three layers of six), a footing is shouldered at the rack and set at the jib with the pier's prompts ("Shoulder a
footing", "Set the footing"; none once fourteen are set). With bent 13 come the **hook pile** 276 m out (three timbers
and a mast to its ring, which joins the hook's rings once the fourteenth footing is set), the **gold land pad** and the
take-off rail on the platform's last 5 m, and the **joint's west platform** (u 235-260) with its plank crossing over
both tracks at u 240. **The lookout's buoys lift** as the railhead reaches them: 1 and 2 from the start, 3 at bent 8,
4 at bent 11, 5 to 7 on the rivet, each rising off its mooring with a splash; the crane's little guy does not bow
(not built). Once Q7 is laid the island's near view stays mounted at any distance, so the Way is there under the trains;
the leaf's own view now swings it (below). On the Way, the homeward track crosses to the original track through two
sets of sprung points. Both levers stand between the tracks, and their blades follow the train. Not tested on a device.

**The ring's line home, the take-off and the rack's tag (14 November 2026;
[gap-readability](../../plans/gap-readability.md) steps 1, 3 and 7; owner: the hook does not carry you forward across the
gap, the glide stays the crossing).** Ring Island's hook ring is the way home from the folk's brace platform and
nothing else. From our own deck (short of u 262 m, within 3 m of the gold pad's height) it is asleep: gold and small
like a ring before the hook, turned to face the brace platform, never in range, no key chip, and a Hook press is the
deny flick. Past the gap it wakes as any ring. A taut rope runs from the ring down to a short post and pulley at the
gold pad's rear sea corner, so the ring reads as one end of a line whose other end is the pad. Which way is forward is
said in cloth: with bent 13 a **take-off board** juts 2 m off the platform's end at the gold pad's lat, through a gap
in a new end rail, banded at its lip in the glider's cream and teal; a **windsock** in the same cloth stands beside it
on the sea side, 4.6 m up, and streams out over the gap toward the gold strut, quartering to seaward so its bands show
from the deck behind it (no flutter under reduced motion); and a 2.4 m **square of the same cloth** lies pegged on the
brace platform 3 m in from its near edge, as the place to land. All drawn only: the board has no collider and adds no
reach. The railhead's empty rack, while footings or weights are still owed, carries a standing plate: **"Next load: on
the wagon"** (draft copy), gone when a footing lands. The railhead itself still slides out as described above; its
move as a construction traveller that carries its riders (the owner's 14 November answer) is built on a separate
branch and not shipped. Not tested on a device.

**The trains wait for the deck (18 November 2026, `WORLD_NS` v61; [railhead re-route](../../plans/railhead-reroute.md);
[decision](../../decisions-rail.md#d-2026-11-18-railhead-reroute-reset)).**
A bent's second footing hauls the deck on at once, but the trains' Railhead stop moves only when the haul has settled
(the chocks down and the settle bell, about 12.7 s after the pair): the platform goes first and the trains follow.
Until then a train bound for the Railhead runs to the old head and stands its dwell there, beside the walkway the
platform left (riders off, footings onto the rack's count, asks served); no train waits for the haul. At the settle one
still standing at the old head leaves homeward, and one running there is replanned to the new head from where it is,
with no jump. The map's railhead, the buoys' lifting and the end of the line follow the trains' stop, so they change
at the settle too. The Railhead's request lever stays where the trains stop: once the deck slides off it, it stands on
the walkway at its foot, its prompt still offered (the server takes the ask there), and at the settle it slides out
to the new head and steps back up onto the platform; the rack and the jib still move with the deck at the pair. The
little guys waiting there ride the deck out and stand on the new platform when it settles (they still board a train at
the old head meanwhile). Proof: `npm run look -- --real --rail-seed ring-set-3 --query "debugcam=1&train=1" --eval
dev/look/evals/railhead-move.ts --until window.__railheadMove --warm 400 --frames 10 --seconds 15`. Not tested on a
device.

**The bridge leaf (11 November 2026, R4c, first part; calls 8, 9, 35).** The leaf rests raised (78 degrees) on its pawl.
Braced, each counterweight footing hung dips it a quarter (0.7 s); the last one, or the pawl knocked out with all four
hung, swings it down onto the bents in 2.5 s, ease-in, with a thump at the toe. A page that loads after the leaf is down,
or after the rivet, sees it flat at once, with no swing. One view (`leaf-view.ts`) writes the pose, from the accepted
rows; nothing else does. **The prompts (R4c, second part).** At the gold strut on the brace platform, once the gap is footed and the pawl is in,
the prompt is "Knock out the pawl"; it braces the leaf. At the jib, with a footing on your back, the prompt is "Set the
footing" while bents are still being footed and "Hang the weight" once the gap is footed: it hangs a counterweight
footing, until four hang (the owner's two labels, 11 November). Either order; the fourth with the leaf
braced, or the pull with four hung, brings it down. Anyone standing under the toe's landing (the last metre and a half of
the railhead's deck) is walked back along the deck, away from the hinge, as the leaf comes down (its last swing, not a
counterweight's dip), and is never pinned.
**The pennant (11 November, owner: "it should maybe be on it's own pole").** The cream pennant that makes the raised leaf
readable from Home is not on the leaf: it flies from its own fixed pole on a footing in the sea beside the hinge pier
(island side, out past the Way's left edge), never moves, and stays up after the Meet. Local presentation, no collider.
The rivet glints once the leaf lands. Not tested on a device.

**The island halt's foot crossing (12 November 2026; [ring-island-crossing](../../plans/ring-island-crossing.md), steps 1
and 2).** The two platforms at Ring Island are joined by a walked way over both tracks at their south end (the Way's
end, the fingerpost's end): each platform slopes down its full width, 0.68 m over 4 m, to a landing level with the
rail tops, and a band of timber planks 2.4 m wide runs between the landings across both beds, with a slot by each rail
for the wheels. The platforms proper now start 6.6 m further north; a standing train's tail stops short of the ramps,
also with the fourth car. Nothing marks it but the timber (no sign, prompt or control), as at the Quarry's and Far
Head's crossings. The kerb jump out of the bed still works and stays the short way; trains run over the planks at line
speed and still shove whoever is on them. Local scenery and static colliders:
no state, no sync. Serves DESIGN.md 7 and 11. Not tested on a device.

**The steel works, a greybox (12 November 2026; [ring-island-build2](../../plans/ring-island-build2.md), V1).** On the
island halt's works yard, east of the east platform, from v31: a grey open shed stands over the drop hammer with a
doorway facing the platform, a box loader and a rack stand beside the platform's south half, and two pallets lie on
the open deck between the tarp and the shed. Once the rivet is struck a bill sign under the shed's roof reads
"logs 0/8  rails 0/12"; the first train out unloads the kit onto the pallets. **Take logs** and **Take rails** at the
stacks put them on your back ("Your back is full" when it is); **Feed the works** at the doorway puts your logs and
rails into the bill, and with an empty or wrong back shows blocked with "Bring logs or rails". When the bill is full the
server lights the works: the sign reads "lit  steel n/12" and orange steel blocks appear on the rack, up to six, for
the next train's kit car. The sign is headed "STEEL WORKS". **The objective line (18
November 2026; owner: "Name the step").** From the rivet until line 2 wears the longer boiler, the play record's
objective line (not drawn on screen, as everywhere) names the steel loop's step instead of the stack line's section:
nothing in the yard or the bill yet, "Light Ring Island's steel works. Ride line 2 to the island; the train brings its
kit."; kit in the yard or the bill part fed, "Light the steel works: carry the kit from Ring Island's yard into the
shed."; lit with no steel home, "The steel works is casting. Line 2 carries its steel Home to the Roundhouse."; steel
in the Roundhouse bay, "Steel is in the Roundhouse bay. Hold Install at the table for the longer boiler." Then the
stack line's own lines return. Draft copy, the owner's to reword (`docs/agent-calls.md`). **On the train (V2):** steel
rides home as orange blocks on the kit car of whichever line 2 train took it, up to six; a train that has taken the
longer boiler at the Village wears the longer engine (a longer frame and barrel ahead of the same cab), drawn only:
its collider is the short engine's. **At Home (Home flip, 13 November):** the grey pallet east of the spur table holds the steel that has come home,
up to twelve orange blocks. The old grey install post and hold prompt are removed; installation is through the garage.
