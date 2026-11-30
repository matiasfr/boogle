# Alpha punch list

30 November 2026. Step 1 of the [alpha wrap-up](alpha-wrap-up.md). The route follows the Canopy-first branch at Bell Rock. West landing also serves the cave-first branch.

Both runs used main `e4b8b927f6c61ec8e8aebfc362eb133f9fcf48af` on HOTBOX with world v99 (automatic Saltpan deliveries) and the Camp, Home and West spawn builds. The sole uncommitted file at browser launch was this list.

**Loop passed.** `npm run loop -- run` finished all nine areas through the real host rules for 1, 2, 3 and 4 players, in all seven orders per party size. Straight-line canonical times were 119, 112, 112 and 110 game minutes. It models walking and rides without a screen. HOTBOX sampled 7.48 busy logical CPUs before the run and 1.08 after.

**Browser failed after Q3.** One unseeded local WebGPU run (`npm run playthrough -- --long --stall 6000 --wall 3600 --name alpha-walk`) reached the apron, with the lever beside the player, objective “Help at the quarry lever” and last recorded prompt “Leave it here”. The route assertion failed 17.4 game seconds after Q3 laid. The harness returned `health-failure` after 2,249 s wall time. The queue waited 11 ms, shared the machine, and recorded 3.32 to 5.36 busy CPUs, `underLoad: false`. No workaround or second run. No browser evidence past Q3, no live-site run and no evidence that a player cannot walk the ramp. Even a pass through the current driver would end at the footed crossing.

**How to read the list.** P1 breaks the run or its required proof. P2 is visible on the main path. P3 covers other findings. A proof row names the observation still needed. Timing under load gives no evidence of pace or feel. Physical touch, speaker output, guest behaviour and the live deploy/restart need separate sessions. Not tested on a device.

Sources named **leftovers**, **owner questions**, **round 4**, **backlog** and **agent calls** refer to the [leftovers](../agents/orchestrator-leftovers.md), [open owner questions](../agents/orchestrator-state.md#open-owner-questions), [round 4 tracker](round-4-notes.md), [backlog](../backlog.md) and [unconfirmed calls](../agent-calls.md). Surface IDs come from the [route surface pass](route-surface-pass.md). Accepted defaults stay in force.

**Words count.** On world v99, `git grep -i "\[placeholder" -- src` finds 37 lines in 17 files. Count a distinct bracketed message template once per place where its code can emit it. Shared board templates count in each town. Guide stage briefs count separately even when one formatter emits them. Variable names, quantities and subtitles do not multiply a template. Exclude comments and board-paint matchers. No emitting templates found at the fall, Quarry/Far Head, White Wall, Notch, Causeway or the thanks card. The words job also checks unbracketed copy for truth at its stage.

| Area | Item | Source | Rank | Outcome | Job |
| --- | --- | --- | --- | --- | --- |
| Fall / Camp | At 390 px the landing camera cuts off the station board. Frame the entire instruction at touchdown. | Camp B | P2 | finish | view |
| Fall / Camp | Time touchdown to the first accepted log again at 1×. Original 16.1–16.2 s, builder’s exclusive 17.0 s desktop and 21.4 s portrait. Read fresh guest medians separately against 120 s (earlier guests 235 and 241 s). | Camp B, backlog | P2 | finish | proof |
| Fall / Camp | Follow a first-time guest from a full back to the rack and on to the train. Facing the last tree shows “Logs full” while the pennant is behind the player. Check each later intake and both hands full. | leftovers, round 4 | P2 | finish | proof |
| Fall / Camp | On iPad check the cart, rack and rockets, background/resume after a GPU loss, reward dismissal, portrait safe areas and controller focus. Record quiet frame times at every halt on HOTBOX and iPad. | round 4, leftovers, backlog | P2 | finish | proof |
| Fall / Camp | At 568 × 320 check Drop, Toss and notifications together. Measure arrival stutter with the fall active and after reloading. | leftovers, round 4 | P2 | finish | proof |
| Fall / Camp | Try the reported iPhone Air freeze and black sky on reload after the phone heats up. Record the first bad frame, canvas bounds and recovery on the actual phone. | round 4 mobile session | P2 | finish | proof |
| Fall / Camp | Check arrival music at the fall, then one ambience bed per route area, including both sides of the sea cave, the Notch and the hut. Log bus and event separately from the owner’s listening verdict. | wrap-up step 5, agent calls | P2 | finish | sound |
| Fall / Camp | Try the first pedestal press on touch and pad, the worker’s first shot, typewriter, approach bubble, Bye and drags. Guests previously reported extra startup pop-ups. | round 4, leftovers | P3 | finish | proof |
| Fall / Camp | Day-tinted fog barely separates the matched stills. Keep the current light, wash, glitter, foam and pennants pending his look. | living-world step 11, owner questions | P3 | leave | view |
| Fall / Camp | The starter lands before Camp’s gift rack opens. Ordinary Camp donations travel to Q2–Q5 after the depot cart opens. Bringing the yard forward or adding a carrier stays with the owner. | owner questions, Lane B at Camp | P3 | leave | rule, world bump |
| Home | At 390 px the arrival clips the board. Check both landing routes and the served coach edge against the hall. | Home B, route surface A1 | P2 | finish | view |
| Home | 10 bracketed templates. Home plot copy exposes brackets in preview, needs, purchase choices and the growing-board text. | plots.ts, choice-plot-cues.ts, plot-board.ts | P2 | finish | words |
| Home | On the phone the player and the red needs chip cover the bottom line of the plot board. | owner questions, Lane C 14/16 | P2 | finish | view |
| Home | Exercise an empty room, deploy, restart and a friend leaving with cargo. Compare personal items, room bills and the returning friend’s position, then finish together. | wrap-up steps 2 and 8 | P2 | finish | proof |
| Home | The garage can say “Nothing to build” beside “Held while the line builds”. Read the installed kit, refund and denied hold from the second page. | leftovers, garage step 4 | P2 | finish | words |
| Home | Check Home’s arrival music, house build, garage install, reward calls, hold/refusal, honk and touch-ping reply. Try Nearby on iPhone through lock/unlock. | backlog, owner questions | P2 | finish | sound |
| Home | Time the Roundhouse on quiet hardware, check real touch Install through the roll-out, house completion with two guests, and four-rider arrivals with luggage. | backlog, leftovers | P2 | finish | proof |
| Home | Watch standing-on-moving-train reload, line1:0 facing and fade-then-move. The stationary walkway and seated rider have separate passing proofs. | leftovers | P2 | finish | proof |
| Home | Check the held stop request from the halt until the train arrives and departs. Test a guest arriving aboard, passing the stop and asking again. Preserve the owner’s “Stop requested” line. | round 4 G19, leftovers | P2 | finish | proof |
| Home | Walk the Round, find the court unaided, score, return the ball, try the Horn Pavilion and inspect Plot 3’s table blend. Walk rooftops on a controller. | leftovers, owner questions | P3 | finish | proof |
| Home | Owner to read the driver’s lines, three Account notes, currency labels and welcome-back help row. The last returning friend sees the previous help tally and a nearby swimmer can read as at a halt. | backlog, leftovers | P3 | finish | words |
| Home | Museum zoom, hat-buyer reaction, paper-hat height, statue facing, first crate shortcuts and telescope framing need his walk. | round 4, leftovers | P3 | leave | view |
| Home | Check the wardrobe while seated or under a cut, the physical Mac modifier release, roof edges and off-path boxes if revisited. | leftovers | P3 | leave | proof |
| Home | Overhead shadows cover only half of the Round. Check a hard camera cut into a coach, train-obscured halt labels, the hold badge beside Pier and glider icon beside Quarry. | leftovers | P3 | leave | view |
| Home | Compare the train operating at 2× with the authored Quick/Strong motion, the model railway and the retired driver’s room when two guests enter. | backlog | P3 | leave | proof |
| Home | The funded frame closes locally with no gate sound and the works signal changes sites silently by design. Keep moths, glow-motes and flutters silent. | agent calls, finished-frame and Lane A decisions | P3 | leave | sound |
| Quarry / Far Head | On the Q3 apron before Pull, the bot failed “quarry ramp needed no extra air jump”. Its cumulative jump count was already 2 at Q3 funded, up from 1 at glided home. Check where the jump occurred before changing the ramp. | alpha-walk bot.txt, railway/quarry.ts:60 | P1 | finish | proof |
| Quarry / Far Head | After reaching the Pier, Grant walked within 8 m of the breaker without seeing the prompt on that build. Follow a guest from the new forge cue to the breaker, seam and kiln. | round 4, forge rewards | P2 | finish | proof |
| Quarry / Far Head | Read the gate and forge cuts past pines, shed, trunk and crane. Check whether the shut gate hides stocks, the opened arch loses its top or the arm overextends. | round 4, leftovers | P2 | finish | view |
| Quarry / Far Head | Check axe, pack, double jump, hook, glider and Steam cards on both clients. Listen through a delayed show and a second reward arriving during the first cut. | backlog, leftovers | P2 | finish | sound |
| Quarry / Far Head | Time the 24-rail cart at Station 5. Read its status from the rim, then watch whether the delivered stock and second train explain why fitting the boiler helps. | leftovers, round 4 G19 | P2 | finish | proof |
| Quarry / Far Head | Read the Works instructions in sequence: breaker, first seam, distant seam, kiln, footing, wagon and pier. Check the stage where the kiln prompt never appeared and whether Sleeves repeats under fast presses. | round 4 G1/G24, leftovers | P2 | finish | words |
| Quarry / Far Head | Check glider wind and trail, jump ring, hook-platform flicker, train timer, coach seat angle, small square shadows, bridge bell on falling, swimmer animation and Q6 hook at native speed. | round 4, leftovers | P3 | finish | proof |
| Quarry / Far Head | Inspect the summit deck from below, the ride past the posts, Q6 rack clutter, kiln glow, dark square above the engine and a rider clipping its chimney. | leftovers | P3 | leave | view |
| Quarry / Far Head | Check the depot and footing shunt after the rivet, the apparent 11–19 m footing hop and worst train waits under requests. No retuning during the freeze. | leftovers, agent calls | P3 | leave | proof |
| Quarry / Far Head | Check the T3 frame fold from a friend’s page, turnouts under a passing train, Q2 trestle dip, hook-release landing and slide past the up-track bed edges. | leftovers, backlog | P3 | finish | proof |
| Quarry / Far Head | Watch the cut to the sea gate, nine quick water recoveries near (1000,28), turntable, train seat and train falls east of the halt. Check the cart whistle when away and loaded. | round 4 owner sessions | P3 | leave | proof |
| Crossing / Ring Island | The default railway bot finishes at “crossing footed”. The later legs and card have seeded drivers. Join the proof across the crossing without replacing the room. | railway/quarry.ts, segments.ts | P1 | finish | proof |
| Crossing / Ring Island | 14 bracketed templates. Draft the stone gift, ring actions, second plot and shared freight board. Count includes the thanks and stone strings when the stake is hidden. | halt-yard-view.ts, second-plot.ts, town-plots.ts, freight-stake.ts | P2 | finish | words |
| Crossing / Ring Island | The west ramp plaque reads squeezed from the foot. Check the sign at 390 px after the sill colour pass. | owner questions, route surface A2 | P2 | finish | view |
| Crossing / Ring Island | Hear the winch haul, traveller, Ring-Toss ringer, crew cheer and rare ray. See the first uncovered ray frame without moving the camera after join. | backlog, leftovers | P2 | finish | sound |
| Crossing / Ring Island | At the footed crossing, watch the leaf strike, wagon’s last four and rivet with two players. Inspect the map table and signal that point an arriving guest to the steel kit and the first frame. | round 4, Ring Island steps | P2 | finish | proof |
| Crossing / Ring Island | The lever jumps ahead during the haul. Revisit deck motion and railhead animation only if his walk asks for it. | leftovers, traveller plan | P3 | leave | view |
| Crossing / Ring Island | Mixed-build ring ownership, 142 s versus 117.5 s steel return, post-rivet map leaders and train markers, lap step side and halt crowd remain to be watched. | leftovers | P3 | leave | proof |
| Crossing / Ring Island | Ring pick claims the body, toss release sets a velocity and recall resets the pose. None asks for the ringer’s clank on that action. Listen for shared interaction cues before adding sounds. | second-plot.ts | P3 | finish | sound |
| Crossing / Ring Island | Watch the leaf strike, steel works ignition, standing rider over the bow, far ground seams on phone, ride-under and return from a background tab. | leftovers | P3 | leave | proof |
| Stack / High Gorge | 11 bracketed templates. Draft Gorge watch’s three active lines and idle, second-plot offer and shared board words. | route-stages.ts, gorge-town-plots.ts | P2 | finish | words |
| Stack / High Gorge | The barrier plate was a red fleck from the stairs and unreadable from the concourse. Recheck the pick and plate against the newly shaded treads. | leftovers, route surface A3/A5 | P2 | finish | view |
| Stack / High Gorge | Hear the horn, three hook rings and wildlife alarm as a train passes. Read the steel count and watch the second player’s exchange. | leftovers, owner questions | P3 | finish | sound |
| Stack / High Gorge | At a simultaneous four-off/two-on exchange the view can show only two exits. Watch the full boarding and terminal step from both pages, including a natural join. | leftovers, owed proofs | P3 | leave | proof |
| Bell Rock | 10 bracketed templates. Draft the signalman’s active directions and idle. Check the cut, Canopy-first and cave-first branches and his return with the lantern. | route-stages.ts | P2 | finish | words |
| Bell Rock | A swimmer passes through shore rocks and a lift continues under reduced motion. Inspect only if noticed on the walk. | leftovers | P3 | leave | view |
| Bell Rock | Review freight at the junction and long request-stop waits on his walk. Extra yards and new rider capacity would change shared rules and need a world bump. | leftovers, owner questions | P3 | leave | proof |
| West landing | With a friend present, reload from s = 39 m at A or B and the player returns near (903,14) or (1012.64,−146.10). Both old and timber decks reproduce. Check saved-pose placement before changing geometry. | West B | P2 | finish | rule, avoid bump |
| West landing | The dark grey rail bed beside the new timbers reads as a flat wedge from the seaward end. Dress the visible face within the existing footprint. | West B, walk brief | P2 | finish | view |
| West landing | 5 bracketed templates. Draft the landing hand’s two bay directions, plug, cave and idle. | route-stages.ts | P2 | finish | words |
| Canopy Town | 17 bracketed templates. Draft the hand’s stage lines, wind chime, seesaw, and shared offer and copper board. | route-stages.ts, canopy town plots | P2 | finish | words |
| Canopy Town | At 390 px the copper count reads but its smaller source line disappears from the ramp. Check the platform, bare cleft returns and freight edges in the same pass. | leftovers, route surface A6 | P2 | finish | view |
| Canopy Town | Play the hoops, buy a plot and launch the Teeter-Log at real speed. Listen for the purchase, chimes and landing with a friend nearby. | owner questions, leftovers | P3 | finish | sound |
| Canopy Town | Take the missing quiet Mac Checkpoint C and Roundhouse comparison, then collect per-area iPad readings. Check movement past the board and canopy posts on a crowded deck. | owner questions, backlog | P3 | finish | proof |
| Port Quay | 16 bracketed templates. Draft the Quay hand’s five lines, foghorn, pin reset, buoy shove, salt count, ready sign and offers. The v99 source line already reads “Saltpan trains bring salt”. | route-stages.ts, quay-town-plots.ts, plot-board.ts | P2 | finish | words |
| Port Quay | The salt count is too small from the ramp foot. Look from the ramp during idle automatic delivery and as the second plot comes ready. | leftovers, owner questions | P2 | finish | view |
| Port Quay | Watch a second player through a Roundhouse buy, bring and shared-pool install. Hear the greeting, purchase pop, buoy alley, foghorn and three Bell-Crane notes. | backlog, leftovers | P2 | finish | proof |
| Port Quay | Unit tests cover pin recovery when the lane owner goes silent. Watch a real guest disconnect after a strike before revisiting ownership. | leftovers | P3 | leave | proof |
| White Wall | Ride the completed lap with a late friend. Check side of the lowered step, homeward transfers, crowd clearance and the board at the deep span. | leftovers, wrap-up step 8 | P2 | finish | proof |
| White Wall | The enlarged gulls still read as grey darts. Keep their existing reaction and inspect at device scale on his walk. | owner questions | P3 | leave | view |
| Lantern Notch / Causeway | Follow the lantern back to the causeway barrier at Bell Rock, then ride through both finished spans to the final halt. Check the return direction, final objective and meeting-post approach at 390 px. | route surface A3, greybox leg 6 | P2 | finish | proof |
| Original Island / thanks card | The Close button calls dismiss then close without requesting audio. Check shared UI audio and ending music on both pages at the hut and on Close. | ending-card.ts, wrap-up step 5 | P2 | finish | sound |
| Original Island / thanks card | Witness the ride, meeting post and the existing thanks card from the fresh room. Close on two pages and reload without replaying it. Keep The Boogler’s copy. | greybox leg 6, wrap-up | P2 | finish | proof |
| Original Island / thanks card | Owner’s alpha verdict follows his walk or a guest’s. Preserve the hut, meeting post and current ending until he supplies a line. | wrap-up | P3 | leave | proof |

**Counts (P1/P2/P3).** Fall / Camp 0/7/3 · Home 0/9/7 · Quarry / Far Head 1/5/5 · Crossing / Ring Island 1/4/4 · Stack / High Gorge 0/2/2 · Bell Rock 0/1/2 · West landing 0/3/0 · Canopy Town 0/2/2 · Port Quay 0/3/1 · White Wall 0/1/1 · Lantern Notch / Causeway 0/1/0 · Original Island / thanks card 0/2/1. Total 2/40/28.

## Already fixed or superseded

- The full-back cue, touchdown title/tree cues and first-deposit crop landed (#2872, #2880, #2889). The Camp rack heading and painted 8/24 fit in their tested views (#2897, #3009). The landing-camera crop is a different shot.
- The station and foreman’s 41 lines are drafted. Eight revised talk strings fit at 390 px (#2885, #3009). Outer route guides still emit the owner’s briefs.
- The Home build prompt clears the touch-camera hint, roof ridges support a player, and the workshop stool faces the rack (#3034, #3026, #3020). Returns at the stationary railhead and seated on a moving train passed (#3050, #3064).
- The pack and yoke show carried rails. Trees regrow and abandoned goods recover. Gift yards, prices and the second train are in the built progression. The old High Gorge refusal and short Pier ending no longer mark the end of the game.
- The forest no longer frustum-culls the whole tree batch on a bad chop pose (#2124). Grant’s spoiler statue is sheeted. The forge handoff and foreman guide now give a cue at the old stopping point. The boiler fit casts the breaker (a3e734e29).
- Shared reward cuts, Steam-card camera handback and touch Grab blocking landed (#3021, #2946). The garage Install clock fix landed (#2401). The western Quay ramp now walks through to High Port. The Canopy outward ramp was lengthened (#3110).
- After the run commit, High Gorge’s slab faces and tread lips (#3125), Stack and Causeway timber (#3126), and Ring halt sill colours (#3127) reached main. The fresh browser run predates these visual changes.
- Bell’s exposed bank returns, fascias and Incline bore received their main-path surface pass (#3124).
- The Ring footbridge end and uphill turn were corrected (#3046, #3084), the lantern sightline improved (#2924), and two clients agreed on the ray and Bell-Crane reactions (#3024, #3042). The four-rider Gorge proof reached departure (#3107).
- Fresh default guests have no Jump in room rows. Registration requires the device Dev switch or an existing seeded room (`src/features/jump-in.ts`). The normal arrival button stays.
- The Windows Q6 hook miss did not reproduce in the quiet two-player run. Matched hashes and reduced-motion stills leave the physical sound and touch checks open.

## After alpha

Keep the rows marked **leave** with their sources. That includes traveller animation, off-path massing, map compression, older-build toy ownership, turnout details, new telescope scenery, museum changes, optional cosmetics and train spacing. Keep dormant the seat hold, shared pool step 4, Garage G-f, cargo trains, new halt yards, new abilities and branch choices. Revisit rule changes requiring a world bump only on the owner’s call. Building and creature names, driver copy and any future line from The Boogler are his.
