> **Status: proposed (2026-11-28).** Light one-pass brainstorm (one agent, three lenses: Play Designer, Systems Architect, Creative Director) and author design review for Lane C Part 15, following Parts 1–4 on Home ([lane-c](../plans/lane-c.md)), Part 5 on Ring Island ([lane-c-next](lane-c-next.md), #2691, v85), Part 6 on High Gorge ([lane-c-part6](lane-c-part6.md), #2710, v87), Part 7 on Canopy Town ([lane-c-part7](lane-c-part7.md), #2741, v90), Part 8 "Towns come alive" ([lane-c-part8](lane-c-part8.md), #2752, zero bump), Part 9 on Port Quay ([lane-c-part9](lane-c-part9.md), #2783, v92), Part 10 "Readable Staked Plots" ([lane-c-part10](lane-c-part10.md), #2790, zero bump), Part 11 Ring Island's freight-staked Plot 2 ([lane-c-part11](../plans/lane-c-part11.md), #2830, v94), Part 12 High Gorge's freight-staked Plot 2 ([lane-c-part12](lane-c-part12.md), building on `codex/lane-c-part12` as v95), Part 13 "Second-Visit & Shared Toys" ([lane-c-part13](lane-c-part13.md), #2823 & #2826, zero bump), and Part 14 "Readable Growing Plots & Shared Ring-Toss" ([lane-c-part14](lane-c-part14.md), zero bump) for [course-change](../plans/course-change.md#lane-c-towns-are-the-hangout). Baseline: `origin/main` `5426826d0` (world v94; Part 12's v95 read-only on `codex/lane-c-part12` is treated as landing first so Part 15 takes v96). All building names, good names, board words, and prompts below are `[placeholder]` for the owner ([d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s)); none of The Boogler's copy is touched.

# Lane C Part 15: Port Quay's Freight-Staked Second Plot (`town = 4, slot = 65`) & Table-Driven Outward Freight

## Pitch

Part 11 (#2830, v94) proved freight-staked second plots at Ring Island (`16 stone`), and Part 12 (`codex/lane-c-part12`, v95) is landing High Gorge's second plot (`16 steel`). Part 11 took **two independent reviews and two fix rounds** on the shared outward-freight train rule (first delaying Causeway kit by 61.7 s behind Quarry calls, then starving stone behind a shut gate), and Part 12 had to add a third hand-written exception to avoid a 53-tick Quay garage delay. **Port Quay** (`Area 7`, `town = 4`) is next in line — and its Saltpan yard sits on `cave` (`ROW_LINE.cave = 4`), which joins `LINE2` with **flipped stop indices and flipped direction** once the White Wall finishes. Hand-patching a fourth special case would repeat Part 11's churn.

**Part 15 builds Port Quay's freight-staked second plot (`town = 4, slot = 65`, world v96 after Part 12's v95) in three clean steps by first extracting ONE table-driven outward-freight rule so Parts 11, 12, 15, and future Part 16 (Canopy Town) are rows of one table:**

1. **Automatic outward Saltpan salt stakes Plot 2 (`16 salt`, nobody hauling, no gift bin):** One new `TRADE.yards[4]` row (`line: ROW_LINE.cave, stop: 2, dir: 1, everyTicks: 300, cap: 8, town: 4, home: 3, goods: 'salt', after: 'quay'`) lets outward `cave` trains carry automatic full-load salt crates (`8` per load, two loads = `16 salt`) from **Saltpan Halt** to **Port Quay** — and continues seamlessly on `LINE2` (`stop 13 -> home 12`, `dir: -1`) after the White Wall joins the lap. No player gift bin is added (Saltpan has no `HaltYard` or harvestable salt; keeping freight automatic honours [d-2026-11-12-town-economy-answered](../decisions-rewards.md#d-2026-11-12-town-economy-answered)). Sleep keeps the train freeze (RC-393, town economy R2): away credit tops up yard stock up to `cap = 8`, and **zero freight lands during sleep**.
2. **Plot 2 stands south-east of Offer 1 in the flat `town` reserve (`QUAY_HANGOUT_2 = (a = 42, b = -55, floor = 3.02)`), priced at 300 Boogles:** Aligned with Offer 1 facing `yard-ramp` (~22.2 m / **4.0 s** from the ramp foot, 13.0 m from Offer 1 boards, 7.6 m wall-to-wall from Offer 1's shell, 5.35 m clear of Offer 1's Buoy-Alley curb), Plot 2 grows a pale-white salt crate pile under Part 14's progress-bar board until `16 salt` lands and Offer 1 is built, then opens as a `spare: true` choice at **300 Boogles** (`base: 300 × houseOrder 2 × 50%`, `+1 rider / minute` to Line 2's far queue):
   - **Board A — the unpicked Offer 1 building** (`[Placeholder: Harbour Foghorn House]` or `[Placeholder: Quay Buoy-Alley]`, letting rooms complete Port Quay's Offer 1 pair and join the 5-town signal choir or shared bowling lane);
   - **Board B — `[Placeholder: Quay Bell-Crane]` (`PLOT_KIND.crane = 16`)**: a walk-in wharf shed with an exterior timber harbour jib crane suspending a chunky striped fender-buoy on a swinging chain beside three hanging ship's bells (low, mid, high). Sprint-bump or shove the buoy (solo or batting it back and forth with a friend like maritime tetherball) to **CLONG** all three bells in one wild sweep for a harbour chord + spray puff — under 10 seconds to read and play, silhouetted above the flat apron from `yard-ramp`, zero HUD score, zero reward economy, zero traversal boost.

**Honest checkpoint check ("A guest helps in two minutes", [backlog](../backlog.md#the-checkpoint-we-work-toward)):** **Part 15 serves the returning room, not the two-minute fresh-guest checkpoint.** Port Quay is the route's seventh area; a first-time guest lands at the Camp ridge or Home's Round and will not reach Port Quay in their first minutes. Part 15 earns its slot by giving returning rooms a real freight-staked second hangout at Port Quay *and* paying down the outward-freight rule debt so Port Quay (v96) and Canopy Town (Part 16, v97) stop costing multi-round train-rule fixes.

**Principles served:** Core loop ("towns grow from what arrives", "choice and hanging out live in the towns, where every building adds something to do"), **2. Physics toys are optional fun**, **3. Side activities are never required**, **6. Communal world, personal things**, **7. Telegraph everything**, **8. Enjoyable alone and together** (returning rooms), **9. Leave something for the next visitor** (RC-393 away yard top-up), **10. Slapstick over precision**, and **11. Show, don't tell**. **Principles bent:** None.

## Gut question

When a returning friend rides the `cave` line (or the joined ring) into Port Quay and walks off `yard-ramp` onto the flat apron, do they immediately see Saltpan's salt crates stacking up toward Plot 2 — and once the room builds `[Placeholder: Quay Bell-Crane]` (or the missing Offer 1 hangout), does batting the swinging fender-buoy into three clanging ship's bells feel like an effortless, funny dockside hangout?

---

## Verified code checks

Checked against `origin/main` (`5426826d0`, world v94) and read-only `codex/lane-c-part12` (v95):

| Area checked | Verified state in code | Exact file & lines |
| --- | --- | --- |
| **`cave` halts & lap-join flip** | On `RAIL_LINES[4]` (`ROW_LINE.cave`), halts are `0: West landing`, `1: Cave head 1` (`closesAt: 4`), `2: Saltpan Halt` (`s = 73900`), `3: Port Quay` (`s = 122180`), …, `9: High Gorge`. Once `wall` finishes (`lapJoined`), `cave` merges onto `LINE2` (`RAIL_LINES[1]`) with reflected `s` and `track`: `joinedCaveStop(4, 2) = 13` (Saltpan Halt) and `joinedCaveStop(4, 3) = 12` (Port Quay), flipping Saltpan → Port Quay from `(line 4, dir +1)` to `(LINE2, dir -1)`. | `src/sim/railway-lines.ts:297-331, 636`, `src/sim/railway-lap.ts:5-50`, `src/sim/railway-world-lines.ts:533-557` |
| **`cave` fleet is 100% `shed: true`** | Every `cave` train slot (`12..16`) has `shed: true`. Part 11/12's `freightStop` skips `shed` trains whenever any non-shed `LINE2` car is empty — a `LINE2`-only timetable guard that would wrongly starve `cave` if applied blindly. | `src/sim/railway-lines.ts:720-727`, `src/sim/railway-queries-trade.ts:150-155` |
| **Part 12's v95 outward-freight shape** | Part 12 replaced `Train.outward` with `Train.freightOrigin` (`0` empty, `yard + 1`), added `yardAtStop(line, stop, dir)` and `deliveredForPlot`, and added `TRADE.yards[3]` (Ringworks steel → High Gorge) loading only on an existing Ring stand (`if (yard.after === 'gorge') return false` in `freightStop`) because an extra pickup stop delayed Quay garage by 53 ticks. Hardcoded checks (`y === 2`, `y === 3`, `LINE2`-only `serviceOf`, non-lap `freightAboard`) remain. | `codex/lane-c-part12:src/sim/railway-{trade-layout,queries-trade,sys-trade}.ts`, `codex/lane-c-part12:docs/plans/lane-c-part12.md` |
| **Port Quay `town` reserve & Offer 1** | Flat 30 × 30 m apron reserve at `y = 3.02 m` (`a: 33..63, b: -67..-37`). Offer 1 shell stands at `(42, -42)` (`a: 39.8..44.2, b: -44.7..-39.3`), boards at `(38, -42)`, Buoy-Alley at `a: 45..59, b: -46.95..-42.05`. The entire south-east half (`a: 33..63, b: -67..-47`) is empty flat `3.02 m` apron. `HALT_YARDS` ends at `farhead` (no Saltpan bin). | `src/content/levels/leg4.ts:979-981, 1013`, `src/sim/railway-route.ts:451-466`, `src/entities/route-greybox/quay-town-toys.ts:19-20, 47`, `src/sim/railway-yard-layout.ts:15-21` |

---

## Best suggestions (ranked)

1. **`[Systems]` Split Part 15 into three steps, starting with a zero-bump refactor (Step 1) that turns Parts 11 & 12 into rows of ONE table-driven outward-freight rule with byte-for-byte unchanged v95 goldens before adding Port Quay (Step 2, v96) and its views/toy (Step 3, view-only).** *Why:* Separates structural cleanup from new world state so any stage-tick regression is caught immediately against v95, eliminates hardcoded `y === 2` / `y === 3` / `LINE2`-only branches, and lets Step 3 ship view-only on one proof look per item ([d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews)).
2. **`[Systems]` Give every `TradeYard` row pure declarative fields (`after`, `pickupStop`, `reserveOriginFleet`, `gift`) plus one `yardLive(yard, joined)` lap-join resolver.** *Why:* Solves the `cave` → `LINE2` direction flip (`stop 2 -> 13`, `home 3 -> 12`, `dir +1 -> -1`), prevents `LINE2`'s `shed` timetable guard from blocking `cave`'s all-`shed` fleet, and makes Port Quay (Part 15) and Canopy Town (Part 16) each one `TRADE.yards` row while keeping both Part 11 invariants enforced in one place.
3. **`[Play]` + `[Creative]` Pair Offer 1's unpicked building (`spare: true`) against `[Placeholder: Quay Bell-Crane]` (`PLOT_KIND.crane = 16`) at 300 Boogles.** *Why:* A timber harbour jib swinging a striped fender-buoy into three hanging ship's bells gives Port Quay a tall maritime silhouette readable from `yard-ramp`, a completely fresh pendulum/tetherball verb distinct from every other town toy (bowling, ring-toss, diving, bounce net, horns), zero HUD score or economy, and hilarious solo-or-two-friend back-and-forth slapstick.
4. **`[Systems]` + `[Creative]` Site Plot 2 at `QUAY_HANGOUT_2 = (a = 42, b = -55, floor = 3.02)` (boards at `QUAY_BOARD_2 = (a = 38, b = -55)`, ~22.2 m / 4.0 s from `yard-ramp`).** *Why:* Continues Port Quay's frontage cleanly beside Offer 1 inside the authored 30 × 30 m flat reserve with 7.6 m wall-to-wall clearance from Offer 1's shell, 5.35 m from Offer 1's Buoy-Alley curb, and ≥ 4.0 m margin inside every reserve edge even for a spare 14 m Buoy-Alley.
5. **`[Play]` Keep Saltpan salt strictly automatic train freight (`16 salt`, no Saltpan gift bin) and keep RC-393's sleep freeze intact.** *Why:* Saltpan has no `HaltYard` and no harvestable salt; automatic freight honours [d-2026-11-12-town-economy-answered](../decisions-rewards.md#d-2026-11-12-town-economy-answered), avoids inventing a one-off carryable resource, and keeps away/sleep conservation identical across all yards.

### Real tensions resolved

- **Saltpan gift bin vs. automatic freight:** `[Play]` asked whether a guest at Saltpan Halt should be able to toss salt into a bin to speed up Port Quay's stake (like Part 11's Quarry stone bin). `[Systems]` verified Saltpan has no `HaltYard` (`HALT_YARDS` ends at `farhead`) and `campaign-outline.md:351` keeps salt as a non-carried counter. **Resolved:** Automatic freight only (matching Part 12's High Gorge steel), keeping `gift?: 'quarryStone'` scoped to Quarry's existing bin.
- **Pre-join vs. post-join `cave` direction & fleet conservation:** `[Systems]` flagged that when `wall` finishes, a train carrying Saltpan salt reflects onto `LINE2` (`dir +1 -> -1`), and thereafter both original `cave` and original `LINE2` trains pass Saltpan going `dir = -1`. **Resolved:** `yardLive(yard, joined)` resolves `(line, stop, home, dir)` through `joinedCaveStop` + sign flip, and `freightAboard(w, yard)` sums over `lapSlots(live.line, joined)` by `r.freightOrigin === yard + 1` so conservation is exact across the join tick and on the full ring.
- **Local vs. Owner-synced pendulum for `[Placeholder: Quay Bell-Crane]`:** `[Play]` noted two friends batting the fender-buoy back and forth is even funnier with identical trajectories; `[Systems]` noted adding a new presence key on top of the v96 world bump widens review scope. **Resolved:** Ship `[Placeholder: Quay Bell-Crane]` **Local** in Step 3 (reacting to both `me.body` and visible `remotes` poses, matching Parts 5–7, 11, and 12), and park Owner sync (`createOwnerSync`, 4-number pendulum state) as an optional zero-bump follow-up if playtests ask for it.

---

## Shape

### 1. Build split (3 steps — which bumps, which reviews, which is view-only)

| Step | Scope | `WORLD_NS` bump? | Independent review? | Proof |
| --- | --- | --- | --- | --- |
| **Step 1 — Table-driven outward-freight refactor** | Extract `yardOpen`, `yardLive`, `pickupStop`, `reserveOriginFleet`, `gift`, and line-agnostic `serviceOf` / `freightAboard` / `checkTrade` across `TRADE.yards[0..3]` (Parts 11 & 12). | **None** (stays v95) | **Yes** (touches `src/sim/` shared rules) | All 86 v95 stage ticks, all 541 op labels/results, and all golden hashes **byte-for-byte unchanged**; unit tests for both Part 11 invariants. |
| **Step 2 — Port Quay Plot 2 rules & server** | Add `TRADE.yards[4]` (Saltpan salt → Port Quay), `Town.salt`, `PLOT_KIND.crane = 16`, `TRADE.plots[4][1]` (`slot 65`, `salt: 16`, `spare: true`, `base: 300`, `riders: 1`, `after: 'quay'`), `QUAY_HANGOUT_2` / `QUAY_BOARD_2` / `QUAY_FOGHORN_2` + `SIGNAL_HOUSES`, `rail.buy` reach, away/sleep proof (RC-393), pre-join & post-join lap tests. | **Yes → v96** (after Part 12's v95 via `npm run rule-rebase`) | **Yes** (touches `src/sim/`, `src/world/`, `server/src/`, world bump) | Stage ticks unchanged (incl. 1,126-tick Causeway & Quay garage); unattended 16-salt delivery at shut gate & across Wall join; RC-393 away/sleep proof; `node dev/ship-check.ts`, `server/`, `npm run test:net`. |
| **Step 3 — Port Quay Plot 2 views, `[Placeholder: Quay Bell-Crane]` & level-check** | Saltpan outward salt stack (`freight-view.ts`), Plot 2 pale-white salt pile + Part 14 growing board + Part 10 twin boards, spare Foghorn/Buoy-Alley mount, `[Placeholder: Quay Bell-Crane]` view (`quay-town-plots.ts` / `quay-town-toys.ts`), `town-court.ts` topper (`kind: 16`), `dev/level/route-leg4.ts` + `npm run level-check`, `docs/game-design/trade.md`. | **None** | **No** (100% Local, view-only; ships on one proof look per item per [d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews)) | `npm run level-check` green; stills at desktop & `390 × 844` for salt pile, staked twin boards, and built Bell-Crane swinging into a bell. |

### 2. What the one table-driven outward-freight rule must cover

Every `TRADE.yards` row (Parts 11, 12, 15, and future Part 16 Canopy) is driven by one pure table + two pure helpers:

- **Row schema (`TradeYard`):** `{ line, stop, dir?: -1 | 1, everyTicks, cap, town, home, goods, after?: 'pier' | 'ring' | 'gorge' | 'quay', pickupStop?: 'full-load' | 'existing-stand', reserveOriginFleet?: boolean, gift?: 'quarryStone' }`.
  - **Row 2 (Part 11, Quarry → Ring Island):** `line: LINE2, stop: 1, dir: 1, town: 1, home: 5, goods: 'stone', after: 'ring', pickupStop: 'full-load', reserveOriginFleet: true, gift: 'quarryStone'`.
  - **Row 3 (Part 12, Ringworks → High Gorge):** `line: LINE2, stop: 5, dir: 1, town: 2, home: 9, goods: 'steel', after: 'gorge', pickupStop: 'existing-stand'`.
  - **Row 4 (Part 15, Saltpan → Port Quay):** `line: ROW_LINE.cave, stop: 2, dir: 1, town: 4, home: 3, goods: 'salt', after: 'quay', pickupStop: 'full-load'`.
- **Two pure helpers:**
  1. `yardOpen(w, yard)`: single source of truth for `after` (`'pier'` → `pierSet >= WORKS.pier`; `'ring'` → `ringJoined(w)`; `'gorge'` → `legDone(w, 0)`; `'quay'` → `legDone(w, 4)`), called by `freightStop`, `freightLoads`, and `checkTrade`.
  2. `yardLive(yard, joined)`: returns `{ line, stop, home, dir }` in live running coordinates — identity when `!joined` or `RAIL_LINES[yard.line].joins` is absent; when `joined` on `ROW_LINE.cave`, maps `line -> LINE2`, `stop -> joinedCaveStop(4, yard.stop)` (`2 -> 13`), `home -> joinedCaveStop(4, yard.home)` (`3 -> 12`), and `dir -> -(yard.dir ?? -1)` (`+1 -> -1`).
- **Two mandatory invariants (from Part 11's two independent reviews) every row must keep:**
  1. **Never delay build kit:** Every outward row (`yard.dir === 1`) yields whenever `outwardBlocksBuild(w)` is true (owed/aboard kit, footings, steel, surplus returning home, or a timed lay whose next rack is unpaid across any line), and `pickupStop: 'existing-stand'` / `reserveOriginFleet: true` keep build feeders and Village headways on their exact ticks.
  2. **Never starve behind a shut gate:** A room that pauses at a shut barrier/frame with full racks and no actionable train trip releases `outwardBlocksBuild(w)`, so automatic outward freight (on `LINE2`, `cave`, and the joined ring) still loads and delivers unattended.
- **Line-agnostic `serviceOf`, `freightAboard`, `freightLoads`, `freightArrives`, `checkTrade`:**
  - `serviceOf` adds the destination stop `yardLive(TRADE.yards[r.freightOrigin - 1], joined).home` on *any* line when `r.freightOrigin > 0` (removing the `LINE2`-only gate).
  - `freightAboard(w, yard)` sums `r.freightOrigin === yard + 1` across `lapSlots(live.line, joined)` (deducting `stoneGivers` only when `yard.gift === 'quarryStone'`).
  - `freightArrives` runs strictly before `freightLoads` at every stand, credits `Town[yard.town][yard.goods]`, and clears `freight` + `freightOrigin` so a train can unload one yard and load the next at the same stop.
- **Sleep & absence (RC-393, town economy R2):** `yardsAway` tops up `Yard[4].stock` and `made` by `floor(ticks / 300)` up to `cap = 8` once per resume marker; trains stay frozen while the room sleeps, keeping `freight` and `freightOrigin` intact; **zero salt lands during sleep**, and the first eligible live train after wake delivers once.

### 3. Sync kind & mixed-build impact

| State | Step | Kind | Authority | Saved |
| --- | --- | --- | --- | --- |
| Outward Saltpan salt yard (`Yard` + `YardClock` slot 4), `Town.salt: 'int'` (`Town[4].salt`), `Train.freightOrigin` across `cave` & joined `LINE2` | Step 2 | **Server** (replicated in `RAIL_REPLICATED`, checkpointed, conserved in `checkTrade`) | Server | Yes |
| Port Quay Offer 2 `Plot` row (`slot: 65`, `kind: 12 \| 13 \| 16`, `salt: 16`, `spare: true`, `base: 300`, `riders: 1`, `after: 'quay'`) | Step 2 | **Server** (`rail.buy { id: 65, kind }`, replicated, checkpointed) | Server | Yes |
| Spare Harbour Foghorn House pull (if `slot 65` picks `kind: 12`) | Step 2 | **One-off cosmetic event** `{ t: 'foghorn', id: 65 }` (existing `hosted-room.ts` `SIGNAL_HOUSES` relay, 3.2 m reach, 1.5 s cooldown) | Sender; server validates & rate-limits | No |
| Spare Quay Buoy-Alley (if `slot 65` picks `kind: 13`) | Step 3 | **Owner that changes hands** (reuses Part 13 Build 2's existing `quayAlley` on presence key `quayBall`, active on whichever slot built `kind: 13` — mutually exclusive by `spare: true`) | Current owner tab | No |
| Saltpan salt stack, Plot 2 salt crate pile & Part 14 progress board, Part 10 twin boards, 10 s walk-in shell, `[Placeholder: Quay Bell-Crane]` jib, pendulum fender-buoy & 3 ship's bells | Step 3 | **Local** over accepted rows (plus existing Owner `remotes` poses for remote buoy bumps & Part 10 friend topper rings) | Each tab | No |

- **Mixed builds:** Per [mixed-builds.md](../agents/mixed-builds.md), no compatibility shims. Step 1 and Step 3 carry zero bump; Step 2's `WORLD_NS` bump (v96) uses the live-deploy admission gate so connected v95 tabs stay in sync until server rollover and newly opened/reloaded tabs auto-reload onto v96 cleanly.

### 4. Where it stands, price & solo vs. two friends

- **Location:** `QUAY_HANGOUT_2 = (a = 42, b = -55, floor = 3.02)` (`quayHangoutAt(13, 0, 0)`), twin boards at `QUAY_BOARD_2 = (a = 38, b = -55)` (`±1.2 m` along `b`, `3.2 m` server reach), spare foghorn pull at `QUAY_FOGHORN_2 = (a = 40, b = -55, y = 4.02)`. Walk: **~22.2 m (~4.0 s)** from `yard-ramp` foot `(25, -37)`, **13.0 m (~2.3 s)** from Offer 1 boards. Clearances (verified in Step 3 via `npm run level-check`): **7.6 m** wall-to-wall from Offer 1 shell, **5.35 m** from Offer 1's Buoy-Alley curb, **4.2 m** from `quay-edges.ts` cinders, and **≥ 4.0 m** inside every edge of `leg4.ts`'s `33..63, -67..-37` reserve for both the Bell-Crane jib (`a = 45..53, b = -59..-51`) and a spare 14 m Buoy-Alley (`a = 45..59, b = -59.95..-55.05`).
- **Price:** `base: 300` → **300 Boogles** at the room's 50% tune (`+1 rider / minute` on Line 2's far queue, far end staying High Gorge).
- **Solo vs. two friends:**
  - *Solo:* Automatic Saltpan trains stack `16 salt` on Plot 2 while the player works elsewhere (before or after the White Wall joins); once staked, the player buys the unpicked Offer 1 building or `[Placeholder: Quay Bell-Crane]` for 300 Boogles and sprint-bumps/shoves the hanging buoy to ring all three ship's bells in a quick 10-second loop.
  - *Two friends:* Friends compare boards with Part 10's friend-coloured topper rings; once `[Placeholder: Quay Bell-Crane]` is built, two friends stand on opposite sides of the jib batting the heavy fender-buoy back and forth to whip it through all three bells at once (or one blasts the Foghorn House while the other rings the Bell-Crane!).
- **What this leaves for Part 16 (one line):** Canopy Town's freight-staked second plot (Gorge copper → Canopy Town, `town = 3, slot = 49`, `after: 'wall'`, world v97) added as one `TRADE.yards` row on Part 15's table-driven rule.

### 5. Risks & containment

- *Lap-join mid-trip salt load (`wall` completes while a `cave` train holds salt):* `lapRow` preserves `freightOrigin`, and `yardLive(yard, true)` automatically remaps destination `home: 3 -> 12` and `dir: +1 -> -1`; prove with a dedicated Step 2 unit test.
- *`cave` build-errand interference during the White Wall:* `outwardBlocksBuild(w)` checks every active leg/feeder across the network, so Saltpan salt pauses while Wall kit is moving and resumes whenever a Wall gate is shut or Wall completes.
- *Two Buoy-Alleys sharing one `quayAlley` singleton:* Impossible by `spare: true` (`validPlotKind` forbids buying `kind: 13` on both slots 64 and 65); Step 3 mounts `quayAlley` on whichever slot holds `kind: 13` and calls `enable(false)` on unmount.
- *`390 × 844`, Low Detail & Reduced Motion:* Growing board reuses Part 14's `fit()` clamped layout; `[Placeholder: Quay Bell-Crane]` uses the single-line `[Placeholder: Shove buoy]` chip, halves spray particles on Low Detail, and suppresses particles under Reduced Motion (keeping bell chimes and damped buoy swing).

---

## Done means

1. **Step 1 (Zero-bump table-driven refactor):** All 86 v95 stage ticks, 541 op labels/results, and golden hashes are **byte-for-byte unchanged**; unit tests prove both Part 11 invariants (no Causeway/Quay-garage kit delay; no starvation at a shut gate) through the shared table.
2. **Step 2 (Port Quay Plot 2 rules & v96):** Unit tests prove unattended `16 salt` delivery from Saltpan to Port Quay both before `wall` (on `cave`, `dir +1`, shut-gate and open-route) and after `wall` (on joined `LINE2`, `dir -1`, including a mid-trip load crossing the join tick), exact `checkTrade` conservation, RC-393 away/sleep cap with zero sleep deliveries, `slot 65` refusals/buy at 300 Boogles, `+1 rider / minute`, and `{ t: 'foghorn', id: 65 }` relay. `node dev/ship-check.ts`, `server/`, and `npm run test:net` green.
3. **Step 3 (View-only Port Quay Plot 2 & Bell-Crane):** `npm run level-check` green on `leg4`; one proof look each (`--rail-seed port-reached`, desktop & `390 × 844`) showing (a) Saltpan outward salt stack + Plot 2 salt pile (`Salt 8 / 16`), (b) staked Plot 2 twin boards with Part 10 bunting & topper for `kind: 16`, and (c) built `[Placeholder: Quay Bell-Crane]` with buoy swinging into a hanging ship's bell (chime logged, zero HUD score).

---

## Open questions

Each proceeds on its recommendation unless the owner says otherwise; nothing waits for a playtest, and none adds a new currency, score, fast travel, or story.

1. **Refactor Parts 11 & 12 into ONE table-driven outward-freight rule first (Step 1, zero bump, unchanged v95 goldens), then add Port Quay Plot 2 (Step 2, v96) and its view-only toy/boards (Step 3, zero bump)?**
   - **Recommended:** **Yes.** Locks both Part 11 invariants (never delay build kit; never starve at a shut gate) and the `cave` → `LINE2` lap-join flip into one tested table before v96, and makes Canopy Town (Part 16) a one-row addition.
   - Answer: ___
2. **Stake Port Quay Plot 2 (`town = 4, slot = 65`) at `16 salt` from automatic outward Saltpan freight (`TRADE.yards[4]`, `after: 'quay'`, continuing onto `LINE2` after `wall`) with NO player gift bin at Saltpan?**
   - **Recommended:** **Yes.** Matches `campaign-outline.md` ("Port Quay: Salt (Saltpan, on the cave line)") and Part 12's automatic-only High Gorge steel without inventing a new carryable resource or fifth `HaltYard`.
   - Answer: ___
3. **Pair Offer 1's unpicked building (`spare: true`, 300 Boogles) against `[Placeholder: Quay Bell-Crane]` (`PLOT_KIND.crane = 16`, timber harbour jib + swinging fender-buoy + 3 hanging ship's bells, Local physics, zero HUD score)?**
   - **Recommended:** **Yes.** Gives Port Quay a tall, instantly readable dockside silhouette and a fresh pendulum-slapstick verb (great solo or batted back-and-forth by two friends) with zero new presence keys or traversal exploits.
   - Answer: ___
4. **Site Port Quay Plot 2 at `QUAY_HANGOUT_2 = (a = 42, b = -55, floor = 3.02)` inside `leg4.ts`'s flat 30 × 30 m `town` reserve (boards at `a = 38, b = -55`, ~22.2 m / 4.0 s from `yard-ramp`, 13.0 m from Offer 1)?**
   - **Recommended:** **Yes.** Aligns cleanly with Offer 1, clears Offer 1's shell by 7.6 m and Buoy-Alley by 5.35 m, and keeps every collider/lane ≥ 4.0 m inside the reserve (proved by `npm run level-check` in Step 3).
   - Answer: ___

---

## Parked

- **Part 16 — Canopy Town freight-staked Plot 2 (v97):** Gorge copper → Canopy Town (`town = 3, slot = 49`, `after: 'wall'`) as one `TRADE.yards` row on Part 15's table-driven outward-freight rule.
- **Owner-synced `[Placeholder: Quay Bell-Crane]` pendulum:** Optional zero-bump follow-up promoting the 4-number buoy pendulum to `createOwnerSync` if playtests want identical remote swing arcs (mirroring Parts 13 & 14 Build 2).
- **`[Placeholder: Soapbox Garage]`:** Remains parked behind [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed).
- **Port Quay folk & named harbour resident:** Owner's character pass per [d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s).

---

## Design review (2026-11-28)

Run on this brief by its author after rereading from the top. Checked against [DESIGN.md](../../DESIGN.md), [owner-calls.md](../agents/owner-calls.md), [decisions-core-loop.md](../decisions-core-loop.md), [decisions-rewards.md](../decisions-rewards.md), [decisions-rail.md](../decisions-rail.md), [decisions-characters.md](../decisions-characters.md), [decisions-process.md](../decisions-process.md), [direction.md](../direction.md), [playtests.md](../playtests.md), [context.md#design-work-rules](../agents/context.md#design-work-rules), [campaign-outline.md](../plans/campaign-outline.md#towns-at-the-hubs), [lane-c-part9.md](lane-c-part9.md), [lane-c-part11.md](../plans/lane-c-part11.md), [lane-c-part12.md](lane-c-part12.md), `codex/lane-c-part12:docs/plans/lane-c-part12.md`, [lane-c-part13.md](lane-c-part13.md), [lane-c-part14.md](lane-c-part14.md), `src/sim/railway-{trade-layout,queries-trade,sys-trade,check-trade,sys-trains,components,lines,lap,route,yard-layout,world-lines}.ts`, `src/content/levels/leg4.ts`, `src/entities/route-greybox/quay-town-{plots,toys}.ts`, and research ([growing-towns](../research/growing-towns.md), [compounding-infrastructure](../research/compounding-infrastructure.md), [minigames-and-physics-minigames](../research/minigames-and-physics-minigames.md), [comedy-in-games](../research/comedy-in-games.md), [level-design](../research/level-design.md), [route-contract](../research/route-contract.md), [progression-flow-layout](../research/progression-flow-layout.md)).

### Calls table

| # | Call | Kind | Source or recommendation |
| --- | --- | --- | --- |
| 1 | Towns are where choice and hanging out live; every building adds something to do and the room picks what goes on a plot | Decided | [d-2026-11-27-course-change](../decisions-core-loop.md#d-2026-11-27-course-change) |
| 2 | Hub towns grow and receive neighbour freight (Port Quay: Saltpan salt, placeholder); later plots are staked by the town's own automatic train deliveries (no hand hauling) and bought from the one shared strongbox | Decided | [d-2026-11-12-hub-towns-grow-and-receive-freight](../decisions-rewards.md#d-2026-11-12-hub-towns-grow-and-receive-freight), [d-2026-11-25-recommendations-taken-pool](../decisions-rewards.md#d-2026-11-25-recommendations-taken-pool), [d-2026-11-12-town-economy-answered](../decisions-rewards.md#d-2026-11-12-town-economy-answered), [d-2026-11-11-boogles-the-five-open-questions-answered](../decisions-rewards.md#d-2026-11-11-boogles-the-five-open-questions-answered) |
| 3 | Every town building is walk-in, and two buildings stand at least 2.4 m apart wall to wall | Decided | [d-2026-11-10-every-building-can-be-walked-into](../decisions-core-loop.md#d-2026-11-10-every-building-can-be-walked-into), [town-layout.md](../plans/town-layout.md#what-stands-and-when) |
| 4 | Line 2's riders' far end stays High Gorge (fare 34); each completed house adds `+1 rider / minute` and doubles subsequent prices in that town (`houseOrder = 2`, 50% tune) | Decided | [d-2026-11-27-riders-far-end-stays-high-gorge](../decisions-rail.md#d-2026-11-27-riders-far-end-stays-high-gorge), [d-2026-11-16-small-town-calls-one-rider](../decisions-rewards.md#d-2026-11-16-small-town-calls-one-rider), [d-2026-11-11-boogles-prices-are-stand-ins-to](../decisions-rewards.md#d-2026-11-11-boogles-prices-are-stand-ins-to) |
| 5 | Trains stay frozen through a room's sleep (RC-393, town economy R2): away credit tops up yard stock up to `cap` once per resume marker, and zero freight lands during sleep | Decided | [d-2026-11-10-open-calls-answered-riders-and-boogles](../decisions-rewards.md#d-2026-11-10-open-calls-answered-riders-and-boogles), [d-2026-11-16-batch2-b5-b8-without-call-rules](../decisions-rail.md#d-2026-11-16-batch2-b5-b8-without-call-rules), [DESIGN.md](../../DESIGN.md) principle 9 |
| 6 | Physics toys are optional fun with no score/reward economy; independent review applies to sim/server/world-bump steps while view-only passes ship on one proof look; soapbox stays removed; all new names/copy are `[placeholder]` and none of The Boogler's copy is touched | Decided | [DESIGN.md](../../DESIGN.md) principles 2 & 3, [d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews), [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed), [d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s) |
| 7 | Build Port Quay's freight-staked second plot (`town = 4, slot = 65`, world v96 after Part 12's v95) staked by `16 salt` from automatic outward Saltpan freight (`TRADE.yards[4]`, `after: 'quay'`, `Town.salt: 'int'`, no Saltpan gift bin), preceded by a zero-bump refactor (Step 1) unifying Parts 11 & 12 into one table-driven outward-freight rule | New | Recommend yes (open questions 1 & 2); serves returning rooms, retires hand-written outward-freight special cases, and keeps automatic freight with zero hauling |
| 8 | Make Port Quay Plot 2 a `spare: true` slot (`base: 300` → 300 Boogles at 50% tune, requiring Offer 1 bought first) pairing the unpicked Offer 1 building (`Harbour Foghorn House` or `Quay Buoy-Alley`) against `[Placeholder: Quay Bell-Crane]` (`PLOT_KIND.crane = 16`) | New | Recommend yes (open question 3); reuses `spare: true` from Home Offer 3 and Parts 11–12 and adds a fresh pendulum-buoy maritime verb with zero score or reward economy |
| 9 | Carry Saltpan → Port Quay outward freight through the White Wall lap join (`yardLive`: `cave stop 2 -> 3, dir +1` maps to `LINE2 stop 13 -> 12, dir -1` across `lapSlots`) so closing the ring never stalls Port Quay's stake | New | Recommend yes (open question 1); preserves seamless freight conservation across `lapRow` and on the joined ring |
| 10 | Site Port Quay Plot 2 at `QUAY_HANGOUT_2 = (a = 42, b = -55, floor = 3.02)` inside `leg4.ts`'s flat 30 × 30 m `town` reserve (`QUAY_BOARD_2 = (38, -55)`, `±1.2 m`, `3.2 m` reach, ~22.2 m / 4.0 s from `yard-ramp`, 13.0 m from Offer 1) | Default | Recommend yes (open question 4); 7.6 m wall-to-wall from Offer 1 shell, 5.35 m from Offer 1 Buoy-Alley, ≥ 4.0 m inside every reserve edge; exact clearances proved by `npm run level-check` in Step 3 |
| 11 | Show Plot 2's pre-staked progress with a pale-white salt `town.plot-crate` pile, corner stakes visible from `0..15 / 16`, and Part 14's unified `[Placeholder: DELIVERIES OPEN PLOT]` / `[Placeholder: Salt <have> / 16]` board, switching to Part 10's twin-board bunting once staked | Default | Reuses Part 10, 11, and 14's exact delivery-staking visual language (DESIGN 7 & 11) |
| 12 | `[Placeholder: Quay Bell-Crane]` uses a walk-in wharf shed (`5.4 × 4.4 m`, `flat: true`) with an exterior timber jib (`a = 45..53, b = -59..-51`), Local pendulum fender-buoy reacting to `me.body` sprint-bumps, `[Placeholder: Shove buoy]`, and visible `remotes` poses, and 3 hanging ship's bells (3-pitch `bell` chimes + 3-bell `chordSound` + spray puffs, halved on Low Detail, audio-only particles under Reduced Motion, zero HUD score, zero traversal boost) | Default | Zero new presence keys or server toy rules; cheap to tune after playtest or promote to `createOwnerSync` later |

**Counts:** **6 Decided, 3 Default, 3 New.** **Widenings:** **None** (no recorded rule is widened or narrowed).

### Findings

1. **Port-from-Place / reuse fit check (owner call "Port from Place only what still fits"):**
   - **Existing `TRADE.yards`, `Train.freightOrigin`, `yardAtStop`, `joinedCaveStop` / `lapSlots`, `validPlotKind` (`spare: true`), `SIGNAL_HOUSES`, `outerTownBoards`, `createHangoutBuilding(..., { flat: true })`, `quayAlley`, and Part 14's growing-plot board:** All live production systems; zero Place ports or duplicate helpers introduced. Retired `?proto=soapbox` remains parked.
2. **Level design & Route Contract check (`level-design.md`, `route-contract.md`, `progression-flow-layout.md`):**
   - *Flow & walk-seconds (`5.6 m/s`):* From `yard-ramp` foot `(25, -37)` to Offer 1 boards `(38, -42)` is **13.9 m (~2.5 s)**, and onward along the flat `3.02 m` reserve to Plot 2 boards `(38, -55)` is **13.0 m (~2.3 s)** (**22.2 m / ~4.0 s** direct from `yard-ramp`). Well inside the 10–20 s activity-cadence guide.
   - *Sightlines & what could not be seen:* **Stills via `npm run look` were not captured in this brief** (docs-only design pass); flagged as required proof in Done means 3. By coordinate check against `leg4.ts`, Plot 2 sits in a clean row with Offer 1 facing `yard-ramp`, and the Bell-Crane jib rises above the flat apron as a clear medium-scale landmark without blocking the Roundhouse, freight platforms, or White Wall entry.
   - *Route contract (Rules 1–3):* Plot 2 opens only after `legDone(w, 4)` (`cave` complete); `[Placeholder: Quay Bell-Crane]` grants zero vertical lift or traversal unlock; nobody can be stranded on the flat `3.02 m` apron.
   - *Unproved clearance (build prerequisite):* Exact clearances of Plot 2's shell, twin boards, Bell-Crane jib + 3 bell posts, and spare 14 m Buoy-Alley against `quay-edges.ts` cinders, Offer 1, and `port-isle` beach edges must be proved by `dev/level/route-leg4.ts` and `npm run level-check` in Step 3.
3. **First meeting, solo vs. co-op, late arrival:**
   - *First meeting:* Walking down `yard-ramp` onto the apron after `cave` opens, a returning player sees Offer 1 and, 13 m along the quay, Plot 2's pale-white salt crate pile with Part 14's progress bar (`Salt 8 / 16`) — telegraphing Saltpan freight in one glance (DESIGN 7 & 11).
   - *Solo:* Automatic Saltpan freight stakes Plot 2 with zero hauling (before or after the White Wall joins); all three possible Plot 2 hangouts work solo.
   - *Co-op & late joiner:* Friends compare picks via Part 10's topper rings; server-atomic `rail.buy` settles races; late joiners read `Town[4].salt` and `Plot` slot 65 directly; two friends can bat the Bell-Crane fender-buoy back and forth via `remotes` poses (or share the spare Buoy-Alley via `quayAlley`).
4. **Research alignment:** Follows [growing-towns](../research/growing-towns.md) (delivered neighbour cargo visibly opens the next authored plot), [compounding-infrastructure](../research/compounding-infrastructure.md) (Saltpan → Port Quay repays the cave line), [minigames-and-physics-minigames](../research/minigames-and-physics-minigames.md) recs 1–2, 4, 6, 8 (toy first, instant read, funny misses, fun to spectate from the ramp, zero score HUD), and [comedy-in-games](../research/comedy-in-games.md) (clean shove/bump + wild clanging pendulum). No research recommendation contradicted.

### Suspect or placeholder lines

- None of The Boogler's copy is touched; no characters are named.
- New placeholder names and board/prompt strings for the owner: `salt` (good name), `Quay Bell-Crane`, `[Placeholder: Salt <have> / 16]`, `[Placeholder: Shove buoy]`, and Plot 2's short toy-verb subtitle (`[Placeholder: Swing buoy into bells]`).

*(Note: Per task scope — docs-only brief in `docs/brainstorms/lane-c-part15.md` — Calls 7 to 12 are ready to be logged in `docs/agent-calls.md` when the builder/orchestrator picks up Part 15.)*
