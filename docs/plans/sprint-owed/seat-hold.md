# Home seat hold

Also check a guest who catches the reserved car before it gets to Home. Away from its Home stand the host checks the existing Owner riding frame, its deck bounds, the running path at the presence sample, and the action pose. A press at the post refreshes the shared friend pick immediately.

Step 3 added the seeded departure comparison and a real adapter/host reservation race. Include `test/home-departure.test.ts`, `server/test/seat-hold.test.ts`, `server/test/home-seat-trip.test.ts`, existing seat/replication/checkpoint suites and the railway golden suite in the combined run. Check a lever extending the same visit and delays under changing fleet, freight and block conditions. The forecast excludes the sprint's new dedicated cargo slot. The board suffix “(request)” is draft copy too.

Draft words for owner edit: Next train, Boarding, Waiting for signal, Seat held, Hold seat, Release seat, Seats taken, Empty your hands and back, No direct train, Departure time pending, Request <halt> on board, Train departed, Seat released, works. The two static gold rings mark the platform edge and bench place. The nearest reachable reserved seat takes precedence in the ordinary Sit picker.

At sprint end, capture the south welcome post at Home, both Village platforms, the marked player bench, an ordinary Sit and a passenger request. Repeat with two guests, a full train, a missed departure and solo works. Capture 390 × 844 with reduced motion and long names.

The server projects both Home lines from a private world in slices of 32 rule ticks per live tick. The first nearby visitor starts forecasts. Current stands bind to the forecast slot until physical departure. Board reach uses the hall's south-post geometry and fresh presence. Held-seat conversion checks the passenger car at its Home stand. Other seats retain their ordinary admission.

Include the seat projection and command contract in the combined namespace bump. Check schema, host traces and replica fixtures at sprint end. Railway schedule rules and checkpoint schemas have no seat state. No fixture regenerated. Runtime tests, forecast comparison and cost, browser integration, restart, request-stop timing, accessibility and device checks are outstanding.
Review fix 1. Early boarding requires action and presence heights within 1.8 m of the surveyed passenger deck at the sample tick. Added a host refusal case at Camp.
Review fix 2. Only commands affecting service requests, works, fleet or freight revise the forecast. Gathering wood leaves an advertised booking available.
Review fix 3. Replacing a live connection releases its reservation before the old socket is dropped.
Review fix 4. Aboard the printed train, the reminder waits for its ordinary outward lever to offer the ticketed halt.

Review fix 5. The host retains one private simulation and queues the next two Home departures per service. Physical departures advance the queue. Dispatch changes rebuild it. Normal replenishment allows two projected steps and a 1.5 ms budget per live tick; filling a missing estimate allows sixteen steps and 4 ms. Both limits are checked between simulated ticks.

The review benchmark used 400 warm-up ticks and 10,000 measured ticks on wall-closed. Times below are milliseconds of host.step(0.1). Before and after are separate runs on HOTBOX; compare on and off within each run.

| Build | Forecast | p50 | p95 | p99 | Max | Ticks over 100 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Review head 9f50a8d29 | Off | 1.42 | 3.17 | 6.60 | 156.89 | 2 |
| Review head 9f50a8d29 | On | 1.57 | 35.77 | 60.56 | 182.34 | 16 |
| Fixed | Off | 0.48 | 0.96 | 1.53 | 5.70 | 0 |
| Fixed | On | 1.10 | 2.77 | 4.16 | 35.04 | 0 |

Both enabled runs matched all 36 departing slots and first-published ETAs exactly. Fixed overhead was 1.81 ms at p95 and 2.63 ms at p99. The reviewer previously measured 1.95/2.42 ms off and 17.2/41.3 ms on (p95/p99). This benchmark exercises one occupied room. Concurrent active rooms, repeated service changes, GC stalls and cold starts remain unmeasured; a simulation step already in progress can exceed its slice budget.
Verification: 70/70 targeted tests passed. The final height and replay recheck passed 6/6, including the extra all-lines profile test. Each of the before/after benchmark runs passed. No fixtures were regenerated.
