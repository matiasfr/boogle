# Checked Becsy pilot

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
