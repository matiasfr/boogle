# Cargo trains: line 2’s own freight train

> **Suspended** (owner, 30 November 2026, [alpha wrap-up answers](../decisions-process.md#d-2026-11-30-alpha-wrap-up-answers)): this reconciled plan lands as docs only. Nothing is built from it until he asks for it back; its baseline and world version are then checked again.

**30 November 2026 · implementation plan · unbuilt.** Baseline `origin/main` at `4be269f69`, world v98. The joined lap, halt gifts and four outward trade routes are live. Port Quay salt rules land first, then Friends seat-hold rules, then Build 1 Step A. Rebase at that boundary and take the next free world namespace. View work can proceed alongside the rules against their agreed fields. Build 2 takes its own later bump. Build 1 has no open owner questions. [Co-op batch decision](../decisions-core-loop.md#d-2026-11-30-coop-lanes-recommendations)

Once steel comes home, the room can spend two shared steel at either Roundhouse table for a dedicated line 2 work train. It takes over the Quarry’s homeward stone service and carries spare logs and rails out to an open build rack. Solo, a player can leave supplies and ride ahead. In co-op, one friend stocks a bay while another feeds the frame. The loaded open cars show what is on its way. Passengers keep their existing outward town and gift services. [Cargo brief](../brainstorms/cargo-trains.md) · [November desk answers, item 11](../decisions-process.md#d-2026-11-26-decision-desk-answers)

## Commission and patrol

Append one shed slot after the existing `RAIL_TRAINS` catalog. Give it an explicit cargo role and line 2 origin. Existing slot numbers, starts and staged passenger fleet quotas survive. Add a saved, replicated `Line.cargo` commission tick (initially −1). Part 7 is a one-time line 2 install. The command carries the selected site's line and its **current** revision. Check table reach, open site, selected line, revision, table hold, steel home, shared funds and uncommissioned status. Handle part 7 before the existing `part >= 5` trade-fit branch. Spend and stamp once in one apply, keep the boiler revision and fit, and account for the commission in the installing table’s busy time. Record the site if needed for independent table holds. Concurrent installs at the two tables buy one train.

Roll out at the Village after `WORKS.upgradeTicks + WORKS.rollTicks` and a safe join gap. Until the row actually leaves SHED, existing service runs in full. At departure use the line's fitted speed, including the first trip and later boiler adoption. The heavy chuff, deep horn and work-engine silhouette convey “slow.” Empty, it patrols the open line end to end. No coach, seats, rider demand, lever requests or Friends seat holds. Its crate deck is solid for a standing player. [Line-speed decision](../decisions-rail.md#d-2026-11-28-cargo-trains-line-speed)

## Handover by load and destination

Resolve the yard with `yardAtStop(slot, stop, dir, joined)` before applying a role filter. The v98 catalog is **`TRADE.yards`** in `railway-trade-layout.ts`. Each row identifies its goods, pickup and destination. The two Quarry stone rows have different directions, inventories, towns and gift semantics.

| Service | At and after rollout |
| --- | --- |
| Quarry homeward → Village, ordinary stone | Cargo owns new pickups from this trade yard. Suppress the passenger pickup reason **and** its standing load for this row only. Eight crates and room for eight justify an extra stop, subject to safe spacing. At a qualifying existing stand use the normal capped load. |
| Quarry outward → Ring Island, stone | Preserve the v98 original fleet’s automatic calls, later coaches’ requested stands and the marked-stone exception for a partial load. Keep the cargo slot outside both the eligible carrier set and the reserve-fleet test. |
| Ring Island → High Gorge, steel | Existing passengers pick up on an existing stand, including the outward stone delivery at Ring. Preserve arrive-before-standing so that the emptied car can load steel on that same visit. |
| Saltpan → Port Quay, salt | Keep the cave yard's original service before the lap and through-fleet eligibility after it. Resolve stop, home and direction through `yardLive` (cave indices reflect and direction reverses). Inherit the landed Port Quay idle-room policy at rebase. |
| High Gorge → Canopy, copper | Keep the Wall unlock, full-load pickup and existing town drop on line 2. Line 1’s timber service also retains its existing carriers. |
| A passenger already carrying any freight | Finish the trip on that car. Keep the destination service reason and `freightArrives` for its saved `freightOrigin` (yard index + 1), including across rollout, checkpoint and lap join. No transfer or reset at commissioning. |

Keep `yardServes`, `yardOpen`, `pickupStop`, `reserveOriginFleet` and `outwardAvailable(w, slot, yard, extraStop)` on outward paths. Preserve the distinction between planning an extra stop and loading on a stand, including kit protection and the existing delivery-stop policy. Retain `freightAboard` accounting over all actual loads. In `outwardBlocksBuild`, count genuine cargo kit trips and surplus; an idle cargo slot must never look like a passenger with a pending mint errand. The Ring aperture (`ringJoined`, used by outward availability) and the completed White Wall (`lapJoined`, used for through-running) are distinct milestones. Test between them.

### Halt gifts and spare draws

- Village (yard 0) keeps logs and stone on `Rail.rack` and `Rail.stoneRack`, and rails on the yard row. Preserve its work manifests, reservations and returns. Camp (1) keeps its cart gifts. Neither is a cargo pickup.
- Quarry (2) reserves marked logs for the original passenger work car to Pier Q7. `quarryMarked` counts reservations even when `quarryQueued` is temporarily smaller. At pickup cap ordinary spare logs at `max(0, stock − quarryMarked(w))`. Leave the existing work-stop, giver manifest, delivery and stale-return paths intact.
- Quarry stone gifts belong to the **outward** Ring load. Keep `quarryStoneGift`, the gift-first take from `HaltYard.stone`, `stoneGivers`, Ring’s delivered stone and `giftStone`, and the giver’s thanks on arrival. A marked crate can travel below eight. The homeward Village car draws ordinary trade stock only. A manual take still releases excess marks under the existing yard rules.
- Going outward at Quarry (stop 1) or Far Head (yard 3, stop 2), draw only unreserved logs/rails for the first open, loading leg in `legMintChain` with a different drop. Per kind take the least of eligible bin stock, outstanding need after all aboard kit, and remaining one-section capacity. Recheck at the stand inside apply. Keep a single leg destination per load. Deliver onto its rack through the ordinary unmarked kit path; players feed the frame. Limit draws to rack demand, carry any excess home to the Village bins and preserve material witnesses for player-supplied stock. No minted-unit retirement, giver credit or automatic frame pour for these spares. Keep their aboard quantities in demand accounting while excluding their carrier from the passenger mint quota.

## Slot-sort audit for Step A

In the following tables bare rule filenames live under `src/sim/`. Check both explicit slot arrays and implicit default arguments. A blanket filter on `io.slots` would make the cargo train invisible to block protection.

| Scope | v98 owners and required behavior |
| --- | --- |
| Physical running line and all trains | `railway-lap.ts` supplies `runLine`, `lapSlots`, `originSlots` and cave-only `lapRow`. `railway-queries-trains.ts` supplies `runningLine`. Keep every serving row in `trainStepLine`, replanning, block occupancy, turnout/retained-block checks, movement gaps and spacing in `railway-trains.ts`. Include through-running cave rows in the gap behind a proposed stop and across the circuit boundary. Use catalog origin for equipment and gifts. |
| Passenger service | Separate role-filtered candidates for both count and selection in `fleetJoin`, `trainServes`, platform and aboard `call`, rider operations, seat discovery and the landed Friends departure selector. Filter headway counts, balanced gaps, service-health samples and departure stamps; merely setting `headExempt` misses the other passengers’ denominator. Keep physical pressure and blocked signals real. |
| Build equipment | Keep wagon/foot carriers, Q kit, steel work, marked work and `legKitLoad` on their eligible original consists. Protect `legKitTrains` and `legKitCarriers` quotas. Cargo handles its own unmarked draws and recovery. Its boiler and physical pose follow its running service. |
| Tick and saves | In `railway-sys-trains.ts`, split `serviceOf`, `trainIO.arrive` and `standing` by activity. Always settle existing freight. A cargo stop must never clear a shared passenger request. Initialize, validate, checkpoint and replicate the appended row, role-specific empty fields and commission state; a late join sees the same load and pose. |

For discretionary middle pickups use a conservative clear-behind gap: separation plus braking distance plus distance travelled at maximum line speed over dwell and acceleration/braking recovery. The original survey estimated 56,397 cm at the fastest boiler. Recompute from current constants and actual dwell in the sim. Check mandatory kit drops and shared ends for progress; a missed pickup retries next circuit. Measure actual service under bunched, fully staged and joined fleets; the old average-spacing estimate is not a guarantee.

## Draft UI copy

| Garage surface | Draft label |
| --- | --- |
| Category / tile | Cargo / Cargo train |
| Tile description | Hauls Quarry stone home and carries spare logs and rails to the build rack. |
| Cost pill | STEEL n/2 |
| Affordable / action | Ready / Install |
| Commissioned, awaiting rollout / in service | Rolling out / Running |

## Implementation checklist and ownership

### Build 1 Step A — rules, sim and host, one namespace bump

- [x] Catalog, lifecycle and deterministic movement: `railway-lines.ts`, `railway-train.ts`, `railway-components.ts`, `railway-trains.ts`, `railway-queries-trains.ts`, `railway-sys-trains.ts`; new `railway-cargo.ts` owns role, join, draw and gap rules. Keep `railway-lap.ts`’s through-service mapping. Filter Friends’ landed seat-selector at its owner on rebase.
- [x] Economy and witnesses: `railway-queries-trade.ts`, `railway-sys-trade.ts`, `railway-queries-route.ts`, `railway-sys-route-kit.ts`, `railway-yard-layout.ts`, `railway-queries-yard.ts`, `railway-queries-line2.ts`. Use the existing `railway-trade-layout.ts` yard rows and `railway-queries-gift.ts` reservation facts. Preserve `railway-sys-yard.ts`’s mark release on takes. Validate against `railway-check-trains.ts`, `railway-check-steel.ts`, `railway-check-route.ts` and `railway-check-trade.ts`.
- [x] Install and host admission: `railway-works-layout.ts` (`INSTALL_STEEL`, `installPart`, `installAdmits`), `railway-sys-steel.ts`, `railway-queries-works.ts`, `src/world/railway-server.ts` (`rail.install` already checks reach and dispatches to `installAdmits`). Own the dated change in `src/world/namespace.ts` and affected checkpoint/seed fixtures here.
- [x] New `test/railway-cargo.test.ts` and `server/test/railway-cargo-host.test.ts`: test both tables, stale revision, concurrent spend, delayed safe join, save/restore before rollout and mid-load, rider/lever/seat exclusions and unchanged passenger quota. Race a bay take with a draw; assert exact witnesses and one delivery after reconnect.
- [ ] Commission with passengers already loaded in each direction. Drive actual ticks through Ring stone including one marked crate, Ring’s same-stand steel pickup, High Gorge steel delivery, cave/through salt and Canopy copper. Assert the town’s stake becomes available, source conservation, manifests and one giver credit. Exercise Q7 and Camp gifts in their reachable pre-steel stages, and reservation exclusions in isolated mixed-state tests. Test Village returns and a stale bill. Compare with uncommissioned controls across the Wall join, busy build errands, idle rooms and both Saltpan stop modes from the landed salt rule. Bound progress by completed circuits; include the occupied-return-to-Village and repeated-stop cases.
- [ ] Compare seeded passenger end waits/spacing and worst cargo waits pre/post commission, including a solo room and the full joined fleet. Run route, sim, host, checkpoint/rejoin and service-health checks before splitting off the visuals.

### Build 1 Step B — garage, consist and loader views

- [x] Under `src/entities/railway/`, `garage-data.ts` owns the tile/part map, `garage-state.ts` the accepted room facts, `garage-view.ts` the install surface. `roundhouse-view.ts` and `boiler-install-view.ts` show rollout at Home whichever site commissioned it.
- [x] `cars.ts`, `train-view.ts`, `line-cargo.ts` and `train-load.ts` own the amber-lamped engine, two open slatted flats, solid crates and strapped bundles within the existing consist extent. Give departures a heavier chuff and lower two-tone horn. `freight-view.ts` owns the homeward pile and ordinary load flight; `halt-yard-flights.ts` owns accepted bin-to-deck transfers. Keep outward stake and giver effects on their existing deliveries. `halt-map.ts` shows the cargo dot.
- [ ] Record garage at one/two steel, rollout, Quarry loader, Far Head loaded deck, player riding crates, rack unload and a passed lever still lit for passengers. Compare both silhouettes in motion and Quarry mesh/collider cost. Verify late-join view and log real-time audio/device coverage separately. Update `docs/game-design/place/trains.md`, `docs/game-design/place/garage.md` and `docs/game-design/place/line-2.md`. Step B takes no namespace.

### Build 2 — homeward Quarry siding, second namespace bump

- [x] `railway-lines.ts` owns Quarry siding geometry, `railway-cargo.ts` its occupied envelope and rejoin permission, `railway-trains.ts` turnout/block protection, `railway-sys-trains.ts` the homeward cargo stop, `railway-check-trains.ts` saved approach/stand/rejoin validation, `src/world/namespace.ts` the next serial bump. Remain in main-line occupancy until the **whole** consist clears the points; reserve a safe re-entry before fouling them. Keep outward gift and trade stands on the platform tracks.
- [ ] `src/entities/railway/line2-path.ts`, `line2-view.ts` and `freight-view.ts` own turnout motion, tracks and relocated pile. New `dev/level/quarry-siding.ts` checks the surveyed footprint and walk. Add passing, bounded rejoin and restore-mid-turnout cases to the Step A sim/host tests. Compare a passenger’s arrival tick on a clear main with/without a loading cargo train. Capture platform, apron and passing-cab views and a continuous turnout clip. Run level, service, route and rejoin checks.

## Quarry placement survey (27 November)

From a scratch probe over `src/place` (`LINES.east`, `H`, `railY`, `GATES`, `LEVER`, `PADS`, the freight view's
anchors and `HALT_YARDS`), deleted afterwards. Place-local metres. `s` is along line 2. `lat` is positive on the
outward platform's side; line 2's path is the outward track (lat 0), the homeward track is at lat −4.

**The Quarry's two loads stand on opposite sides of the line.** The brief put "one Quarry freight siding on the down
side beside the Quarry yard and `HaltYard` slot 2". At the surveyed positions:

| Thing | s | lat | Side |
| --- | --- | --- | --- |
| The stone yard's crate pile (`freight-view.ts` `CENTRES[1]`) | 170.3 | −9.4 | Homeward, behind the up platform |
| The up platform (`OFFSET_HALTS`, homeward trains) | 154 to 174.5 | −6.95 | Homeward |
| The outward platform (sim halt 1's first platform) | about 164 to 186 | +3.5 | Outward |
| The Quarry halt yard's bay (`HALT_YARDS[2]`) | 170.6 | +13.5 | Outward, behind the outward platform's back ramp |
| Q4's frame | 175 to 178 | −6.5 to −8.5 | Homeward |
| The quarry gate (both tracks, `GATES.quarry`) | 186 | −2 centre | Across |
| The gate lever, the apron pad | about 190, about 192 | +6 to +10 | Outward |
| Far Head's bay (`HALT_YARDS[3]`) | 519.9 | +10.9 | Outward, behind the outward platform |

The line turns 22° between s 170 and 180 (`FORMATION.quarry.bend` 156 to 200). One siding can't be beside both loads.
The plan follows the sides as built. The **stone** loads going home, from the homeward platform track, as passenger
trains load it today (build 1), and later from a homeward siding (build 2). **Spares** load going out, from the
outward platform track, beside each bay. Both bays are on the outward side, and line 2's open bills lie outward too.

**The bay to the outward track:** Quarry 13.4 m (nearest at s 171.5), Far Head 10.9 m (s 520). The view flies the
pieces across the outward platform onto the deck.

**Where a Quarry siding fits (build 2).** The homeward side, s 200 to 270, centred 4 m outside the homeward track
(lat −8), with smoothstep turnouts over 20 m at each end (the formation's own turnout shape) and a straight standing
stretch from s 220 to 250. Under its centreline the ground is level with the rail (24.21 to 24.25 m against rail 24.30
m). The line runs straight-ish there (headings −34° to −37°). Nearest things: the gate's south pillar 14.2 m, Q5's frame
16.3 m, the lever 18.6 m, Q4's frame 19.7 m, the apron 20.2 m, the up platform's end 20.9 m, today's crate pile 25.4 m,
the Quarry bay 36.1 m. Rejected: s 60 to 150 on either side, because s 80 to 110 is the trestle's gap (ground up to 25 m
below the rail). The outward side from s 176 on, because it runs 6.0 m from the lever and 8.4 m from the apron, a
teaching beat's ground. Far Head: −s of the halt is sea from s 420 to 480, so no siding there (parked).

**The pile beside the siding (build 2):** s 235, lat −12.5, world (1123.0, −3.3); the ground under a 4 × 2.4 m footprint
is 24.41 to 24.91 m (0.1 to 0.6 m above the rail). The crates stand on a timber plinth levelled to 24.9 m.

## Design review (2026-11-30)

**v98 reconciliation & design-review addendum.** The [27 November call-by-call review](https://github.com/matiasfr/boogle/blob/4be269f69/docs/plans/cargo-trains.md#design-review-2026-11-27) records the original cost, rollout, service, consist and siding calls. The 27 November survey above remains the placement basis. Device sightlines, passing motion, audio and service timing still need the build proofs. The automatic patrol and physical rack delivery follow [rail-network-depth](../research/rail-network-depth.md) and the [route contract](../research/route-contract.md): movement can save a walk while the frame still requires a player.

| Adjusted call | Classification and consequence |
| --- | --- |
| Run at line speed; express weight through silhouette and sound | **Decided**, [28 November](../decisions-rail.md#d-2026-11-28-cargo-trains-line-speed). Step A adopts the line fit; Step B owns the cues. |
| Serial rule lane and drafted copy | **Decided**, [30 November](../decisions-core-loop.md#d-2026-11-30-coop-lanes-recommendations). The lap prerequisite is met. Friends’ rule landing releases Step A. |
| Keep passenger outward collection and all existing gift errands after rollout | **New** interpretation of the v75 handover. Recommend specializing the cargo train in homeward Quarry trade and unreserved build spares. Otherwise Ring’s partial-load gift or its existing-stand steel relay can lose its carrier. Step A tests the whole chain. |
| Protect all Quarry log marks and unload any already-aboard freight to its recorded town | **Default**, preserves ownership and destination through the change. Step A checks recovery and accounting. |
| Tile description and status words | **Default**, cheap to revise after the owner’s copy pass. Step B uses the table above. |

Two Decided, two Default, one New among the adjusted calls. No blocking owner questions. Documentation review only; not tested on a device.
