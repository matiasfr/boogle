# Original Island landing

Each landward platform nose now has a beveled underside bearing on rubble above Card 8’s weathered stonework. Five cross-ties support each buffer stop. The ties meet the underside of the block at 4.20 m and appear when the final causeway section is laid.

## Construction and footing

The build plan was to shape the deck ends in `leg6.ts`, seat them and the stops in `original-abutment.ts`, then check the walk to the meeting post in the accepted `island-reached` room. An existing fixture caught a first pass that thinned the boarding slab. The final profile keeps the full 4 × 0.4 × 40 m platform and fits a 3.95 m wide inclined bearing beneath its island end.

Comparing resolved level records against main preserved all 14 existing placements exactly and added two bearings. Their boxes supply both the drawn geometry and the collision bodies in the base massing batch. The two rubble caps reuse the terrain kit’s bank rock and the existing wet-line stone material. The ten sleepers share one instance batch.

## Matched views

Both runs opened the same saved room state in WebGPU Chromium with a 65° vertical field of view. The desktop and touch cameras each kept their position and aim across builds. The whole-frame renderer readings include the rest of the live island.

| View | Before draws / triangles | After draws / triangles | Opened stills |
| --- | ---: | ---: | --- |
| Desktop, 1200 × 750 | 328 / 993,723 | 337 / 994,719 | [Before](../../plans/shape-pass/original-landing/desktop-before.jpg) · [After](../../plans/shape-pass/original-landing/desktop-after.jpg) |
| Touch, 390 × 844 | 254 / 930,582 | 256 / 870,140 | [Before](../../plans/shape-pass/original-landing/phone-before.jpg) · [After](../../plans/shape-pass/original-landing/phone-after.jpg) |

On desktop the near rubble cap fills the gap between the sloped white underside and the older courses. In portrait the cap and sleepers remain visible, although the outer edge of the cap is cropped. The desktop sample exceeded the four-draw planning allowance by five. These are independent live frames. The desktop after still includes a particle effect, and the lower phone triangle count cannot be attributed to the landing change.

## Walk and guest check

The paired ramp stills show the player grounded partway down the slope. From this side, the beveled white bearing and its rubble cap are visible beneath the joint while the player crosses it. Before stepping off, a repeat sample at the matched desktop landing camera measured 329 draws / 994,083 triangles before and 332 / 996,699 after. [Ramp before](../../plans/shape-pass/original-landing/ramp-before.jpg) · [Ramp after](../../plans/shape-pass/original-landing/ramp-after.jpg)

After staging on the deck, the player walked with ordinary movement input down the near ramp, across the beach and within reach of the post. The body descended from 5.35 m to 2.65 m along the route. Pressing E changed the board to “Arrived!” and the shared arrival tick to 37,625. [Meeting post](../../plans/shape-pass/original-landing/meeting.jpg)

A repeat walk rang the post at tick 37,659. A new guest then joined that room with a fresh browser profile. The guest read the same arrival tick, saw one remote player and rendered both rubble seats and the sleeper batch. The late guest’s view shows the ties directly under both stops. [Late guest](../../plans/shape-pass/original-landing/late-guest.jpg)

The five existing leg 6 rule tests passed. Level-check passed both platform-to-marker routes and the open-water-to-halt-ramp recovery. The swimmer check used the compiled geometry. Ship-check passed registry, lint, TypeScript, prefab freshness, 416 selected tests and level-check. Hardware performance and a live swim were unmeasured. Not tested on a device.

The longer `wall-closed` to `ending` playthrough timed out at its 300-second limit while waiting for train service, before reaching the landing. The harness recorded zero page errors. End-to-end progression from the Wall remains unverified.
