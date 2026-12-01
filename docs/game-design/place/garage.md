# Place ? Garage and steel car

[Place overview](../place.md)

**Cargo train.** Once the first steel reaches Home, select Line 2 and install the Cargo train at either town garage for two shared steel. The room commissions one [work train](trains.md#line-2-work-train). The tile reads "Rolling out" until the train enters service at the Village, then "Running".

**Cave diesel.** Once the first cave section is laid, Home's post offers one permanent upgrade for one steel from the shared pool. The single fit is Strong. At West landing the train couples a visible kit flatbed and can carry up to two section bills at the same 20 m/s, subject to available kit. On the joined lap the cave engines keep the flatbed and their West landing fitting stop. Home's five-bay hall gains its sixth shell at 130° when the cave upgrade opens, before any steel is spent on the fit. The parked cave copy appears in that bay once its shell is up. Port Quay's five-bay hall displays its cave copy at 275°. Bringing a copy onto either table closes that site's bay.

**The garage at Home's table (garage-install-moment G1/G2, moved by X1):**
once the footing wagon has coupled and the shunter is back in its stall, a works copy of the engine and its first car
stands along the bridge. Modern copies centre their full body over the turntable. The installer sees a translucent preview of the incoming engine on the rails. The crane drops its fitting, the new body appears at the 320 ms impact, then its wheelsets run up. Players watching the table see the same impact. Restoring the room shows the adopted fit immediately. The post's brass knob turns orange when an installation is ready and green after fitting. The stand lies radially at bearing 85°, 6.5 m from the table centre, with the jib and
crew behind it and outside the sweep; the jib's arm is parked away
from the table over the grass; when steel is home the arm swings round over the stand (a pull on its cord and a
clank), the longer boiler lies there under its hook and two crew figures wait by the mast. The pallet is north-east
of the post. Interact at the post opens
the garage ("Look at the engine") on a camera from bearing 15°, and the deck turns the copy a quarter turn for it, nose
to the stand. HUD notifications appear above the open garage panel.
In the garage the Longer boiler tile reads "Needs steel", then "Ready", then "Installed", and the old Boiler reads
"Replaced". **No try-on (owner, 14 November 2026: "I don't think the try it on part makes sense. That should
just be installed when I have the necessary resources."):** a part installs directly when the room has what it needs.
Before steel the Longer boiler's panel shows its bill where the button would be ("STEEL 0/1": what it needs, how much
is in) and no button; Interact and the hold do nothing there. Its pale ghost still marks its seat on the engine, and
the rows still show what it will change. With steel home the bill is gone and the button reads "Install". "Try it",
"Trying it on", the part resting on the engine and coming off again are removed.
**Choosing a tile changes the picture (owner, 14 November 2026: "Also, I feel like there should be some visual change,
and I'm looking through the different wagons, whatever makes sense."):** the camera eases to a newly chosen tab or
part instead of cutting (about a third of a second); the chosen part gets a gold frame on the works copy that settles
onto it from a little oversize: a whole frame when the room has the part, the game's dashed "a part goes here" frame
when it does not. The whole "have" frame is solid polished gold, opaque and still, so a part you own does not read as
a part to come; the dashed frame keeps every ghost's see-through 0.6 and its 6 s breath (owner, 18 November 2026,
[decision](../../decisions-look.md#d-2026-11-18-decisions-page-look)); and a car the room owns that the copy does not carry (the rail and kit car, the footing wagon once
coupled, the steel car once the longer boiler is on) is drawn as a pale ghost flatbed where it rides behind the first
car, the Cargo camera sliding back along the train to it. A replaced part has no frame. The frame and ghost hide
through a hold and a moment. There is no button and nothing is tried on: no real train changes until an install.
Local: nobody else sees a selection. Per tab: Engine frames the barrel (Boiler, Longer boiler, with its seat ghost)
or the nose (Plough and headlamp, dashed); Cars frames the bench on the first car; Cargo frames each car's place in
the train, with the ghost for an owned one. Looks frames the roof's place over the first car (dashed). Whistle
frames the chimney's cap, where the whistle's steam leaves. On Looks and Whistle the
table holds still (it used to turn idly there, carrying the frame behind the engine), and the Whistle shot is its own
camera row on the chimney (it was close on the cab).
**The 20 m/s upgrade (G-a, 16 November, v53):** after the cradle is fitted and the table turned, the works copy
stands on the table, the post is orange, and the **Blast pipe** tile is Ready with **Free: the 20 m/s upgrade**.
One Medium hold (900 ms) sends `rail.install { line: 1, part: 1, revision: 0 }` for both Home lines. It spends no
steel. The server refuses an unfitted cradle, an unturned or busy table, an unsupported line or part, and a stale or
repeated fit; its actor reach remains the Home table post's. Turning alone leaves both lines at 14 m/s and the wagon
in its stall. The armed deck stays on road 0 through the wait and install; the orange post and offered part show
what comes next. The garage copy stays aligned with those rails, including while browsing. The deck makes its
one outbound turn with the wagon aboard, then follows the existing shunter return. Acceptance sets both line fits
to 20 m/s; each active train adopts at its next Village stand. The
blast pipe lowers through the copy's chimney and its chuff quickens. The wagon's roll-out starts five seconds after
acceptance, allowing the install to settle before the shunter takes the table. The garage closes for the roll-out
and returns when the wagon has coupled and the shunter is home. A Village train can wait at most its dwell plus
the install hold and roll-out: `TRAIN.dwellTicks + WORKS.upgradeTicks + WORKS.rollTicks` (240 ticks; 24 seconds).
The longer boiler remains part 2, needs landed
steel, and stays free. The boiler-fit copy remains “The first install. It woke the trains.”

**Steel is spent.** The footing wagon carries six footings a trip. The bigger cradle has left the Cargo tab and
its four steel stay in the pool ([25 November](../../decisions-core-loop.md#d-2026-11-25-order-picks-answers)).
The Big boiler follows the longer boiler once all four
sections to High Gorge are laid: 6 steel, 30 m/s, the same cars, adoption at the next Home stand. Its install
moment's wheels start from the longer boiler's rate (25 m/s) and run up to 30, as every other install starts from
the boiler it replaces (owner, 18 November 2026, [decision](../../decisions-look.md#d-2026-11-18-decisions-page-look)). Its own braking
row is 3.5 m/s²; at cruise a request 128.57 m away is too late and one 128.58 m away can be served.
The paid tiles show Later before their gate, a STEEL have/need bill without a button while short, Ready with the
bill and Install when funded, and Installed after acceptance. Prices and capacities remain the plan's stand-ins.
Both posts draw steel from Home's bay first, then from the cast bars still on Ring Island's rack. Steel aboard
a train joins the pool again when it lands. Screens count both stores, and each stack shows the bars remaining
at its own site ([shared pool](../../plans/shared-pool.md#6-steps)).
Landed steel still opens stage 2 and the longer boiler,
so spending cannot undo either. Bay 150° opens at stage 2. The boiler stand hides most of its stack from the post,
so a low token pallet at the old apron position shows up to six blocks from that same bay.
Both lose blocks when steel is spent from Home. New solids clear an overlapping player first.
Later route steel bills and footing demand are still offline stand-ins; this step adds no route or per-line trade.
Proof and remaining limits: [Garage choices, step 3 as built](../../plans/garage-choices.md#7-steps).

**Quick or Strong, a line at a time (24 November, garage step 4).** Once a new line can be built on, the room fits it
at Home's table with one of two boilers: the north–south line from the incline's last lay, the bay line from the bay
cut's first lay (owner, [24 November](../../decisions-rewards.md#d-2026-11-24-garage-step4-strong-window)). **Chips:** a
row of line chips stands above the garage's categories, one for line 2 and one for each open trade line (catalog names,
"Line 2", "North-south line", "Bay line"), the table's lit. A click, a tap, or Up from the first category then
Left/Right and Interact brings that line's copy to the table (`rail.bring`; nothing turns until the server accepts it).
The chips dim and say the table's busy for 6 s after a bring and 5 s after any install, and while a bring is in the
air. The brought copy arrives under the table's steam puff and toot, wearing its line's row, and the screen lands on
its Engine tab. **The trade's tiles:** a trade line's Engine tab has Quick boiler (25 m/s, the same cars) and Strong
boiler (20 m/s, one more car) side by side. Before the line is paid both read "STEEL n/1" or Ready; the first fit costs
1 steel from the pool. The pick holds through the last lay of every built leg the line carries kit for. On the bay
line this is Bell–Canopy's third lay. On the north–south line the incline is already laid when the trade opens.
During the build the other tile reads "Locked while building". Selecting it shows "Locked in until this line's laid."
and withholds Install. After completion the tile reads "Free swap (once)" and the room can re-pick for free. After the
re-pick the other tile reads "Swap used" and Install is withheld. The
readouts are top speed, cars it pulls (2, or 3 with Strong) and "Kit a trip" (1 section, or 2 with Strong) while a leg
the line's trains carry kit for has two or more sections to lay; otherwise that row reads "No multi-section haul" (always on
the north–south line today, and on the bay line from leg 3's second lay). Cars has the four seats; Cargo the kit car
(Installed) and the "Kit flatbed" (Installed on Strong, Later otherwise). The install moment is line 2's large one: the
Quick barrel or the standard barrel lifted from the stand, its wheels running up from the line's row before the fit.
The post's knob turns orange whenever any chip's line has a Ready part. **The bays:** each line's copy that is not on
the table waits in its own bay with its door open and a plate in the line's colour (placeholders: line 2 brass at
170°, the north–south line blue at 210°, the bay line teal at 230°), wearing its row: Quick the longer barrel and
chimney, Strong its flatbed behind. A bay's solids that switch on where someone may stand (its door, its open leaves, a
waiting engine, a copy and its flatbed) switch on together, only once neither you nor a friend stands in them; your
feet within a short step of a top are lifted onto it, and nobody is pushed sideways. **The trains:** a line's trains take its fit only while
standing at the line's own depot (High Gorge for the north–south line, the West landing for the bay line), with line
2's platform beat on any change of row, a swap back included. A Quick train wears the longer barrel and chimney; a
Strong train couples a timber kit flatbed behind its kit car. The flatbed carries the kit that rides on, up to one
section's bill, as crates, and the kit car the bill past it, which the next railhead takes; the crates hop off the kit
car first, then the flatbed. So a train held at a railhead stands with an empty kit car and a loaded flatbed: the
Strong hold's cue. When a swap uncouples the flatbed with you on it, you are first set on the halt's platform. A restore, a late join
and reduced motion get no beat. Strings and colours here are placeholders for the owner.

**The Install (G3, 12 November; sole Home from X1):** at Home, use the garage to install. The Port Quay garage also opens once the cave line is laid. Its table has its own selection, and fits apply to the same room-wide line. With
steel home the garage opens on the Longer boiler and its button reads "Install". Holding it (the button, or Interact)
for 1.2 s is the lift: the barrel rises off its stand on the jib's hook and swings over the engine, and letting go
lowers it. While the Longer boiler is chosen and ready the table does not turn idly: the engine stays at the opening
pose. The completed hold sends the install and the barrel hangs high over its seat and the ghost, swaying, the button's ring
breathing, until the server answers; then it drops, clanks, the button reads "Installed", the bolts go on as the rows count to their new numbers,
steam, the wheels run up, the whistle blows, and the table turns the engine once
round. Skip is offered from 0.8 s after the commit. With no answer in 2.5 s, a refusal or a lost connection the barrel
lowers with the deny sound and the hold can be made again at once. After it the copy wears the longer boiler, the knob
is green, the stand is empty and the jib's arm swings back to its park. **Everyone else (G4, 12 November):** a friend at the table, or with the garage open, sees the same moment from
the server's accept: the barrel lifts off its stand in 0.4 s, drops, the bolts go on, the whistle blows (it carries
across the island, quiet at distance) and the table turns the engine once round. Nothing is taken from them: their
camera and input are theirs and Back still leaves the garage. Whoever stands on the deck rides it round when it turns (this show-off, the garage's turn for its camera or the shunt's), turned with it, and every player sees them on the deck. Jumping or stepping off it, they keep only their own speed, not the deck's, and land on the deck or in the shallow pit (a step off near its end at a walk can still climb the pit's bank). When the deck stops, anyone under it in the pit is moved out of its side at their own height, staying in the pit (18 November). On a phone the touch stick and buttons step back while the garage is open; its own buttons take touch. A friend more than 30 m from the table with the garage
shut gets the banner above instead. A refused install lowers the barrel at once; one the server accepts after the
barrel has already lowered plays a short version (lift, drop, bolts, steam). **At the platform (G5):** each line 2
train takes the boiler the next time it stands at the Village, and whoever is there sees it: a puff of white steam at
the chimney, the longer barrel and taller chimney on it 0.4 s later with a clank and a small squash, then a whistle.
Riders keep their seats. Not tested on a device.

**The steel car, a greybox (13 November 2026; [fourth-car](../../plans/fourth-car.md), V1 and V2).** From v33 a line 2
train that wears the longer boiler pulls one more car, last: a grey flatbed the kit car's size with an orange stripe
down each side and four short black stakes, 7.4 m behind the passenger car, or 11.1 m behind on the train that has
the footing wagon (line 1 never has it). Its deck is flat and
solid, with no seats: you can stand and ride on it, and the "Request stop: <halt>" prompt works from it. Line 2 stands 21.65 m along at the Village,
with the riders' coach behind the players' car. The coach move kept the freight positions, so the wagon train's steel
car is off the table's deck, 0.18 m from the garage
stand's nearer leg. **Coupling:** it comes on in the platform beat above: a second puff of white steam at the tail
with the chimney's, the car there 0.4 s later, and a second clank from the tail 0.3 s after the engine's. A reload,
a late join and reduced motion just show it. A train that joins from the shed grows it in with its other cars.
Anyone standing on the track where the car arrives is set on its deck (on their own screen; nobody is pushed or
launched). **Steel** rides on the steel car of a fitted train, two abreast, up to six, and on the kit car of a train
not yet fitted. In today's game that is one trip at most: the works casts twelve steel in all at six a trip and the
install needs one home, so after an install the car carries the second trip or none, and then runs empty until a
later steel part gives it a load. **At the Pier** only homeward trains stop, on request. A plain train's steel car
stands beside the halt deck's landward end and the top of its west ramp. Its platform side leads onto that deck
or ramp; the opposite side leads onto the trestle at rail height. The wagon train's steel car stands 3.7 m further
landward, wholly before the halt deck and now beside the longer west ramp. Its west side faces the ramp; its east
side faces the trestle. Walk south down the ramp to the crossing and then east to Q7's work deck; walking past the
outer edges still leads into the sea. These are the standing geometry's landing surfaces; stepping off each steel
car has not been separately playtested in R2b.1. **In the garage** Cargo has a fourth tile, "Steel car":
"Later" with "Comes with the longer boiler. 6 steel a trip." before the install, "Owned" with "Came with the longer
boiler. 6 steel a trip." after (placeholder strings). The parts strip scrolls the chosen tile into view. At phone
width the garage hides every part's description line, this one's too. "Cars it pulls 3 to 4" on the Engine tab is
unchanged: exact on the wagon's train, one more than the others pull. Not tested on a device.
