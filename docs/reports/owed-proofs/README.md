# Two-player proofs on Music Man

The original runs used origin/main at `db4b30888`. The occupied first-fall retakes used `31802cc5d`. The runs use two independent Chromium profiles, WebGPU via Metal, and the local room host. Each capture logs the world tick immediately before and after the screenshot RPC. Both pages run at 1×. No device was tested.

## Camp guest gift

`BOOGLE_BOT_MAX_LOAD=6 timeout 900 node dev/look/owed-proofs/run.ts camp camp-guest`

[Two-player sheet](../../plans/lane-b-next-halts/camp-guest-two-player.jpg). Page 1 is Friend, page 2 is Guest. The harness staged the approach, used the Camp bin's normal pickup and gift interactions, then moved the cameras to the platform and hall.

- **1903–1904, gift.** Both pages show Guest beside the log bin with the transfer in progress and a count of 8 on the bin marker. Both had accepted 8 queued, 0 aboard and named Guest as donor.
- **1906–1907, platform.** The camera is aimed at the authored Camp works panel. Neither page draws the platform display while the gift is queued. Both pages already have the same eight-queued works rows. The halt-view gate ties the platform and its display to trains running. The missing display remains a finding in this seed.
- **2127–2128, hall.** Both pages visibly agree on “Thanks · Guest” and “On the way · 0 queued   8 aboard.” The upper rows are cropped. The log bill remained 0/24 in both pages' board data.

The harness clock passed. The server and both pages achieved 1.00×, with worst world-clock deficits of 0.066 and 0.129 game s. Both pages rendered, reported no graphics or page errors, and ended on tick 2138. The exclusive slot started at load 5.69 and the sampled load was 6.99–7.78 during capture, including the browser work. No other harness overlapped. A preliminary capture failed at a camera probe and was replaced by this run. Delivery at the works and first-fall timing were outside this capture.

## Ring Island Ring-Toss

`BOOGLE_BOT_MAX_LOAD=6 timeout 900 node dev/look/owed-proofs/run.ts ring`

[Two-player sheet](../../plans/lane-c-part14/ring-toss-friend-landing.jpg). Player 1 throws and player 2 observes. The harness built the pavilion using accepted seed actions, staged the players at the terrace and aimed a quick toss through the game's launch code.

- **18005–18007, held.** The ring hovers above and beside the thrower's rendered hand on page 1. The remote mesh reports the same held position to its centimetre precision on page 2, where the pavilion edge and carried prop partially cover it. The mesh matches the thrower's nominal hand anchor even though the rendered hand is elsewhere.
- **18017–18018, landing.** Both pages show the ring around scoring post 0. Page 2's screenshot was taken 56–139 ms after its ringer cue. One pale dust puff is visible at the post on page 2, distinct from the cyan player effects. The page logged one ringer cue and one 880 Hz triangle oscillator start with its audio context running. This establishes one clank scheduled on the friend's page. Individual dust particles were not counted.
- **18032, rest.** Both pages still show the ring on the same post. Mesh centres agree to 0.003 m at approximately (1394.26, 11.00, −859.79) m. The landing dust has cleared.

The 1× harness clock passed with world-clock deficits of 0.061 and 0.117 game s and no capture health errors. Exclusive slot start load was 5.90. Load during capture was 8.81, including the browser work, with no overlapping harness. These are views and clock checks. Speaker output and display cadence were unmeasured.

## Two players at one landing spot

[Three two-page strips](natural-arrival-two-player.jpg). Friend is page 1 on the left and Guest is page 2 on the right. Rows target arrival, 0.5 s, 1.5 s and 5 s. The labels mark screenshot request times. The tick ranges below bracket both screenshot calls. Physics poses were sampled between captures for displacement. Both pages recorded zero movement input in the measured windows.

| Route | Command | Clock check |
| --- | --- | --- |
| First fall onto an occupied footprint | `BOOGLE_BOT_MAX_LOAD=6 timeout 400 node dev/look/owed-proofs/run.ts stacked fall-on` | Three passes. Both pages held 1× and ended on tick 246 in each run. |
| Camp reload onto an occupied save | `BOOGLE_BOT_MAX_LOAD=6 timeout 400 node dev/look/owed-proofs/run.ts stacked reload` | Pass at the final sample. The reload reset page 2's performance clock. The world-tick guard warned at a 15.665 game s deficit during the transition. Both pages finished on tick 264. |
| Fall-through respawn beside an occupied spawn | `BOOGLE_BOT_MAX_LOAD=6 timeout 400 node dev/look/owed-proofs/run.ts stacked respawn` | Pass. Peak world-clock deficits were 0.010 and 0.029 game s. Both pages ended on tick 226. |

**First fall.** Friend waited at the footprint after Guest's opening cart committed. Guest landed through the normal first fall. Before the fix, the original run threw Friend 29.27 m horizontally at peak and 9.59 m up. In the instrumented repeat, the friend's proxy for Guest chased the falling pose at about 20 m/s downward. Neither body teleported near impact. The proxy remained solid below the 30 m/s relocation threshold. Step 547 gave Friend its first horizontal velocity, and step 548 raised it to (+27.77, −36.27) m/s in x/z. Replaying the earlier no-shove trial's archived poses on a flat floor reproduced the difference: the proxy chased larger increments at 39.4 and 45.0 m/s, tripping the relocation mask as it entered the body. The archived run had frame samples; its original contact masks were not recorded.

The fixed build checks how far the proxy descends across eight physics steps. A descent of one body height (1.70 m) within that interval renews the occupied-landing protection. Three consecutive runs placed both local bodies at the same x/z. In each run, Friend's peak displacement from touchdown through 5 s was 0.000 m in all axes. Guest moved 0.000 m horizontally and settled 0.006 m vertically. Both players had zero movement input. All three clock checks passed.

The sheet uses run 2. At ticks **184–185**, Guest is still descending above Friend on page 1 while the local landing is already visible between the title pieces on page 2. At **189–190**, the two overlap and landing dust partly covers page 2. At **199–200**, both pages show Guest down beside Friend's feet. At **234–235**, Guest is upright on the shared footprint and the act title appears on page 2.

**Reload.** Guest reloaded the same browser profile after Friend took the saved spot. Pose samples briefly showed the same x/z under the loading cover, Guest 0.40 m above Friend. Guest then chose an offset 1.40 m away. In the four rows (ticks **202–205**, **207–209**, **216–221**, **252–254**), the players remain side by side from the first visible arrival. Friend moved **0.00 m** after placement. Guest moved **0.00 m** horizontally and settled **0.001 m** vertically after the visible arrival. The first row is the settled landing. No still shows the covered candidate.

**Respawn.** The first staging attempt was intercepted by the terrain net and stayed on its original footprint. For the retained run, the harness staged Guest at y = −26 m just after the terrain net. The game's ordinary fall-through handler then chose a free placement 1.40 m from Friend. At **164–167** page 1 still shows the arriving player on the approach side of Friend while page 2 shows the new position. At **168–171**, **178–182** and **213–215** both show the same clear landing. Friend moved **0.00 m**. Guest moved **0.028 m** horizontally and dropped **0.750 m** by 5 s, with **0.785 m** maximum vertical excursion from the raised spawn. A naturally reached below-world trigger remains unseen.

The first-fall retakes acquired the exclusive slot at loads 2.65, 5.06 and 5.83. The retained reload and respawn runs started at 4.88 and 4.07. The offsets identify screenshot requests and local pose samples. Display cadence and game performance were unmeasured.
