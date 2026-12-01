# Place ? Far Head and the sea gate

[Place overview](../place.md)

### Production Q5, the sea gate and Far Head (8 November 2026)

The sea switch opens only after Q4, from the gate's far jamb (15 November, fly first); Q5's
24-log/24-rail bill still waits for Q4 to complete and Q5 to become active. The active Q4/Q5 frame accepts logs and rails before its gate is down (owner playtest call, 8 November).
Hand-carried and depot-cart materials stock the bill; a full gated frame keeps its physical stock and counters,
with “Pull the lever / switch to start”. The cart's service board hides when the bill is full.
Pulling funds a full bill; otherwise the last deposit after the pull funds it.
Automatic unloading retries in reach at the ordinary cadence, logs then rails, without a drop/pickup cycle.
The Server rule and client prediction share this acceptance rule; funding stays authoritative. Existing partly
stocked gated saves remain valid with the same world namespace.
The cart stocks the rack even before the switch is pulled; it carries 24 rails a trip since glider piece B (it was
16, two trips), so Q5's rails come in one shipment. The bot hooks once onto the gate jamb after Q4, pulls `railway-sea-switch`, drops back beside Q5 and unloads logs
before taking shelf rails, funds Q5, waits for laying and walks the 260 m trestle with dry support checks every
3 m. Checkpoints are `sea gate`, `Q5 funded`, `Q5 laid` and `Far Head`; a friend witnesses Q5 completion.

The Local slab reads accepted `sea`. A permanent far-jamb landing shows an empty mount from the start, built to read from the gate's foot 13 m below: a gold collar round the landing, a dark cradle frame 3.6 m tall behind the socket, the ring's post at the near corner, and dashed gold "a part goes here" outlines for the drum, its lever and the ring. On Q4's live edge a bell rings, the drum drops 9 m into the cradle over 1.3 s and lands with a clank, a pop, a white flash, a shock ring and dust; the ghosts go, the ring swings out on its post (drawn a third larger than the tower's), the cradle's beam and a strip down two faces of the jamb wipe from white to teal over about a second, and the two gate-foot caps (0.5 m) light. Q4's arrival has a camera shot (owner, 15 November: "Q4 can get camera shot yeah"; [decision](../../decisions-controls.md#d-2026-11-15-q4-gets-a-camera-shot); `sea-gate-shot.ts`): on the live edge every page's camera blends to the jamb in 0.8 s, 15 m off the cradle on the side the strips and the ring face, and the bell and the drop wait for it (0.8 s into the shot; without a shot they start at once, as before); it holds close until the drum has seated, then pulls back 32 m and down the jamb over 1.6 s as the lights wipe, with the gate's slab, the machine and the pennant in frame, and blends home behind Buddy: 5 s in all. It is a shared moment like Far Head's (every page that sees the edge live, near or far, never a reload or late join; a `moment played` mark, moment "sea control"), with every pull-out's rules: nothing ends it but the one highlighted Interact skip from 0.8 s (a skip before the drop starts it at once), it waits behind a reward card (the drop waits with it, 12 s at most, so an open card never withholds the control), a rider in a railway chair or on a bench gets it and comes back seated, and reduced motion or a vehicle's driving seat gets the install with no camera. The gate's control is not live, and shows no prompt, until the drum has seated. The hook ring is hook-view's and still swings out on the edge itself, about a second before the drum lands. **The pennant** (same decision; the owner on a sightline from the summit: "use your own judgement"): a mast 15 m tall on the landing's corner away from the ring and the gate, there from the start, with a gold pennant 11 m long and 4.2 m at the hoist in the gate's gold, streaming away from the gate with its broad side to Needle Bell; three hinged lengths sway (still under reduced motion). From beside the glider on the summit, 160 m away, it shows as a gold flag against the sea over the deck's edge where the gate itself is hidden; the summit deck is unchanged. The mast is in the cradle's draw and the cloth is three draws, no collider. Before Q4 there is no drum, ring or prompt. The landing is at 38 m (14 m above the bed), above a second jump plus interaction reach even from the headstock; the hook is a single 17.57 m pull. Restores snap to the installed state, including old already-open gates. Far Head's lamps follow Q5 completion; rockets play only on the live completion edge, never
on rebuild, reload or late join. C reads B's pinned `sea`, `seaGateSolid`, `farHead` and `trestleLamps` inspection
fields. After B merged as `bfe5cf30`, both seeded halves passed without recovery: sea gate 38.8 s;
Q5 funded 123.9 s, laid 153.9 s, Far Head 208.3 s. The bot follows the laid track across the gorge and rounds
the solid parked machine on Far Head's broad ground. Physical seam walks at s=351 centre/right, 416 left and
481 left remained supported, with minimum foot clearance 0.087 m above rail height; no collider repair was needed.

The finishing fixture now leaves 45 s for mounting, and the look waits for the moving head before recording.
Opened frames show final rail pairs completing (184→188), 10 rockets over Far Head and five over the village,
and lamps sequencing to 54. The summit, rim and reverse Far Head stills show the switch/gate approach and a
continuous trestle; daylight reduces the distant lamps' contrast. These are targeted seeded proofs, not a full
campaign or real-time smoothness verdict. The long route and owner playtest remain with the orchestrator.
These proofs were on `WORLD_NS` v20. The alpha was frozen at v99 ([alpha wrap-up](../../plans/alpha-wrap-up.md#open-questions)). Not tested on a device.
