# Two-player proofs on Music Man

The game source was origin/main at `db4b30888`. The runs use two independent Chromium profiles, WebGPU via Metal, and the local room host. Each capture logs the world tick immediately before and after the screenshot RPC. Both pages run at 1×. No device was tested.

## Camp guest gift

`BOOGLE_BOT_MAX_LOAD=6 timeout 900 node dev/look/owed-proofs/run.ts camp camp-guest`

[Two-player sheet](../../plans/lane-b-next-halts/camp-guest-two-player.jpg). Page 1 is Friend, page 2 is Guest. The harness staged the approach, used the Camp bin's normal pickup and gift interactions, then moved the cameras to the platform and hall.

- **1903–1904, gift.** Both pages show Guest beside the log bin with the transfer in progress and a count of 8 on the bin marker. Both had accepted 8 queued, 0 aboard and named Guest as donor.
- **1906–1907, platform.** The camera is aimed at the authored Camp works panel. Neither page draws the platform display while the gift is queued. Both pages already have the same eight-queued works rows. The halt-view gate ties the platform and its display to trains running. The missing display remains a finding in this seed.
- **2127–2128, hall.** Both pages visibly agree on “Thanks · Guest” and “On the way · 0 queued   8 aboard.” The upper rows are cropped. The log bill remained 0/24 in both pages' board data.

The harness clock passed. The server and both pages achieved 1.00×, with worst world-clock deficits of 0.066 and 0.129 game s. Both pages rendered, reported no graphics or page errors, and ended on tick 2138. The exclusive slot started at load 5.69 and the sampled load was 6.99–7.78 during capture, including the browser work. No other harness overlapped. A preliminary capture failed at a camera probe and was replaced by this run. Delivery at the works and first-fall timing were outside this capture.
