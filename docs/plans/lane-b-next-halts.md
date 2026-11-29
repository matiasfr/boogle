# Camp timber for Q2–Q5

## What travels

The depot cart collects offered timber at Camp for the active Q2–Q5 bill. A gift can call a trip even after the cart has stocked the frontier rack with the entire ordinary kit. Its marked timber pours into the bill. The cart carries any surplus home to the Camp bin.

At Jump in, `works-pad.ts` chooses Camp through T3's last lay. The same job's completion opens the Camp bins. The original yard plan records that opening as a Default since the Camp stub already exists. Earlier access to the bin alone would leave a guest's logs stationary. The first depot cart serves Q2. The Q7 manifest belongs to a Line 2 train. Using the sleeping layer to fetch its own funding would reverse the [last-log start](../decisions-controls.md#d-2026-11-28-first-fall-lands-at-the-works).

From the landing at (987, −163), the existing first frame is 22.8 m away and the Camp bin site at (1013.6, −138.1) is 36.4 m away in a straight line. The [opening proof](start-landing.md) measured a direct deposit 22.4 seconds after touchdown in one bot run. It tested a hand feed. The two-minute human median and an opening rack shipment are separate proofs.

The Q2–Q5 cart slice was selected on 28 November. Its proof seed, `camp-guest`, starts with Q2 stocked and timber at Camp. The opening carrier question goes to the owner separately.

## Implementation and witnesses

1. Test the Camp log bin, the cart and job demand before editing rules. Use two permanent accounts and an independent hand feeder. In each transfer assert physical balances, reservations, displayed Thanks and `railwayCheck`. Interrupt a trip with a checkpoint and compare replay hashes through arrival and return.
2. Keep `rail.haltPut` and its host reach check. In the yard and gift queries mark just the eligible Camp logs and retain the account-order prefix after withdrawal. In the cart's load, unload and away paths distinguish contributed timber from ordinary minted stock. Pin the recipient on pickup. Retire only the accepted gift on arrival and return stale excess to the source. Update the material ledger and `railway-check-route.ts`. Test live, away and restart at the same tick. Exercise a real host edit from inside and outside reach.
3. Use the existing gift pennant, material-specific prompt and board rows at Camp. Show cart cargo and the donor from accepted state. Exercise each bin with a mixed back and test the authenticated guest's first accepted yard receipt against the contribution clock. Update the owning game-design section, seed and bots together. A fresh guest in a Q2 room lands at the hall: walk to Camp, give, and have a peer read the works board during the trip. A camera placed at the Camp pad in that seed cannot prove a first fall at Camp.

## Stock audit before rule edits

| Stock or claim | Existing takers and reservations | Pair witness to build |
| --- | --- | --- |
| Camp logs | Hand withdrawal consumes bay stock. Recovery adds ordinary logs. The cart currently mints its own. | Withdraw after two gifts, keeping ordinary recovery stock distinguishable and the earliest promised giver credited. With a full cart, depart with the old load and preserve both new marks. |
| Q2–Q5 shortage | Direct feed, minted cart kit, existing depot inventory, cart inventory and shelf claims constrain `depotNeed`. Away simulation can complete a cart cycle. | Gift before and after ordinary kit loads, ordinary kit already racked, another player funding the last log during transit, and a job changing on the road. Compare live and away reservations. |
| Village timber | Rack pickup, kiln dispatch from `rideableLogs`, `workQueued` for Q6/Q7/steel, whole `castBatch` lots, leg timber substitution and two-log rail conversion. `takeGivers` preserves steel's claim on donated logs. Returned surplus leaves by hand. | Camp draws only its bay. Check Home balances and attribution across Camp pickup. Q2–Q5 precede these work-car and late-leg dispatches. |
| Quarry timber and Q7 marks | `haltTake`, kiln demand after ordinary stock, `quarryOffer`, `quarryQueued`, outward train pickup, Home reservation and marked cargo already aboard. | Distinct destinations and stocks. Preserve the two-giver withdrawal and full-car regressions. |
| Stone and rails | Independent bay withdrawals, Village direct rails, forge shelf and conversion, single-material cast batches and `giftPourRoom` including relays. | Press each bin with all three materials. Only logs acquire a Camp gift mark. Existing rail and stone promises keep their owners. |

Park Far Head, Ring Island and High Gorge yards, remote stone and rails, and further destination bills. Far Head is on Line 2 outside the depot cart's Camp pickup, so adding its catalog row would supply no carrier.

## Design review (2026-11-28)

| Call | Kind | Grounds |
| --- | --- | --- |
| Give names without amounts or rank | Decided | [2 November Thanks](../decisions-core-loop.md#d-2026-11-02-thanks), course-change A2 and A4 |
| Keep the track layer asleep until the first bill is funded | Decided | [28 November first fall](../decisions-controls.md#d-2026-11-28-first-fall-lands-at-the-works), retaining the 15 November grant sequence |
| Use the existing Camp cart first, with its marked timber pouring at Q2–Q5 | New | Widens the [28 November pre-leg pours](../decisions-rewards.md#d-2026-11-28-pre-leg-pours). Uses the cart's actual route. A full cart keeps its current job. |
| Preserve the earliest outstanding donor when a friend withdraws part of the bin | Default | Matches the reviewed Quarry withdrawal rule and keeps the promise on the board through pickup. |

**Separate owner question.** Should an opening hand-fed station ever have another way to deliver timber? The orchestrator carries that question. A new opening carrier changes the [hands → cart → train progression](../decisions-core-loop.md#d-2026-11-25-order-picks-sticky-trades-felt-inflation). The [route contract](../research/route-contract.md) and [shared construction](../research/shared-construction.md) favor keeping the opening work gate and showing a real delivery.

## Build checks

Run the bounded ship check after each step, the full server and network suites and the route loop. Rebase over the current main namespace with rule-rebase and compare fixture inputs before accepting new hashes.

## As built

The cart keeps its existing load and trip limits. Its manifest pins the receiving job and records each loaded log's donor. Ordinary stock still unloads onto the depot. A hand feed can fill the bill during the trip. Only the timber that fits earns delivery credit, and the cart returns the rest to the Camp bin. Away trips use the same pickup, pour and return. The rack offers a gift only while the board asks for that bill. During the lever and sea-switch steps it accepts ordinary storage.

The test at Q2 starts with 24 minted logs aboard. Two people offer eight each and the second withdraws eight. The first donor's eight remain booked, survive a checkpoint aboard, and advance the frame on the next trip. The depot still holds the 24 ordinary logs. Other witnesses cover a 22-log hand feed with eight gifted logs aboard, full hand funding before arrival, all four destinations live and away, a mixed back pressing each bin, an authenticated host edit at both distances and that guest's first accepted contribution. If the room empties after a hand feed closes the bill, one away cart cycle returns the stale gift to Camp.

The [hall proof](lane-b-next-halts/camp-hall.png) uses `camp-guest`, a Q2-stocked room with eight ordinary logs left at Camp before Q1 finished. The solo guest lifts them and gives them at the Camp log bin. The hall reads “The works · Station 5”, “Thanks · player” and “On the way · 0 queued   8 aboard”, with logs still 0/24. Both clients in the earlier two-player run observed the eight aboard with one donor. Its view of the pre-train platform display was hidden, and the capture failed the harness clock check. The retained image shows the hall board. It does not measure travel time or the first-fall experience.

## Camp rack display

Before passenger service, the platform and its works panel are down. Before the cart serves an eligible bill, the open rack accepts ordinary storage. During Q2�Q5, the giver could see the bin count while a gift waited between trips. Once train service opens, the platform works panel stands both between trains and with a train stopped there.

The rack now shows �On the way� and the promised log count until pickup or withdrawal. The back rail carries the existing small works face. It reads the accepted queue independently of the train and cart positions.

The guest picked up and gave eight logs in the same Q2-stocked room setup on each build. Both widths had eight queued and zero aboard. The desktop view shows the pickup prompt and the rack. At 390 px the rack edges and prompt fall outside the frame, but both lines of the new sign fit. The camera looks from the platform side toward the rack. The earlier two-player sheet shows the reverse view and the empty platform. The new comparison uses one guest because the two-page reproduction missed the queued interval.

[Desktop before](lane-b-next-halts/camp-rack-before.jpg) � [Desktop after](lane-b-next-halts/camp-rack-after.jpg) � [390 px before and after](lane-b-next-halts/camp-rack-390.jpg) � [Earlier two-player platform view](lane-b-next-halts/camp-guest-two-player.jpg)
