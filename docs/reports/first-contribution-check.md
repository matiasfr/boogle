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
