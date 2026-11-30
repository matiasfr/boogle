# Turnouts at sprint verification

Audited local main `91535ff21` on 30 November. Steps 1 through 7 and Checkpoint B are landed. The 26 November J11 follow-up supersedes Checkpoint B’s earlier note about the Way. Its near view draws the crossover parts from `ringPoints` and the railway view registers both toes with the shared moving blades. All points follow existing traffic automatically.

## Looks to take

| Junction | Where and what to watch |
| --- | --- |
| J1 | At Home’s road 2 spur, follow the shunt over the blades and frog onto the spur deck. Compare the timbers before and after the through panel lands. |
| J2 | Watch the cart take the leg at road 2, with the lever and blades set for the cart. |
| J3 | Follow the same cart through the leg’s line 1 end. |
| J4 | From Home’s ramp, follow an arriving line 1 train off the offset track and watch the lever return after its tail clears. |
| J5 | At Camp, sight along line 1 as a train takes the offset track through the timbered junction. |
| J6 | At Home’s line 2 throat, watch the blades and lever during a train pass. |
| J7, J8 | At Far Head, follow one train across both ends of the crossover, from the offset-track toe to the down-track toe. Check wheel alignment at each blade tip. |
| J9 | At the pier root, inspect the offset-track toe during a train pass before Q7 retires it. |
| J10 | From the railhead platform, watch both toes and their between-track levers during a departure. Follow the points during a haul, including the transition off Q7’s deck. |
| J11 | In Ring Island’s near view, follow a train across the Way. Sight along both blade cuts and check the two levers, wing and check rails, and timber bed. |
| J12.1–J12.4 | At each of the three stack heads and then High Gorge, watch a homeward train throw the two toes. Take individual views of the second and third heads. |
| T1–T4 | At Home’s turntable, inspect the spur join and each of the three stall joins around the coping. Follow the shunt over the open stall road. |

## Outstanding evidence and owner calls

Checkpoint A’s owner/designer viewing remains unticked. The owner cleared rollout on 18 November. Checkpoint B’s stills and timings are historical. Train-through motion, cart and shunt passes, the moving railhead, stall joins, spur deck, far views, phone width and frame times at the new views remain for sprint verification. Not tested on a device.

The owner’s test-diet decision remains open on the wheel regression in `f0321079a`. The existing wheel test misses uncut rails, swapped or shortened blades, J1 and J9. The owner can revisit the frog, timber, blade, headblock, coping, lever and sea-deck geometry, J10 placement and the 4.0–4.6 cm wheel offsets at J7–J9.

This audit changes documentation only. It requires no test edits, fixture regeneration or world bump. The existing J11 capture belongs to both `prefab-ring-island.json` and `prefab-ring-massing.json`. No checks of game behaviour ran during this audit. There were no new design calls or player-facing words. Leg 2’s crossovers are outside the approved plan.
