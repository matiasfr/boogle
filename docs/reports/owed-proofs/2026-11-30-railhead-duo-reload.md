# Two-player reload on the fixed Railhead walkway

HOTBOX, 30 November 2026. Two WebGPU browser profiles shared the `gap-footed` room at `--real` speed on commit `8b244278d`. In `mode=duo`, player 1 saved on the planks and reloaded while player 2 watched from 10 m away. The queue admitted the proof in 512 ms and marked it below load (9.35 at start, 4.87 at finish).

| Observer | Result |
| --- | --- |
| Player 1, **PASS** | Saved at (1412.15, 16.22, −596.32), returned grounded at (1412.15, 16.67, −596.32) with the saved yaw of 0.67 rad. Horizontal displacement, maximum uncovered horizontal movement and visible drop were all 0.00 m over 121 uncovered samples. |
| Player 1, cover | Up at the first sample. Placement settled at 8,961 ms. First frame and cover lift both registered at 10,208 ms, giving a measured first-frame-to-lift hold of 0 ms. Settled before lift. No veil appeared. |
| Player 2, **WATCHED** | `firstShown` and `now` were both (1412.15, 16.67, −596.32). Across the five-second watch, `firstShownFromSpot` and `farthestFromSpot` were both 0.01 m horizontally. `nearestToHome` was 794.81 m. No sampled Home flash. |

Player 1's still and both frames of the motion sheet show the orange avatar on the planks, with the green watcher beside the raised platform. Player 2's still shows the orange avatar beside the rails with the sea below. Both pages saw one peer and the capture reported no graphics errors. [Both players' views](railhead-duo-reload.jpg)

A repeat with a watcher-side height sampler found the remote avatar at y = 16.67 m in all 178 samples from reappearance through WATCHED. The repeat matched every watcher distance and player 1 recorded 0.00 m visible drop across 126 uncovered samples. Placement settled at 8,341 ms before first frame and lift at 9,641 ms. One intervening attempt lost its harness evaluation context during reload and produced no observation. Both completed runs logged clock drift across navigation and finished with matching peer ticks. These timings describe cover ordering only.

Standing on a moving train, visible facing at `line1:0` and fade-then-move remain unverified. Not tested on a device.
