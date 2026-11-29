# Two-player proofs on Music Man

The game source was origin/main at `db4b30888`. The runs use two independent Chromium profiles, WebGPU via Metal, and the local room host. Each capture logs the world tick immediately before and after the screenshot RPC. Both pages run at 1×. No device was tested.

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
