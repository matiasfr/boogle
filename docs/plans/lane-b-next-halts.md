# Camp timber and the first fall

## What travels

The smallest Camp shipment with a carrier already on its route is timber for a Q2–Q5 depot job. The depot cart loads at Camp. It currently mints that timber, picks up rails at the forge and delivers to the frontier rack. A gift should advance the active bill even when its ordinary kit is already on the rack. Recommend this as the first Camp build and retain direct hand feeds during the opening.

This choice needs a scope decision. It cannot deliver the requested first-fall shipment. At Jump in, `works-pad.ts` chooses Camp through T3's last lay. The same job's completion opens the Camp bins. The original yard plan records that opening as a Default since the Camp stub already exists. Opening the bin earlier is feasible. It would leave a guest's logs stationary: `cartServing` selects an unfunded Line 2 depot job without train feed, and Q2 is the first such job. The Q7 manifest belongs to a Line 2 train. Neither carrier can collect an opening gift. Using the sleeping layer to fetch its own funding would reverse the [last-log start](../decisions-controls.md#d-2026-11-28-first-fall-lands-at-the-works).

From the landing at (987, −163), the existing first frame is 22.8 m away and the Camp bin site at (1013.6, −138.1) is 36.4 m away in a straight line. The [opening proof](start-landing.md) measured a direct deposit 22.4 seconds after touchdown in one bot run. It tested a hand feed. The two-minute human median and an opening rack shipment are separate proofs.

The Q2–Q5 cart slice was selected on 28 November. Its proof starts from q2-stocked. The opening carrier question goes to the owner separately.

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

**Owner question.** Should the next build use the existing Camp cart at Q2–Q5, accepting the later-room proof above, or introduce a delivery mechanic during the opening hand-fed stations? Recommend the cart. A new opening carrier changes the [hands → cart → train progression](../decisions-core-loop.md#d-2026-11-25-order-picks-sticky-trades-felt-inflation). A stationary queue until Q2 cannot help the current T1 bill. The [route contract](../research/route-contract.md) and [shared construction](../research/shared-construction.md) favor keeping the opening work gate and showing a real delivery.

## Build checks

After the scope decision, run the bounded ship check after each step, the full server and network suites once, and the route loop. Rebase over the current main namespace with rule-rebase and compare fixture inputs before accepting new hashes. Open the 1200 px proof still and read its giver, quantity and destination. Record any remaining camera or timing gap. No gameplay proof has yet been captured for this plan.
