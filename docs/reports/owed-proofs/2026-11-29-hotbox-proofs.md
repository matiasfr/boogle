# HOTBOX owed proofs · 29 November 2026

Runs used the Windows worktree at game commit `eb1ba78efd6249095d12ff15fa72427f22a73af4`, Node 26.13.0, local rooms, and Chromium through the look harness and shared bot queue. Frame counters and gameplay state establish that a page ran. Wall time under load does not establish cadence, travel time, or smoothness. Not tested on a device.

## Critters · P3

- **High Gorge train reaction passed.** A fixed camera showed the fish milling before the train approached and turning together away from the track during the pass. The nearest moving engine to the first fish's home went from 320.91 m away at tick 18774 to 24.34 m at tick 18931. The first three sampled fish were all 1.50 m from their individual home centres before the pass. During the pass their horizontal distances were 2.95, 3.11 and 1.51 m. The instance count stayed 36. WebGPU completed frames with zero reported errors. [High Gorge before and during](2026-11-29-hotbox/high-gorge-train-reaction.jpg)
- **Crossing pile clearance, layout calculation.** Sampled the 35 s surfaced interval at 0.01 s spacing using `visitorPose` and the authored positions of the crossing's 13 pairs of bent posts. The closest centre-to-post distance was 11.61 m at 16.38 s, at bent 9's west post. A conservative 7.9 m body radius plus the 0.53 m corner radius of a 0.75 m square post leaves 3.18 m in plan view. The west formation edge came within 10.99 m of the ray centre. With reduced motion, the stationary centre at (1390.00, 0.18, −550.00) is 11.78 m from its closest post. These layout measurements cover the vertical posts.
- **West deck-edge view passed at the sampled position.** The open-water ray reads just left of the deck, below the deck top and separate from the visible pile. Camera eye was (1400.63, 18.87, −535.10). Mesh position went from (1386.70, 0.03, −577.92) at tick 19204 to (1387.83, 0.18, −572.83) at tick 19238. The still also shows the initial spray. [West deck edge](2026-11-29-hotbox/crossing-west-edge.png)
- **Reduced motion, pose passed.** With reduced motion active, the visible mesh stayed at (1390.00, 0.18, −550.00), yaw zero, with the 408 body vertices and no spray vertices at ticks 19202 and 19229. Both ray runs completed WebGPU frames with zero reported errors. I opened the reduced-motion frame and discarded it because the camera aimed across the deck and the planks hid the ray. The check establishes the sampled pose and suppression of spray geometry.

## Friends drop in · P3

- **Live WebSocket reconnect passed.** The same tab went from live at tick 98 to connecting at tick 99 after the harness closed the socket, then returned to live with a ready replica at tick 164. Ana remained dry and grounded at (987.00, 30.45, −163.00) throughout the readings.
- **Same-room return landing passed.** After the cover cleared, Ana was again dry and grounded at (987.00, 30.45, −163.00), in front of the Station 1 works sign. WebGPU completed frames with zero reported errors. [Camp return landing](2026-11-29-hotbox/return-landing.png)
- **P3 · Loading cover hid the welcome message.** The first opened frame showed the loading cover while the DOM said “Welcome back, Ana.” A second attempt timed out waiting to see the greeting with the cover gone. In a third run a mutation observer recorded the greeting showing with the cover fully up, then the cover starting to fade after the greeting had hidden. At the first sampled uncovered, grounded state (tick 517) the greeting was absent. The player could still land and continue.

## Greybox route · P1

Real `KeyW` events through the browser drove the ascent from the isle floor in the `wall-closed` room. Each path began with staging at its own ramp foot. Coordinates are body centres in metres. The drop column is the largest downward change between adjacent sampled feet positions. It is a sample measurement and can miss brief movement. All three runs finished dry and grounded with zero jumps and no observed snag. The feet rose from 12.00 m to 13.90 m.

| Canopy ramp | Start (x, y, z) | Finish (x, y, z) | Largest sampled drop |
| --- | --- | --- | --- |
| White Wall homeward | (−893.55, 12.45, −63.67) | (−895.61, 14.35, −104.74) | 0.034 m |
| Bay homeward | (−1049.11, 12.45, −337.55) | (−1060.91, 14.35, −327.04) | 0.029 m |
| Bay outward | (−1056.82, 12.45, −346.21) | (−1068.63, 14.35, −335.70) | 0.023 m |

All three endpoint stills were opened. They show the player on the decks beyond the ramp heads. The browser completed WebGPU frames with zero reported errors. [White Wall homeward](2026-11-29-hotbox/canopy-wall-homeward.png) · [Bay homeward](2026-11-29-hotbox/canopy-bay-homeward.png) · [Bay outward](2026-11-29-hotbox/canopy-bay-outward.png)

## Grant C8 and Forge rewards · P3

- **Friend's glider card passed.** In the `hook-earned` room the finder used the production “Take it” target. The second browser received “You got the glider!” with “Open it in the air.” Both pages completed WebGPU frames with zero reported errors. The receiving tab had touch and reduced motion enabled at 390 × 844 CSS px. The card occupied x=16–374 and y=502–594 CSS px, leaving 16 px at each horizontal edge. In the opened still, the closest visible touch control is Ping and a gap separates it from the card. Grab, Glide, Hook, Jump, and the menu button are also clear. The 1200 px still preserves the original 390 px capture at native scale. [Friend's glider card](2026-11-29-hotbox/friend-glider-phone.png)
- **Scarf bump and first-wearable hint passed.** In a fresh room, after staging on the lookout slab, a Chromium touch-stick gesture moved the grounded player from (867.40, 20.45, −119.00) to (866.63, 20.45, −119.00). The waiting box opened with zero jumps and no Open press. A separate keyboard walk also opened it. At 390 × 844 CSS px with reduced motion, the scarf card showed “Change what you wear in Pause”. Its x=16–374 and y=476–594 bounds left 16 px at each horizontal edge and 12 px above Ping, the nearest visible touch control. The still also shows the menu, Grab and Jump clear of the card. WebGPU completed frames with zero reported errors. [Scarf and Pause hint](2026-11-29-hotbox/scarf-pause-hint-phone.png)

## Follow-up

- **P3** · Retain a visible welcome message after the loading cover lifts on a saved-room return. No P1 or P2 defect reproduced on the sampled paths.
- **Unverified** · The Home hall board's friend row, landing near a friend, inter-station walking, the temporary Bay line heads, critter audio and display cadence. The sampled ray still does not cover every angle of the pass.

Eight curated 1200 px wide images were opened, including both frames in the High Gorge strip. The stand-alone phone images preserve the original 390 px game viewport at native scale on a wider canvas.
