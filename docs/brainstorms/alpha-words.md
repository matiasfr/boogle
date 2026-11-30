> **Status: drafted and applied (2026-11-30).** Step 4 of the alpha wrap-up ([alpha-wrap-up.md](../plans/alpha-wrap-up.md)). Replaces every remaining player-visible `[placeholder …]` and `(placeholder)` string with plain, stage-true words following the 26 November precedent ([placeholder-drafts.md](placeholder-drafts.md), [decision](../decisions-characters.md#d-2026-11-26-placeholder-words-taken)) and the 28 November guide pass ([guide-lines-drafts.md](guide-lines-drafts.md)).

# Alpha words

Every drafted line below is ordered along the route (**Home**, **Quarry / Far Head**, **Ring Island**, **High Gorge**, **Bell Rock**, **West landing**, **Canopy Town**, **Port Quay**, plus **Later route & Works objectives**). Each entry gives its `file:line`, who shows or says it and when, three short drafts sized for its slot (358 px talk card, short board line, or concise interact verb), and the **(Pick)** applied in code.

No names, places, lore, rewards, or mechanics are invented. The Boogler's copy and all existing finished lines (`HOOTER`, `GREETER_LINES`, town residents, the owner's `"Stop requested"`, and the thanks card `"You made it all the way back. Thanks for playing!"`) are untouched.

---

## 1. Home

### 1.1 Choice-plot offer header (`offerLines`)
- **Place:** `src/entities/town/choice-plot-cues.ts:143` (shared across Home, Ring Island, High Gorge, Canopy Town, Port Quay)
- **Who / when:** Top banner painted on every 2-choice town plot offer board while the plot is offered.
- **A (Pick):** `PICK 1 OF 2`
- **B:** `CHOOSE 1 OF 2`
- **C:** `PICK ONE`
- **Why:** Matches the exact board width and the growing-board copy (`Pick 1 of 2`).

### 1.2 Choice-plot subtitles (`offerLines` / `subtitles`)
- **Place:** `src/entities/town/choice-plot-cues.ts:121-143` (shared across all 5 towns; 17 plot kinds)
- **Who / when:** Action subtitle painted beneath the building name on each offer board (e.g. `Bounce on mushrooms`, `Play brass horns`, `Glide a disc`, `Putt three cups`, `Tip the splash tub`, `Glide from lookout`, `Ring harbour bell`, `Echo canyon calls`, `Hook swinging rings`, `Bounce through hoops`, `Play bamboo chimes`, `Sound harbour foghorn`, `Bowl buoy pins`, `Toss rope-rings`, `Spring-dive splash rings`, `Swing buoy into bells`, `Stomp the seesaw`).
- **A (Pick):** Keep the 17 short action subtitles verbatim, without `[Placeholder: …]`
- **B:** Shorten each to 2-word verb-noun pairs
- **C:** Replace with generic `Town building`
- **Why:** Every existing subtitle already describes the exact real toy on that plot in 2–4 words and fits the board canvas.

### 1.3 Growing-plot board header (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:3` (shared across Home, Ring Island, High Gorge, Canopy Town, Port Quay)
- **Who / when:** Top header on every growing-plot progress board before the plot opens for purchase.
- **A (Pick):** `DELIVERIES OPEN PLOT`
- **B:** `FREIGHT OPENS PLOT`
- **C:** `FILL TO OPEN PLOT`
- **Why:** Matches the board's existing width and stays true for both timber and freight deliveries.

### 1.4 Growing-plot timber count (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:14` (Home growing plots)
- **Who / when:** Progress row and bar on Home growing-plot boards that require timber (`woodNeed > 0`).
- **A (Pick):** `Timber ${wood} / ${woodNeed}`
- **B:** `Logs ${wood} / ${woodNeed}`
- **C:** `Wood ${wood} / ${woodNeed}`
- **Why:** Keeps the exact `Timber` term used in the Home needs chip (`more timber`) and preserves the progress-bar matcher.

### 1.5 Growing-plot freight count (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:15` (shared across Home, Ring Island, High Gorge, Canopy Town, Port Quay)
- **Who / when:** Progress row and bar on growing-plot boards that require Stone, Steel, Copper, or Salt (`freightNeed > 0`).
- **A (Pick):** `${goods} ${freight} / ${freightNeed}`
- **B:** `${goods}: ${freight}/${freightNeed}`
- **C:** `${freight} / ${freightNeed} ${goods}`
- **Why:** Cleanest tabular read beside the progress bar and preserves the Copper highlight and bar matchers.

### 1.6 Growing-plot source — Camp & Quarry (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:18` (Home timber + stone plots)
- **Who / when:** Source line on Home growing plots that need both Camp timber and Quarry stone.
- **A (Pick):** `Camp & Quarry · Pick 1 of 2`
- **B:** `Camp & Quarry trains · Pick 1`
- **C:** `From Camp & Quarry · Pick 1 of 2`
- **Why:** Compact single line that names both suppliers and the 1-of-2 choice.

### 1.7 Growing-plot source — Camp only (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:19` (Home Plot 1)
- **Who / when:** Source line on Home Plot 1 while the first 8 timber arrive from Camp.
- **A (Pick):** `Camp trains · Pick 1 of 2`
- **B:** `Camp timber · Pick 1 of 2`
- **C:** `From Camp · Pick 1 of 2`
- **Why:** Tells the player trains bring the timber from Camp and previews the 1-of-2 choice.

### 1.8 Growing-plot blocked — Plot 1 not built yet (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:21` (shared across outer towns when Plot 2's freight is full before Plot 1 is bought)
- **Who / when:** Bottom line on Plot 2's growing board once freight reaches 16/16 while Plot 1 is still unbought.
- **A (Pick):** `Build Plot 1 first`
- **B:** `Open Plot 1 first`
- **C:** `Plot 1 must be built first`
- **Why:** Direct, unambiguous, fits cleanly on one line.

### 1.9 Growing-plot preview verb (`plots.ts`)
- **Place:** `src/entities/town/plots.ts:472`
- **Who / when:** Interact verb when facing a Home growing-plot choice board before its freight/timber is full.
- **A (Pick):** `Preview`
- **B:** `Look at plan`
- **C:** `Inspect plot`
- **Why:** Short single-word verb that fits cleanly beside the red needs chip on 390 px screens.

### 1.10 Growing-plot needs chip (`plots.ts`)
- **Place:** `src/entities/town/plots.ts:461`
- **Who / when:** Blocked reason on a Home growing-plot board while timber, stone, or the town choice is still needed.
- **A (Pick):** `Needs ${missing}` (e.g. `Needs 4 more timber / 8 more stone` or `Needs town choice`)
- **B:** `Waiting on ${missing}`
- **C:** `Still needs ${missing}`
- **Why:** Keeps the shortest possible chip width so it doesn't crowd the 390 px viewport.

### 1.11 Town ready sign (`townReadyCue`)
- **Place:** `src/entities/town/town-ready-cue.ts:23` (shared across Home, Ring Island, Port Quay)
- **Who / when:** Teal entrance sign and pointing pennant when a town plot is open and affordable.
- **A (Pick):** `Plot ready!`
- **B:** `Plot open!`
- **C:** `Ready to build!`
- **Why:** Punchy, warm, and fits the `1.5 × 1` sign face at bold 49% height.

### 1.12 Garage trade readout — non-bracket punch-list fix (`tradeRowsFor`)
- **Place:** `src/entities/railway/garage-data.ts:516`
- **Who / when:** `Kit a trip` readout row on a trade line when `kitTrip` is false (either 1 section or 0 sections remain to lay). Previously said `"Nothing to build"` right beside `"Locked while building"` (`TRADE_PILL['trade-building']`) whenever the line had 1 section left to lay.
- **A (Pick):** `No multi-section haul`
- **B:** `No double-kit haul`
- **C:** `1 section or none`
- **Why:** True both when 1 section remains (so it agrees with `"Locked while building"`) and when 0 sections remain (line complete), without changing `kitTrip` logic.

### 1.13 Rail yoke — pickup verb and reward card (`reward-data.ts`)
- **Place:** `src/entities/railway/reward-data.ts:9-10`
- **Who / when:** The prompt on the yoke's block beside the forge rail rack once Q1's bill is in, and the name on the "You got" card every player then sees. Both were still bracketed (`[Take]`, `[Rail yoke]`): the step 4 pass searched for the word "placeholder" and these two had none. Found by the chapter audit of 30 November.
- **A (Pick):** `Take the yoke` / `A rail yoke`
- **B:** `Take it` / `The rail yoke`
- **C:** `Take yoke` / `A yoke for rails`
- **Why:** Matches its neighbours (`Take the breaker`; `A proper axe`, `A pack frame`) and tells it apart from `Take rails` on the rack beside it. The card keeps no second line, as the pack frame's does.

---

## 2. Quarry / Far Head

### 2.1 Works instructions sequence check (non-bracket punch-list row)
Read in sequence across `forge-guide.ts`, `stages.ts`, `works-lines.ts`, `kiln-prompt.ts`, `cradle-cues.ts`, `breaker-view.ts`, `works-view.ts`, and `roundhouse-view.ts`:
- **Breaker (`WORKS_ACTIONS.part`, `src/entities/railway/works-lines.ts:145`):**
  - Previously `'Carry the breaker'`, which is false — the breaker is a tool you take into your kit (`breaker-view.ts:306` says `'Take the breaker'`), not a carried load like the boiler.
  - **A (Pick):** `Take the breaker`
  - **B:** `Grab the breaker`
  - **C:** `Pick up the breaker`
  - **Why:** Matches the in-world interact verb verbatim and is true for the breaker tool.
- **Kiln before the throat seam opens:** `Strike the throat seam first` (blocked Fill the kiln prompt, draft for owner edit).
- **First seam (Roundhouse slab), distant seam (kiln throat), kiln bill, stall footings, cradle rails, turntable, garage upgrade, pier footings:** All other active lines in `FOREMAN_LINES`, `KILN_HAND_LINES`, `ROUNDHOUSE_HAND_LINES`, `kilnPrompt`, and `CRADLE_COPY` are true at their stages. See Closing List for the kiln prompt visibility gate (`works-view.ts:990`) and the kiln hand's early `'pier'` transition (`stages.ts:33-34`).

---

## 3. Ring Island

### 3.1 Stone gift at Quarry yard (`halt-yard-view.ts`)
- **Place:** `src/entities/railway/halt-yard-view.ts:378`
- **Who / when:** Interact verb at Quarry halt's stone bin when carrying stone and Ring Island's second plot still accepts stone gifts (`quarryStoneOffer(w) > 0`).
- **A (Pick):** `Send stone to Ring Island`
- **B:** `Give stone to Ring Island`
- **C:** `Ship stone to Ring Island`
- **Why:** Clear action verb ("Send") that explains the stone travels to Ring Island without implying you hand it to a person standing there.

### 3.2 Ring-Toss Pavilion — Pick up (`ringToss`)
- **Place:** `src/entities/ring-island/second-plot.ts:72`
- **Who / when:** Interact verb when standing near the resting rope ring at Ring-Toss Pavilion.
- **A (Pick):** `Pick up ring`
- **B:** `Grab ring`
- **C:** `Take ring`
- **Why:** Clear, standard two-word pickup verb matching the rest of the game.

### 3.3 Ring-Toss Pavilion — Toss (`ringToss`)
- **Place:** `src/entities/ring-island/second-plot.ts:84`
- **Who / when:** Hold-and-release interact verb while holding the rope ring at Ring-Toss Pavilion.
- **A (Pick):** `Toss ring`
- **B:** `Throw ring`
- **C:** `Pitch ring`
- **Why:** Matches the pavilion's name and the throw-curve feel.

### 3.4 Ring-Toss Pavilion — Recall (`ringToss`)
- **Place:** `src/entities/ring-island/second-plot.ts:99`
- **Who / when:** Interact verb at the starting peg after the ring has landed (`body.m === 3`).
- **A (Pick):** `Recall ring`
- **B:** `Reset ring`
- **C:** `Return ring`
- **Why:** Singular (`ring` — there is one rope ring in the toy) and clearly describes snapping it back to the peg.

### 3.5 Freight stake — Donor thanks (`freightStake`)
- **Place:** `src/entities/town/freight-stake.ts:81` (Ring Island stone donors)
- **Who / when:** Thanks line appended on Ring Island's stone stake board listing players who gifted stone (`workThanks & 64`).
- **A (Pick):** `Thanks ${names.join(', ')}`
- **B:** `Gifted by ${names.join(', ')}`
- **C:** `Stone from ${names.join(', ')}`
- **Why:** Warm, short, and keeps the comma-splitting row layout in `paintBoard`.

### 3.6 Freight stake — Hidden-stake stone count (`freightStake`)
- **Place:** `src/entities/town/freight-stake.ts:85` (Ring Island when `visible` is false but `t.giftStone` is non-zero)
- **Who / when:** Stone tally painted on Ring Island's stone board when donors have gifted stone and the stake crates are hidden.
- **A (Pick):** `Stone ${delivered} / 16`
- **B:** `${delivered} / 16 Stone`
- **C:** `Stone: ${delivered}/16`
- **Why:** Matches the growing-board count format (`Stone 8 / 16`).

### 3.7 Growing-plot source — Quarry / Ringworks trains (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:26` (Ring Island stone & High Gorge steel)
- **Who / when:** Source line on Ring Island's second plot (`Quarry trains`) and High Gorge's second plot (`Ringworks trains`) before 16 deliveries.
- **A (Pick):** `${goods === 'Stone' ? 'Quarry' : 'Ringworks'} trains · Pick 1 of 2 at 16`
- **B:** `${goods === 'Stone' ? 'Quarry' : 'Ringworks'} freight · Opens at 16`
- **C:** `From ${goods === 'Stone' ? 'Quarry' : 'Ringworks'} · 16 opens plot`
- **Why:** Preserves the exact supplier name, delivery threshold (16), and 1-of-2 payoff on one line.

---

## 4. High Gorge

### 4.1 Gorge watch — Powered pick (`ROUTE_LINES.pick`)
- **Place:** `src/components/phase-guide/route-stages.ts:8`
- **Who / when:** Gorge watch on Talk after `stack-4` is laid and before the powered pick is taken. Points at `pick`.
- **A (Pick):** `Climb the stair to the north rim — the powered pick is waiting up there.`
- **B:** `Head up the north rim stair and grab the powered pick.`
- **C:** `The powered pick's up the stair on the north rim — go fetch it!`
- **Why:** Clear direction (stair, north rim) and object (powered pick); 72 chars fits cleanly in 2 lines at 358 px.

### 4.2 Gorge watch — Incline barrier (`ROUTE_LINES.inclineGate`)
- **Place:** `src/components/phase-guide/route-stages.ts:9`
- **Who / when:** Gorge watch on Talk once the powered pick is held and the incline barrier is shut (`site === 'incline-gate'`). Points at `incline-gate`.
- **A (Pick):** `Take that powered pick to the south platform and open the incline barrier.`
- **B:** `Got the pick? Head to the south platform and crack the incline barrier.`
- **C:** `Use the powered pick on the south platform to clear the incline barrier.`
- **Why:** Directs the player straight to the south platform with the exact tool and target; 74 chars.

### 4.3 Gorge watch — Incline railhead (`ROUTE_LINES.incline`)
- **Place:** `src/components/phase-guide/route-stages.ts:10`
- **Who / when:** Gorge watch on Talk while `incline-1` or `incline-2` is building (`site.startsWith('incline-')`). Points along the active railhead.
- **A (Pick):** `Grab kit from the rack and feed the incline railhead to lay the line to Bell Rock.`
- **B:** `Haul kit from the rack to the incline railhead — that'll take us down to Bell Rock.`
- **C:** `Feed the incline railhead from its rack and lay the track to Bell Rock.`
- **Why:** True across both `incline-1` and `incline-2` as the railhead moves; 82 chars.

### 4.4 Gorge watch — Idle (`phase-guides.ts`)
- **Place:** `src/entities/route-greybox/phase-guides.ts:30`
- **Who / when:** Gorge watch on Talk once `incline-2` is laid (idle remark).
- **A (Pick):** `Good view from up here. Trains down the gorge, wind in my collar.`
- **B:** `All clear on the deck. Best seat in the canyon when the trains roll through.`
- **C:** `Quiet up on the rim now. Just the wind and the whistles.`
- **Why:** Warm, breezy high-altitude voice; 66 chars.

---

## 5. Bell Rock

### 5.1 Junction signalman — Crystal seeds (`ROUTE_LINES.seeds`)
- **Place:** `src/components/phase-guide/route-stages.ts:11`
- **Who / when:** Junction signalman on Talk after `incline-2` is laid and before crystal seeds are taken (`site === 'seeds'`). Points at `seeds`.
- **A (Pick):** `Head down to Bell Rock’s lower deck and grab the crystal seeds.`
- **B:** `The crystal seeds are down on Bell Rock’s lower deck — go scoop them up.`
- **C:** `Drop down to the lower deck here at Bell Rock for the crystal seeds.`
- **Why:** Crisp, brisk signalman cadence; 63 chars.

### 5.2 Junction signalman & Landing hand — Bay cut start (`ROUTE_LINES.bay`)
- **Place:** `src/components/phase-guide/route-stages.ts:12` (spoken at both Bell Rock and West landing)
- **Who / when:** Junction signalman or Landing hand on Talk after `incline-2` (and `seeds` at Bell Rock) while `bay-1` is not yet laid.
- **A (Pick):** `Build the bay cut to Bell Rock from the rack and frame at Home’s West landing.`
- **B:** `Start the bay cut over at Home’s West landing — rack and frame are waiting there.`
- **C:** `The bay cut to Bell Rock starts from the rack and frame at Home’s West landing.`
- **Why:** Names "Home's West landing" explicitly so it reads true at BOTH Bell Rock and West landing; 78 chars.

### 5.3 Junction signalman & Landing hand — Bay railhead (`ROUTE_LINES.bayRailhead`)
- **Place:** `src/components/phase-guide/route-stages.ts:13` (spoken at both Bell Rock and West landing)
- **Who / when:** Junction signalman or Landing hand on Talk after `bay-1` is laid and before `bay-2` is laid.
- **A (Pick):** `Take kit from the bay railhead’s rack and feed the frame to reach Bell Rock.`
- **B:** `Follow the bay railhead — grab kit from its rack and feed the frame to Bell Rock.`
- **C:** `One more stretch on the bay cut: feed the railhead frame from its rack to reach Bell Rock.`
- **Why:** True at both stations while `bay-2` is building; 76 chars.

### 5.4 Junction signalman — Canopy barrier (fork open) (`ROUTE_LINES.canopyGate`)
- **Place:** `src/components/phase-guide/route-stages.ts:14`
- **Who / when:** Junction signalman on Talk after `bay-2` while Canopy barrier is shut and `cave-3` is not yet laid.
- **A (Pick):** `Use the crystal seeds on the Canopy barrier here — or build the cave line from West landing first.`
- **B:** `Open the Canopy barrier here with the crystal seeds, or start the cave line at West landing first.`
- **C:** `Crystal seeds open the Canopy barrier right here, or you can take the cave line from West landing.`
- **Why:** Clearly presents both valid fork branches without contradicting either; 98 chars.

### 5.5 Junction signalman — Canopy barrier (cave done) (`ROUTE_LINES.canopyOnly`)
- **Place:** `src/components/phase-guide/route-stages.ts:15`
- **Who / when:** Junction signalman on Talk once `cave-3` is laid and Canopy barrier is still shut.
- **A (Pick):** `Cave line’s through! Use the crystal seeds to open the Canopy barrier right here.`
- **B:** `The cave line is laid — use the crystal seeds on the Canopy barrier here.`
- **C:** `Cave branch is done! Pop the Canopy barrier right here with the crystal seeds.`
- **Why:** Celebrates the completed cave branch and points straight at the remaining barrier; 81 chars.

### 5.6 Junction signalman — Canopy railhead (`ROUTE_LINES.canopy`)
- **Place:** `src/components/phase-guide/route-stages.ts:16`
- **Who / when:** Junction signalman on Talk while `canopy-1`, `canopy-2`, or `canopy-3` is building.
- **A (Pick):** `Carry kit to the bay line’s railhead and extend it out to Canopy Town.`
- **B:** `Keep feeding the bay line’s railhead until the tracks reach Canopy Town.`
- **C:** `Haul kit out to the bay line’s railhead and lay the stretch to Canopy Town.`
- **Why:** True across all three Canopy sections; 70 chars.

### 5.7 Junction signalman — Lantern (`ROUTE_LINES.lantern`)
- **Place:** `src/components/phase-guide/route-stages.ts:22`
- **Who / when:** Junction signalman on Talk once `notch-1` is laid and before the lantern is taken (`site === 'lantern'`).
- **A (Pick):** `Pick up the lantern at Lantern Notch and bring its light back here to Bell Rock.`
- **B:** `Go grab the lantern out at Lantern Notch and bring it back to Bell Rock.`
- **C:** `The lantern’s waiting at Lantern Notch — fetch its light back here to Bell Rock.`
- **Why:** Warm, clear round-trip cue; 80 chars.

### 5.8 Junction signalman — Causeway barrier (`ROUTE_LINES.causewayGate`)
- **Place:** `src/components/phase-guide/route-stages.ts:23`
- **Who / when:** Junction signalman on Talk once the lantern is held and the causeway barrier is shut (`site === 'causeway-gate'`).
- **A (Pick):** `Bring that lantern up to Bell Rock’s causeway barrier and open the way.`
- **B:** `Use the lantern on Bell Rock’s causeway barrier — that opens the final stretch.`
- **C:** `Hold the lantern to Bell Rock’s causeway barrier to clear the track.`
- **Why:** Crisp and grounded in the exact barrier; 71 chars.

### 5.9 Junction signalman — Causeway (`ROUTE_LINES.causeway`)
- **Place:** `src/components/phase-guide/route-stages.ts:24`
- **Who / when:** Junction signalman on Talk once the causeway barrier is open and `causeway-1` is building (`site === 'causeway-1'`).
- **A (Pick):** `Feed Bell Rock’s causeway frame to lay the last stretch out.`
- **B:** `Fill the causeway frame here at Bell Rock to lay the line out.`
- **C:** `Load Bell Rock’s causeway frame and send the tracks out over the water.`
- **Why:** Short, energetic final-build cue; 60 chars.

### 5.10 Junction signalman — Idle (`phase-guides.ts`)
- **Place:** `src/entities/route-greybox/phase-guides.ts:39`
- **Who / when:** Junction signalman on Talk whenever Bell Rock has no active stage (both mid-route and after the ending).
- **A (Pick):** `Switches set, signals clear. Busy little junction when the trains get going.`
- **B:** `Tracks all lined up at Bell Rock. I love a tidy junction.`
- **C:** `All quiet at the levers. Just watching the trains trade corners.`
- **Why:** True both while other branches are being built and after the full route is finished; 76 chars.

### 5.11 Bell Rock stall boards, Market board & Connected label (`leg2-layout.ts`, `leg-view.ts`)
- **Place:** `src/entities/route-greybox/leg2-layout.ts:4, 11` and `src/entities/route-greybox/leg-view.ts:125`
- **Who / when:** Painted on Bell Rock's 5 market stalls (`High Gorge`, `Ring Island`, `Home`, `Canopy Town`, `Port Quay`), the market board, and the connected-stall status line.
- **Stall heading — A (Pick):** `${place} stall` / **B:** `Stall: ${place}` / **C:** `${place}`
- **Market board — A (Pick):** `Market board` / **B:** `Bell Rock market` / **C:** `Junction market`
- **Connected status — A (Pick):** `Connected` / **B:** `Open` / **C:** `Line connected`
- **Why:** Clean, plain board labels with no `(placeholder)` suffix and identical layout proportions.

---

## 6. West landing

### 6.1 Landing hand & Canopy hand — Sea-cave plug (`ROUTE_LINES.plug`)
- **Place:** `src/components/phase-guide/route-stages.ts:17` (spoken at both West landing and Canopy Town)
- **Who / when:** Landing hand (after `bay-2`) or Canopy hand (after `canopy-3` and `cloth`) on Talk while `plug-gate` is shut.
- **A (Pick):** `Use the powered pick on the sea-cave plug at West landing to open the line to Port Quay.`
- **B:** `Crack the sea-cave plug at West landing with the powered pick — Port Quay’s past it.`
- **C:** `Take the powered pick to West landing’s sea-cave plug to open the cave line.`
- **Why:** Stage-truth fix: dropped the brief's `"the Canopy branch can be built independently"` because Canopy hand speaks this line *after* Canopy is already built. This pick is 100% true at both West landing and Canopy Town; 88 chars.

### 6.2 Landing hand & Canopy hand — Sea-cave railhead (`ROUTE_LINES.cave`)
- **Place:** `src/components/phase-guide/route-stages.ts:18` (spoken at both West landing and Canopy Town)
- **Who / when:** Landing hand or Canopy hand on Talk while `cave-1`, `cave-2`, or `cave-3` is building.
- **A (Pick):** `Feed the sea-cave railhead from its rack to lay the line through to Port Quay.`
- **B:** `Haul kit from the sea-cave rack to the railhead and build on to Port Quay.`
- **C:** `Keep feeding the sea-cave railhead from its rack until the tracks hit Port Quay.`
- **Why:** True at both stations across all three cave sections; 78 chars.

### 6.3 Landing hand — Idle (`phase-guides.ts`)
- **Place:** `src/entities/route-greybox/phase-guides.ts:57`
- **Who / when:** Landing hand on Talk once `cave-3` is laid.
- **A (Pick):** `Salt breeze, steady rails, and not a single crate in the water. Good day.`
- **B:** `Sea cave’s open and the bay line’s humming. Best spot on Home’s shore.`
- **C:** `Quiet down on the landing now. Just gulls and the tide.`
- **Why:** Breezy harbour-side voice; 73 chars.

### 6.4 West landing sea-cave hood sign & blocked gate (`leg2-layout.ts`, `leg-view.ts`)
- **Place:** `src/entities/route-greybox/leg2-layout.ts:13` and `src/entities/route-greybox/leg-view.ts:1622`
- **Who / when:** Sign above the sea-cave hood and blocked prompt on the plug when `pick` is held before `bay-2` is done.
- **Hood sign — A (Pick):** `Sea cave` / **B:** `Sea cave line` / **C:** `To Port Quay`
- **Blocked prompt — A (Pick):** `After the bay line` / **B:** `Lay the bay line first` / **C:** `Needs the bay line`
- **Why:** Removes `(placeholder)` cleanly while matching the other gate blocked reasons.

---

## 7. Canopy Town

### 7.1 Canopy hand — Glider cloth (`ROUTE_LINES.cloth`)
- **Place:** `src/components/phase-guide/route-stages.ts:19`
- **Who / when:** Canopy hand on Talk after `canopy-3` is laid and before the glider cloth is taken.
- **A (Pick):** `Grab the glider cloth beside the Canopy platform — you’ll want it soon.`
- **B:** `There’s glider cloth waiting right beside the Canopy platform.`
- **C:** `Pick up the glider cloth next to the Canopy platform before you head on.`
- **Why:** Friendly, light treetop cadence pointing right beside the platform; 71 chars.

### 7.2 Canopy hand — Wait for White Wall (`ROUTE_LINES.waitWall`)
- **Place:** `src/components/phase-guide/route-stages.ts:20`
- **Who / when:** Canopy hand on Talk after `cloth` and `cave-3` are done while `wall-6` is not yet laid.
- **A (Pick):** `The Notch frame opens once Port Quay’s White Wall line reaches High Gorge.`
- **B:** `Notch stays shut until the White Wall line from Port Quay meets High Gorge.`
- **C:** `Finish the White Wall line from Port Quay to High Gorge — then the Notch frame opens.`
- **Why:** Clear, accurate dependency; 74 chars.

### 7.3 Canopy hand — Notch barrier (`ROUTE_LINES.notchGate`)
- **Place:** `src/components/phase-guide/route-stages.ts:21`
- **Who / when:** Canopy hand on Talk once `wall-6` is laid and the Notch barrier is shut (`site === 'notch-gate'`).
- **A (Pick):** `Take that glider cloth to the Canopy buffers and open the Notch barrier.`
- **B:** `Use the glider cloth at the Canopy buffers to open the Notch barrier.`
- **C:** `Head to the Canopy buffers with the glider cloth — the Notch barrier’s ready.`
- **Why:** Names exact tool (glider cloth), landmark (Canopy buffers), and barrier; 72 chars.

### 7.4 Canopy hand — Notch tunnel (`ROUTE_LINES.notch`)
- **Place:** `src/components/phase-guide/route-stages.ts:22`
- **Who / when:** Canopy hand on Talk once the Notch barrier is open and `notch-1` is building (`site === 'notch-1'`).
- **A (Pick):** `Feed the frame right here to drive the tunnel through to Lantern Notch.`
- **B:** `Load the frame here at Canopy to build the tunnel to Lantern Notch.`
- **C:** `Bring kit to the frame here and lay the tunnel out to Lantern Notch.`
- **Why:** Punchy and grounded right at Canopy's buffers; 71 chars.

### 7.5 Canopy hand — Idle (`phase-guides.ts`)
- **Place:** `src/entities/route-greybox/phase-guides.ts:65`
- **Who / when:** Canopy hand on Talk once `notch-1` is laid.
- **A (Pick):** `Breezy up in the canopy today. Even the trains sound lighter up here.`
- **B:** `Good breeze through the branches. Nice spot to watch the line run.`
- **C:** `Quiet up in the treetops — just wind chimes and whistles.`
- **Why:** Light, playful canopy voice; 69 chars.

### 7.6 Canopy Town — Hold to build (`outerTownBoards`)
- **Place:** `src/entities/town/outer-town-boards.ts:59, 117` (shared by Canopy Town and Port Quay)
- **Who / when:** Interact verb on Canopy Town and Port Quay choice boards before holding.
- **A (Pick):** `Hold to build`
- **B:** `Hold to buy`
- **C:** `Build plot`
- **Why:** Matches Home, Ring Island, and High Gorge verbatim.

### 7.7 Canopy Town — Copper source (`growingLines`)
- **Place:** `src/entities/town/plot-board.ts:23`
- **Who / when:** Source line on Canopy Town's second-plot board while copper is below 16.
- **A (Pick):** `High Gorge trains bring copper`
- **B:** `Copper from High Gorge trains`
- **C:** `High Gorge trains · 16 opens plot`
- **Why:** Matches Port Quay's already-clean `'Saltpan trains bring salt'` in structure and length.

### 7.8 Canopy Town — Treetop Wind Chime (`canopy-town-plots.ts`)
- **Place:** `src/entities/route-greybox/canopy-town-plots.ts:52`
- **Who / when:** Interact verb at the built Treetop Wind Chime striker.
- **A (Pick):** `Ring wind chime`
- **B:** `Strike wind chime`
- **C:** `Play wind chime`
- **Why:** Clean, rhythmic 3-word verb matching `Ring bell`.

### 7.9 Canopy Town — Teeter-Log (`canopy-teeter-log.ts`)
- **Place:** `src/entities/route-greybox/canopy-teeter-log.ts:69`
- **Who / when:** Interact verb when standing on the high end of the built Canopy Teeter-Log.
- **A (Pick):** `Stomp the seesaw`
- **B:** `Stomp log`
- **C:** `Launch pod`
- **Why:** Fun, physical verb that immediately tells the player what happens.

---

## 8. Port Quay

### 8.1 Quay hand — Finish Canopy first (`ROUTE_LINES.otherBranch`)
- **Place:** `src/components/phase-guide/route-stages.ts:25`
- **Who / when:** Quay hand on Talk after `cave-3` is laid while `canopy-3` is not yet laid.
- **A (Pick):** `Cave trains made the quay! Finish the Canopy branch from Bell Rock to open White Wall.`
- **B:** `The cave trains are in! Build the Canopy branch from Bell Rock to unlock White Wall.`
- **C:** `Glad to see the cave trains here — finish Canopy from Bell Rock and we’ll start White Wall.`
- **Why:** Celebrates reaching Port Quay and explains why White Wall is waiting; 86 chars.

### 8.2 Quay hand — White Wall railheads (`ROUTE_LINES.wall`)
- **Place:** `src/components/phase-guide/route-stages.ts:26`
- **Who / when:** Quay hand on Talk while `wall-1` through `wall-5` are building (`done('canopy-3') && !done('wall-5')`).
- **A (Pick):** `Feed the White Wall line from Port Quay and follow the railheads back toward High Gorge.`
- **B:** `Start the White Wall line here at Port Quay and chase its railheads back to High Gorge.`
- **C:** `Keep feeding White Wall’s railheads from Port Quay all the way back toward High Gorge.`
- **Why:** True across all five sections (`wall-1` to `wall-5`); 88 chars.

### 8.3 Quay hand — Deep span barrier (`ROUTE_LINES.deep`)
- **Place:** `src/components/phase-guide/route-stages.ts:27`
- **Who / when:** Quay hand on Talk after `wall-5` is laid and before `deep-gate` is opened.
- **A (Pick):** `Use the crystal seeds on the deep span barrier out at the last White Wall railhead.`
- **B:** `Take the crystal seeds to the final White Wall railhead and open the deep span barrier.`
- **C:** `The deep span barrier’s at the last White Wall railhead — crystal seeds open it.`
- **Why:** Names the exact key, barrier, and location; 83 chars.

### 8.4 Quay hand — Final White Wall span (`ROUTE_LINES.lastSpan`)
- **Place:** `src/components/phase-guide/route-stages.ts:28`
- **Who / when:** Quay hand on Talk after `deep-gate` is opened and before `wall-6` is laid.
- **A (Pick):** `Feed the final White Wall frame to close the ring back at High Gorge!`
- **B:** `One last span — feed the final White Wall frame to link back into High Gorge!`
- **C:** `Fill the last White Wall frame and the ring closes at High Gorge!`
- **Why:** Exciting payoff cue, short and exact; 69 chars.

### 8.5 Quay hand — Ring closed (`ROUTE_LINES.closed`)
- **Place:** `src/components/phase-guide/route-stages.ts:29`
- **Who / when:** Quay hand on Talk once `wall-6` is laid (`idle: true`).
- **A (Pick):** `White Wall’s through and the ring’s closed to High Gorge! Best harbour view on the whole line.`
- **B:** `The ring’s closed all the way to High Gorge! Makes a fine sight from the quay.`
- **C:** `White Wall’s done and the trains go right round to High Gorge. Proper harbour now.`
- **Why:** Warm harbour-side celebration that stays true forever after `wall-6`; 94 chars.

### 8.6 Quay hand — Idle fallback (`phase-guides.ts`)
- **Place:** `src/entities/route-greybox/phase-guides.ts:81`
- **Who / when:** Fallback `idle` entry in `phase-guides.ts` (Quay hand returns `'closed'` once `wall-6` is done).
- **A (Pick):** `Harbour’s calm and the rails are busy. Just how a quay ought to be.`
- **B:** `Quiet down on the quay. Salt air and steady whistles.`
- **C:** `Tide’s in, trains are running. Fine day on the harbour.`
- **Why:** Matches Quay hand's warm harbour voice.

### 8.7 Port Quay — Harbour Foghorn House (`quay-town-plots.ts`)
- **Place:** `src/entities/route-greybox/quay-town-plots.ts:58`
- **Who / when:** Interact verb at the built Harbour Foghorn House chain.
- **A (Pick):** `Pull foghorn chain`
- **B:** `Sound foghorn`
- **C:** `Blast foghorn`
- **Why:** Physical, tactile verb matching the chain prop.

### 8.8 Port Quay — Quay Buoy-Alley reset (`quay-town-plots.ts`)
- **Place:** `src/entities/route-greybox/quay-town-plots.ts:71`
- **Who / when:** Interact verb at the pin-reset post beside the built Quay Buoy-Alley.
- **A (Pick):** `Reset buoy pins`
- **B:** `Set up pins`
- **C:** `Reset alley`
- **Why:** Exact, clear 3-word action.

### 8.9 Port Quay — Quay Bell-Crane (`quay-bell-crane.ts`)
- **Place:** `src/entities/route-greybox/quay-bell-crane.ts:51`
- **Who / when:** Interact verb when standing beside the hanging buoy fender of the built Quay Bell-Crane.
- **A (Pick):** `Shove buoy`
- **B:** `Push buoy`
- **C:** `Swing buoy`
- **Why:** Punchy, goofy verb matching the swinging pendulum physics.

---

## 9. Later route objectives & blocked gate prompts (`(placeholder)` cleanup)

All entries below had a trailing `(placeholder)` stripped so no player ever reads `(placeholder)` in objectives or gate prompts:

- **`src/entities/railway/works-lines.ts`** (`WORKS_LINES` & `WORKS_VARIANTS`):
  - `lantern` (:37): `Take the lantern at Lantern Notch`
  - `arrive` (:38): `Ride to the Original Island`
  - `deep-gate` (:42): `Open the deep span's barrier`
  - `notch-gate` (:43): `Open the Notch barrier at Canopy Town`
  - `causeway-gate` (:44): `Open the causeway's barrier at Bell Rock`
  - `wall-1`..`wall-6` (:73–93): `Build the line along the White Wall to High Gorge`
  - `notch-1` (:95): `Build the line to Lantern Notch`
  - `causeway-1` (:98): `Build the causeway to the Original Island`
  - `WORKS_VARIANTS.fork` (:116): `Build the line to Canopy Town or the cave line to Port Quay`
  - `WORKS_VARIANTS.caveFirst` (:117): `Ride to Bell Rock and build the line to Canopy Town`
- **`src/entities/route-greybox/leg-view.ts`** (blocked gate/frame reasons):
  - `wall.frames[0]` (:1628): `After the line to Canopy`
  - `NOTCH` (:1634): `After the White Wall`
  - `CAUSEWAY` (:1640): `After the line to Lantern Notch`
- **`src/world/railway-jump.ts`** (`menu: false` internal seed metadata, six descriptions ending `(placeholder)`): left as they are. No player sees them (only `menu: true` rows reach the Jump in list, `src/features/jump-in.ts`), and the file is on a reviewed path, so the orchestrator took them out of this pass.

---

## Closing list

### Names that stay his (working names kept as plain words, no brackets)
- **Outer town buildings (`PLOT_NAMES`, `src/place/railway-names.ts`):**
  - Ring Island: `Lookout Tower`, `Signal Bellhouse`, `Ring-Toss Pavilion` (`src/entities/ring-island/town-plots.ts:97`)
  - High Gorge: `Echo Horn House`, `Canyon Hook-Perch`, `Canyon Splash-Board` (`src/entities/route-greybox/gorge-town-plots.ts:76`)
  - Canopy Town: `Canopy Bounce Net`, `Treetop Wind Chime`, `Canopy Teeter-Log` (`src/entities/town/outer-town-boards.ts:75, 114`)
  - Port Quay: `Harbour Foghorn House`, `Quay Buoy-Alley`, `Quay Bell-Crane` (`src/entities/town/outer-town-boards.ts:75, 114`)
- **Outer route guide role names (`src/entities/route-greybox/phase-guides.ts`):** `Gorge watch`, `Junction signalman`, `Landing hand`, `Canopy hand`, `Quay hand`.

### Lines left untouched (his, The Boogler's, or listed for his read)
- **The Boogler's copy & finished lines:** `HOOTER` (`src/entities/ring-folk/lines.ts`), `GREETER_LINES` (`src/entities/railway/greeter.ts`), all town residents (`src/entities/town/town-lines.ts`, including Bram the retired engine driver), the owner's `"Stop requested"` line, and the thanks card `"You made it all the way back. Thanks for playing!"`.
- **Home — Welcome-back rows (`src/features/welcome-back.ts:86-92, 161`):**
  - `'While you were away'` / `'Room log'`
  - `'Connected · <n>, <place>'`
  - `'Built · <plots>'`
  - `'New friends · <names>'`
  - `'Helping now · <names>'`
  - `'Out on the line · <who> at <halt>'`
  - *(Note: lines 83, 84, and 160 in `welcome-back.ts` are code comments only; the rendered strings were already unbracketed.)*
- **Home — Currency labels (`Boogles`):**
  - `src/entities/railway/till-view.ts:54, 109`: `'0' / 'Boogles'`, `` `${n} Boogles` ``, `` `Sack ${waiting}` ``
  - `src/entities/town/plots.ts:442`, `src/entities/ring-island/town-plots.ts:283`, `src/entities/route-greybox/gorge-town-plots.ts:236`, `src/entities/town/outer-town-boards.ts:116`: `'Need <n> more Boogles'`
- **Home — Account notes (`src/player/account-page.ts:73-133`):**
  - `'Your account keeps your identity. Progress stays with each room.'` (:73)
  - `'This sign-in lasts for this visit only. This browser cannot remember it.'` (:75)
  - `'Reload to reconnect. Your saved identity was kept.'` (:77)
  - Plus PIN/sign-in/replace/sign-out notes (:80, 85, 112, 116, 122, 132, 133).

### Items that need a logic change to be fully true (left untouched in code)
1. **Quarry kiln prompt before throat seam:** Reviewed with the Quarry lines above. The blocked reason appears once the breaker is taken and lasts until the throat seam opens.
2. **Kiln hand's `'pier'` stage starts before the wagon is built (`src/components/phase-guide/stages.ts:33-34`):** `kilnHandStage` switches from `'footings'` to `'pier'` as soon as `shed(w).stall >= WORKS.stall`, before the cradle rails, turntable turn, and garage upgrade are done. Its current line (`'The Roundhouse wagon hauls footings out to the pier rack — from there, shoulder and set them on the pier.'`) is accurate as a general description, but adding a dedicated `'wagon'` stage between `'footings'` and `'pier'` would let the kiln hand point players back to the Roundhouse if they visit Quarry halt before commissioning the wagon.
3. **Welcome-back help tally & swimmer halt (`src/features/welcome-back.ts:74-79, 151-161`):** As noted in the punch list, the last returning friend can still see the previous site's help tally (`worksThanks(w, Math.max(0, stop))`), and a nearby swimmer can read as `'at <Halt>'` via `friendDestination`. Both need logic changes, not string edits.
4. **Garage `kitTrip` readout (`src/entities/railway/garage-state.ts:18-22`):** Using `'No multi-section haul'` resolves the contradiction with `'Locked while building'` on the final section of a trade line using strings only. If you ever want the readout to distinguish `"1 section left"` from `"Line complete"`, `tradeRowsFor` will need the remaining-section count instead of a boolean `kitTrip`.
