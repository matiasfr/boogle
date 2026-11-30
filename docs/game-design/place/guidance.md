# Place ? Guidance and station guides

[Place overview](../place.md)

### Guidance after removing the objective

In production, station phase guides read accepted room state. Jump in opens a separate seeded room when available under Pause → More → Jump in with Dev enabled or inside a jump room. Removing the Jump in rows was postponed on 30 November ([alpha wrap-up](../../plans/alpha-wrap-up.md#what-happens-to-each-committed-effort)).

When Far Head casts the boiler, the forge whistle sounds over the pedestal shot. The camera then holds for two seconds on the old train at Camp. A dashed gold boiler stands in its saddles until the fit. At the pedestal, Station 6’s drawing shows the matching boiler on the train. The first bridge’s paired lamps brighten in sequence from Home toward Camp while the boiler waits or travels.

**Boiler repair (5 November, solo design pass topic 2).** The old train exposes empty brass saddles matching the carried boiler's two bands. The boiler waits on a low pedestal at the forge apron; fitting seats the same part before the existing wake. This supersedes the earlier relationship weakness recorded below. Local presentation follows existing boiler/trains state; carrying, drop ownership and delivery stay with the cargo work.

The 5 November prop art pass gives that shared boiler broad end bevels, two matching golden bands and sparse shining motes while waiting on its pedestal. While it waits, the forge's call (a tall pale steam plume and a whistle when it's cast, `forge-call.ts`; [home-flow](../../reviews/home-flow.md) finding 2) rises from the forge's chimney, not the boiler: the owner found a steaming boiler that can't yet be taken read as an engine already running (9 November). The boiler fits the old train at once. Its chimney stays cold until the depot cart rests; then both lines wake and the forge casts the breaker on that same server tick (R1a, 16 November). The Far Head show, pedestal, crane lift and forge call remain on Q5's completion. The boiler shows **Pick up** (the great beam's prompt; it was "Shoulder the boiler" until it moved onto the rope); an ordinary load is set down first. Another big load or a held object greys the prompt with "Empty your back first", as for the great beam and footings. The train has solid saddle feet and posts supporting its existing roof. The low cart's grip now connects to its sidewalls, with shallow bearers under the existing four-log rows; every counted log still uses its original cargo transform. The Blender-authored rigid shells keep all existing world positions, collision, capacity, timing and train wheel/rod motion. [Art measurements and evidence](../../research/boiler-cart-art.md).

**The forge's hand-off (15 November, [forge-call-handoff](../../plans/forge-call-handoff.md#as-built-15-november-2026)).**
Far Head's shot and the pier's show end on the thing to touch next. Far Head's shot runs 8.5 s: 6 s over the trestle
(the Act 2 card is up from 1.5 s to 6.0 s), then a 2.5 s cut to the forge's pedestal, then a cut home. The pier's show
gets the same 2.5 s shot 3.5 s in, after its rockets, only if the breaker still waits on the pedestal; it is a shared moment (every page that sees the edge live, the
one highlighted skip, behind a reward card, none under reduced motion or on a reload). The forge's call sounds as the
cut lands, not under the show's own whistles (at the hand-back after a skip; 3 s into the show where no shot plays),
and the plume starts with it. A player on foot comes home looking toward the forge; a rider, a glider in the air and
someone hauling keep their view. A banner queued behind the act card (the glider's) waits for the shot to end.

While a part waits, the forge's crane holds it 1.6 m over the pedestal, turning slowly: the jib swings over on the
cast and lifts on the call, which is what the cut shows; a reload shows it held. The boiler stays cold and is lifted
side-on to the cut's camera, the hook on its dome. The breaker lies on the pedestal until the call, then the hook
stands it up by its head: upright, head high (3.9 m over the pedestal's foot), at twice its carried size. Its cut
has its own framing, 5 m off and low, looking up, so the hammer is tall against the sky; steam hisses out round the
pedestal for 3 s as its call sounds. Three little guys stand on the forge's side of the pedestal, off road 1,
and wave at a player within 30 m, and at the camera while a cut stands there; they go when the part is taken. A board off the forge rack's end shows the waiting
part in the saddle's gold dashes. The call repeats at 90, 180 and 270 s while the part still waits (never while you
are within 30 m of the pedestal); the first repeat thickens the plume from 22 puffs to 33. The waiting part's take is
offered within 6 m of the pedestal's centre, with a 6.6 m server allowance. A boiler put down mid-haul keeps its
3.6 m prompt and 4.2 m server allowance. Seated riders keep their train request or stand prompt. The recorder marks
`boiler approached` / `breaker approached` on first entering 30 m while that part waits, once per part per page;
the existing server-confirmed `boiler taken` / `breaker taken` marks finish the measure (use `mine: true` for this
player's take). A late join beside a waiting part starts the measure there; a dropped boiler does not restart it.
The target is a take within 20 s of that approach, alongside 2 min 30 s from Q5 and 3 min from Q6.

#### The forge crew's foreman

The middle of the three, facing the part from the forge, is the crew's foreman (owner, 18 November:
[the boiler's guide](../../decisions-characters.md#d-2026-11-18-decisions-page-characters); [brief](../../brainstorms/boiler-guide.md)).
He reads apart at a glance: a deep blue coat among the oranges and the kit's hammer always in his hand (a placeholder
look; his look, name and quirk are the owner's). In each stage, the first time you come within 10 m of him he says one
line in a bubble (the residents' bark bubble, held 2.6 to 6 s by its length); within 3.3 m Interact offers Talk on the
shared talk card, whose lines turn over on each Talk, with his `…` while one is unheard in the stage. He stands where the
three always stood, 3.1 m off the pedestal's centre on the forge side, so the pedestal's take (6 m, measured to its
1.3 m edge) wins on and beside the pedestal and Talk wins only on his side, in front of the forge. His bubble and Talk
wait while anything else holds the input (a card, a show, the garage, the fall, another talk) or a moment has the
screen. Stages, from accepted state: **boiler** (on the pedestal); **held** (the boiler on a rope or put down anywhere);
**breaker** (on the pedestal; the fit casts it on the same edge as the trains wake, so the trains' line is this stage's
second Talk); **seam** (the breaker taken, neither the Roundhouse slab's seam nor the cut's throat struck). He goes
when the first seam is struck. In held and seam the other two have gone in and he stays at his spot, facing the next
place with his arm out (a new `point` pose in the folk kit) while you are within 30 m: the old train's saddle, then
the Roundhouse slab's seam, the nearer one (34 m off). His lines are drafted
words for the owner's edit ([`FOREMAN_LINES`](../../../src/entities/railway/forge-guide.ts),
[drafts](../../brainstorms/guide-lines-drafts.md)), and his card's name stays his role, "Foreman", until the owner names him. Local presentation over the railway rows: no
state, command, wire or save change; a reload, a late join or a `?from=` jump finds him in the current stage, and his
once-a-stage bubble is once per page. No collider. Serves DESIGN.md 7 (Telegraph everything).

#### Station phase guides (Wave 1)

The shared phase-guide helper ([`src/components/phase-guide/view.ts`](../../../src/components/phase-guide/view.ts), stage
queries in [`stages.ts`](../../../src/components/phase-guide/stages.ts)) now drives Sleeves, the forge foreman and three
Wave 1 station guides ([brief](../../brainstorms/phase-guides.md)): the **kiln hand** at Quarry halt (beside the roller
road path, 7.96 m off the rack, approach bark on stall stages, pointing up the cut/kiln/rack), the **roundhouse hand**
at Home's Roundhouse (NNE apron, 4.98 m off the garage post and clear of road 2 and the stall sockets, approach bark on
stall/cradle/turn/steel stages), and **Hooter** upgraded on Ring Island (`…` + Talk over his existing whistle rota, no
approach bark, keeping his existing `HOOTER` lines alongside drafted stage lines for the Meet, steel works, steel
home and High Gorge). Every new character is unnamed (role label only) with drafted copy for the owner's edit
([drafts](../../brainstorms/guide-lines-drafts.md)), uses `addLooker` with no collider, and settles into one relaxed idle remark with no `…` or wave once its phase
is done. Local presentation over accepted `ReadWorld` rows; no sim, wire or save changes.

At the five Wave 2 hubs, look for the gorge watch on the approach to the stair, the junction signalman on Bell Rock’s
lower deck, the landing hand on West landing’s landward platform beside the apron, the canopy hand on Canopy Town’s
cloth-side deck, and the quay hand on Port Quay’s Roundhouse-side platform. They offer Talk after their station’s
phase begins. At the fork, the signalman can help with the Canopy barrier while the landing hand helps with the
sea-cave plug. At Port Quay the hand directs a cave-first party back to Bell Rock before White Wall construction.

**Walking-in composition, 4 November:** Station 3's existing bill sits on the source side of its pile so
the unchanged `great beam 0/1` row stays visible. The receiver, feeder, machine and crossing fit are retained;
the 14 November prow move replaces the old 53 m uphill haul with 35 m from beyond Station 3. The proper-axe
chest sits on the forge side of the oak, and the pack sits beside the receiver's feeder, so their pickup
approaches face the next work. The forge's existing bill sits on the frontage above the work. Its output
rack and mouth retain their original positions: moving the rack changed cart-cycle pacing in the full
comparison, so the rail-pickup sightline remains unresolved. The hook pedestal sits toward the first floating
slab, keeping its ring and onward railway in the approach view. The camp's large shed moves south of the
boarding approach, exposing the locomotive and platform. These are Local placement changes using the
existing objects, materials and colliders, with no new copy, markers, rules, bills, unlocks or timing.
The depot rack sits 3.4 m behind its frame along the approach tangent, with its log ends facing the path.
This keeps its entire pickup zone inside the existing server reach. A small log glyph and stock count distinguish
the source from the frame's own bill; the rails shelf has the matching steel badge. Both are boards on posts, as is
the bill (Signs at the stations and racks, below).
The cart retains each waiting
piece until its unload flight launches, and the receiving stock appears as those flights land. Taking flies logs
from the pile to the carrier. Cart stops, route, pushers and arrival sounds stay unchanged; a restored still
cannot show the fresh arrival or explain the wait by itself. [Walking evidence and remaining limits](../../plans/world-cues.md).

Stage-by-stage audit of what the objective text or marker used to explain. These are physical cues already in the round unless a change is stated. A cue's existence does not establish that a blind player understands it.

| Stage / former direction                         | What in the world points there now                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opening: follow the path to the sleeping machine | Wide path, existing Timber Camp sign, footbridge, camp smoke and rusty machine at the path's end.                                                                                                                                                                                                                                                                           |
| Wake the machine; start chopping                 | Machine and its nearby interaction, physical multi-axe reward, consistently choppable ordinary conifers. Tree bands are removed; rock bands remain.                                                                                                                                                                                                                         |
| Station 1: carry logs to the receiver            | Nearby grove, visible back load, frame's material board and feeder leading into the machine.                                                                                                                                                                                                                                                                                |
| Station 2: find logs and stone                   | Next receiver, material board, banded rocks and pieces breaking off under the multi-axe.                                                                                                                                                                                                                                                                                    |
| Station 3: fell and shoulder the great beam      | Oversized tree standing apart, receiver's existing great-beam bill, then the fallen trunk and shoulder interaction. Recognition without the former sentence needs playtesting.                                                                                                                                                                                              |
| Feeding, laying and moving                       | Logs roll through the feeder; machine moves and builds track. No extra cue.                                                                                                                                                                                                                                                                                                 |
| First path: walk home                            | Reveal toward the village, rockets, continuous bridge, edge lamps and commuters.                                                                                                                                                                                                                                                                                            |
| Proper axe and pack frame                        | Physical reward chests with low blue glimmers over their lids.                                                                                                                                                                                                                                                                                                              |
| Double-jump device                               | Pillar beside the new path, device and its existing demonstration.                                                                                                                                                                                                                                                                                                          |
| Forge frame and chimney                          | Scaffolding, receiver/feeder and pieces assembling as the player supplies logs.                                                                                                                                                                                                                                                                                             |
| Turn onto line 2; get rails                      | Turning machine and forge pouring rails onto the familiar rack.                                                                                                                                                                                                                                                                                                             |
| Line 2 station 1                                 | Receiver and material board, rail stub and survey stakes.                                                                                                                                                                                                                                                                                                                   |
| Line 2 stations 2–3                              | Log cart travels to the frontier rack; next receiver and laid track show the destination. Players still fetch rails from the forge unless a partner loads the cart.                                                                                                                                                                                                         |
| Hook and quarry gate                             | Device by the route, rings, slab and lever mechanism.                                                                                                                                                                                                                                                                                                                       |
| Line 2 stations 4–5; glider and sea gate         | From station 4, the little guys' cart brings forge rails with its logs and visibly unloads them onto the separate rail shelf beside the frame. The player does the final carry; the cart waits when forge stock runs dry. Next receivers, tower's rings and summit device, sea gate and visible Far Head remain the route cues.                                             |
| Far Head: head home                              | Rockets at the home end, continuous laid trestle and lamps running homeward. The route persists after the celebration; the reason to return remains a question. The optional Happy Clam sea-stack detour now has a visible return hook beside the trestle, within hook range and at rail height; it solves leaving the stack without a swim, not the reason to travel home. |
| Find and shoulder the boiler                     | **Changed:** the actual boiler and pickup move from behind the forge to the open apron beside the rail rack and return track. No new text or symbol.                                                                                                                                                                                                                        |
| Carry boiler to the old camp train               | Existing rusty locomotive and nearby Fit the boiler interaction. The distant relationship between pickup and receiver is still weak; placement alone does not explain the repair.                                                                                                                                                                                           |
| Trains unlock; stand on a platform               | Wake/reveal, platforms appearing, signals and arriving trains.                                                                                                                                                                                                                                                                                                              |
| Use the second train to Far Head                 | The pier kit physically loads at the village and unloads into the Far Head rack. That shows its cargo payoff once witnessed; its value before boarding remains unresolved.                                                                                                                                                                                                  |
| Supply and build the pier                        | Delivered logs and rails beside the last receiver, followed by the familiar construction sequence.                                                                                                                                                                                                                                                                          |
| End: look toward the shard                       | Pier, buoys, distant shard and existing ending pull-out.                                                                                                                                                                                                                                                                                                                    |

**Owner questions:** round 4's “that's my objective” was carrying the late stretch. Boiler discovery is easier to inspect after relocation, but recognizing the old locomotive as its destination, wanting the second train before seeing its delivery, and wanting to return from Far Head still need a human playtest. A full bot run follows known destinations and cannot verify a blind first-time run. These gaps have not been filled with new helper text. That earlier guidance pass left bands and tree rules unchanged; the approved tree comparison above supersedes those two details. Cart/train naming remains unchanged; crate glows are described above.

**Pre-rebase verification (3 November; historical):** `npm run check` passed (292 tests). The full solo place bot finished all expected beats, saved 77 checkpoints and reported no graphics or page errors. Its on-screen text log contained no objective elements while its internal objective timeline retained nonempty labels and empty transitions. Inspected stills covered the opening after 18 seconds idle, receivers/great tree, first bridge, forge, hook platform/tower, Far Head return, relocated boiler, platforms/train and finished pier. They showed no objective box, orange objective beam or edge arrow; other HUD and world copy stayed visible. The boiler was visibly clear of the rail, rack and crane. The restored train checkpoint showed an empty deck: train cargo is not restored with its saved pose, so these stills do not verify the moving cargo payoff. The full live bot did finish the pier. These results predate the rebase onto `0e4376b1`; use the follow-up job's new manifests for the combined build. Blind discovery, real-time feel, co-op and device play remain unverified.

Falling is harmless: in the water, or down on a shore or a river bank more than 20 m from any path or laid track, Interact reads **Back up the path**. The default shore walk counts along its sampled length: recovery returns to the nearest shore-path point when it is closer than the village paths or laid track. The village comparison keeps the previous recovery paths. **Get unstuck** on the pause view's More page searches nearby dry, level ground using the same safety validator as rejoining, with a clear landing checked against solid scenery. It falls back to the nearest path or laid track if no safe ground is found within 40 m. Classic mode keeps its spawn reset. **More** also holds Start fresh and the volume slider. On non-fresh Place links it opens **Debug**, which has Start over, Skip the walk, Skip chop and carry (fills the current frame), and Skip to the first path, to line 2, to the tower, to Far Head and to trains. The main pause view has mute and fullscreen icons, money and any current carry, Resume, Controls, Graphics, Room, More and Leave.

**The tester's link** adds `&fresh=1`: no tester controls and no Honk touch button. The prototype bar is removed from all pages. Ping has its own touch button beside Drop. Money continues to run and appears in the pause view. On touch, the main button dims while nothing's in reach. On every `?proto=place` page the pause view's controls (every tab, and the drawn pad) list only what this place uses, without the ball, Use, Toss or the guest's Crouch and Punch, and with a Chop row for E/left click, X/RT and touch. The numbers wait until you're in. That was the prototype's tester view. In production both URLs open the railway with the works objective. At the end it reads “Ride to the Original Island” until the first train reaches the final halt, then “Meet at the post” until someone rings in.

**Prototype history, two players in one railway:** waking the machine, trees and rocks felled, every deposit, the machine's run, laid track, the bills, the rungs (one chest, for you both; a newcomer inherits them), the money, the cart and rack, the forge, the boiler, trains and the town are shared, and the costs stay the same. Your back, chopping response, crates and gifts (each of you gets your own crate), crystals and gold finds are yours; you see your partner's logs on their back and them on your copy of a moving deck. Calling a train calls it for you both. The oldest visible tab decides what a deposit gets and when a run starts, so the last log can't start two, and what doesn't fit stays on your back; if it leaves, the next tab takes over. How: `src/proto/place/coop.ts`, reliable room messages and a whole-state message once a second, built from the slices in `job.ts`. Serves DESIGN.md 4 (Cooperation is automatic).

Completing the forge's first bill places the waiting pack chest on both peers as the bill event arrives. Receiving that event after a snapshot or after the pack was opened does not create another chest.

The forge rack holds 24 rails, including reserved slots for rails still flying out of its mouth. When a co-op correction replaces the rack, older flights no longer add rails to the corrected stock. Its visible stack updates immediately, and production continues from the corrected count.

*Retired prototype cart (owner, 9 November): the live railway has no call handle.* After the depot opens and before trains, a chunky amber handle beside the turntable stop offers **Call cart to forge**, in solo and co-op. A loaded delivery finishes unloading before returning; the handle drops immediately and reads **Call sent** while awaiting the authority, then **After unloading / Then back to forge** when accepted. An empty cart returns directly. Its round trip can be ridden in either direction, loaded or empty. **Load the cart** sends up to 16 needed rails from the forge rack onto its logs; it leaves three seconds after loading (eight seconds if empty). Rails fly onto the frontier rack, and a partner can ride the cart. A cart loaded by hand runs at **13 m/s while ridden**, accelerating at the existing 3 m/s²; automatic loads and unridden carts keep **9 m/s**. Manual eligibility lasts only until unloading. Bills stay fixed.

The frontier rack's persistent status distinguishes **Loading**, **On the way**, **Unloading** and **Waiting for forge**, with the shipment's numbers under it while service remains (14 November: `logs 24 of 24  rails 24 of 24`, what this trip carries of what the bill still waits for; `cart-tag.ts`; it read **More coming** before). The prototype's tag could read **Delivered / Ready on the rack** after unloading. In production the tag reads `line2CartStatus` and `cartTagLine` from the accepted rows in `src/entities/railway/cart-view.ts`. It hides when service is off. At station 5 the cart can bring all 24 rails in one shipment. This is approved cart-whistle variant A: no frontier request or helper salute; capacity, bills and speed are unchanged.

The prototype authority accepts `cartRecall` requests and broadcasts `cartRecallAccepted`; simultaneous requests are idempotent. `depot.recallQueued` snapshot/save state carries the accepted call through correction and authority departure. All peers finish their own cargo flights before returning. Capability negotiation and the immediate `cartCall` fallback are removed. Presentation acknowledgement is Local; it never claims an unaccepted request completed. Device readability and whether the player trusts the next shipment remain owner playtest questions; not tested on a device.

Automatic rail loading at Q4/Q5 uses that same cargo and loading path in solo and co-op. The co-op authority alone transfers forge stock; existing reliable take/load events carry it to partners. An explicit whistle takes over automatic dispatch, preserving the manual split. All participating peers run automatic service; no capability presence gates it. Already loaded cargo finishes safely. This is prototype shared state and Local presentation, not lockstep. Snapshots include rails still unloading, invalidate stale landing callbacks and reconcile frontier rail counts as well as logs, so a correction cannot duplicate an in-flight shipment.

Ride corrections preserve the rider's place on the deck. A car pose change faster than 1.5 times its cruise speed
(13.5 m/s for an ordinary cart, 19.5 m/s during its ridden bonus, 30 m/s for trains) is a relocation, never a collision
velocity to inherit on leaving. Ordinary turns follow the new heading at at most 2 rad/s and ease into it, rather than snapping at a junction. The physical deck and its drawn pose turn together, so riders follow that same bounded turn. Explicit snapshot relocations still move the rider with the deck and clear correction velocity. The cart reconciles progress, leg, load and speed on every authority snapshot, so a
partner rides the cart everyone sees. Routine reconciliation adjusts motion, leaving delivery transitions to the existing
events and settled-inventory correction. Riders follow the cargo deck's height when it unloads. Snapshot cart speed and
train express status are current snapshot fields, with malformed values rejected or safely defaulted. Train corrections also retain velocity
and dwell, so a follower does not independently stop at an intermediate halt while the authority runs express.
The objective and automatic train call share one halt detector: entry keeps its existing bounds, while leaving requires
another 0.4 m of clearance. Moving along the detection edge does not repeatedly ring the bell; leaving and returning does.

Historical Q5 measurement (3 November, local two-tab broker, real inputs, fixed 24-log/24-rail bill): solo 162.40 s; two walkers 115.14 s; split 80.90 s. The mixed-cart remeasurement uses the same bill and starting positions: solo at the forge, both two-player modes one at each end, empty backs and frontier rack. The forge-side walker/solo player still takes available rails before leaving, then uses frontier supply. The porter loads 16, takes nine on their back as the forge replenishes, double-jumps aboard, rides, and jumps off before walking to the frame. No teleports after positioning. Authority times, at measured 1x, one successful trial per strategy:

| Q5 strategy | Historical before | Mixed cart |   Change |
| ----------- | ----------------: | ---------: | -------: |
| Solo        |          162.40 s |    73.78 s | -88.62 s |
| Two walkers |          115.14 s |    69.16 s | -45.98 s |
| Split       |           80.90 s |    75.80 s |  -5.10 s |

**That mixed-cart baseline lost the split advantage:** 6.64 s slower than walkers and 2.02 s slower than solo. The owner subsequently authorized a 12–13 m/s manually loaded, ridden-cart comparison. The implemented choice is **13 m/s**, the smaller tested speed that consistently beat walkers. Same real-input fixture, fixed 24/24 bill and starting positions, measured at 1x; authority times in seconds:

| Ridden bonus |  Solo |  Two walkers |        Split |
| ------------ | ----: | -----------: | -----------: |
| 12 m/s       | 73.75 |        68.40 | 68.94, 69.08 |
| 13 m/s       | 73.73 | 71.52, 69.02 | 67.02, 67.28 |

At 12, both splits lost to the fresh walkers. At 13, both won: even the slower split beat the fastest walker across all trials by 1.12 s, and the fastest walker at 13 by 1.74 s. The payoff is modest, not a large separation; walking varied by 3.12 s across trials. All split runs actually loaded by hand, carried nine extra rails, boarded and dismounted through real input, and recorded zero lost-contact samples on the trip. No bills, forge rates, capacity, copy or tree code changed. Full manifest IDs and limitations are in the [plan's follow-up](../../plans/little-guys-rails.md#ridden-cart-follow-up-4-november).

The bonus is prototype Host-like shared state under the existing co-op authority, not lockstep. Owner presence `placeCartRide` is true while riding and absent otherwise; the existing authority freshness rules still determine active riders. Only the authority chooses and reliably broadcasts `cartRide`; followers accept it only from that authority. Additive validated `manual`/`boost` snapshot fields preserve eligibility and the decision, and existing speed/position reconciliation keeps the carts together. Missing or malformed rider flags mean off. There is no old-build speed fallback. The existing `moveCar`/`snapCar` and bounded junction turn remain unchanged; the correction threshold follows the current or just-prior cruise so ordinary boosted motion is not mistaken for a relocation.

Fresh before-build attempts are retained rather than substituted for the historical numbers: solo observed 160.86/162.46 s, but the manifests were invalidated by a plan-file write and then an external harness-checkout change respectively; walkers twice fell after an accidental cart ride, and split missed the forge stop. The new code fixes the forge-stop target under snapshot nudges. The existing split fixture now uses a real jump to dismount before asking its ground path planner to walk; its first after-run failed there. Successful after manifests: split `1793774770414-85885`, walkers `1793774914460-89372`, solo `1793775002116-91592`, under `.look/evidence/`. These fixture times are not whole-run estimates or human playtest timings.

Deposit replies are matched to their sender and request, even after the active frame or temporary authority changes. A stalled tab does not refund accepted goods: rejected pieces (including the great beam) return once, and unanswered requests return when their authority actually leaves. This prevents a five-second stall from leaving the same logs both on a back and in the frame.

**Putting big cargo down.** Right click, R3 or the existing touch **Drop** button puts the great beam or boiler on dry ground in front of its carrier. The button stays visible with big cargo. Either player reclaims it through the same **Shoulder the trunk/boiler** interaction. Dropping a helped beam releases the helper; whatever was left behind when shouldering remains unchanged. A footprint over water, outside the map, too steep, obstructed or separated from the carrier's ground height uses the existing return-to-pickup recovery instead. This conservatively includes roofs and bridges above terrain; the cargo never becomes a personal dropped pile.

Pickup and Drop are revision-checked requests to the existing co-op authority. Only an accepted pickup changes a back, so two contenders cannot both receive the cargo or lose their ordinary load. The additive saved/shared `bigCargoV1` slice records the holder and optional ground pose; `placeBig` remains Owner presentation. The stable `placeCoop` identity names participation. Every current save includes the accepted cargo ledger; revision-zero personal-shoulder adoption from old saves is removed. New cargo decisions wait while a connected peer is stale or hidden, so a temporary freshness election cannot grant a competing claim. Actual departure removes that gate.

If a partner leaves holding the great beam or the boiler, it returns to its original pickup spot so the remaining player can finish. Already delivered beams and fitted boilers stay consumed. Departure uses the accepted holder, rather than a late `placeBig` packet; dropped cargo stays where it was put. Snapshots propagate ground poses and returns and clear stale shoulders. Reconnecting tabs rejoin behind the surviving authority, including when the carrier used to be the authority. Orphaned saved holders recover after room initialization. A lone/transient reconnect retains its cargo when nobody reclaimed it; unanswered/accepted deposits still use their existing request settlement. Serves DESIGN.md 8 (Designed for drop-in, drop-out).

**Owner decision, 5 November (topics 8–9):** Station 3 still costs **40 logs and one beam**. Its great tree has broad buttress roots, pale ridged bark and a split crown. Every standing tree can be attempted: without the proper axe, or while Station 3 is inactive or no longer needs its beam, contact rebounds without shared work. Felling requires all three conditions; its effort stays twelve strokes. Shouldering still requires Station 3 active and needing the beam. Solo and the co-op authority apply the same harvest gate. Current accepted cargo can still be dropped to free the back; historical save recovery is no longer maintained. The axe stand is derived from Station 3's placement; no save or message fields were added. Serves DESIGN.md 7 (Telegraph everything), 8 (Designed for drop-in, drop-out) and 11 (Show, don't tell). _Its bill is superseded 17 November 2026: Station 3 takes **32 logs** and the beam ([separate capacities, the three answers](../../decisions-core-loop.md#d-2026-11-17-separate-capacities-answers); [plan](../../plans/separate-capacities.md#station-3s-bill))._

**Owner decision, 7 November (the great beam pass, [brief](../../brainstorms/great-beam-clarity.md)):** supersedes the paragraph above's axe gate. The first axe fells the great tree as soon as Station 3 opens, and logs and beam arrive in either order; the rule and the client share one check (`railBeamChoppable`), so a stroke it would refuse rebounds on the next frame with its sound and no chips. Before Station 3 opens the tree's **Chop** chip is greyed with "For Station 3's beam" (14 November, level-pacing A1; draft UI copy); a press still swings and rebounds. Station 3's frame shows two empty saddles with loose gold lashings that tie off when the beam lands, and the great tree wears the same gold rope from the moment Station 3 opens. The trunk is dragged on that rope: a towed-rod follow with its far end on the ground (Local presentation from the carrier's smoothed pose, no new presence), and a friend's Help carry lifts the end level between two shoulders, with a thump when they let go. Your own Pick up takes the rope on the press, before the server answers. The proper axe moves to a stand by the lit forge (`LINE1_AXE_STAND`, Place's `AXE_STAND`). World reset to `v16`. Serves DESIGN.md 7 (Telegraph everything) and 11 (Show, don't tell).

Big-cargo requests retain their original revision, generation, destination authority and drop position until answered. A follower retries that same request once a second while synchronized, including after a short reconnect's same-generation snapshot; changed revisions, generations or authority end the old request instead of manufacturing a new claim. A retry can spend the original revision only once. Ordinary logs, rails and stone unload independently of pending big cargo, so even missing replies cannot lock their delivery; a beam deposit or boiler fit still waits for its competing Drop to settle. No wire or save shape changed for this recovery.

**Owner recovery decision, 5 November:** a dropped beam or boiler that becomes unreachable or loses its available state returns to its original pickup spot through the existing return path. Solo or the existing co-op authority checks grounded cargo once a second for a dry, level in-map footprint, overhead clearance and an unobstructed standing approach. This also covers loaded ground poses; holders and delivered/fitted cargo are excluded. Partners receive the same accepted return, and the Station 3 pickup gate still applies to a returned trunk.

**See a partner's load.** Logs, rails, stone, the great beam, boiler and upgraded pack use the same worn meshes and avatar frame as your own. Logs keep `placeBack`, big cargo keeps `placeBig`, and the additive Owner cosmetic field `placeLoad` carries bounded rail/stone counts and the pack flag. None enters lockstep. Missing or invalid fields hide that part, and departure removes attachments and pets. Presence validation and missing-as-off semantics remain for current peers. Serves DESIGN.md 11 (Show, don't tell).

**Great-beam verification, 4 November:** actual full-bot solo pickup-to-deposit rose from **5.1 s to 21.7 s**. The same 15 m segment took **7.574 s solo / 3.416 s assisted**. Both carrier departure roles and helper departure passed recovery checks; follower-carrier and helper-departure runs also waited for accepted delivery to open the crossing. Final full bot had no missed expected beats or errors. Opened carry stills, motion, curves and consecutive frames show one beam spanning both shoulders; source and `corner=1` feed views retain the receiver fit. Real-time feel and device testing remain unverified. [Full evidence, compare times, failures and limits](../../plans/beam-weight.md#verification-record--4-november).

The optional **9 m beam** starts at the village's west edge (868, -30). **Lift** an end or **Let go** with Interact. Alone, one end lifts while the other stays planted; two people carry it at walking speed. Being more than 11 m apart for a second drops it. A departing partner leaves it at its last midpoint, saved, with the remaining player's grip intact. Carrying its midpoint within 5 m of (944, 6) sets it on a fulcrum. Nothing in progression requires it or pays for it. Once set, it is a see-saw: land from a jump on one end to launch a partner on the other at 15 m/s (pads 3.6 m from its centre, 1.6 m reach; minimum landing speed 5 m/s; 0.5 s cooldown). Alone it only tilts and thumps. The neutral beam is solid; tilt is local and cosmetic, and each tab launches only its own player.

Both beam grips use `currentCoopPeer` from `coop-identity.ts`, the same bounded participation-tick check as railway peer election. The stable `placeCoop` presence/message tag is not a build version. Existing co-op look fixtures check malformed ticks, release and departure; generation checks and beam ownership remain unchanged. Saved beam runs use `saved=1` and real movement after checkpoint restoration.

**Finished frames pack up (14 November 2026, [level-pacing](../../plans/level-pacing-1114.md) D1).** Owner: "the station
at deposit boxes should either go away once that area is built, or they should act as shared resource drop boxes". A
station's frame (T1 to T3, Q1 to Q6) no longer stands as an empty prop once its stretch is laid: on the accepted
completion it folds flat in one second with a dust puff and a settling knock, then draws nothing and has no collider
(posts, floor, board, feeder, rail bearers, contact blobs, its walk-round footprint; `stations.ts` `settle`). It leaves nothing behind: the
plan's three-sleeper stack would be new placed content and waits for a prefab record. Only a tab that watched the
stretch being laid sees the fold; a join, a reload or reduced motion finds it gone. A frame somebody stands on or
in (you, or a friend's avatar, within about 3.5 m of its middle) keeps its colliders and waits; it folds only while
clear, stands back up if someone steps on mid-fold, and gives up its colliders and its footprint together once gone
(`frame-pack.ts`, tested), so nobody is dropped and the cleared ground is a valid place to be saved and to return to. That holds on every tab whatever it watched: a tab that was in the background while the stretch was laid, or a
friend who joins while you stand on the frame, keeps it solid and drawn under you. A load that finds the frame clear
never draws it and opens the ground at once (colliders and footprint retire on the first laid frame, so a saved
return pose on that ground is accepted); for 3 s a friend's avatar arriving on it still stands it back up, and your
own restored body never does. A frame stood back up that way is drawn only: on that tab it stays open ground, with no
collider and no footprint, so nothing closes round a player restored there. The forge's frame and Q7's frame
on the pier deck stay. Local view; the shared drop box he also asked for is the decided yard at each halt
(station-deposit build 1), not this.

**A frame shows when it stops taking (17 November 2026, [finished-deposits](../../brainstorms/finished-deposits.md), first
build; [decision](../../decisions-rail.md#d-2026-11-17-finished-deposits-read)).** Owner: "it's not really clear sometimes
if they accept resources or not because they stay the same." A station frame (T1 to T3, Q1 to Q7) that has stopped
taking closes a plank gate across its walk-up face: two leaves, each a board frame with an X brace, hinged at the
posts, standing over the board and its log so the open "logs go here" face is covered. It closes on accepted state
only: the moment the bill is funded (the server alone starts a bill; your own predicted last piece shows the stock
full but leaves the gate open until the server answers), and on Q4 and Q5 when the full bill waits behind the quarry
gate or the sea switch and no action of yours is still unanswered; their bill keeps saying "Pull the lever to
start" or "Pull the switch to start". While it feeds, the logs still roll out over the feeder into the machine behind the shut gate, and line
1's bill stays up with its full count (logs 24/24). The shut pose reads with no colour, motion or sound: the X across
the opening is the cue. It swings shut from folded back along the frame's flanks in under half a second, settling
past closed by a touch; a reload, a late joiner or reduced motion sees it already shut. The gate is part of the
frame: it folds away with it on the laid stretch (above), has no collider and adds no prompt. Q7's frame on the pier
keeps its gate shut once laid, stowed in place, with no flag or yard there. The forge's frame never shows the gate,
so between its two bills (24, then 32 logs) it does not read shut. Local view (`stations.ts` `shut`, called from
`view.ts` and `line2-view.ts`); look: `dev/look/evals/railway-frame-shut.ts`. Not tested on a device.
