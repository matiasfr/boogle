# High Gorge’s second plot

Stage 1 plan from #2820, checked against Part 11 through `e71462031`. Proceed on the four recommendations in the [brief](../brainstorms/lane-c-part12.md#shape). Stage 2 starts on the orchestrator’s message after v94 merges. Rebase and compare the merged guards, fixtures and plan first. One commit per step. Server owns freight, purchase and build time. Local toys use the existing avatar poses. **No new wire operation.** Automatic freight needs no player command. Existing halt put/take retain their gift and recovery meanings. Buy already takes slot and kind.

## Build steps and evidence

Merged-base correction (#2830, v94). Steps 1–2 reuse outwardAvailable as merged. It already wraps the running-fleet and timed-lay checks across the joined lap. Test the 1,126-tick Causeway interval and the unattended 16-steel delivery at a shut Gorge gate before changing the rule. Keep the 86 v94 stage ticks. A feeder with an actionable load, discharge or surplus return takes priority. A stocked closed frame with no actionable trip leaves both outward services available.

1. **Route freight by source.** In the trade catalog add yard 3 on Line 2, stop 5 outward to `gorgeStop`, after leg 0, eight steel capacity and one crate per 300 ticks. Keep ordinary yard production and capped away production. Gate both pickup and the added service call on the destination being open, even on a requested stand. Part 11 actually saves `Train.outward`, not the brief’s `freightYard`. Replace it with an integer origin (explicit empty value), selected by original line, current stop and direction. Use it for aboard counts, discharge and the hard-coded yard-2 destination stop in `railway-sys-trains`. Preserve arrive-before-load order. At stop 5 unload Ring stone, clear origin and donor marks, then load only eligible Gorge freight. Never top up one origin from another. Exercise pre-Gorge, terminal turnaround and joined-lap service. Check that steel reaches Gorge unattended and two full loads deliver 16.
2. **Protect the service and balance the books.** Apply `outwardAvailable` and the line-wide `outwardBlocksBuild` to both outward yards’ extra calls, including destination calls that would otherwise add a stop. Preserve normal requested/required stands and eventual delivery of cargo already aboard. Preserve the original-car assignment, spare-coach fallback and existing waiting-leg-kit exception. Include owed or aboard kit, footings and steel on another car. Restrict the marked-stone exception, donor pickup, Thanks and gift deductions to Quarry → Ring. Part 11’s first build cost the Causeway kit 617 ticks (61.7 s). Compare milestone ticks with the **merged** v94 trace, especially Causeway kit, Village stock and steel home, and repair a delay before re-pinning. Use deterministic ticks. Extend `checkTrade` through `railwayCheck` and exercise the stock audit below. Steps 1 and 2 each carry their corresponding tests.
3. **Stake and buy slot 33.** Add integer Town.steel. Use one catalog-threshold predicate for Ring stone and Gorge steel in offer queries and saved-purchase validation. Reuse Part 11’s spare selection, order, shared till debit, construction clock and far-town rider accrual. Require leg 0, first purchase and at least 16 landed steel. Keep the cumulative count after buying. At default tune charge 300 once. Refuse 15 steel, missing first purchase, repeated kind, insufficient funds and competing second buy. Test both first choices and the new kind 15, reload in construction, and +1 rider/minute to the Gorge far queue after completion. Register slot 33’s board and echo site. Apply floor height and horizontal reach at the purchase board, including a refusal directly beneath it. Part 11’s host relay and world-host built-kind lookup already read SIGNAL_HOUSES. Extend their tests for id 33 and keep their freshness, distance and rate limits.
4. **Away, checkpoint and v95.** Beside the existing trade and host cases clone a single built seed. Empty a room with eight queued and separately with a load aboard. Resume twice with the same marker. Production is capped once, trains do not deliver asleep, and the first eligible live run discharges each load once at the same destination and quantity as the continuously occupied control. Compare yard, donor, garage and town balances. Separately reload a hash-verified checkpoint between Ring and Gorge and replay identical inputs to an identical final hash. Reject impossible origin, donor and pre-arrival totals. Take v95 once with `npm run rule-rebase`, recording schema, namespace history, stage ticks, operation results and host hash changes. Keep existing admission/version boundary.
5. **Build the two choices and the return loop.** Use the authored k=1 square, retaining k=0 stakes. Generalize the visual part of Ring’s `second-plot.ts` stake pile for both materials. Keep its donor display specific to Ring. Add a grounded Ringworks stack/site and steel tint to freight-view. Show the Gorge count at 0, 8 and 16 with text sized/wrapped to the *face*, including the owner-placeholder presentation. Use the twin-board cues, ghost, ten-second construction and flat walk-in shell for all three possible kinds. Parameterize Gorge’s slot-32 IDs, horn and greeting listeners, spare-perch hooks and raft so either choice works once. Add the kind-15 topper, flex plank and three water rings. On local crossing play the geyser and pitched bell once per entry. Use nearby existing avatar poses for the two-ring chord within three seconds. Keep the toy scoreless. Update the trade and Gorge as-built sections. Verify approach, purchase at desktop and phone width, aperture/cutaway, a hit and a miss, co-op and the return up the existing slipway. Re-run level-check with final swept footprints, then the checks and looks specified in the stage-2 handoff.

## Stock audit

Use one paired case per row with real transfers on clones of the trade/gift or garage suite’s existing seed. Never build a late seed in its own process. Check exact deltas on both ledgers and run railwayCheck after the transfer. In checkTrade every yard must satisfy made = stock + generated cargo aboard that origin + generated deliveries. Subtract landed/aboard donor units only for Ring stone. Steel can accumulate only in town 2 after arrival. Reject donor marks on steel, an occupied manifest without a valid original line/yard and an empty manifest with a live origin. The independent checkSteel identity is poured = rack + steel aboard + Shed.steel, with Shed.spent exactly equal to fitted steel and bounded by the bay. Recovery carries raw materials, never a newly minted steel unit.

| Competing paths | Pair witness |
| --- | --- |
| Gorge stake / garage casting | Land eight generated crates with a cast waiting. Only Town.steel rises. Return the cast and verify only the garage bay rises. |
| Gorge stake / installs | Try to fit with enough town steel and an empty pool. Fund the garage, fit once, retain the stake total. |
| Gorge stake / recovery | Recover an ordinary pile while the outward yard is full. Bin rises once, yard and town do not. |
| Gorge stake / existing freight | Send outward Quarry stone followed by steel on one trip and homeward freight on the return. Assert origin-specific made, stock, aboard and town deltas. |
| Gorge stake / gifts | Queue marked Quarry stone while steel is waiting at Ring. A steel stop cannot reserve, load or credit its donors. The real Ring stone delivery credits them once. |
| Garage / installs | Land a cast, fit from steel minus spent, reject a second spend. Lifetime landed count stays intact. |
| Garage / recovery | Recover bill material, then feed the actual works. Recovering alone cannot light a short bill or increase poured or bay. |
| Garage / existing freight | A cast aboard takes build priority. A Village delivery balances its yard independently of rack, car steel and bay. |
| Garage / gifts | Exercise marked works inputs against the remaining bill and a direct feed. Account for surplus and settle the giver only under the existing work rule. |
| Installs / recovery | A recovery with an underfunded bay still refuses the fit. After funding, debit only its listed cost. |
| Installs / existing freight | Land a Village load near a fitting. Freight delivery cannot fund the fit, and fitting cannot consume yard stock. |
| Installs / gifts | Queue a marked work contribution while fitting. Debit the bay once and retain donor identity until its actual destination. |
| Recovery / existing freight | Recover into a halt bin during automatic yard pickup. The generated cargo has only its yard as source. |
| Recovery / gifts | Recover ordinary stock into a marked bin, withdraw ordinary first, then release the trailing marks on further withdrawal. |
| Existing freight / gifts | With a partly marked Quarry load, fill only free spaces with generated stone. Check full-deck refusal, exact donor prefix, Village homeward delivery and Ring’s separate gift total. |

## Design review (2026-11-28)

The [brief’s numbered calls and decision links](../brainstorms/lane-c-part12.md#calls-table) apply. All building names, signs, prompts and toy subtitles in this plan and its implementation are **[placeholder] for the owner**. The Boogler keeps his copy.

| Call | Kind | Grounds or recommendation |
| --- | --- | --- |
| 1. Room picks a playable building | Decided | Course change, towns are the hangout. |
| 2. Neighbour deliveries stake later plots and the shared strongbox buys them | Decided | Hub freight and town economy decisions. |
| 3. Walk inside, leave at least 2.4 m between buildings | Decided | Walk-in and town layout decisions. |
| 4. Keep High Gorge as Line 2’s far rider stop, existing price progression and rider rate | Decided | Far-end, small-town and price decisions. |
| 5. Optional physics toy, zero income or score | Decided | DESIGN principles 2 and 3. |
| 6. Keep soapbox parked and leave copy and story to the owner | Decided | Soapbox retirement and owner’s characters decisions. |
| 7. Sixteen automatic Ringworks steel stake slot 33, with independent garage stock | New | Recommend yes. A solo room can earn the plot while doing other work. |
| 8. Spend 300 on the spare [placeholder] Echo Horn House or Canyon Hook-Perch, or the [placeholder] Canyon Splash-Board | New | Recommend yes. The first choice changes the second offer. |
| 9. Keep the second square on the gangway side of the flat pad | Default | Keep the approach past the first offer and a short route back. |
| 10. Slate stack and fitted count before the twin boards | Default | Show what the train brought, including to a late joiner. |
| 11. Spring plank, three striped rings, splash, pitched bells and three-second chord | Default | A miss lands safely and two friends can dive together. |

**Level findings for steps 3 and 5.** On the #2820 checkout, `npm run level-check` exited 0 with seven temporary rect reserves added to the Gorge incline analysis in the compiled layout, using Gorge frame operand 0. The leg-2 report listed the plot, both boards, plank and all three rings clear of its boxes, pads and posts. The input was restored byte-for-byte. To repeat, use these local-metre bounds:

| Reserve | Along a | Across c | Height y |
| --- | --- | --- | --- |
| Shell interior above the existing stakes | −13.9…−9.1 | −30.2…−24.8 | 4.82…7 |
| Purchase boards A and B | −7.8…−7.2 | −29…−28.4 and −26.6…−26 | 4…6 |
| Flex plank | 3…7.5 | −26.1…−24.9 | 4.15…4.5 |
| Three water targets | ±1 around 11, 16, 22 | ±1 around −21, −19, −17 respectively | 0.01…0.5 |

The concourse (−2, −9.3) leads past Offer 1’s board midpoint in 11.6 m (2.1 walk-seconds), then 8 m to the new midpoint (−7.5, −27.5). Each choice is 1.2 m from it. Both fit within 3.2 m on the deck. Use the authenticated pose at purchase and test both wrong height and out-of-range positions. The two 5.4 m shells leave a 2.6 m alley. From the boards to the plank root is 10.7 m (1.9 s). At the sampled plank width the edge-to-edge clearance to the slipway is **1.7 m**; 2.3 m measures from the centreline. The closest ring centre to the existing raft is 7.6 m. The longest straight swim back to the slipway foot (14, −29) is 14.4 m. Keep that return open for a solo miss and two simultaneous divers.

The reserves do not prove visibility, a swept player hull, the new shell’s collider or a playable trajectory. Step 5 must measure a sprint launch to the targets with the actual controller. At ordinary gravity 18 m/s², 11 m/s vertical from y=4.4 gives 3.36 m rise (y≈7.8) before controller shaping. Treat the brief’s roughly 10 m apex over water as a feel target. Preserve the 11 m/s cap and tune the outward throw to reach the rings, keeping the 85 m rim and work edges out of reach. Verify the step from deck to plank and the swim back with the final geometry. No stage-1 look, play session or device proof.

**Review constraints carried into the steps.** In step 1 check the original-line manifest even after a lap turn. In step 2 change the donor-origin assertion in railway-check-route, preserve quarryStoneOffer and ordinary halt put/take, and test the existing notch-reached → causeway-open bound of 1,126 ticks as well as the merged reference. In step 5 reuse Part 11’s reviewed width-fitting paintBoard path (e71462031) for the progress sign and verify every digit at 390 × 844. No owner question blocks the build. The parked cross-town activity, other hub plots, shared Quay toy and character work stay with their own briefs.

## Build against merged v94

The merged train rule reserves the joined lap and kit feeders for work that can move now, including the next unpaid rack during a timed lay. A closed gate releases that reservation. Both outward yards use this rule. An extra call solely to collect Ringworks steel delayed the Quay garage by 53 ticks. Steel therefore loads during an existing outward Ring stand, including the stop to deliver Quarry stone. The generated steel then requests its destination while the shared work check permits it.

All 86 stage ticks matched v94, including the 1,126 ticks from Bell Rock to the Causeway. From tick 16,889, both the closed Gorge gate and the open incline received eight steel at 20,852 and sixteen at 24,599. A queued save and an aboard save exercise the away marker, and an occupied mid-trip save replays to the same hash. The rail namespace moved to v95. Stage and operation hashes include the new rows and manifest. The 541 recorded accepted operations retained their labels and results.

The operation-hash changes cover opening (46), pillar (2), axe (21), boiler (9), call (459) and foot (4). All 82 M12 trace heads and all twelve tick-order rows changed. M12 frame counts stayed fixed. In the 8,620-record host transcript, 205 checkpoints and 5,679 statuses changed. The Gorge placement fixture drops four static second-square stakes. The level report extends its existing incline clearance row with seven reserves. Ring, Canopy and Quay keep their existing purchases.

The fixed-step player controller now preserves the plank’s horizontal throw while allowing steering until landing or swimming. The sampled dive rose to 8.2 m above the water and crossed the middle ring 1.23 m from its centre. The ring-entry radius is 1.4 m. A two-avatar test covers the distinct-ring chord and a miss. The desktop and 390 × 844 views show both choices from the concourse. Their text reads at the boards.

[Steel count](lane-c-part12/steel-count.png) · [Concourse at both sizes](lane-c-part12/concourse.png) · [Throw and ring entry](lane-c-part12/plank-to-ring.png)
