# Railway reload facing and fixed-deck landings

HOTBOX, 30 November 2026. The queued WebGPU look runs used `--real`, the production save path and a full browser reload. Distances below are horizontal unless labelled as drop. Shared-machine timings do not establish startup or frame performance.

| Probe | Browser observation |
| --- | --- |
| Seated moving train, `gorge-reached` | **PASS** at `line1:1`, 3.00 m from the destination marker. Facing was 0.00 rad off the mounted works board (limit <0.20 rad) and 0.97 rad off the track. Grounded, 60 uncovered samples, 0.00 m visible drop. The destination was also the nearest halt. |
| Stationary deck, `gap-footed` | **PASS** on the fixed planked walkway, 794.81 m from Home. Grounded at the saved x/z and yaw (0.67 rad), 0.00 m displacement and 0.00 m visible drop over 56 uncovered samples. Placement settled before the cover lifted. |
| Zero-minute window, `gorge-reached` | **PASS** on the Home path, 0.03 m from spawn and 2,225.35 m from the saved Gorge position. Grounded, 53 uncovered samples, 0.00 m visible drop. |
| Two players, `gap-footed` | **Unverified**. Stopped the queued attempt after eight minutes without admission. The shared machine reported load 20 against an admission threshold of 18. Zero watcher samples. |

The deck failure reproduced before reload. The bot found no standing record at the jump marker (1412.78, 16.10, −619.30). That marker is on the haul platform, which registers as `railway:railhead` even when parked. The save path excludes an aboard player from standing saves and needs a previous standing record to remember a ride. The fixed walkway behind the platform provides the requested stationary surface. The observer now reports setup exceptions to the harness and waits for visible, settled placement before reading facing.

An earlier train attempt at `line1:0` read 1.67 rad off the board and 0.16 rad off the track while the cover was still up (0 uncovered samples). Visible facing at that halt and standing on a moving train remain unverified in this pass. A repeat zero-window run landed 0.02 m from Home with 0.00 m visible drop over 44 uncovered samples.

The opened sheet shows the destination platform beside a red train, the fixed walkway above the sea with the raised platform ahead, and the Home path by the museum. Angular error and visible drop come from the observer. [Reload contact sheet](reload-facing-and-deck.jpg)

Not tested on a device.
