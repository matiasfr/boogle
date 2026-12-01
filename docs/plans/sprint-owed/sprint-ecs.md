# Checked Becsy pilot

> **30 November 2026.** The owner kept the in-house engine. This commit removed the Becsy package and candidate probes. The last pilot commit containing them is `73e8cda90`.

## Predecessor

Recorded on fe7ee03887b753f577b350222e3bb55b9f448947 with Node 26.13.0 and namespace v99. The five recorders passed. With recording disabled the railway proof passed 334 tests and the host, wire and replica proof passed 20. The adoption driver adds fixed tune and garage streams. The existing home-seat-trip, railway-steel-host, railway-ring-traveller-2 and M12 drivers cover hold contention/expiry, cast steel, railhead replan and predicted ID correction.

| Fixture | Comparison with the prior pin | Sprint effort |
| --- | --- | --- |
| Railway golden | All 86 start ticks preserved. Every initial and 1,200-tick hash moved. | Cargo catalogue and pool schema |
| Schema | New spare stock, manifest, rack, shed cargo and Steel.spent fields. | Cargo trains and shared pool |
| Op streams | The cargo slot adds 30 refused call attempts. Existing action outcomes agree. | Cargo trains |
| Tick order | Twelve stage/headway rows retain their starts, system sequences and sequence indices. Hashes moved. | Cargo trains and shared pool |
| M12 | All 82 frame counts preserved. Marks and final hashes reflect the changed state. | Cargo trains and shared pool |
| Host trace | All 8,620 record kinds stayed in order. The 205 checkpoints carry the new columns, cargo row and shifted allocated IDs. Hashes, checksums and status byte counts follow. | Cargo trains and shared pool |

Three predecessor test failures in 139 targeted cases. The other 136 passed and all three corrected cases passed on rerun.

- Seat hold (91535ff21). First hold threw `replication: unknown kind seatHold`. Registered the same seat projection as the real room in the test setup.
- Cargo joined service (bd235bf7d and subsequent cargo test edits). Before commissioning, the short-line seed helper threw `the first steel in the bay` after 6,000 ticks. With the same inputs steel arrived after 9,099 ticks on the joined circuit (nominal cycle 8,780). The test now waits using the existing circuit bound. The installed train completed three circuits, maximum stand 624 ticks.
- Sixth lay fleet (2cd8ce006). The catalogue count returned 12 against the old assertion of 11. Counted the 11 passenger slots and checked the cargo slot's line separately. Passenger fleet size remains 11.

No gameplay calls. Device verification belongs to sprint end.

## Package

BASE is eb390d184. Both manifests and lockfiles pin 0.16.1. The Chromium probe runs with `node dev/becsy-browser-probe.ts`. The minified Vite production probe including the test systems weighs 106,609 bytes (25,708 gzip). Two independent native worlds read 13 and 29. Both targets rejected the undeclared write and the precedence cycle, and the second room still read 29 after the first failed. Node's test has an external process timeout. Chromium's deadline runs in the controlling Node process.

Docker was unavailable on HOTBOX. The Node run copied the Dockerfile inputs into a temporary directory outside the checkout, installed only the server lock's production dependencies and linked the shared package directory. The awake seed prebuild and the seed worker both produced tick 41 there. The Alpine image itself remains unverified.

## Turn boundary result

The package commit landed at 84469f290. The final browser probe adds a test entry to the actual game production build. Its self-contained entry weighs **106,326 bytes, 25,601 gzip**, with zero chunk imports. The isolated Node seed prebuild and worker also ran with the checked bridge explicitly preloaded and produced identical checkpoint state.

**Hold milestone 4.** A single-thread custom group executes its body and throws a system exception inline. Two groups can also execute inline inside one already-open frame. Completing a frame is a separate promise boundary. An invalid begin and a failing finalizer at end both reported rejected promises. A caller that only waits for a group's side effects misses the latter error.

The differential candidate owns every frame promise, prewarms the next frame, and serializes ingress. The active host and candidate share rail tune admission. Two requests in one JS turn produced these observations:

| Observer | Predecessor | Checked candidate |
| --- | --- | --- |
| Synchronous host read after set 80, commit 95 | Revision 2, value 95 | Revision 1, value 80 |
| Snapshot submitted behind both requests | Revision 2 | Revision 2; same tune hash 1611597067 |
| Two steel predictions on prewarmed mirror scratch | Take and feed applied on return | Only take visible on return. After drain both results and the scratch hash match. |
| Seed host advancing two steps and immediately reading its tick | Both steps visible | One step visible. Awaiting each queued step restores the builder's tick/read order. The awake checkpoint has tick 41, seed 20261028 and identical tune values. |

The live host test delivers both edits, steps the room, takes its checkpoint and departs the peer before yielding. The candidate tests stale revision and loss of authority at apply. The November spike's site-dependent keys no longer exist on this predecessor. The checked test exercises rejection of the retired cost0 key; the cave fit and host tests retain the current garage site rules. No new site gate was added to rail tune.

There is no production cutover. The pilot has not established an adapter that both finishes checked frames and preserves immediate synchronous reads on consecutive presses. Sharing a longer-lived frame moves its end and any end failure beyond the individual request. Frame end rejected after 1,001 successful create/delete groups with a limbo log capacity error. Keeping one frame open for the whole room also exhausted native handles on group 10,001, even though every group deleted the one entity it had created. Production checkpoint/ack, mirror and predictor semantics for a bounded multi-command frame have not been proved.

### HOTBOX cost

Node 26.13.0, Ring-joined E worlds cloned from the same seed. After 500 warm-up ticks, 2,500 paired samples ran E's actual railway tick directly and inside an awaited single-thread checked group. Both ended at hash 3961546995. Times in microseconds:

| Path | p50 | p95 | p99 |
| --- | ---: | ---: | ---: |
| E rule tick | 49.3 | 73.4 | 104.4 |
| Same E rule tick with checked frame dispatch | 51.6 | 76.0 | 109.0 |
| Existing tune scalar setter | 0.2 | 0.2 | 0.4 |
| Checked tune apply with validation and detached projection | 6.4 | 7.6 | 20.1 |

These are dispatch and singleton measurements. Native railway storage, a production frame-time trace, heap per room and full-fleet native performance remain unmeasured. Not tested on a device.
