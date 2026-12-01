# Trade

First recorded on main, 17 November 2026. This extends the town-economy section introduced by K2 (#1932), moved here
from Place rather than duplicated. The [slice plan](../plans/town-economy-visible.md) records its history.

## Outward freight and build kit

The [Line 2 work train](place/trains.md#line-2-work-train) takes over new homeward stone pickups at the Quarry once it enters service. Trains already carrying stone finish their delivery. The outward stone service to Ring Island continues on passenger trains.

Stock the Quarry or Far Head bins with spare logs and rails. The work train takes unreserved supplies for one open section's build rack, within the need left after kit already aboard other trains. Its kit board shows a section number while that rack can take some of the load. If the section is laid before the train gets there, the number clears and the supplies go back to the Village. Take the delivered supplies from the rack and feed the frame as usual.

A train can load outward freight at an eligible stand when build kit, footings and steel have no trip waiting. At Port Quay, a cave train holding Wall kit for a closed frame can still stop at Saltpan and deliver salt to the Quay. The room can leave the Wall unfinished. In the recorded idle-room run after reaching the Quay, the first eight salt arrived after 109.0 seconds and all sixteen after 403.2 seconds. In the recorded run with a 90-second pause before feeding the first Wall frame, automatic salt service delayed the second kit by 10.6 seconds: it reached the rack 139.4 seconds after work resumed, up from 128.8 seconds.

## Quarry freight grows Ring Island

After the ring joins, the original Quarry trains make automatic outward pickups for Ring Island. The extra coaches serving the later railheads can take stone on a requested stop and can stop for a guest's gift. The Quarry waits for build kits on the feeder lines, footings and steel. When the room pauses at a shut gate, the trains keep bringing stone to Ring Island. A timed lay that opens the next rack for a kit delivery keeps priority, including when it brings the first feeder into service. Guests can mark mined stone for the same trip by depositing it in the Quarry stone bin while the second plot needs stone. A withdrawal uses unmarked stone first. Givers receive Thanks when their stone arrives. The two yard stocks regenerate separately. Sleeping rooms keep the train and any gift manifest in place through wake. Sixteen delivered stone and the first purchase open the spare plot for 300 Boogles at the default tune.

## Freight grows the Village

Freight delivered by the running trains supplies the Village's plots. The Camp draws a brown timber stack and
the Quarry a grey stone stack, each with a goods-icon count board. Each pile draws at most eight crates in a
two-by-two-by-two layout; its board retains the exact stock count. The train's solid cargo deck draws replicated
freight in the slots left by kit cargo. At Home, freight disappears from the deck on the row change and the
delivered count supplies the plot piles below. There is no freight flight or carried journey from car to plot;
kit cargo keeps its separate unloading flights. These views add no shared state.
Sources: [yard stacks and boards](../../src/entities/railway/freight-view.ts),
[train view](../../src/entities/railway/train-view.ts), [trade rules](../../src/sim/railway-sys-trade.ts).

The unbought plots are empty outlined ground with door mats. Delivered materials grow a pile beside the next plot;
a complete delivery stakes its corners with red tops and string. Up to eight crates represent each pile, while its
board gives exact timber and stone have/need counts. The first priced plot is the one beside the hall (`plot3`),
then `plot2`, then `plot1`. Sources: [plots](../../src/entities/town/plots.ts),
[town layout](../../src/place/town-plan.ts), [blockout](../../src/place/town-blockout.ts).
These physical plot names are not offer numbers: the first board reads Plot 1. Cumulative deliveries for the
three offers are 8 timber; 24 timber; then 40 timber and 16 stone. At most two unbought plots are staked at once.
Freight opens offers; it does not buy them. [Numbers](../../src/sim/railway-trade-layout.ts).

## Riders and fares

Little guys wait beside the island and far platforms, board the trains and ride on them. At most twelve waiting
figures are drawn per end; larger crowds get a true-count board. Each passenger-route train carries up to **eight**
riders (`TRADE.riderPlaces`) in its dedicated coach immediately behind the four-seat players' car. Four riders sit
at distinct window openings on each side; places fill alternating sides. Riders no longer stand in the players' car.
Candidate A's Blender-built art keeps the blockout's 2.90 × 1.60 × 2.05 m envelope: a shallow dark arc roof,
red upper framing, four honey panels with contrasting bevelled frames and four honey-surrounded unglazed windows
per side, cream waist lining and solid ends with small inspection windows. Red lower outlines and brass handles
mark the outer door bays, with four separate folding steps. Only the actual platform-facing pair lowers while
standing (.25 s); it folds up over the same .25 s as movement starts. Steps have no collider. Players can stand on the unchanged flat roof collider but cannot enter; the
visual roof falls .12 m below that plane at its eaves. Eight exported seat landmarks preserve the blockout's
seating positions and alternating-side count order. Seating follows the coach's rendered pose; count changes happen
while the train stands at the route's Home or current far-end platform. A visible gain sends little guys from
the waiting row over the lowered step and into their seats. A loss sends them back through the nearest
platform-side door and away along the platform. Riders leave each doorway in staggered turns. When a platform exchanges riders, the whole arriving group steps off and the waiting group boards behind them. At High Gorge the waiting row stands on the departure platform, and leavers turn along the platform edge beside the waiting row. A full exchange finishes within the ordinary five-second stop. The train can leave during a shuffle. Its departure, a reload,
reduced motion and a distant camera all settle the coach to its current count. [Rider shuffle](../plans/rider-shuffle.md).
The timber train has no rider route and no coach; the garage's works copy also excludes it.
The Cars tile reads both numbers from data: "4 seats, 8 riders", with Seats 4 and Riders 8. Its description is the
placeholder "The knifeboard car seats 4 players; the riders' coach behind it seats 8." The coach does not consume a
boiler allowance; the existing boiler readouts now count 4 / 4 / 5 cars. [R2b measurements and evidence](../research/rider-coach-r2b.md).
The six-train fleet in the R2b review kept every car's wheels. Controller checks reach the coach roof at Home, Quarry and
Ring Island and while leaving Home. Quarry's canopy is also reachable from the existing cab; the tested exits
add no route. Held Home trains clear the turnouts, cart leg, quest frames and ridge trestle edges
([review measurements and proofs](../research/rider-coach-r2b-review-fixes.md)).
At the default rate, two starting buildings each generate one rider per minute in each direction. A completed
fare-raising house adds one rider per minute in each direction. Waiting riders are capped at 24 per end.
Each delivered rider pays 2 Boogles plus 1 per whole 100 m between the route ends, scaled and floored by the room's
fare percentage. More riders raise potential income, not the per-rider fare; capacity and service still limit what
arrives. The route follows line 2 to its current open far end; riders add no service stops in this slice.
[Rules and numbers](../../src/sim/railway-queries-trade.ts), [layout](../../src/sim/railway-trade-layout.ts).

## The till and strongbox

Every town's plot purchases draw Boogles from the same strongbox. Where a plot needs deliveries to be staked, only deliveries to that town count; a hub town’s first plot is staked when its line arrives.

Fares fill the shared strongbox: inside the hall, against its north end wall, the ticket counter shows its balance and a coin
column proportional to its cap, with a fixed cap mark. Sources:
[riders](../../src/entities/railway/riders-view.ts), [till](../../src/entities/railway/till-view.ts),
[folk](../../src/place/folk.ts), [trade queries](../../src/sim/railway-queries-trade.ts).

At the defaults, the box cap is the larger of twenty minutes of calculated fare income and one and a half times
the dearest staked, unbought offer. Fares beyond the cap do not land. A reduced cap never removes an existing
balance. [Cap and rate queries](../../src/sim/railway-queries-trade.ts).

## The sack after time away

An empty hosted room pauses after its grace period. Its next wake applies the existing diminishing away-production
credit once. With trains running, away fares fill a separate sack, not the strongbox. New earnings stop at fifteen
minutes of calculated fare income; lowering the rate never cuts down an earned sack. The current default
house-built seed has a 42-Boogle/minute rate and an eight-hour absence fills its 630-Boogle sack. A host test proves it through a real room that empties, pauses and is rejoined after eight faked hours, with the
sack collected by a real `rail.sack` edit (`server/test/railway-away.test.ts`, 17 November 2026).
Sources: [away system](../../src/sim/railway-sys-away.ts), [curve](../../src/sim/railway-away.ts),
[cap](../../src/sim/railway-queries-trade.ts), [seed](../../src/sim/railway-seed-trade.ts).

**The waiting sack (17 November 2026, town-economy-visible C2).** When the replicated till has away fares,
a tied coin sack stands beside the column on the counter. The board shows the box balance and `Sack <count>`;
within 3 m, one Interact press on `Empty` sends the existing sack intent. The sack, its count and the prompt
disappear only when the row reports the pour, and the column rises with the accepted balance. An empty sack
offers nothing; a joining player draws the waiting sack from the same row. The sack has no collider. The column
stays capped at the box's mark, even if a pour takes the actual balance above it; the board shows the true balance
(18 November 2026).
The waiting sack's count is not clamped to the box cap.
`Empty` and `Sack <count>` are placeholders for the owner. No Boogler copy changed.
Sources: [till view and interaction](../../src/entities/railway/till-view.ts),
[sack prefab](../../src/prefab/builders/till-parts.ts),
[accepted sack-waiting seed](../../src/sim/railway-seed-trade.ts).

## Buying and building

Paired offer boards show what each building lets the room do and the strongbox balance against its price. Coral and teal pennants join the boards. When the box can pay, the pennants flutter and the distant dashed outline changes offer every four seconds. Reduced motion holds the first outline still. At a board, the room can inspect either offer while saving. A friend standing within 2.2 m marks the nearer board in their colour. The winning offer pops when its purchase reaches the room.

The third house opens onto the ring road. Its offer opens after the room chooses its first hangout and receives 40 timber and 16 stone. Its two boards offer the remaining first-plot toy and the Frisbee Boathouse (placeholder). At the Boathouse one visitor can skim the shared disc into the hanging cans. Friends can catch and return the disc, and the rack recalls it when free.

The first 150-Boogles offer has two boards. Holding one for a second buys the room's choice. The first accepted purchase spends the price once and saves the choice on the plot. Both houses bring the retired driver and one rider per minute. The Seed Shed and Horn Pavilion names and board words are placeholders.

When the box can afford a staked plot, a gold outline shows its house. Approach the board and hold Interact for one
second. On touch, hold the main action button and lift your finger early to cancel. Its board shows the benefit,
price and box balance; an unaffordable offer gives the shortfall.
Only an accepted server purchase spends the shared box and starts construction. At the current 50 percent room
price, the first offer is 150 Boogles; after buying it the second rises from 400 to 800. The third offer's base is 800,
so after both earlier buys its price is 1,600. A box above a reduced cap retains its Boogles; further fares stop
landing until it has room. Historical `Plot.paid` values are preserved. The pile and board clear,
the house's floor, frame, walls and roof fall into place, and it stands after 100 ticks (10 seconds). The first
house (trade plot 0, town slot `plot3`, board "Plot 1") goes up as a walk-in room on the `house` kit, its open
doorway facing the quarry road and its board, with the indoor cutaway and camera of every room
([first house](../brainstorms/first-house-resident.md), step 1).
Once it stands, a warm lamp shows in its front window on the room's +x side (a lit pane, no scene light, so it reads
by day too, gone with the roof while you're inside; [first-house.ts](../../src/entities/town/first-house.ts)).
The retired engine driver lives there ([decision](../decisions-characters.md#d-2026-11-19-first-house-resident)), a
sixth resident at the back of the front room facing the door, beside the clear floor where his table will stand (room
x 1.3 to 3.3 m, z −2.1 to 0.9 m). His `…` shows from the road while you can see him through the door; inside he says
his hello once and Talk opens his card. The current draft includes his name and dialogue ([town-lines.ts](../../src/entities/town/town-lines.ts)).
Little guys gather and use their existing town lines. A player inside the footprint is moved to its edge as the
hulls arrive; one resting beside it, on a room's slab or doorstep, is left where they stand. Reloads use the accepted purchase tick to resume or snap completed construction. Each completed
fare-raising house adds one rider per minute in each direction. Every bought building doubles the remaining prices
immediately, before construction finishes. Current main distinguishes the second offer (physical plot2): its board
shows `Every train`, its house shell still goes up and its loader jib enables at completion, but its riders value
is zero. The first and third offers each add one rider per minute in each direction. Loader completion marks its
Works benefit; carrying still waits for the wagon's commissioning. This is existing main behavior, not a K3 rule.
Home's growing choice boards show delivery bars and preview a blueprint within 3.2 m. Ring's second plot keeps its stakes around incoming stone. Each town's entrance pennant points toward its nearest affordable choice, with a coloured finial ring while a friend browses a ready board.
Sources:
[plot interaction and view](../../src/entities/town/plots.ts), [construction](../../src/place/sites.ts),
[buy rules](../../src/sim/railway-sys-trade.ts), [trade layout](../../src/sim/railway-trade-layout.ts),
[town facts](../../src/sim/town-facts.ts). Nothing on the main route requires this purchase.

## Copy and evidence

Placeholder copy, pending The Boogler: `Plot 1`, `Plot 2`, `Plot 3`, `Timber <have> / <need>`,
`Stone <have> / <need>`, `+1 rider / minute`, `Price <n>`, `Box <n>`, `Boogles`, `Waiting`,
`Hold to build`, `Hold <percent>%`, `Need <n> more Boogles`, `Waiting for town`.
Also retained for owner review: `Every train`, `Empty`, `Sack <count>`, `4 seats, 8 riders`, `Seats 4`,
`Riders 8` and the coach description quoted above. The existing residents' words and The Boogler's copy are preserved. Proof limits and commands:
[town checkpoint report](../reports/town-checkpoints-k1-k2.md).
The [17 November K1 evidence](../reports/town-k1-economy-seen.md) replaces that report's A1/still/unload gaps:
seven opened standing-height stills and a real-speed Home island arrival recording show the deck clearing and
the next plot's pile appearing. The motion sheet establishes the visible state change, not smoothness or feel.

[K3 checkpoint](../reports/town-k3-checkpoint.md): rooftop gaps, drawn-roof offsets, provisional performance and
the remaining away-host sack proof. Not tested on a device.

### Home's fourth choice

At 56 delivered timber and 24 stone, slot 3 can join the two lowest eligible unbought offers. The two placeholder board titles are Caddy Shed and Dunk Bakery. Either costs base 800 under the existing price formula and adds one rider per minute once built. The choice works with either earlier hangout, including a room that bought the Loader Yard first. Playing with the ball earns no fare and gates no rail work.

The Boathouse disc can ring either court goal, sound the horn pads, or tip the bakery paddle. The tub splashes a nearby grounded player into a small hop. Each distinct golf cup counts toward a local three-cup chord and confetti burst. The third clears the set. Nearby strolling little guys cheer goals, chords, splashes, sinks and can hits.

### Ring Island's first choice

Joining the Ring crossing stakes slot 16 with zero freight. Either the Lookout Tower or the Signal Bellhouse costs base 300 (150 at default prices). Both board names and prompts are placeholders. After construction the building contributes one rider per minute to line 2's far queue. The shared till pays once and the room keeps its pick.

### High Gorge's first choice

Finishing the Stack line stakes slot 32 beside the High Gorge gangway. The two placeholder boards offer Echo Horn House and Canyon Hook-Perch for 150 Boogles at the default tune. A one-second hold spends the shared price once. The house sends three echoes across the split. A friend sounding the horn within three seconds adds a chord. The perch has a four-metre launch deck, three hook rings and a cowbell raft beside the slipway. Either completed building adds one rider per minute to the same far queue as Ring Island.

### High Gorge’s second choice

Outward Line 2 trains unload Quarry stone at Ring Island and can pick up Ringworks steel on the same stand once the Stack line is complete. The garage keeps its own casts and upgrade pool. A stockpile behind a closed gate leaves freight running. Trains yield to work that a feeder can serve. At 16 delivered steel and after the first purchase, the room can spend 300 Boogles at default prices on the missing first building or the [placeholder] Canyon Splash-Board. The completed plot adds one rider per minute to High Gorge’s far queue.

### Port Quay's first choice

Completing the cave line in either branch order stakes slot 64 on the Roundhouse apron. Both placeholder boards cost 150 Boogles at the default tune. The Harbour Foghorn House plays two low notes and harmonizes with a friend's honk. The Quay Buoy-Alley has a wooden ball, six striped pins, and a porch reset lever. Either finished building adds one rider per minute to the far queue. The riders travel to High Gorge at fare 34.

Friends bowl on one lane. Kicking the ball, bumping a standing pin or pulling the porch lever takes control. Everyone sees the same fallen pins and the same reset. Arriving during a roll shows the pins where they fell and plays sounds only for new hits.

### Port Quay’s second plot

Outward trains carry up to eight salt from Saltpan per trip. They keep delivering after the White Wall joins the line. Thirteen metres along the apron from the first boards, pale crates and the growing board show how much has arrived. The board reads “Saltpan trains bring salt”. Once the room has bought Plot 1 and received 16 salt, Plot 2 stakes automatically. Its two boards offer the building the room passed over and the [Placeholder: Quay Bell-Crane]. Either costs 300 Boogles at the default tune and adds one far rider per minute when built.

At the crane, run into the striped fender or use “Shove buoy”. Its chain swings across three hanging bells. Strike all three within three seconds to hear their chord. Each player sees a local swing that responds to nearby runners. The spare alley uses the same shared ball and pins as the first plot.

### Canopy Town's first choice

Completing the Bell Rock–Canopy leg stakes slot 48 on the meadow off the homeward ramp. The room can hold either board for one second to spend 150 Boogles at default prices. The placeholder choices are Canopy Bounce Net, with a porch launch and three cloth hoops over a flat landing, and Treetop Wind Chime, with a four-note cascade and a chord when a friend honks within three seconds. Completion adds one rider per minute to line 2’s far queue at High Gorge. Each other built signal hangout answers a pull after 0.8 seconds and can answer once every four seconds.

### Canopy Town's copper plot

After the Wall closes, High Gorge trains carry copper to Canopy automatically. The Gorge yard shows its current stock. Canopy's second plot shows delivered crates, stakes, string and a count toward sixteen. Its board says “High Gorge trains bring copper” while the count grows, and “Build Plot 1 first” at sixteen if the first plot is still unbought. After the first purchase and sixteen copper, the room can spend 300 Boogles at default prices on the remaining first offer or “[Placeholder: Canopy Teeter-Log]”.

The log sits across the porch apron under a woven banner. Land on the raised end or use its stomp prompt to flip the seed pod into the wooden drum. A friend landing on the raised end can launch a player standing at the other end. Each page handles its own log and launch. Reduced Motion holds the toy still and keeps its sound.
