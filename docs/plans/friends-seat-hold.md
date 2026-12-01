# Friends drop-in Build 3 · Hold a seat at Home

A guest reads where a friend is working, sees which train to catch and how long they have, walks from the south bay to its platform, and finds one place on the passenger bench kept for them. They ride and get off under the usual controls. This serves DESIGN principles 7, 8 and 11. Count finding and boarding the train as separate milestones from reaching the work. A real ride can exceed two minutes.

The owner chose the next real departure on 2026-11-30 and authorized draft words (task brief). This supersedes the fast-travel press in the [brainstorm](../brainstorms/friends-drop-in-3.md). The live friend row shipped in #2778. First falls, recent reloads and expired-window friend arrivals already have their own [landing rules](../decisions-controls.md). In particular, `arrival.ts` and `arrival-deck.ts:passengerSpot` search for a safe landing on entry. A board interaction must never invoke those functions, move a body, veil the screen or synthesize an arrival.

## One trip from the board

1. At the existing south post, keep #2778's live friend-halt row. Share its structured pick from `welcome-back.ts` (retain pid, line and stop), including its nearest-to-works tie-break. Never parse a display name or independently pick another friend for the prompt. When alone, resolve the active works to its standing halt from confirmed railway state. Home itself, a closed railhead, sleeping service, unsynced state or a destination requiring a transfer cannot offer a direct seat. With friends online but none eligible, keep the usual welcome rows.
2. Show the next **direct outward departure from Home**, using its running line, slot/fleet identifier, destination halt and countdown. Resolve the two Village platforms separately. Check open stops, `haltStands`, `runningLine`, joined cave mappings and direction/pass-by rules. A request stop is eligible only if a rider can call it on this run. Label it as a request stop and cue the ordinary onboard request in time to brake. The board never sends a distant lever request. If no direct service exists, show the friend location and explain the unavailable ride.
3. Forecast from confirmed Train rows and the room tick. First consider an outward Home stand, then a train due into Home that turns outward. For competing trains, project the existing service steps read-only from a snapshot to the first eligible Home departure, with current requests, fleet, wake, block and headway conditions. Bound the projection to one circuit and cache by service changes. Select the earliest tick, breaking ties by slot. Do not manufacture a headway timetable or treat `Train.depart` as doors closing (it anchors the dwell and a platform call can extend it). Show an approximate countdown, refreshed once a second. At zero with the train still held, show boarding/held status. If a block prevents a bounded forecast, say timing is pending and offer a hold only once a departure is identifiable.
4. Within normal board reach (3 m), an empty-handed, empty-backed guest presses Interact once. Validate the target again at the press. On acceptance mark their assigned bench place on the actual player car, with a matching static platform marker. They can walk out of prompt range to reach it. A second deliberate press at the board releases it. Standing on deck is ordinary boarding. Sit in reach consumes the reservation and moves through the usual seat path. Riding, jumping off, and using a different seat or train all remain voluntary.

## Authority and expiry

**Recommend a transient Server hold on one of the four knifeboard places.** Local-only can point two people to the same last place. It works as wayfinding, but cannot deliver the owner's seat guarantee. Extending dwell would affect every rider and still leave the bench contested. Keep the train on its normal schedule. The eight NPC rider places and freight capacity are separate from the player bench instantiated in `train-view.ts`. [Sync](../agents/sync.md) · [Seat rules](../../src/world/rules/seats.ts)

* Have the host resolve the advertised Home visit from its own railway and match the command's expected line, slot, target halt and visit. Use a room-scoped visit token allocated when that slot's next Home call becomes identifiable, stable through ETA revisions and consumed on physical departure. Bind the token to the actual Home stand on arrival. Invalidate on reroute, superseded forecast, shed, closed service or restart. Never reuse a slot-only key on its next circuit.
* Extend the transient seats owner with one hold per authenticated pid and one holder per physical seat. Allocate a free real player-prefab seat ID in stable bench order. Distinguish held from occupied in replication and render a sitting avatar only for occupied. Validate board position/height against fresh actor presence and known back/load/holder facts. Check locally owned hand state at press and while held. Reject stale tokens, duplicate allocations, full benches and invalid targets. Retry of the same accepted command returns its original result through the command layer. Re-evaluate availability on the host for every ordinary sit, including alternate candidates and prediction corrections. Conversion at the bench requires reach of that car. A manual sit elsewhere releases a prior hold only on successful sit.
* Pin the accepted trip. If the friend moves to another halt, disconnects, or the works move, keep the ticket to the printed halt and update the live row independently. The player may cancel and pick again. Picking up cargo releases the hold without dropping the cargo. Walking beyond the hall keeps the hold until cancellation or departure. Manual boarding on foot leaves the seat available to its holder until departure. A rider who stays standing can continue riding.
* End unclaimed holds on the actual departure, even if the tab sleeps. Someone arriving late sees the next departure and must opt in again. Never evict a seated player. Simultaneous requests get distinct places until full. A refused or unconfirmed request gives no success cue. Resolve a late receipt against the current replica and visit.
* Release holds on session loss, reload, room change and pause/reset, with host departure expiry as a backstop. Scope cancel/reply handling to the session and visit so a stale tab cannot cancel a later hold. Rejoin from a complete seat snapshot and use normal arrival rules. Never checkpoint holds. Board text, countdown and beacon are Local, walking and sitting pose use existing Owner presence.
* **WORLD_NS bump required in the implementation's rule commit.** Reserving a scarce place changes which existing `seat.sit` candidates can win and changes the seat projection contract. Add the dated namespace entry and account for a fresh world at deployment. This plan changes no namespace. [Mixed builds](../agents/mixed-builds.md) · [Room safety](../agents/room-safety.md)

## Build order and file ownership

1. [x] **Rules and tests.** Isolate the route/visit query beside the railway train queries. Use the departure rules in `railway-trains.ts` and `railway-sys-trains.ts` as the forecast oracle. Keep schedule writes with the existing train system. Implement authenticated hold/release, atomic sit conversion, expiry and complete projections alongside `src/sim/seats.ts` and `src/world/rules/seats.ts`. Share seat identity with the player prefab; verify host admission, lifecycle, namespace and server image inputs. Finish the host race proof before promising a seat in the view. This step owns no hall or board files.
2. [x] **Board and boarding cues.** Integrate **after `codex/spawn-upgrade-home-hall-b` lands**, on its resulting hall geometry. Re-read the post's placement and approach before touching `home-station-view.ts`; main's current south anchor uses `a + d/2 - 1, c + w/2 - 2.9`. Reuse its welcome `worksFace`, #2778's refresh and existing player interactions. In range, temporarily use one history row for the departure, retaining the friend row and restoring history on exit. Mark the correct platform and bench through their owners. Keep a stable countdown column, shorten the visible friend name first, and keep halt and time legible at 390 px. Reduced motion uses the same stationary marker, text and contrast without pulsing or camera movement. Dispose markers, subscriptions and interaction targets with their view.
3. [x] **Integration proof preparation.** Adapter/host and seeded forecast tests, first-run/place sections and the sprint-owed handoff landed. The runtime proof checklist below stays open until the combined sprint verification.

## Draft copy for owner pass

All entries are draft UI labels. No character speech or edits to The Boogler's copy.

| Situation | Draft |
| --- | --- |
| Direct departure | Next train · &lt;Line / train number&gt; to &lt;Halt&gt; · ~&lt;m:ss&gt; |
| At platform / held at signal | Boarding · &lt;Train&gt; / Waiting for signal · &lt;Train&gt; |
| Friend / solo Interact | Hold seat · &lt;Friend&gt; · &lt;Halt&gt; / Hold seat · works |
| Accepted / board again | Seat held · &lt;Train&gt; · &lt;Halt&gt; / Release seat |
| Loaded / full | Empty your hands and back / Seats taken |
| Indirect / uncertain | No direct train / Departure time pending |
| Request stop | Request &lt;Halt&gt; on board |
| Missed / load picked up | Train departed / Seat released |

## Design review

| Kind | Gameplay call and basis |
| --- | --- |
| Decided | Real departure at Home, printed train/time, physical journey and drafted copy. Owner's 30 November instruction. Existing [hauling and skip rules](../decisions-core-loop.md#d-2026-11-02-skipping-the-rail) and the first-visit/reload decisions still govern travel. |
| Default | One existing post, one reachable target, 3 m reach, live friend pick, solo works fallback, empty hands/back, one-second refresh and static platform/bench markers. These keep the board readable while preserving the approach to the platform. [Friend-group return](../research/friend-group-return.md) · [Route contract](../research/route-contract.md) |
| New | Reserve one actual free player seat per guest until the named departure. Recommend first accepted request wins, voluntary release, no extra dwell, fixed destination despite friend movement, release on cargo/session loss, and physical Sit to claim. Standing passengers keep their usual freedom. |
| Default | Show estimates, request-stop instructions, full/late/indirect states and normal timetable changes in world. Keep the published friend row visible, restore history on leaving, and use the same cues with reduced motion. |

## Verification checklist for implementation

- [ ] Unit-test direct, unavailable, solo, request-only, closed and joined-line targets, competing slots, stable visit identity, extended dwell, fleet changes, and expiry across two visits of the same train. Compare forecast ticks with actual host departures in seeded rooms without intervening commands. Verify updated estimates on a new lever call and bounded forecast cost.
- [ ] Extend seat and host tests for two simultaneous holds, last-seat contention including ordinary Sit with alternates, forged distant holds/claims, stale visit and release, retry, refusal, cargo, disconnect, pause and restart. Check one accepted hold produces one cue, held rows never seat avatars, ordinary sitting still works, and checkpoint contents exclude holds.
- [ ] Two production tabs in a joined room. A stands at a directly served halt, B approaches Home's south post. Record friend row, train identity/time and accepted hold. A sees B remain at Home through the press. Walk B to the indicated platform, physically board, sit and ride to A; capture the request and actual stop for a request-only halt. Compare board estimate with departure and both peers' observed poses.
- [ ] Bring both guests to Home and target the same train using a third friend at a halt if needed. Observe distinct places, occupied/held refusal and manual alternate-seat boarding. Repeat while A moves/leaves, B picks up logs, walks away, misses the departure or reloads. Verify the next visit has no ghost hold. Run solo with active works and with trains asleep.
- [ ] Read the approach, board and bench on desktop and a 390 × 844 viewport with reduced motion, long names, time below ten seconds, touch prompt and nearby hall interactions. Check for clipping and console errors. A viewport capture does not establish device performance.

Planning evidence is source inspection only. Not tested on a device.
