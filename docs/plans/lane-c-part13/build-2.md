# One lane at Port Quay

1. Keep one page-lifetime presence registration. The server stores the full object with the verified pid and drains it to peers (server/src/host/hosted-room.ts:249–261), including the latest value at join (422–425). Getters omit null and remote hooks receive fresh samples (src/netplay/net.ts:133–138, 205, 249–283).
2. Mount the existing lane model only for the completed alley. Mirror the frisbee's gated getter, release on disable and resolve before sampling (src/entities/frisbee/state.ts:25–46, 78–91, 110–114). The shared helper keeps peer snapshots, settles epoch then label, and drops departing peers (src/netplay/owner-sync.ts:58–113). Solo adoption is immediate. Network adoption waits 600 ms without an owner and 1500 ms from room readiness, then compares all visible peer labels, including those outside the alley. A local interaction can claim directly. Sampling uses local delayed time and capped extrapolation (145–157 and src/netplay/snaps.ts:27–35).
3. Sweep only local Buddy motion. Keep the speed-based kick, guard discontinuities and never feed interpolated avatar or ball movement back into collision detection. The analytical drag and static pin positions resume from position, velocity and mask (src/entities/route-greybox/buoy-alley.ts:3–10, 73–92). The private strike countdown cannot be reconstructed from the mask, so include its remaining seconds inside the same optional presence value during a strike. Scatter directions and ages are local animation.
4. Check fake-peer ownership, lifecycle, silent hydration, discontinuities and display rates. Frame both views over the lane after A kicks and B pulls the lever, then run the scoped ship and network checks. The player-visible proof is matching ball coordinates and pin masks in both views.

## Verification

Thirteen focused tests exercise the production arbiter and snapshot buffer with fake peers. Both reviewer regressions failed before the fix. A tee kick now preserves the winning owner's latest pin mask and strike countdown while resuming the sampled ball. Players who already know the lane hear each newly fallen pin once across a continuous handoff. First reads and discontinuities still hydrate silently. All 22 alley and hangout tests passed. The earlier network suite passed 448 checks.

One shared-arbiter limitation remains. If the former owner streams out after a strike and keeps the lowest visible peer label, another tab can wait for adoption until someone next touches the lane.

Two WebGPU tabs exercised the completed alley on game commit `d96582a84`. A bought slot 64, kind 13, on the port-reached save and kicked. B then pulled the porch lever. Both tabs retained the listed state through each capture. A is on the left of each 1200 × 400 still.

| Moment | A (x, z), fallen mask | B (x, z), fallen mask | Owner observed by the other tab |
| --- | --- | --- | --- |
| [Settled roll](alley-roll.png) | (0, 1), 37 | (0, 1), 37 | B received A’s epoch 1, mask 37 |
| [Lever reset](alley-reset.png) | (0, 1), 0 | (0, 1), 0 | A received B’s epoch 2, mask 0 |

The settled roll shows two teal pins and one red pin on their sides in both views. The reset shows all six standing. Both views place the yellow ball on the chalk tee. Its stripe faces a different direction on each tab, so ball orientation is visibly local.

The queued rerun recorded state and stills after the 2× clock check failed under load. A and B lagged by 5.700 and 10.564 game seconds respectively. Both finished at world tick 26286 with one peer each. WebGPU frames advanced and the harness reported zero page, console or graphics errors. Real-time roll cadence at 2× remains unverified. Not tested on a device.
