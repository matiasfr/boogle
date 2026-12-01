# Engine era wiring evidence

## 1. Resolve the era

Cold boot of the local production entry with a fresh v101 trains-on room on HOTBOX. The existing red steam train ran into Home (stand at 1400 cm), departed, then stopped at Camp (20700 cm). Opened both the [running view](../engine-eras/wiring/steam-running.png) and [Camp stand](../engine-eras/wiring/steam-camp.png). The slot inspection reported steam throughout.

31 targeted assertions passed across the era, railway component schema, deploy admission and first railway replay shard. The only fixture changes are the worldNs headers of rail-schema and railway-golden. No operation, checkpoint component or stage result changed. No model change or copy edit in this step.

## 2. Steam engine A

The existing A sidecar now supplies the consist, collider, standing decks, driver, door and cutaway through one body specification. Cold-booted the production entry at boiler-camp. The solo fitter took and fitted the real boiler. Slot 0 left Camp at 20700 cm, ran to Home and stood at 1400 cm before its next departure. Opened the [Home arrival](../engine-eras/wiring/steam-home.png). Cab/step, works layout, Home seat-trip and board cue checks passed (the cue test uses Node's module-mock flag). No shared rows or goldens moved.

## 3. Coastliner

The first solo blast fit was accepted on the Home table. Slot 0 departed Camp at 207 m and stopped at the unchanged Home road 1 mark of 14 m. Opened the [Home stop with the Coastliner](../engine-eras/wiring/diesel-home.png).

Both Home marks stay. The common island extends 8 m. At Pier the passenger mark and near deck end move 7.5 m toward Home. At Quarry the mark moves 9 m toward Home. The near end of the down platform extends 9 m and the deck moves outboard 0.60 m to clear a sleeper on the bend. The timber clearance scan found zero penetrations across 311 deck fixtures and 2,302 track fixtures. The unfinished heads stop 6 m farther back. Bell Rock's upper approach also stops 6 m earlier. The Ring jib and rack keep their 15 m hand carry.

Eight copy roads get a narrow rear pocket to radius 28.20 m. The nearest layout plot is 8.31 m away. The diesel parks at 19.37 m and its Strong flatbed at 26.09 m. The 11 m working stall keeps its original geometry. No locomotive recipe change. The headway formula stays the same. In the progression replay the Bell Rock to Causeway kit wait increased from 1126 to 1138 ticks (1.2 s).

Cold boot after the final mark changes: the fitter took Blast, slot 0 left Home, ran to Camp and stood at 207 m before leaving again. The Bell Rock upper lever stays with its physical platform while the train stands 6 m earlier. The portable platforms and their host reach keep their original datum when only the train mark moves. Across the double-track sections sampled at quarter-metre intervals, the closest passing Coastliner shells left 0.685 m on line 1 and 0.690 m on line 2. The Home bench hold/claim was checked by the seat-trip tests; the solo browser room had no friend's destination to select at the post.

Four nominal cycles before and after, with the work train commissioned: on separate lines (13,696 ticks) the end departures stayed 23/24, the work train made three circuits and town deliveries stayed 24/32/32/40. On joined lines (35,120 ticks) departures stayed 42/42, with three cargo circuits. The five deliveries went from 24/24/24/88/74 to 24/24/24/88/72. The longest cargo stand went from 393 to 396 ticks (separate) and 624 to 633 (joined). Without the work train, departures stayed 23/24 and 42/43 respectively.

Re-recorded replay rows: q6-finishing, q6-done, works-arrive, works-open, works-stocked, works-lit, stall-done, cradle-fitted, wagon-on, yard-wagon, crossing-finishing, crossing-done, deck-laid, yard-deck, gap-footed, leaf-raised, ring-joined, steel-kit, steel-lit, steel-home, boiler-long, gorge-open, stack-rails, gorge-mid, gorge-reached, incline-open, incline-mid, bell-reached, bay-open, bay-mid, bay-reached, canopy-open, canopy-mid, canopy-reached, cave-first-open, cave-first-reached, cave-open, cave-mid, port-reached, wall-mid, wall-deep, wall-closed, notch-open, lap-ride, notch-reached, causeway-open, island-reached, arrived, trade-ready, trade-fitted, trade-held, quay-garage. The revised Quarry and Pier calls, construction stops and reserved approach lengths change subsequent train poses, kit arrivals and stage ticks. Ops rows: foot/footTake works rack, foot/footRelease, foot/footRelease nothing held, foot/footTake pier rack. The halt prefab fixture records the new Home deck, two Quarry and Pier faces, catalogue, ramp/lever transforms and the resulting request indicators.

## 4. Electric engine

Cold boot at steel-home. The garage accepted the free steel fit. The Silver wedge ran on line 2 with its collector raised and the steel car at the tail. Watched slot 1 run into Ring Island at 1193.40 m and stop, later stand at Home at 21.65 m and leave again. A standing player in the cab stayed attached across departure. [Ring Island stop](../engine-eras/wiring/electric-ring.png). The first inspection found the cab roof was one polygon over the entire body. Split it at the door's aft jamb in the recipe and rebuilt the model; the viewer includes the new paintable panel. The short cab roof now cuts away over the rider. The lamps sit on its level cap.

Electric copy centre 19.90 m, 0.53 m deeper than the diesel. The driving floor is 0.60 m, with the 1 m side door and fixed collector supports outside the cab supports. At both incline mouths, the nearer wall clears the 1.246 m half-shell by 0.754 m on the two running tracks at 2 m either side; the roof clears the raised 3.742 m collector by more than 3.2 m along the bore. Both works door headers clear it by 0.618 m at rail +0.24 m.

The sweep measured the nose at up to 15.70 m along the formation. Reserve 16 m ahead. The high-end approach signals move back another 1 m. The four-cycle timings reproduce step 3's departures and all five deliveries. Joined freight's longest stand is 632 ticks (previously 633); separate freight stays at 396 ticks. The same three circuits finish in each window.

Re-recorded the halt catalogue's signal rows and the following train replays for the new approach reservation: wagon-on, yard-wagon, crossing-done, deck-laid, yard-deck, ring-joined, steel-kit, steel-lit, steel-home, boiler-long, gorge-open, stack-rails, gorge-mid, gorge-reached, incline-open, incline-mid, bell-reached, bay-open, bay-mid, bay-reached, canopy-open, canopy-mid, canopy-reached, cave-first-open, cave-first-reached, cave-open, cave-mid, port-reached, wall-mid, wall-deep, wall-closed, notch-open, lap-ride, notch-reached, causeway-open, island-reached, arrived, trade-ready, trade-fitted, trade-held, quay-garage. The operations did not move.

## 5. Bullet engine

Cold-booted High Gorge reached with the Ring works lit and its steel delivered by normal train operations. Bought the electric fit and the 6-steel bullet fit. Slot 4 departed Home, ran the full stack route, and stood at High Gorge at 3230.40 m in Pearl with its blue stripe. [High Gorge arrival](../engine-eras/wiring/bullet-platform.png). Booted again after compiling the platform changes and followed the return to the 21.65 m mark. [Home arrival](../engine-eras/wiring/bullet-home.png).

The long rear and short front bogie spans use separate axle marks. The maximum nose swept 17.46 m ahead of the scheduled car. Reserve 18 m, moving the high-end signals another 2 m toward the approach. The parked copy centres at radius 20.73 m. Its 11.80 m length fits the copy pocket with the doors shut. The working stall keeps its original depth.

A quarter-metre sweep checked the actual bullet mesh against compiled platform boxes and a conservative envelope against the rock mesh. At the south incline platform in High Gorge, shorten the near end by 2 m (local 16 to 18 m), moving its reserved lever area the same distance; the barrier at 24 m stays. At Saltpan pull the inside edge of the eastern platform and its step back 0.15 m, keeping its outer edge. The repeat sweep found no intersections in the two chalk walls, Bell, Gorge, West, Notch, Canopy and its cleft, Quay or Saltpan.

The four-cycle freight test retained the separate and joined departure and delivery counts from step 4. Longest freight stand changed from 396 to 397 ticks on separate lines and 632 to 631 ticks on the joined route. Both completed three circuits. Re-recorded the high-end signal catalogue, the south incline slab collider and placement, and the replay rows below. Operations stayed fixed.

wagon-on, yard-wagon, crossing-done, deck-laid, yard-deck, gap-footed, leaf-raised, ring-joined, steel-kit, steel-lit, steel-home, boiler-long, gorge-open, stack-rails, gorge-mid, gorge-reached, incline-open, incline-mid, bell-reached, bay-open, bay-mid, bay-reached, canopy-open, canopy-mid, canopy-reached, cave-first-open, cave-first-reached, cave-open, cave-mid, port-reached, wall-mid, wall-deep, wall-closed, notch-open, lap-ride, notch-reached, causeway-open, island-reached, arrived, trade-ready, trade-fitted, trade-held, quay-garage.

## 6. Dedicated cargo engine

Cold boot at quay-garage. Commissioned the work train for two steel at Home. Slot 17 appeared on the running line, departed the 21.65 m Home mark and ran towards Quarry. Followed accepted save points from the same commissioning path for the pickup and delivery: the new red and gold engine stood on the 237 m siding with stone on its freight flat, then eight units ran into the Home stop. [Loaded Quarry siding](../engine-eras/wiring/cargo-siding.png). The separate work-train join, lack of bookable benches, cargo manifests, gift ownership, recovery and deliveries passed the cargo tests.

The engine's six axles follow their two three-axle trucks, the door opens onto its outside walkway, and the amber service lamp stays on its cab. The old tank and its collider are gone. The work train reserves 16 m ahead and 16.10 m behind. The Quarry entry moves 270 to 274 m and its upper turnout toe 250 to 254 m. Stand, loader, lower toe and exit keep their marks. Tested a passing bullet against the parked consist along the homeward track in 0.25 m increments, including both turnout toes.

On the joined route the near end of the south Gorge incline platform needs one more metre (local 19 to 56 m, three metres shorter in total). The crossing planks and the rail ends of their two access ramps lower 0.35 m to the 3 m rail datum. The joined cargo mesh sweep found no remaining portal or platform contact. The five crossing probes and the walking flood pass. The Gorge prefab placement and collider fixtures record the south slab, two ramps and central crossing. All 278 stage replay checks, the schema and ten operation checks passed with their existing rows.

Across four cycles, with the work train in service, separate departures stay 23/24 and the four deliveries stay 24/32/32/40. Joined departures stay 42/42; deliveries change from 24/24/24/88/72 to 24/24/24/88/74, back at the v100 count in that window. Freight finishes three circuits in each. The longest stands changed from 397 to 400 ticks separate and 631 to 633 joined. Without a work train the paired runs stay at 23/24 and 42/43 departures.

## 7. The garage reveal

At Home the crane lowers its fitting over the Coastliner. The player can see the incoming engine's silhouette on the table. The room accepted the electric fit while the diesel was still visible. The first sampled frame after the 320 ms impact showed the whole Silver electric, with the preview gone and its four wheelsets ready for the run-up. Opened the [preview](../engine-eras/wiring/garage-preview.png) and [impact](../engine-eras/wiring/garage-impact.png). The three modern passenger recipes expose the existing wheels as separate rotating groups.

A refused install left the diesel on the deck and spent no steel. When a second player paid, the observer saw the replacement 324 ms into the moment. Rejoining showed the fitted electric on the idle table. Watched the service train run to its Ring Island stop and depart. At Port Quay, under the browser's reduced-motion setting, the table showed the electric at the first post-impact sample (344 ms). The service train still wore the diesel. Three connected riders kept the same coach seats through the service train's arrival and change to electric at the fitting stop.

Repeated step 3's Home boarding check with a friend in Camp. The south post reserved the named train seat, the player claimed it on the bench and the seat stayed occupied through the Camp stop. Opened the [Home hold and Coastliner](../engine-eras/wiring/home-held-seat.png).

Applied the approved copy sheet to the garage, works lines, board, guide and jump-in descriptions. The existing install, running and coupling sounds play across eras. Dedicated diesel, electric and bullet running sounds are follow-up work. All 120 targeted garage, adapter, install, shared-moment and layout tests passed. This step changes no replay, operation or prefab fixture.

**For the owner.** The garage labels past whole-engine cards “Installed” as well as the current engine. At the diesel stage the Boiler and Coastliner both read “Installed”. After the electric fit the Coastliner and Electric engine both read “Installed”. The electric retains that status after the bullet fit too. The approved sheet did not cover this status, so it is recorded for a wording decision. The early forge and haul lines still describe the physical boiler.
