# First contribution check

## 2026-11-29 · First visible axe press

The original moving-waypoint probe missed on **3 of 3** fresh desktop repeats. It pressed E as soon as the raw target was available. On all three, the cinematic skip intercepted keydown and keyup in `src/player/dismiss-pointer.ts` before the resident received either. Pressing the first visible desktop world chip succeeded on **3 of 3** separate runs. That chip waits behind a full-screen moment. The portrait touch button previously read the raw verb directly. On a fresh 390 × 844 run it showed **Take axe** at **4.16 m** with skip active. One browser touchscreen tap skipped the crane, the axe stayed in the resident's hand, and the server sent no wake receipt.

The resident now withholds the action while the camera displays its highlighted Interact skip. Four further fresh-room tests pressed once on the first visible offer. The server accepted all four. The ordinary approaches first showed it at 3.80 m on desktop and 3.72 m on portrait. Waiting out the crane before walking crossed the 4.2 m boundary at 4.14 m on both. These distances were sampled when the label appeared. The test uses the browser keyboard or touchscreen and checks a server receipt for this player.

- [Portrait after the missed tap](first-contribution-check/axe-portrait-miss.png) shows the resident still holding the axe and the button still reading **Take axe**.
- [Desktop after one E press](first-contribution-check/axe-desktop-accepted.png) shows the offer gone and sparks around the hand-off.
- [Portrait after one tap](first-contribution-check/axe-portrait-accepted.png) shows the hand-off sparks under the returning act camera and the button back to **Grab**.


## 2026-11-29 · Axe hand-off and first unload at Camp

On Music Man the bounded opening playthrough passed through **T1 production completed** on game commit `620b55896`. The bot took the axe, filled the bill, stood on the new track and claimed its reward. The ordinary real-speed desktop route also completed T1. Its first server-accepted log reached the intake **16.1 s after touchdown**. The 390 × 844 run measured **16.2 s**, beside the earlier **16.1–16.2 s**. These are scripted fresh-room readings. The one-minute load at browser acquisition was 2.48 on desktop and 15.31 on portrait. Neither the timings nor the scripted route establishes a fresh guest’s ability to find the work.

The ordinary bot walks close to the resident. A separate real-speed run changed only its approach waypoint and waited 1.2 s for the body to settle. The normal interact key took the axe at **3.72 m** from the resident, inside the 4.2 m offer and beyond the previous 3.3 m. The server accepted the wake. The resident pennant cleared, the ordinary tree pennant appeared, and it cleared on the first carried log. At a full back the intake pennant appeared. This run deposited its first log at **17.4 s** including the deliberate wait and completed T1. An earlier probe pressing immediately after walking to its waypoint missed the hand-off. The production bot and the settled press both passed.

The before panels come from the previous first-fall proof at `20e2a01d9`. The after panels are fresh `intro=1` rooms on `620b55896`. Each unload was sampled on the first accepted receipt. The previous pictures caught the next log as well. Desktop comparisons run top to bottom, portrait comparisons left to right.

| Moment | What reads in the guest camera |
| --- | --- |
| [Desktop, touchdown +5 s](first-contribution-check/desktop-five-comparison.png) | The offer used to cover the track layer. Its words now sit to the resident’s right. The machine, its arm, the full title and the works-side “Station 1 / logs 0/24” are visible together. |
| [Portrait, touchdown +5 s](first-contribution-check/portrait-five-comparison.png) | The offer sits above the works. The button reads “Take axe”. The works-side bill is visible below the bubble but small at this crane distance. |
| [Desktop, first deposit](first-contribution-check/desktop-deposit-comparison.png) | The flying log and rack are clear. Both faces of the station bill are in frame and read 1/24 in the after panel. |
| [Portrait, first deposit](first-contribution-check/portrait-deposit-comparison.png) | The before panel cuts off the start of the name. The entire painted face now fits between the left edge and the mast. Both “Station 1” and “logs 1/24” read during unloading. |

Each browser run was bounded and wrapped in `caffeinate -dimsu`. An initial warped run timed out before the wake. A browser trace caught the Vite development client reloading its page when the hot-reload socket disconnected. The successful final runs used a temporary Vite configuration that kept the proof page alive after that reconnect. The game room socket and its server receipts remained active. The final capture health samples reported WebGPU and zero errors. Real-guest comprehension, co-op framing and physical-device readability remain unverified.

## 2026-11-28 · First fall at Camp, real-speed bot

Measured `5c7ce9090b327931614a25c2e3255d1a5a65d2ed` from `origin/main` on Music Man (macOS, 10 logical CPUs, Node 26.13.0). Each run started a fresh browser profile and local room with `intro=1&botTo=t1-done`. All landed dry at about (988, 30, −162). The server's playdata marked every session as a bot with `startedWithFall: true`.

The existing solo `playthrough` forces warp even with `--real`. I used a temporary driver around the `look` harness's stack, Chromium and page setup with warp disabled and the unmodified production railway bot from `dev/look/evals/railway-job.ts`. Each attempt used `timeout 175`. The driver retained the server's playdata before stack cleanup, logged the first chop and unload requests and sampled the guest camera for the two strips in separate runs. The capture pass hid the harness's bot log overlay. The bot kept playing after the first deposit in the capture runs so the +30 s frame represents continued play. The timing runs ended at the first accepted log.

The playdata's `first contribution.seconds` starts at the first dry ground contact. Standing and control return are later. I also report the interval from the bot's `T1 opening started` mark, its first move after the intro clears. Every first contribution was **one log accepted at the Station 1 intake**, confirmed by the matching local player's `deposit` event with `authority: server`. Carry ends at the first unload request. The final interval measures the request to its receipt on the local stack.

### Timing and machine load

The three instrumented sessions recorded **16.2 s, 16.2 s and 16.1 s** after touchdown. The numeric readings are below 60 s. Spotlight and media analysis were active during this set, so the elapsed times are diagnostic. A quieter pilot also reached its first accepted log in 16.3 s. That leaves the three-run quiet-machine check open. The bot uses known waypoints, so the “only what is in frame” part of [Done means 3](../brainstorms/start-flow.md#done-means) is unverified.

| Run / playdata session | First receipt at session time | After touchdown | After standing | Touchdown → axe accepted | Axe → reveal dismissed | Walk to tree | Chop to eight logs | Carry to intake | First request → receipt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 · `mx1dz85k-h20ccbg8` | 31.2 s | 16.2 s | 14.4 s | 5.33 s | 4.68 s | 2.59 s | 2.91 s | 0.73 s | 0.01 s |
| 2 · `mx1e0139-0j854guv` | 31.3 s | 16.2 s | 14.3 s | 5.30 s | 4.70 s | 2.58 s | 2.92 s | 0.73 s | 0.01 s |
| 3 · `mx1e0u0f-ftfjt03e` | 31.3 s | 16.1 s | 14.4 s | 5.23 s | 4.77 s | 2.49 s | 2.91 s | 0.74 s | 0.01 s |

The phase values combine millisecond request and receipt logs with playdata marks rounded to a tenth of a second. The reveal and full-back boundaries therefore carry about ±0.05 s of rounding uncertainty. The report uses the recorder's one-decimal contribution marks as printed by `npm run loop -- trace`.

| Run | One-minute load before → at browser acquisition → after | CPU idle before → after |
| --- | --- | --- |
| 1 | 3.30 → 3.30 → 6.06 | 81.80% → 72.11% |
| 2 | 6.06 → 7.01 → 6.68 | 68.76% → 72.51% |
| 3 | 6.68 → 6.68 → 7.89 | 80.24% → 81.59% |
| Pilot · `mx1dy5pn-842jtwyr` | 4.70 → 4.70 → 3.66 | 89.90% → 90.40% |

The three trials were serial with about 60 completed frames per second in each final health sample. They show the route reaches an accepted deposit. I used 88% CPU idle in before/after samples as a conservative screen for retrying on this 10-core Mac. Six later preflight samples ranged from 59.14% to 79.82% idle with indexing still active, so I did not add further loaded runs. The pilot did not have outgoing-request timestamps, so its last 0.7 s combines carrying and receipt. The separate desktop and portrait capture runs started at one-minute loads of 25.92 and 15.58 respectively.

### What a guest can see

I opened both strips at native capture size. Each reads from top to bottom as **touchdown, +5 s, +15 s, +30 s, first deposit**. The last panel comes before +30 s in the run. Touchdown is the recorder's first dry contact and catches the impact pose. The bot starts moving after the intro releases. Browser screenshots were sampled just after each target, so the deposit panel shows the start of the unload.

- [Desktop strip, 1180 × 820 per frame](first-contribution-check/desktop.png)
- [Portrait strip, 390 × 844 per frame](first-contribution-check/phone.png)

| Rank | Frame | What the guest has to infer | Likely owner |
| --- | --- | --- | --- |
| P1 | Desktop and portrait, +15 s to +30 s | The tree gives a clear **Chop** prompt once approached. With a full back, the +30 s frame still advertises Chop. The rack ahead has visible logs and workers, but the board is partly obscured and there is no clear cue to leave the tree and walk up to the rack to unload. | [Tree prompt](../../src/entities/railway/sources.ts), [automatic unload](../../src/entities/railway/view.ts), [station board](../../src/entities/railway/stations.ts) |
| P2 | Desktop and portrait, touchdown | The Station 1 board is already close, but timber covers part of it and portrait clips the right edge. The frame gives a log count without a visible first action or a connection to the axe hand-off. Portrait teaches camera movement here. | [Fall camera](../../src/fall/index.ts), [station board](../../src/entities/railway/stations.ts) |
| P2 | Desktop and portrait, +5 s | The act title spans the works. Portrait has a **Take axe** button once the bot has already walked up to the resident. The desktop sample has no visible hand-off prompt. The trees look alike and this panel gives no cue about which one to approach for the next action. | [Act title](../../src/features/acts.ts), [axe hand-off](../../src/entities/railway/greeter.ts), [tree prompt](../../src/entities/railway/sources.ts) |
| P3 | Desktop and portrait, first deposit | The flying log and shrinking back confirm that something happened. Desktop can read the board increase to 1/24 behind the rack. The board is almost entirely off the left edge in portrait, so a guest would have to turn to see the count and connect it to the deposit. | [Deposit presentation](../../src/entities/railway/view.ts), [station board](../../src/entities/railway/stations.ts) |

The portrait run began with touch controls. It displayed keyboard prompts after the bot took over. Those later panels support the framing observations only. The captures took place during background indexing and are visual evidence. Both reported WebGPU, about 60 completed frames per second in the final health sample and zero graphics or page errors. Scripted waypoints, canned waits and advance knowledge make bot times a lower bound. These runs do not establish that fresh guests can follow the cues or meet the 120 s median. The settled Home landing in an already-progressed room was outside this fresh-room test.

Not tested on a device.

## Earlier first-fall sessions

`npm run loop -- trace --since 2026-11-26` read 26 human sessions. Three recorded a first-fall start, and trace printed a row for each. The other 23 predate the fall-start metadata. Five of those show the opening trolley at y≈154 followed by a descent. The remaining 18 cannot be classified by the fall-start flag.

| Session | First contribution | Evidence |
| --- | --- | --- |
| `mwzgqoxx-st1vqcvu` | 235.1 s | Trace reported the mark. It coincides with the player's first server-accepted deposit at session time 262.1 s. |
| `mwzgqsjy-fk49yykn` | 240.9 s | Trace reported the mark. It coincides with the player's first server-accepted deposit at session time 289.1 s. |
| `mwzskdcs-erbfzjnw` | No contribution recorded | The iOS session logged a `navigator.gpu.requestAdapter` startup error. It ended before `entered`, with no accepted contribution. |
| `mwygknwz-n28cyrej` | Unavailable | Opening descent on a build before #2602. No accepted contribution appears in the upload. |
| `mwygkr6t-ckipctb7` | Unavailable | Opening descent on a build before #2602. No accepted contribution appears in the upload. |
| `mwygmm2b-6jb23w4i` | Unavailable | Opening descent on a build before #2602. No accepted contribution appears in the upload. |
| `mwygqva1-y3i7jj5w` | Unavailable | Opening descent and two server-accepted `yard left` events on a build before #2602. The upload contains no touchdown timestamp from which to calculate the measure. |
| `mwyko7gy-760uk96a` | Unavailable | Opening descent on a build before #2602. The recording ends at 17.0 s with no accepted contribution. |

## Bot proof

The fresh-room T1 segment at `76c81a918` used `timeout 240s npm run playthrough -- --to t1-done --query intro=1 --name first-contribution-fall --wall 180`. The first ground sample was on the Camp ridge at (988, 30, −162). Playdata flagged the session as a bot and a first fall. At session time 49.9 s it recorded the first server-accepted T1 log deposit and a **16.8 s** contribution mark. Tracing `.look/playthrough/first-contribution-fall/session.jsonl` directly reported **16.8 s**. The initial harness invocation omitted `intro=1`, so it exercised the harness's normal automation skip and produced no fall sample.

HOTBOX measured 19.99 → 17.73 busy logical CPUs against its threshold of 18. The queue marked the run shared and under load. The 16.8 s is the scripted bot's lower-bound reading and confirms the mark was recorded and reported. The loaded run supplies no timing evidence for a guest.

## Coverage and remaining gaps

The two measured human sessions predate the West and Camp landing changes. The current recorder arms on dry footing after descent, with a fallback when the intro clears, and emits once for a matching local action confirmed by the server. The allowlist includes deposits, yard drops, footings and material fed to work sites. A shared `stretch laid` mark has no local-player attribution, and automated train gifts do not provide a player action receipt. Neither establishes that a guest contributed. A reload or return that skips the fall does not open a new contribution clock.

No current recorder or trace miss was demonstrated in the downloaded sessions. This change adds the report only. The trace heading still says “after standing up”; dry landings use touchdown since #2608. West landing, independent gift and lay paths, and a successful iOS start remain unverified. These sessions do not establish the two-minute target for the current opening.

Not tested on a device.
