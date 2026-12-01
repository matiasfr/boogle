# Place ? Boiler, trains and the pier

[Place overview](../place.md)

### Production boiler, trains and the pier (8 November 2026)

**Train speed ladder (15 November 2026).** Line 2 begins with one train, adds one at the Pier and another at the
Railhead, then reaches six on the greybox route (seven including line 1). Reserved trains join at a clear Village,
growing in with a whistle. The first line-2 engine stays rusty until its own answering wake at 27 s after the fit;
its first departure is at 33 s. Maps show only trains in service. Each live speed adoption at the Village gets
the platform steam, clank and toot; restoring a room settles the appearance without replaying that moment.
Both home lines start with the 14 m/s steam engine. The free table fit changes them to the 20 m/s Coastliner diesel. A train waiting on the footing wagon takes its fit after coupling. Ring steel earns line 2 the silver electric at 25 m/s and its steel car. High Gorge opens the 30 m/s Pearl bullet with the same cars. Quick uses the electric and Strong uses the diesel. The room chooses the body from the fit each train has actually adopted at its depot. A rider already aboard keeps the same seat or a supported place on the train. A rider on the cab roof moves onto the new cab roof when the fit takes effect. The Pearl?s stepped nose supports a rider on each panel. The modern engines? wheels roll with distance travelled.

At each of the eight Ring construction heads the stop stands 16 m from the railhead. The stub merges 20 m before the stop, leaving the full coach train 3.9 m beyond the points. At the Pier, the completed Q7 personal box stands where the log rack retired. The east ramp stays reachable from the plank crossing while a player opens the box. At the three Stack heads the two decks and foot crossing follow the scheduled car. The stopped coach train leaves 0.8 m between its tail and the planks.

Q5 completion casts one communal boiler on the forge apron. An empty-backed player shoulders it and walks
line one's finished track to fit it at the old camp locomotive. Accepted fitting starts the wake (rust clearing,
steam and whistle) and drops five Local halts into place. These effects do not replay on restore. While the boiler is
held the server follows where its holder stands, once a second, as it does for the great beam; a holder back within the
grace (`railBeamGraceS`, 180 s) still holds it, and one away longer has it put down where they last stood, or back on
its pedestal if that was outside the haul area (boiler-first-choice plan, step 5; the beam's rule, owner 6 November).

**The boiler on the rope** (boiler-first-choice plan, step 6; owner, 9 November: "like the great log, but maybe a
little faster"). The held boiler is drawn as the great beam is: a short, fat rod whose nose hangs a rope's length behind
the hauler's hip, the gold rope running from their hand to it, the tail resting on the ground and swinging wide on turns,
with the beam's dust and scrape. On a deck, a bridge or a car the tail rides at the hauler's feet height rather than
dropping to the terrain below. The hauler takes the beam's rope pose, has sprint off and walks at 380 cm/s by default
(room tunable `railway.boilerSoloSpeed`; `railway.boilerHelpSpeed` is the helped pace). A friend with an empty back within 5 m of the grip (where the dragging end rests, from the hauler's pose) presses **Help carry** there and the boiler
lifts between the two shoulders; the hauler then walks at 540 cm/s and the helper has sprint off; **Let go** ends it (an
Owner value, `railwayBoilerHelp`, the holder's pid; it goes stale after 1.5 s). Once helping, the claim holds out to 8 m
from the grip with 3 m of height, and the helper is eased toward the grip so they follow without steering; the beam and
the footings share the same helper (`help-carry.ts`; [works-late-game](../../plans/works-late-game.md), step 4). The take shows on the press, before the
server's answer. Drop puts it down where it is drawn, on the heading it was hauled on; outside the haul area it goes back
to the pedestal. While the boiler is hauled, the old train's empty saddle shows a dashed gold outline of it (the rope's
gold, the station 6 sign's dashes) with a few of the pedestal's motes; it goes once the boiler is down or fitted.

**The fit** (boiler-first-choice plan, step 8). On the frame the hauler presses **Fit the boiler** the boiler leaves the
rope and arcs into the old loco's empty saddle in 0.45 s (0.8 m apex), with a thump at the hauler and a clank and a
dust ring as it lands exactly where the loco's own boiler sits; it waits there for the answer. Accepted, the loco's own
boiler takes its place (a fast answer lets the flight finish first), two of the camp's little guys run to the loco's
side and hammer at it for about five seconds (never less than two after they arrive), and the wake plays. Refused, or
1.5 s with no answer, it hops back onto the rope in 0.3 s with the deny sound. Everyone else hears the clank when the
fit is accepted. As trains start, every page plays the boiler's show on line 2's camera (`boiler-shot.ts`;
cutscenes-for-everyone, step 2): it cuts to the loco from 10 m off its north side, three-quarters to its front, 2.6 m
over its rail, and drifts back and up through the wake (4.5 s); when the breaker waits on the pedestal it then cuts to
the forge's breaker cut (2.5 s), the forge's call sounding as it lands, and comes home facing the forge; otherwise it
cuts home behind Buddy. It waits behind a card, a talk or a glide like every shot, and the Interact skip ends it. A page
that played it gets no boiler flourish; one whose show was dropped before it reached the screen (a seat taken,
another shot, a refused fit) gets it on the next free landing. Reduced motion and a vehicle's seat get no show: the flourish on the next free
landing and the forge's call at the wake's end, as before. A late join, a reload or a resync plays no show; a player
who wasn't there gets the late flourish. **The mark:** the gold rope stays lashed round both locos' boilers
whenever trains run, two rings a few centimetres clear of the bands and a knot, so it is there after a reload and for
every later visitor. After the show hands back, every page that saw the trains wake live gets the "Steam" card ("Trains run both lines.";
the owner's words of 9 November, on for every page 18 November): the fitter's and each friend's alike, held up over
their own Buddy once the boiler camera is neither queued nor playing and they are free (grounded, not gliding or seated, no talk box, garage panel or fall holding input,
nothing else on screen), put away with Interact. With no show (reduced motion, a vehicle's seat) it is owed as the wake
ends, and still waits to be free. A refused fit owes nothing; a reload, late join or resync gets no card.

**The engine** (10 November; [engine previz](../../plans/engine-previz.md), owner's pick: A, the stubby toy, with a cab
that fits Buddy). Both lines lead with engine A at 1.25×: a 4.0 m frame (4.68 m over the buffers), two 0.95 m drivers
on the kit's wheel batch, and a walk-in cab 1.79 m wide inside, its floor 1.29 m and its roof's underside 3.2 m over
the rail. Each side has a doorway at the back of the cab, 1.0 m wide and 1.78 m high, with a step halfway up from the
halt deck; its door is drawn shut and stays shut (owner, 10 November: "park that functionality"; the swing on
approach is kept behind `DOORS_SWING`, off, in train-view.ts). The door was never solid, so you walk in through it as
before. The cab's two front windows, either side of the boiler, and each door's window are open, each with a thin dark
frame (no glass pane; owner, 10 November: "Open frames, as built"), so the driver on his stool shows from the platform, from the track ahead and through the door. Inside, the boiler's back end is the backhead (regulator, gauges, firebox door) and a
little guy drives from a tall stool beside where Buddy stands. Before the fit the body is rusted and the saddles
empty; the fitted boiler (the same part as on the pedestal and the rope, `assets/src/engine.py`) and its lashing come
with the fit. The engine is a compound of client platform colliders: the deck to the cab floor, the cab's walls either
side of each doorway, the roof and steps, and the boiler once fitted; you ride whichever top your feet are on (cab
floor, boiler top or roof). The front of each train stands 1.0 m further on than before at every stop; the stops are
unchanged (`TRAIN_OFFSETS`, client constants). The longer-boiler upgrade's meshes are built (`engine_*_long`) but not
in the game. While you're inside a cab (your middle within its walls' inner faces, your feet between its floor and its
roof; once in, kept to 0.25 m past them and down to the step, so the doorway doesn't flicker it; standing or jumping
beside it on a halt, on its step, its roof or the coupling doesn't count: owner, 14 November), the cab is cut away on
your screen alone, as the town's rooms are:
its roof lifts off and each wall within 0.8 m of the camera's side (or past it) sinks to a kerb a tenth of its height in
0.24 s (at once with reduced motion), a door with its wall, and comes back once the camera is 1.5 m inside it or you're
out. Colliders stay and a shadow-only shell keeps the cab's shade. A friend outside sees the cab whole. Local, no state.
Not tested on a device.

**Stop on request (10 November 2026; [works-late-game](../../plans/works-late-game.md), step 1; `WORLD_NS` v25).** A
train stops at a halt only when that halt has a request in the train's direction, at an end of its line, or at a
service stop the sim decides; otherwise it runs straight through at cruise. A request is one digit per halt per
direction on the train's row (`req`, a safe integer with room for 26 stops); an end halt has one, its way out. The
lever's handle and a passenger's press set the same digit, and a later request never replaces an earlier one
(until 10 November each line held one call and a later call replaced it). With v35, a platform call may extend an
unextended stand once, even with the request digit already set. Once the departure clock differs from the arrival
clock, later calls cannot extend that stand again; a lay's redirected dwell also uses that allowance. A fresh arrival
resets it. Holding or spamming the lever cannot keep the train indefinitely. Arrival-based hold caps and headway
rules stay unchanged, including the existing allowance for one late asker's dwell. No new op or saved request field
(see [leg 1 findings](../../research/leg1-lost-ask.md#v35-bounded-correction)).
The server takes `rail.call {id, dir}` from the halt's platform or aboard: within 10 m of the train's pose now, plus
its length (7.4 m) and what it travels in a 10-tick lag window (a coarse line path in `src/sim/railway-line-path.ts`),
and the train's own tick clears the digit as it leaves the halt that way.
The platform chip stays greyed with **Stop requested** until that departure.
A request made mid-run replaces the leg from the train's pose that tick, at its speed, when it can still brake for the
halt (about 57 m at cruise); inside that it waits for the next train that way, and the passenger's prompt already
names the following halt. A leg row holds its start, entry speed and destination in cm (`from`, `v0`, `dest`), and the
pose reads only the row, so a stop that moves never makes a running train jump. With requests only behind it a train
turns back early at the next halt it can stop at (LOOK, as lifts do); with nothing asked anywhere it sweeps end to end.
The service stops need no request: the village going home while the Q6 kit is owed and none is aboard, Far Head while
it is aboard, the quarry going out while the footing wagon has room and the pier still needs footings, and the pier
while the wagon carries footings; the wagon's roll-out counts as a request at line 2's village end. While anything is
asked, a service stop ahead that wants the other way is where the train turns, so an ask never turns it back short of
an errand it still owes (the independent review found a Far Head lever pressed again and again starving the kit, and
the wagon the same way). Dwell is 5 s at every stop (the 1.5 s call dwell is gone), and a
request at the halt a train stands at, leaving that way, may restart its unextended dwell once. Owner calls behind it: "Stop on request"
and the passenger request (decisions, 10 November); the two handles, LOOK turn-backs and replanning are recommended
details logged in the plan. Not tested on a device.

**Leg 1 boarding correction candidate (13 November 2026, v35).** Laying a section restarts the full 50-tick dwell
of a train standing at the previous stub end when it is redirected outward. Its original arrival tick still anchors
the end and Ring Island hold caps. Each still-open old Stack head now offers the existing outward request lever once
the line extends beyond it, including heads 1 and 2. A late player can request another outbound stop. The bot uses
that lever when no train stands there and repeats if the request is consumed during its walk. No new op or saved
request field. Physical boarding, lever placement and the updated bot await browser verification.

**Stack head levers, order and plaques (13 November 2026, view only).** A head's two levers stand in the order of
their ways: the homeward one at the stop (10 m short of the platform's end), the outward one 4 m further out, toward
the railhead. Both plaques face the platform (the outward one faced the track) and are twice the usual size, 48 by
18 cm, so the pair reads from across the platform: "Village" and "Stack railhead" (existing placeholder names).
Heads 1, 2 and 3 share the rule; High Gorge's single lever, the Railhead's and Ring Island's are unchanged. Local
view; no op, state or reach change (both knobs are within 4.7 m of the point the server judges `rail.call` from,
reach 12.6 m). Not tested on a device.

**Where a lever stands, and what it says (14 November 2026, view and Place data; [running-side](../../plans/running-side.md), steps 1 and 2).**
The lever rule: a lever stands on the platform its train stops at, 0.8 m in from the boarding edge and 1.4 m from the
end that train leaves toward. Built so far for the halts with one platform, whose train goes home: **Camp**'s lever
moved from the buffers' end to the Village end (21.2 m along the platform), **the Pier**'s from the seaward end to the
landward end by the ramp (19.2 m), and **the Railhead**'s from 6 m short of its sliding platform's far end to 0.6 m
from its home end (18.4 m; nearer the end than the rule's 1.4 m, to stand off the rack on the same platform), riding
out with the railhead as before. The Quarry's, Far Head's, Ring Island's and the
island's levers have not moved (the first three wait for right-hand running, which changes the way they call). Every
plaque now carries a solid arrow at the end it points to, the way that train leaves along the platform, beside the
name, and every lever's prompt names where its train goes: **Request stop: to Village** (draft wording, the middle
halts' existing form, now at Camp, Far Head, the Pier, the Railhead and Ring Island too).
_Why (owner, 14 November: "the signal to request a stop is right next to where I deposit the footings")._ The Pier's
lever stood 3.1 m from the pier head's jib and the Railhead's 3.2 m from its jib, both inside the jib's 4.6 m prompt
reach, so with a footing on your back the nearer of "Request stop" and "Set the footing" won the button. Now the
Pier's lever is 22 m from the jib and 13.1 m from the pier rack (7.3 m between the two reaches), and the Railhead's is
21 m from its jib at every bent. Its rack is on the same 25 m platform, so 3 m is not to be had there: measured from
the knob (the prompt follows the handle), the two prompts' reaches end 1.58 m apart with the handle at rest and 0.96 m
with it pulled over, the least there is. Every generated halt lever keeps at least 3 m between its knob's reach and
the reach of every rack, jib, frame, seam and kiln, over the handle's whole travel (`test/halt-lever-place.test.ts`).
**No lever offers an ask the server would refuse:** the prompt uses the server's own position test for a lever ask
(within the platform's reach of its middle, and no more than 2.6 m above or below 0.4 m over it), so jumping above a
lever or standing past a platform's end shows no prompt instead of one that is denied. And while you carry a footing
**and stand where a footing is worked** (inside the reach of a rack, the stall and cradle, the pier's frame or the
railhead's jib), a lever counts 8 m further off for the Interact pick, so the footing's action wins there; anywhere
else the lever competes as it always did (a loose pile beside it does not beat it), and with an empty back the lever
at hand wins. Local view; no op, state, catalog or server change. Not tested on a device.
_Known, not fixed here:_ a loose pile's pickup is offered as runnable while a footing fills your back, though the
server refuses it (`sources.ts`); it should be greyed.

**Riders' coach and Home's stop (16 November, R2b, v57).** Every line with a rider route has the dedicated
coach directly behind the players' car. Home keeps its track: line 2's stop moves from s 18.25 to **21.65 m**,
and Ring Island's mark moves 3.40 m on. Their freight cars keep their old world positions. The longest train's
rear reservation is **16.10 m**; signals, end blocks and the Works' role-based kit, footing and steel decks follow.
Home's actual coach train retains 0.05 m past the spur points and 0.4533 m before the players' deck end.
High Gorge's crossover moves 3.40 m toward Home to s **3192.00–3214.00**, leaving the full train straight at its
unchanged stop (0.30 m tail clearance); its platform and concourse stay put. At served Stack heads the players' car
stands 0.70 m from the west deck and the coach stands 1.00 m from it.

**Trains keep to the right, and the lever you pull is on your train's platform (14 November 2026, view; [running-side](../../plans/running-side.md), step 4, with step 3's catalog; local branch, ships with the v45 reset).**
_Why (owner, 14 November: "the train then goes left-hand side instead of right-hand side towards the pier... the
station directions should be swapped at the quarry")._ No rail, platform or deck moved; which way runs on which track
swapped. A train going out (away from the Village) runs on the original track, the one the first platforms stand
beside (the Quarry's south platform, Far Head's east, the Railhead's and Ring Island's east); a train going home runs
on the second track, 4 m to the west, beside the second platforms. Line 1 does the same between its turnouts. At an
end the arriving train runs straight in to the east platform and the leaving one takes the end's crossover (Far Head
before the pier, Ring Island) or turnout (the Pier, the Railhead, a stack head) out to the homeward track; the engine
still faces out, so it propels its cars home as before. Past the pier head each end's crossover is drawn as points
(turnouts step 7): the Railhead's, 50 to 30 m short of the deck's end, at every head (it moves out with the head), and
each stack head's and High Gorge's on the greybox deck, with blades that lie for the next train, timbers under both
tracks, wing and check rails and, at each toe, a lever between the tracks (the deck's edge is on the other side).
Ring Island's crossover is drawn as points too, as two right-hand turnouts (J11, 26 November). **Levers:** a first platform's lever calls the train going
on and stands at the platform's far end (the Quarry's south lever: **Request stop: to Pier**, or to Far Head before
the pier is laid); a second platform's lever calls the train home and stands at its Village end (the Quarry's north
lever was already there; Far Head's west lever moved 19.2 m from the crossing end). **While a halt is the line's open
end** both ways stand at its first platform, so that platform's lever calls the train home from the Village end, and
the second platform's lever hangs chained, plaqued Village; when the line grows past it the first platform's lever
slides to the far end (7 m/s, no prompt while it moves) with the next end's name on it and the second one unchains,
after any retained old-end train has cleared. An old-side standing train or committed inbound turn keeps the
homeward lever live; after it departs, both levers chain until full block clearance. Accepted server reach and
train selection use the same rule, so an old-side lever cannot invite a future train onto the other platform.
That is Far Head before and after the pier, the Railhead before and after the rivet (its east lever goes from 0.6 m
off the home end to 6 m short of the far end, where it stood before 14 November: nothing is set at the jib by then)
and Ring Island before and after the stack line opens. The joint's and Ring Island's levers stand 9.5 m from their
platform's middle toward the end their train leaves by, not at the very end: the server takes an ask within 12.6 m
of the middle, and those platforms are 25 and 40 m long (Ring Island's home levers moved from u 457 to u 438.5,
3.1 m clear of the steel yard's reach; the joint's west lever from u 253.5 to u 238, beside its plank crossing).
Camp's, the Pier's and the Home island's levers are where they were, and the stack heads keep one platform with a
lever each way. The signal on a first platform drops for its lever's way. The plaque's arrow and the prompt follow
the way the lever calls now. **The Pier after Q7 (14 November, step 5):** its homeward-only service boards a new west
platform, s 719–741 at lateral -6.95, on piles. The platform and its plank crossing appear when Q7 completes; before then the
east terminal platform still serves the train home. After Q7 and any retained departure clears, the east lever
chains and its signal stays up; the west lever offers the existing **Request stop: to Village**. Its 9.4 m start ramp
meets a plank crossing centred at s 708.4 (s 707.2–709.6), beside Q7's work deck. The planks clear today's longest
stopped train by 4.20 m and the train with the riders' coach by 0.80 m; the ramp starts level with the planks' top (it began
0.17 m below them until 18 November, a step that bumped and slowed a walker) and rises 0.50 m at about 3.1°, with no
ramp to the seabed or off the far end. Q7's rack and shelf are absent whenever the crossing is walkable; the frame
stays on its piled deck after completion, and each player's unopened personal box stays there too, clear of the
planks. Level-check checks the shared completion gate, simultaneous-piece clearances, the clear walk to the east
ramp and the maximum jump/glide from the west roof against the railhead gap.
**Departure origin (14 November, review fix):** the Server train row now keeps the far-end departure
coordinate in `origin`, replicated and saved. It survives a growing line, a moving stop and replans until the next
halt. Train decks and shared rideable bodies read it directly; no tab remembers a different departure side, and
the Railhead merge used by those bodies no longer slides on a tab-local clock. The complete old departure path stays
until every car clears it, rather than easing only the reference point when the line grows. Its accepted old end
block and signal also remain protected: a train cannot plan through that block until the whole retained departure
clears. This includes an inbound train already committed to turn back at the old end. Tests: `test/railway-r4a-views.test.ts` (every stage's lateral, no sideways jump),
`test/halt-lever-place.test.ts` (ends, the server's reach, 3 m from every worked site),
`test/prefab-halts.test.ts` (every lever's ask is taken at eight stages); look:
`dev/look/evals/running-side.ts`. The review fixes add the accepted origin field and the Pier west catalog entry
to the shared v45 reset; no new op. Not tested on a device.

The two Server-owned lines run at
20 m/s: camp–village, and village–quarry–Far Head. Owner platform carry keeps a rider
aboard; train schedules receive no away credit. The first line-2 service moves Q6's kit from the forge: 32 minted
logs and 32 already-poured rails, aboard the train, then atomically onto Far Head's rack and shelf. Every unit
stays in the existing conservation accounts. The bot reads those counts from state, independently of rack artwork.

Two sixteen-unit carries of each material fund Q6's 32/32 frame. The machine lays the last stretch to the pier;
the live completion edge fires rockets over the pier and village, without a banner. The production bot continues
after Far Head through `boiler`, `TRAINS`, `train called`, `train ride`, `Q6 stocked`, `Q6 funded`, `Q6 laid` and
`pier`; its friend observes Q6 completion. The final parked machine requires ordinary grounded hops over its low
deck, with dry support checked every 3 m. Earlier route waypoints and checkpoints are unchanged.

Both accepted-seed halves pass without recovery. The boiler half reaches boiler at 3.1 s and TRAINS at 46.9 s;
an additional first-line ride reaches the camp call at 47.7 s and village at 72.9 s. The Q6 half reaches call at
14.7 s, ride at 78.0 s, stocked at 78.6 s, funded at 93.0 s, laid at 120.8 s and pier at 157.1 s. These are seeded
bot times at 1×, not first-visitor pacing. Opened photos show the carried boiler, wake puffs and arriving halt
pieces, the completed pier with rockets, and the northward Ring Island view (`greybox=sickle`).
[B8's record](../../plans/line2-part2-greybox.md#b5b8-proof-record-8-november) links the manifests and limitations.
`WORLD_NS` v21; not tested on a device. The orchestrator owns the long final pass and owner playtest guide.

## Line 2 work train

Once commissioned at [either garage](garage.md), the work train rolls out from the Village when the road is clear. Its red and gold six-axle cargo engine runs at the line's fitted speed. Two open cars show the strapped supplies and crates aboard, and players can stand on the decks. Passenger trains answer the levers and carry seated riders.

At the Quarry the work train picks up homeward stone on the siding, leaving the main track clear for passing trains. It gives through traffic priority at first. After 100 ticks (10 seconds) from arrival, it gets the next safe gap to rejoin, once trains already committed through the points have cleared.

## Home passenger bench

A guest at the south welcome post can reserve one of four bench places on a direct outward passenger service. The gold platform ring identifies the Village road. The matching ring rides on the assigned seat. Walk aboard and use the ordinary Sit to claim the marked place. An unused hold ends when the train leaves. Standing riders can stay aboard. For a request stop, the reminder appears when the onboard lever offers the ticket's stop. Use the lever to request it.

## Production boiler and train authority (8 November 2026, job A)

Playtest marks record server-accepted boiler takes/fits and train calls, live train unlocks and Q6 funding/laying,
and Local train boarding and arrival within six metres of the completed pier end. Refilled shared state establishes
a baseline without replaying achievements; being near the pier while swimming or under its deck is not arrival.

Q5 completion casts one revision-fenced boiler at the forge apron. Its carrier needs an empty back; fitting it at the
old camp train enables two Server-kind train schedules at 20 m/s. Calls are judged from the actor's halt position and
height and take effect at the next stop decision. An absent carrier keeps the boiler through the existing beam grace;
a longer absence or an unreachable aged drop returns it to the apron. No new control or presence field is added.

The line-2 village train loads Q6's kit: up to 32 counted logs and 32 rails moved from the forge rack. At Far Head one
atomic arrival unloads both onto the depot rack and shelf. Players carry them into Q6 (546–742 m, 32 logs/32 rails),
which lays 64 rail pairs to the pier. Counts include cargo aboard, and trains receive no away credit. This is the
headless authority and adapter API; the boiler, halt, train and pier presentation follows in jobs B/C. WORLD_NS v21.
Serves DESIGN.md **Clear authority** and **Enjoyable alone and together**. Not tested on a device.

**Replicated mover time (job A clock correction).** Trains and the depot cart read the same `adapter.read.tickNow()`
presentation clock. A session sends `r:clock` twice a second; the server echoes the token with its precise 60 Hz room
step, rate limited by host steps. The tab anchors that step at the local round-trip midpoint, removing the one-way
latency offset between players. Small corrections slew at 90–110% clock rate so running decks do not jump. Action
prediction retains its conservative receipt-time clock. Remote riders retain the existing Owner `riding` coordinates
in the shared platform's frame, reconstructed on each tab's drawn deck rather than delayed world presence.

**Split-rock and the Roundhouse, dormant blockout (8 November; J2).** Default visits include a limestone ring
with a sealed throat, a narrow sea-facing walk-in cleft, a cold kiln, a roller road and a halt rack with a broken
sample footing. At Home's turntable, a low stall ruin holds a tarped shunter and wagon behind a cracked slab,
with two empty sockets. These are Local views with owned static colliders; there are no Works actions or stock
yet. `?works=0` disables both for comparison. The outcrop and stall each use one coloured box batch, plus one
boiler cylinder. The smaller 4 × 9 m stall clears the existing path and rotated hall; its road bends from the
table. Serves DESIGN.md **7. Telegraph everything** and **11. Show, don't tell**. Not tested on a device.

Loose boulders on the classic island use three sizes of the cliff kit at their seeded positions. The five mineable quarry and Works rocks are grey. Their clustered lumps and orange bands mark the rocks that yield stone.

At High Gorge, sandstone headlands rise either side of the Stack Line halt. From the carriage, the near shoulder opens onto the zigzag. Three courses of retaining stone carry each turn back into the north wall. The stair reaches the powered pick on the earthy 85 m rim. Higher crests stand out along the split, and the south wall opens at both mouths of the incline bore. A deep lintel spans three courses of sandstone on each side. The cheeks flare towards daylight where the train leaves the rock.

**Split-rock and the Roundhouse, live (9 November; J4).** The forge casts the breaker onto the boiler's old
pedestal: a 1.4 m broad-faced hammer with gold motes, under a tall steam plume, and a whistle that carries about
900 m on the frame it appears. The boiler uses the same call (`forge-call.ts`, Home flow findings 2 and 3). **Take
the breaker** slings it on your back; **Strike the seam** at either seam swings it (a raise, a short hit-stop at
contact, chips and a thump). The stall slab pops apart in three pieces; the throat's three slabs topple into the bowl,
land with a thump and dust, sink, and leave rubble, and whoever struck gets the sea switch's pull-out camera. **Fill
the kiln** at the open cut stacks logs across the frame and stone in the hopper. When it lights there are chuffs,
sparks, a rush up the chimney and a glowing mouth; each cast rolls a footing 4 s down the roller road onto the rack.
A footing (**Shoulder a footing**) is a pale block with an iron band, carried high on your back with a stoop. You
walk at a footing's own pace (3 m/s, sprint 1.3 times that), or 5.4 m/s when a friend uses **Help carry** (presence;
**Let go** ends it). Your drop control puts it down as a block on the ground. At the stall, **Set the footing** lowers
each one into its socket; the second raises the frame in 3 s of pieces and slides the tarp off. **Fit the cradle**
bolts the rail arms onto the wagon until they turn brass. **Turn the table** sends one choreography from the accepted roll-out
(works-late-game step 5, Local): the shunter pushes the wagon onto the disc, the disc turns 2 s with both on it, the
wagon rolls off onto line 2 to wait, and the shunter backs on alone, turns back and returns to the stall. Each vehicle
sits between its two bogies, so headings ease through every corner. The table no longer turns on the press; it is
offered only once the cradle is fitted (the sim refuses a turn before), and never while a turn is pending or once the
wagon is commissioned (owner, 10 November: only when ready, and not a toy after the wagon leaves). The stall's finished
roof pitches up to its ridge from eaves on the ruin's posts, its walls closed to the eaves. The bowl's trees are
cleared locally, and its two limestone rocks
are chopped like line 1's. Serves DESIGN.md **7. Telegraph everything** and **8. Enjoyable alone and together**. Not tested on a device.
