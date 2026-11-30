# Town toys and critters on HOTBOX, 30 November 2026

Captured on Windows with Node 26.13.0 at game revision `b4f2be8064886f215ec51fd6a7d4f2cbf0015276`. Each two-player take used two Chromium profiles, a fresh room, the exclusive look bot queue and the owed-proof runner's 1× clock. Temporary witness modules ran from `dev/look/owed-proofs/`. The stills show sampled poses. Audio was unheard. Not tested on a device.

## Home court

[Low Detail hall view and Player 1's view of Goal A](home-court-low-detail-and-friend-ring.jpg). At the hall, the teal and coral flags stand above the green beside the scaffold. The foreground plot sign and clipped dialogue compete with them. At the court edge the purple hoop is distinct from the pennants, with the purple guest and beach ball below. The observer's finial went from hidden at ticks 11722–11724 to visible in guest colour `#9b6bff` at 11747–11750. This verifies proximity activation. A scored shot and unaided discovery remain unverified.

Command: `node dev/look/owed-proofs/run.ts towncourt final --single-attempt`. Seed `ring-joined`, graphics Detail `lowest`, 600 × 390 per page. Hall camera (905, terrain + 1.6, 13), guest moved to (879, terrain + 1, 27). Two WebGPU clients, zero reported page, console or graphics errors, final tick 11762 on both, peak gap 3 ticks.

## Home gulls

[Player 1 before and during Player 2's approach](critters-friend-scatter.jpg). Three pale gulls overlap low between the trunks in the left panel. In the right panel they separate above the yellow shapes as the purple guest runs in from the left. The foreground tree canopy covers the top quarter of both frames. The fixed observer remained at (1001, 30.45, −123), 12.73 m from the first gull's perch, outside its 4.5 m trigger. Player 2 held W from 9.00 m away to 2.93 m away. On Player 1 the first gull moved from (992, 30.15, −132) at tick 245 to (992.42, 32.00, −130.87) at 257 and reached height 32.80 by 258.

Command: `node dev/look/owed-proofs/run.ts townbirds perched --single-attempt`. Fresh unseeded Home. Both pages first observed the gull perched after 8.5 s of settling. Two WebGPU clients, zero reported page, console or graphics errors, peak gap 1 tick. An earlier take had an airborne baseline and was discarded.

## High Gorge and Port Quay

The growing board reads “[Placeholder: Steel 8 / 16]” above a half-filled bar. The steel pile and stakes flank the sign. The smaller line is cramped at this distance. The WebGPU still passed with zero page, console or graphics errors and 55.2 completed frames/s during the health sample.

`node dev/look/look.ts --rail-seed gorge-steel-half --eval dev/look/evals/gorge-spare.ts --real --cam -86.61,5.7,-2013.26 --look -92.69,5.2,-2016.93 --size 1200x800 --fov 44 --warm 2 --wall 190 --frames 2 --name gorge-steel-count --question "Does the steel count fit?"`

[High Gorge board and Port Quay shove](gorge-steel-and-quay-bellcrane.jpg). The left panel is a native-pixel crop. The right shows two players, three yellow bells and the red buoy on a tilted chain, with white strike particles beside the left bell. The upper crossbeam is cropped.

**The two pages disagreed on an explicit shove.** From rest, Player 2 used the production shove target. Its pendulum reached −0.897 rad and animated bells 1 and 0 by tick 26353. Player 1's pendulum stayed at exactly 0 with zero bell hits through tick 26352. Player 1 then shoved from the opposite side. At the same tick 26360, Player 1 saw +0.830 rad and bell 2 while Player 2 saw −0.669 rad. Both players could operate the crane, but they did not see a common swing. The earlier take reproduced the discrepancy. The three-note chord on one client remains unverified.

Commands: `node dev/look/owed-proofs/run.ts towncrane staged --single-attempt` and `node dev/look/owed-proofs/run.ts towncrane reverse --single-attempt`. The retained reverse view ran after rebasing to `fc2069849`. The fixture used `port-reached`, credited 16 delivered salt and 16 produced salt, bought plots 64/65 with kinds 12/16, then advanced 120 ticks after each purchase. A prior freight-call fixture failed to reach the delivery threshold. Neither crane take verifies salt delivery. Both used the native shove action from 1.6 m. The retained run had two WebGPU clients, zero page, console or graphics errors, final tick 26379 on both and a peak gap of 6 ticks.
