# Friend glider, Canopy walks and recent reloads

HOTBOX Chromium WebGPU, game revision `ff1ae80f`, 30 November UTC. Each case used a fresh local room through the look queue. All retained captures used `--real`. The machine was shared during several captures. The observations below cover positions, input and layout. Timing under load is not evidence of smoothness. Browser touch emulation only, not tested on a device.

## Grant C8 friend glider — pass

With two peers at `hook-taken`, the finder moved beside the summit drum and ran its offered “Take it” interaction. The second player stayed at the Village. Both pages displayed “You got the glider!” and “Open it in the air.” Both desktop and phone captures finished with advancing WebGPU frames and zero page, console or graphics errors. The first desktop attempt lost quoting in its capture predicate. The two subsequent 2× attempts took the pickup but failed clock capacity. The retained desktop and phone runs recorded load ranges of 8.79–15.58 and 12.79–14.87 respectively (start/end samples).

On the left, the purple friend holds a glowing banded roll in front of the Village room log. The desktop card has its full border, E glyph and dismissal arrow. On the right, the red friend holds the roll under the shelter. At 390 × 844 the card extends from x=16 to 374 and ends at y=594, about 12 px above Ping. Glide, Grab, Hook and Jump are visible below. Both frames are Player 2. [Friend glider card](friend-glider-card.jpg)

## Canopy ramps — four ascents passed

Each walk started at the ramp foot on the 12 m isle floor. After placement and settling, the driver steered with forward input only. All four finished grounded at 13.90 m with a zero change in the player's jump counter. The frames show the endpoints of the ascents. [Canopy ramps](canopy-ramps-walk.jpg)

| Frame | What the follow camera showed |
| --- | --- |
| Upper left · White Wall homeward | Yellow player on the near platform, with both tracks curving ahead and a board and lever across the tracks. |
| Upper right · bay outward | Yellow player on the pale platform with the track to the left. A large pale structure fills the right edge but leaves the player and platform visible. |
| Lower left · bay homeward | Red player on the brown deck beside the pale platform. The flag and station boards across the tracks are in view. |
| Lower right · bay freight side ramp | Red player on the brown freight deck facing the track, with an open metal frame ahead and the flagged stop across the tracks. |

A direct attempt from the bay outward platform toward White Wall stalled just beyond the ramp at x=−1057.24, z=−343.77, feet 12.35 m. It took zero jumps. The browser capture succeeded, but that straight approach failed.

The station-to-station walk passed from the bay freight deck. The player descended its side ramp, walked through the isle via (−1040, −256), (−985, −215), (−925, −150) and (−920, −64), then climbed the White Wall homeward ramp. After the initial placement there was no teleport, recovery or jump. Feet stayed between 11.98 and 13.91 m and finished grounded at (−894.00, 13.90, −72.57). The left frame shows the unsuccessful straight approach, with the yellow player at the pale ramp edge facing the rail bed. The right shows the pink player at the successful endpoint, with a clear view along the homeward platform. The stills establish endpoint framing only. [Between stations](canopy-between-stations.jpg)

## Real-speed reload — safe landings passed, train facing failed

These runs used the railway-return observer on the production save and reload path. The standing train variant stood up after departure and checked that the player was grounded on `railway:train0-1` and unseated before saving. Every measured return settled before the loading cover lifted. Each showed 0 m horizontal displacement and 0 m drop across the uncovered samples. [Reload landing frames](reload-gorge-deck.jpg)

| Starting condition | Result and opened frame |
| --- | --- |
| High Gorge north platform | Same x/z and yaw, grounded 2,225.32 m from Home, 60 uncovered samples. Upper left shows the orange player beside the red train on the pale platform over water. |
| Swimming beside the Railhead | Dry at the expected halt, 805.92 m from Home, 119 samples. Upper right shows the blue player on the wooden platform above the sea beside the orange bridge. |
| Seated on the departing train | Grounded 3.00 m from the destination halt marker, 194.04 m from Home, 49 samples. Lower left shows the blue player on the yellow-edged platform near the red shelter. |
| Standing on the moving train deck | Same landing as the seated run, 37 samples. Lower right shows the red player at the same platform with “Welcome back, player” above. |

Both train probes returned **FAIL** on facing: 0.97 rad off the expected track direction against a <0.20 rad tolerance. Neither showed a fall or a Home respawn. Whether the yaw discrepancy comes from the return logic or the observer's reference point remains unverified. In these runs the nearest halt and the train's destination were the same, so they cannot distinguish those selection rules.

An initial unseated train staging attempt timed out before recording a reload. Separate stationary Railhead-deck probes using `gorge-reached` and `gap-footed` timed out before returning a result at 320 s and 110 s respectively. That stationary-deck case remains unverified. The four retained reload captures reported zero page, console or graphics errors.
