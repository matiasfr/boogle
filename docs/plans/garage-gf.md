# Garage G-f — the cave boiler and sixth Home bay

> **30 November 2026, revised during the sprint.** The owner asked, “for garage GF and Caveline trade, remember the recent decision we made to linearize more of the game to make it more fun and streamlined and approachable”. The [27 November course change](../decisions-core-loop.md#d-2026-11-27-course-change) gives the cave one guided upgrade. Home fits the Strong boiler once for one steel from the shared pool. North–south and Bay retain their existing choices.

## Step 1 — rules, host, saves and simulation

- [x] After cave lay one, offer part 6 at Home. The offer opens with an empty pool. A successful hold on the current line revision costs one steel and records row 5, revision 1 and the fit tick. An invalid site, part, position, busy table, stale revision or second installation cannot charge the room. Keep independent bring revisions at both posts.
- [x] At its own standing West landing stop, each cave engine adopts the room fit. The Strong boiler runs at 20 m/s with three counted cars, including the extra kit flatbed. The passenger coach is outside the car allowance. Load up to two section bills from available production. Preserve the plug, bills, railhead holds, rider calls, spacing, braking and track access.
- [x] On the final Wall lay, reflect each live cave slot onto line 2 with its motion, cargo, riders and adopted row. A paid cave slot continues to adopt only at the mapped West landing. An unpaid one can inherit line 2’s fit at the Village before the room pays. Slot origin decides this independently of routing and passenger service.
- [x] Validate purchases, revisions, cargo bounds and train rows across the seam. Reject a cave Quick row, revision 2 or unpaid Strong row. Preserve native line 2 and trade fits and account for the cave price once in the shared pool.
- [ ] Sprint-end verification covers both prerequisite orders, purchase before or after joining, save/replay, rejection without checkpoint loss, rider service and mixed-speed spacing. Sprint-end owns the shared namespace bump.

## Step 2 — the two Roundhouses

- [x] At Home, once the five-shell stage is earned and the cave offer is open, raise the sixth shell at 130° (offset −3). Keep the seventh road at 250° reserved for the future High Port engine. A live unlock rises once and late joiners see the earned stage.
- [x] At Port Quay keep five shells and put the cave copy at 275° (offset −2). Each post independently selects the copy on its table. Park the other copies in their own bays, with open leaves, guarded solids and a consistent line colour. Keep the steel store at Home.
- [x] Show the cave engine as one upgrade with its price, speed, counted cars, kit capacity and fitted state. The Home post accepts the fit. Quay can bring and inspect the copy. Mark joined cave service and use the train’s adopted row for its actual consist.

## Step 3 — two-client proof at sprint end

- [ ] At cave lay one, bring the cave copy and fit it at Home. Race two holds against one revision and verify one charge. At West landing watch the second player retain their camera and see the extra car arrive. Deliver the second section’s kit. Record units and journey ticks on matched standard and fitted routes.
- [ ] Reach Quay and compare independent table selections and bay doors. Try a wrong-site fit, Quick, a stale request and a second fit. Check balances, reload and reconnect across the join. Observe safe dismount, rider and cargo service, separation and headway through the first circuit. Record seed, ticks, rows, revisions and balances.
- [ ] Capture desktop and 390 px views of Home before and after the rise, both post screens, Quay’s approach and its 275° door. Check the occupied door and flatbed, table orientation, camera clearance, price and touch hold. Compare draw calls, triangles and timing with matched cameras. Report audio and physical-device evidence separately.

## Design review (30 November 2026, revised)

| Call | Kind | Basis |
| --- | --- | --- |
| One permanent cave upgrade at Home | Owner direction, orchestrator interpretation | 27 November guided rail and 30 November clarification above |
| Always Strong, with an extra kit flatbed and up to two section bills | Orchestrator recommendation | Strong leads on the cave haul in the 17 November rebalance |
| First cave lay opens the offer, one steel pays once | Implementation default | Leaves two cave sections for the upgraded train |
| Paid cave slots keep their fit and West landing depot on the joined lap | Implementation default | Keeps the purchased consist useful and supports a purchase after joining |
| Sixth Home shell at 130°, five permanent Quay shells, 250° reserved | Decided | [Garage choices](../decisions-core-loop.md#d-2026-11-15-garage-choices) and [bay counts](../decisions-rail.md#d-2026-11-16-batch2-port-quay-five-bays) |
| Quay −2, same plate at both posts, existing install beat and draft labels | Implementation default | Reuses the works copy and accepted garage facts |
