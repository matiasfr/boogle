# One lane at Port Quay

1. Keep one page-lifetime presence registration. The server stores the full object with the verified pid and drains it to peers (server/src/host/hosted-room.ts:249–261), including the latest value at join (422–425). Getters omit null and remote hooks receive fresh samples (src/netplay/net.ts:133–138, 205, 249–283).
2. Mount the existing lane model only for the completed alley. Mirror the frisbee's gated getter, release on disable and resolve before sampling (src/entities/frisbee/state.ts:25–46, 78–91, 110–114). The shared helper keeps peer snapshots, settles epoch then label, and drops departing peers (src/netplay/owner-sync.ts:58–113). Solo adoption is immediate. Network adoption waits 600 ms without an owner and 1500 ms from room readiness, then compares all visible peer labels, including those outside the alley. A local interaction can claim directly. Sampling uses local delayed time and capped extrapolation (145–157 and src/netplay/snaps.ts:27–35).
3. Sweep only local Buddy motion. Keep the speed-based kick, guard discontinuities and never feed interpolated avatar or ball movement back into collision detection. The analytical drag and static pin positions resume from position, velocity and mask (src/entities/route-greybox/buoy-alley.ts:3–10, 73–92). The private strike countdown cannot be reconstructed from the mask, so include its remaining seconds inside the same optional presence value during a strike. Scatter directions and ages are local animation.
4. Check fake-peer ownership, lifecycle, silent hydration, discontinuities and display rates. Frame both views over the lane after A kicks and B pulls the lever, then run the scoped ship and network checks. The player-visible proof is matching ball coordinates and pin masks in both views.

## Verification

Nine focused tests cover two fake peers using the production arbiter and snapshot buffer. The network suite passed 448 checks before the final rebase.

The two-player WebGPU look bought slot 64, kind 13, on the port-reached save. Both tabs reached the post-roll condition of ball at (0, 1) and a nonzero pin mask. The harness stopped before the comparison and lever pull because the final page clocks lagged the required 2× rate by 11.75 and 17.48 game seconds. The exact masks, reset readbacks and both stitched stills are owed.
