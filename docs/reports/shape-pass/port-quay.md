# Port Quay · Shape Pass Step 11

The yard ramp now cuts through a timber-capped stone retaining face. The quay has a broad lower course and a shallower upper course returning around its ends. At the seaward platform a stone toe carries the rubbing timber around the nose. The Cave line’s two grey stops sit in separate timber cribs, and two short cheeks and a cross-timber frame the Roundhouse approach stop.

## Plan as built

1. Record the resident quay on the `port-reached` seed from the yard ramp foot, behind the stops and alongside the quay.
2. Replace the straight fascia and 160 overlay boards in `quay-edges.ts`. Keep the solid platforms, the bank runs, freight stacks, cinders and palette. Inspection of the first corner led to a wider stone toe under its rubbing timber.
3. Compare the four camera positions at desktop and touch widths, walk kit from the rack past the stops into the yard, and run the leg checks and route.

All new pieces share the existing resident instanced mesh. The terminal batch fell from 456 to 410 boxes, or 5,472 to 4,920 triangles per submission. Its last eight boxes form the Cave cribs. The permanent count is 402 before the last Cave section and once the Wall extends the line. The first pre-lay inspection showed the empty cribs on the grass and prompted this correction. Both versions submit one instanced draw for these edges per pass. The compiled level, crate colliders, reserves, Roundhouse and both ramp treads retain their source geometry. No prefab golden or regeneration was needed.

## Walk and clearance

A solo guest in a `port-reached` room took 16 logs from the first Wall rack. It walked to the first buffer, via the crossing ramp to the second buffer, back to the crossing and across the apron, then up the six-metre-wide yard ramp. The account still held all 16 logs at each mark and in the yard. The final body centre was (96.57, 4.35, 930.56). The initial stand at the quay used a staging teleport.

The crib cheeks begin at least 0.16 m and 0.33 m behind the respective stop-face planes, measured along the smoothed rail tangents. The last timber ends at local x = 25.24 m, leaving 2.76 m before the crossing at x = 28 m. The level checker measured 3.94 m between yard and Wall formation, 5.73 m between ramp landing and formation, and 11.21 m between town reserve and formation. Its flood reached the apron from the outward platform, the yard from the apron and the 55 m top via the High Port ramp.

## Matched views

Music Man, Chromium WebGPU, default game FOV. Each desktop pair reads top to bottom and each 390 × 844 touch pair reads left to right. The original checkout was captured before editing. For the final pairs the harness switched between the baseline edge builder from `dd5dad00e` and the new builder in the same live room, sharing the existing crate colliders. Counts include the whole frame. Trains and other animated objects can move between captures.

| Camera | Viewport | Before, draws / triangles | After, draws / triangles |
| --- | --- | ---: | ---: |
| [Turntable from yard ramp foot](../../plans/shape-pass/port-quay/ramp-1000x650.jpg) | 1000x650 | 1,373 / 1,870,422 | 1,377 / 1,869,906 |
| [Turntable from yard ramp foot](../../plans/shape-pass/port-quay/ramp-390x844.jpg) | 390x844 | 1,081 / 1,538,003 | 1,075 / 1,535,051 |
| [Cave line buffer pair](../../plans/shape-pass/port-quay/buffers-1000x650.jpg) | 1000x650 | 1,215 / 1,648,687 | 1,215 / 1,648,135 |
| [Cave line buffer pair](../../plans/shape-pass/port-quay/buffers-390x844.jpg) | 390x844 | 1,060 / 1,497,339 | 1,058 / 1,496,595 |
| [Seaward platform return](../../plans/shape-pass/port-quay/waterfront-1000x650.jpg) | 1000x650 | 1,581 / 2,114,471 | 1,581 / 2,113,919 |
| [Seaward platform return](../../plans/shape-pass/port-quay/waterfront-390x844.jpg) | 390x844 | 562 / 870,315 | 562 / 869,763 |
| [Raised apron and ramp opening](../../plans/shape-pass/port-quay/apron-1000x650.jpg) | 1000x650 | 1,519 / 1,968,654 | 1,519 / 1,968,102 |
| [Raised apron and ramp opening](../../plans/shape-pass/port-quay/apron-390x844.jpg) | 390x844 | 916 / 1,322,380 | 916 / 1,321,828 |

The turntable rim and engine remain visible from the ramp foot at both widths. Each grey stop has its own timber bed. The timber and grey stone now turn together at the platform nose, visible beneath the crate stack. At the yard, the cut between the retaining courses still points up the ramp. The broad green foreground obscures the buried dock courses from standing height.

## Verification

The five existing leg and quay suites passed all 32 tests. Level-check completed 29 reports, including the Port reserve, route and ramp checks. The in-context simplification pass kept one stone-course builder and one instanced mesh. The ship check passed changed lint, typecheck, 411 tests and the level check.

With zero Cave sections laid, the camera saw open ground between the platforms. With two Wall sections laid, both tracks ran through the former stop positions. The edge mesh held 402 boxes in both cases and left the scene after moving the body and camera away. The terminal seed drew all 410. [Before laying and after through service](../../plans/shape-pass/port-quay/line-states.jpg)

Live swim recovery, a guest reconnect and physical phone performance were outside this capture. The compiled collision records have a zero diff. Portrait was emulated, not tested on a device.

The full `canopy-reached` to `port` playthrough passed on `0ae502f4d`. The bot laid all three Cave sections, stepped off at Port Quay and returned to the West landing with no recovery or graphics errors. The run recorded 2,566.13 game seconds in 702.50 wall seconds. The first run hit the 600-game-second inactivity limit waiting for a train. Two retries lost their browser session to navigation. The completed run allowed a longer train wait, preloaded the development server’s dependencies and waited for browser entry to settle. These shared-machine timings do not establish performance or feel.
