> **Status: proposed (2026-11-28).** Light one-pass brainstorm (one agent, three lenses: Play Designer, Systems Architect, Creative Director) and author design review for Lane C Part 17, following Parts 1–4 on Home ([lane-c](../plans/lane-c.md)), Parts 5–15 across the five hub towns, and Part 16 ([lane-c-part16](lane-c-part16.md): Build A Home polish on `main` `#2856` / `a00990038`; Build B Canopy Town's copper-staked second plot building on `codex/lane-c-part16b`) for [course-change](../plans/course-change.md#lane-c-towns-are-the-hangout). Baseline: `origin/main` `5c7ce9090` (world v96; `npm run inflight`: `ship/matias-franco-eedca36` unit weights and `ship/matias-franco-1ef1148` Port Quay Part 15 views — zero overlap with Home's court files). Every building name, board word, and prompt below is `[placeholder]` for the owner ([d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s)); none of The Boogler's copy is touched.

# Lane C Part 17: Home Court Invitation & Closing the Lane

## Pitch

After Part 16 Build B (`codex/lane-c-part16b`), all five hub towns have two or more plots and playable toys, and every single toy on Home's Round is **already shared between friends** (`ball` and `frisbee` over `createOwnerSync`, `mush` over room relay, Horn Pavilion pads and Caddy/Dunk targets reacting to `remotes`, `ball`, and `disc`). A direct code audit of Home's town from a guest's first two minutes (`HALL_PAD` and `HALL`, once Line 1 connects) finds **one real, small gap**: the **Beach Ball & Cowbell Court** (`src/entities/town/court.ts`) is the **only** shared co-op toy at Home that requires zero purchases or freight — yet it sits `33.6 m` (`6.0 s`) from the Station Hall in a `0.8 m` sunken green bowl (`TOWN_GROUND.green.drop`) behind The Boogler's `5 × 5 m` sheeted statue, with low `1.1 m` goalposts and a `0.8 m` return lever that vanish below eye level on a `390 × 844` phone screen.

**Part 17 recommends one tiny, view-only Home pass — and then closing the Lane C backlog row after Part 16 Build B lands** until the owner has watched a fresh guest play:

1. **Home Cowbell Court visual invitation (Build 1 — 100% Local, view-only, zero `WORLD_NS` bump, zero new presence keys, no independent review):** Raise slim `3.4 m` coral/teal pennant poles (`#e15b53` / `#369f91`, `colliders: []`, never `GOLD_ROPE`) on both Cowbell Court goals (`town.ball-court`) so the flags clear the `0.8 m` bowl and peek cleanly south of the statue from the Station Hall; add a friend-coloured finial ring on Goal A that lights whenever a remote friend holds the ball (`remoteHoldsBall()`) or stands within `10 m` of the court (wordless *"your friend is playing ball over here!"* beckon, matching `town-ready-cue.ts`); and crown the `0.8 m` ball-return lever (`town.ball-lever`) with a painted miniature beach ball (`~1.35 m` tall) so "Bring the ball back" reads at a glance.
2. **Close Lane C after Part 16 Build B + this pass** (or directly after Build B if the owner prefers zero extra Home work before a playtest). Do **not** promote outer-town local toys (`Quay Bell-Crane`, `Canopy Teeter-Log`) to `createOwnerSync` now: neither helps a guest's first two minutes, both require a new presence key + independent review + two-tab proof, and neither has a playtest asking for it.

**Principles served:** Core loop ("choice and hanging out live in the towns"), **2. Physics toys are optional fun**, **3. Side activities are never required**, **7. Telegraph everything**, **8. Enjoyable alone and together** (drop-in guest first), **10. Slapstick over precision**, **11. Show, don't tell**, and **Pick how each feature shares state** (Local over existing Owner `ball` and `remotes`). **Principles bent:** None.

## Gut question

When a first-time guest finishes reading Home's station board and turns into the Round — with no plots bought yet — do they immediately spot the festive ball court across the green (and see when a friend is already playing there) without any sign competing with the works board?

---

## Audit: what a fresh guest finds in Home's town today

Verified against `origin/main` (`5c7ce9090`). A guest in a fresh room (Line 1 unbuilt) lands on `CAMP_PAD` (`src/place/works-landing.ts:12`, local `(-13, -163)`), ~430 m (~77 s walk) from town until the first bridge lands. A guest joining any room past Line 1 lands on `HALL_PAD` (`works-landing.ts:16`, local `(-97, 14)`, `yaw = -0.74`), facing `HALL_BOARD` (`10.7 m / 1.9 s` ahead, `0°` off look) and `HALL` (`7.5 m / 1.3 s`, `24°` off look). Distances below use `5.6 m/s` walk speed (`src/place/town-plan.ts`, `src/place/home-station.ts`).

| Thing in Home's town | Walk from `HALL_PAD` / `HALL` | Visible from landing or Station Hall? | Needs anything bought first? | Shared between friends or local? | Reads at `390 × 844`? | Verified files |
| --- | --- | --- | --- | --- | --- | --- |
| **Beach ball & Cowbell Court** (2 goals + return lever) | 26.2 m (4.7 s) / 33.6 m (6.0 s) | **No from `HALL_PAD` (`160°` behind); poor from Hall:** sits at `slotPoint(220, 8)` in a `0.8 m` bowl behind the `5 × 5 m` statue; goals are `1.1 m` tall (`0.3 m` over kerb), lever `0.8 m` | **No** (live from minute 0; only free co-op toy on Home) | **Shared (Owner)** via `ballOwner` (`createOwnerSync`, key `b`); goal bell, confetti, bunting, `cheerAround`, return puff are Local over shared ball | **Weak from Hall** (hidden in bowl); **Yes** up close (`Grab` / `Throw` / `Bring the ball back`) | `src/entities/town/court.ts`, `src/entities/ball/state.ts`, `src/prefab/builders/town-court.ts:149-192`, `src/place/town-plan.ts:64-75` |
| **Town-entry Ready-Plot Pennant Post** | 4.5 m (0.8 s) / 11.9 m (2.1 s) | **No from `HALL_PAD` (`147°` behind); yes from Hall ONLY when an affordable choice plot waits** (`root.visible = false` otherwise) | No, but needs a staked, affordable choice plot (`8 wood` + `150 Boogles`) | **Local** over Server `Plot`/`Till` + Owner `remotes` (lights friend finial ring at `≤ 2.2 m`) | **Yes** when visible (`[Placeholder: Plot ready!]`) | `src/entities/town/town-ready-cue.ts`, `src/entities/town/plots.ts:90-96` |
| **Choice Plot 1 (`plot3`: `[Placeholder: Seed Shed]` / `[Placeholder: Horn Pavilion]`)** | 21.3 m (3.8 s) / 24.7 m (4.4 s) | **No from `HALL_PAD` (`133°` behind); yes leaving Hall south-west.** Stakes, progress bar & walk-up preview live since Part 16A (`a00990038`) | **Preview: no.** **Toy: yes** (`8 wood` + `150 Boogles`, 10 s build) | **Buy: Server.** **Seed Shed:** shared one-off `{ t: 'mush' }` relay, then Local bounce. **Horn Pavilion:** Local pads reacting to `me`, `remotes`, `ball`, `disc`. **Inside:** Local model railway (`model-railway.ts`) | **Yes** (clamped `paintBoard`, single-line chip) | `src/entities/town/plots.ts`, `src/entities/town/hangout.ts`, `src/adapters/mushrooms.ts`, `src/entities/town/model-railway.ts` |
| **Plot 2 (`plot2`: Loader Yard)** | 29.4 m (5.2 s) / 35.4 m (6.3 s) | **No from `HALL_PAD` (`164°` behind);** across south ring road | **Yes** (`24 wood` + `400 Boogles`; fixed Works building, no toy) | **Server** (`Plot` slot 1) | **Yes** (`paintBoard`) | `src/entities/town/plots.ts:115-134`, `src/sim/railway-trade-layout.ts:129` |
| **Choice Plots 3 & 4 (`plot1`: spare / `[Placeholder: Frisbee Boathouse]`; `plot4`: `[Placeholder: Caddy Shed]` / `[Placeholder: Dunk Bakery]`)** | Plot 3: 39.0 m (7.0 s) / 46.3 m (8.3 s); Plot 4: 33.7 m (6.0 s) / 39.8 m (7.1 s) | **No from `HALL_PAD` (`164°` / `117°` behind);** across the green | **Preview: no** (when next-in-line). **Toys: yes** (`40 wood, 16 stone`, `1,600 Boogles`; `56 wood, 24 stone`, `3,200 Boogles`) | **Frisbee:** **Shared (Owner)** (`createOwnerSync`, key `frisbee`). **Caddy & Dunk:** Local celebrations over shared `ball`/`disc`; Dunk splash-hop moves own `me.body` (seen via Owner pose) | **Yes** (`paintBoard`, standard chips) | `src/entities/town/boathouse.ts`, `src/entities/frisbee/state.ts`, `src/entities/town/ball-targets.ts` |
| **Fine Prices (Free Shop)** | 38.9 m (6.9 s) / 45.4 m (8.1 s) | **No from `HALL_PAD` (`173°` behind);** south ring, opens after Line 1 (`env.has('path')`) | **No** (all items `$0` free) | **Personal Local** (`wardrobe`; worn hats/outfits visible to friends via Owner avatar) | **Yes** (`Try on` / `Take it` / `Wear it`) | `src/entities/town/shop.ts`, `src/entities/town/view.ts:106,122-130` |
| **Museum, Pip's House, Gate Cottage & Residents** | Pip: 23.5 m (4.2 s) / 26.1 m (4.7 s); Museum: 35.9 m (6.4 s) / 40.0 m (7.1 s); Gate: 41.9 m (7.5 s) / 48.9 m (8.7 s) | **Pip's house (`77°` right)** & **Museum (`94°` right)** sit right of `HALL_PAD`; Pip & Gate stand at arrival, Museum opens on `path` | **No** (watch/talk only; no co-op toy) | **Local** over Server `laidStretches` / `townFacts`; resident memory is Personal Local (`memory.ts`) | **Yes** (cutaway rooms, Talk cards) | `src/entities/town/museum.ts`, `house.ts`, `residents.ts`, `view.ts:102-115` |
| **Curio Shelf & Finders' Bay** | Bay: 11.7 m (2.1 s) / 10.5 m (1.9 s); Shelf: 17.3 m (3.1 s) / 16.7 m (3.0 s) | **Yes (`86°–97°` right of `HALL_PAD`)** beside the Hall's south end | **No** (display-only personal finds showcase) | **Personal Local** | **Yes** (no interact prompts) | `src/entities/town/curio-shelf.ts` |

**Audit takeaway:** Every toy on Home is **already shared** between friends, and only **one** toy — the Beach Ball & Cowbell Court — works immediately with zero freight or Boogles. It is also the one thing on the green that currently hides below eye level (`1.1 m` goals in a `0.8 m` bowl, behind the statue from the Hall).

---

## Candidates weighed (ranked)

| Rank | Candidate | Verdict | Why |
| --- | --- | --- | --- |
| **1** | **Home Cowbell Court visual invitation** (`3.4 m` coral/teal pennant poles on both goals, friend-playing finial ring on Goal A, painted beach-ball topper on `town.ball-lever`) | **Recommended (Build 1 — final small pass)** | Fixes the single minute-1/minute-2 hangout visibility gap at Home without moving the court or adding a competing sign; **100% Local, view-only, zero `WORLD_NS` bump, zero new presence keys, no independent review**. Never competes with `works-board.ts` or `first contribution`. |
| **2** | **Close Lane C backlog row after Part 16 Build B (+ Build 1 above)** | **Recommended** | All 5 hub towns have ≥ 2 plots and playable toys, all Home toys are shared, and checkpoint item 3 is long met. What remains is an unled fresh-guest playtest (`first-contribution-check.md` still has n = 2 pre-landing-fix sessions) and the owner's copy pass. |
| **3** | **Promote `Quay Bell-Crane` or `Canopy Teeter-Log` to `createOwnerSync`** (presence keys `quayCrane` / `canopySeesaw`) | **Parked** | Both are late-game outer-town Plot 2 toys (`after: 'quay'` / `after: 'wall'`, 45–90 min in; Canopy isn't on `main` yet), do zero for a fresh guest's first two minutes, and each adds a new presence key requiring an independent review + two-tab proof. |

---

## Best suggestions (ranked)

1. **`[Creative]` + `[Play]` Raise slim `3.4 m` coral/teal pennant poles (`#e15b53` / `#369f91`, `colliders: []`) on both Cowbell Court goals (`town.ball-court`).** *Why:* Goal A (`(-117.9, 28.1)`) stands ~8.5 m south of the Hall→Statue line, so it isn't blocked horizontally — it is only hidden vertically by the `0.8 m` sunken bowl (`1.1 m` crossbar = `0.3 m` over kerb). Matching the `3.25 m` choice-board bunting height lets the court's flags peek clearly across the green from the Hall without moving the court or reworking the Round ([owner-calls.md#spatial-town](../agents/owner-calls.md#spatial-town)).
2. **`[Play]` + `[Creative]` Add a friend-coloured finial ring on Goal A (`court.ts`) that lights when a remote friend holds the ball (`remoteHoldsBall()`) or stands within `10 m` of `TOWN_COURT.centre`.** *Why:* Reuses the exact wordless co-op beacon grammar from `choice-plot-cues.ts` and `town-ready-cue.ts` (*"your friend is playing ball over there!"*), over existing Owner `ball` and `remotes` presence with zero new wire fields.
3. **`[Creative]` Crown the `0.8 m` ball-return lever (`town.ball-lever`) with a painted miniature striped beach ball (`~1.35 m` total height).** *Why:* When the ball rolls off the green, a first-time guest can spot the return lever across the bowl at `390 × 844` without hunting for a tiny wooden box (`DESIGN.md 11`).
4. **`[Systems]` + `[Play]` Close the Lane C backlog row after Part 16 Build B and this view-only pass land, with explicit reopen triggers.** *Why:* Stops inventing Part 18+ outer-town work ahead of a single fresh-guest playtest of Home's Round, freeing P1 slots for fresh-session measurement and world-look / greybox work.

### Real tensions resolved

- **Court invitation vs. "A well-designed town, not a view from spawn" (`owner-calls.md#spatial-town`):** `[Play]` asked whether to move the ball court to the Hall side of the green or add a second pointer post beside `town-ready-cue.ts`. `[Creative]` and `[Systems]` flagged that moving the court reworks the Round for a spawn sightline and a second post at the kerb clutters the green entrance. **Resolved:** Keep `TOWN_COURT` and `HALL_PAD` untouched; dress the court's own goals (`3.4 m` pennant poles + friend finial ring) and return lever (`1.35 m` ball topper) so the court speaks for itself across the green.
- **Home invitation vs. `first contribution` & `works-board.ts`:** `[Play]` confirmed town toys never count toward `first contribution` (`lane-c-part8.md` Call 2, DESIGN 2 & 3) and must not steal focus from `HALL_BOARD` on touchdown (`HALL_PAD` still faces `HALL_BOARD` at `0°`). **Resolved:** Keep the court behind `HALL_PAD`'s initial look (`160°`) and strictly off `GOLD_ROPE` / `works-board.ts`, so a guest reads the works first and spots the court when they turn into town.

---

## Shape

### 1. Build split & review tier

| Build | Scope & files touched | `WORLD_NS` bump? | Independent review? | Proof |
| --- | --- | --- | --- | --- |
| **Build 1 — Home Cowbell Court invitation (Recommended)** | `src/prefab/builders/town-court.ts` (`3.4 m` coral/teal pennant poles + Goal A `friend-ring` on `town.ball-court`; painted miniature beach-ball topper on `town.ball-lever`, `colliders: []`), `src/entities/town/court.ts` (pennant sway guarded by `!reducedMotion`; Goal A `friend-ring` driven by `remotes` + `remoteHoldsBall()` / `≤ 10 m` court proximity), new `test/home-court-invitation.test.ts`, 1-line note in `docs/game-design/place.md`. Zero `src/sim/`, `src/world/`, `src/net/`, `server/`, or new presence keys. | **None** | **No** (100% Local, view-only; ships on one proof look per [d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews)) | Pure unit test + one proof look each (desktop & `390 × 844`): (a) from Hall doorway looking across the green showing the coral/teal goal pennants clear of the bowl south of the statue, (b) close-up of the ball-lever topper & Goal A friend ring lit with a remote friend on court. |
| **Parked (not built now) — Outer-town Owner-synced toys** | `Quay Bell-Crane` (`src/entities/route-greybox/quay-town-toys.ts` + new `quay-crane-sync.ts`, presence key `quayCrane`) or `Canopy Teeter-Log` (`src/entities/route-greybox/canopy-town-toys.ts` + new `canopy-seesaw-sync.ts`, presence key `canopySeesaw`). Zero `server/` or `WORLD_NS` edits. | **None** | **Yes** (adds a new client presence key; needs one independent review + two-tab proof) | Deferred until a co-op playtest at Port Quay or Canopy Town asks for synced crane/seesaw motion. |

### 2. Sync kind summary

| State | Kind | Authority | Saved |
| --- | --- | --- | --- |
| Cowbell Court `3.4 m` goal pennant poles, sway animation, Goal A friend-playing finial ring, and `town.ball-lever` miniature beach-ball topper | **Local** (over existing Owner `ball` presence key `b` and Owner `remotes` avatar poses) | Each tab | No |

### 3. Player-facing spec (`390 × 844`, Low Detail, Reduced Motion)

- **Goal pennants (`town.ball-court`):** One slim timber pole (`3.4 m` tall, `colliders: []`) on each goal's outer post carrying two alternating coral/teal (`#e15b53` / `#369f91`) triangular pennants (`0.65 m` wide), swaying gently (`0.09 * Math.sin(now * 0.004)`). **Reduced Motion:** pennants hang still (`rot = 0`). **Low Detail:** identical (4–6 simple meshes, zero particles). **`390 × 844`:** clears the `0.8 m` bowl by `2.6 m`, readable across the `33.6 m` walk from Hall.
- **Friend-playing finial ring (`court.ts`):** A `TorusGeometry(0.22, 0.055)` ring (`name: 'friend-ring'`) atop Goal A's pole (`y = 3.55 m`, hidden by default). Lights in `COLORS[friend.colorIdx]` whenever any entered remote friend is within `10 m` horizontally of `TOWN_COURT.centre` (or when `remoteHoldsBall()` is true and a remote peer is within `28 m` of `TOWN_CENTRE`). **Reduced Motion / Low Detail:** static colour ring, zero particles.
- **Ball-return lever topper (`town.ball-lever`):** Raises a `0.55 m` timber finial post (`~1.35 m` total height, `colliders: []`) behind the lever arm topped with a `0.18 m`-radius striped beach-ball emblem so the return lever reads immediately at `390 × 844`.

### 4. Solo vs. two friends

- **Solo:** Stepping out of the Station Hall onto the Round, a solo guest spots the coral/teal court pennants south of the statue and the striped ball-lever topper on the green — inviting a quick kick or goal-confetti pop with zero purchases required.
- **Two friends:** When Friend A grabs the ball or walks onto the court, Goal A's finial ring lights in Friend A's colour — drawing Friend B straight from the Hall to the shared Owner-synced ball (`b`) for instant two-player play.

### 5. Lane C exit call: close the row, and what reopens it

**Honest verdict:** **Close the Lane C backlog row after Part 16 Build B (`codex/lane-c-part16b`) and this tiny Build 1 pass land** (or directly after Build B if the owner prefers zero extra Home polish first). Every hub town has two or more room-picked plots and toys, every Home toy is shared, and the checkpoint's remaining unknown is fresh-guest telemetry (`first-contribution-check.md`), not more town content.

**What reopens Lane C:**
1. An unled fresh-guest playtest shows guests still missing Home's court/plots or asking for a specific town activity.
2. The owner's copy & naming pass replacing `[placeholder]` building names, good names, board lines, and toy subtitles across the five towns.
3. A co-op playtest at Port Quay or Canopy Town asking to sync `Quay Bell-Crane` or `Canopy Teeter-Log` over `createOwnerSync`.
4. An explicit owner call to build `[Placeholder: Soapbox Garage]` (reversing [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed)) or post-game plots (`Home plot5–plot8`).

### 6. Risks & containment

- *Goal poles blocking camera or players on the green:* Keep `colliders: []` (visual-only poles on the existing goalposts; no new physics shapes).
- *Visual noise with `town-ready-cue.ts` or `works-board.ts`:* Never touch `works-board.ts`, never use `GOLD_ROPE` (`d-2026-11-16-gold-outline-not-physical`), and keep the court's pennants on the court itself rather than adding a second kerb post.

---

## Done means

1. **Home arrival sightline (`--rail-seed t3-done` or `house-ready`, desktop & `390 × 844`):** Still from Home's Station Hall doorway looking across the Round shows the coral/teal Cowbell Court pennant poles clearing the green bowl south of The Boogler's statue without overlapping the works board.
2. **Court close-up & friend ring (`--eval` with a remote peer on the court / holding ball, plus `reducedMotion` check):** Still shows the painted miniature beach-ball topper on `town.ball-lever` and Goal A's `friend-ring` lit in the friend's colour; `reducedMotion` holds pennant rotation at `0`.
3. **Checks:** `test/home-court-invitation.test.ts` + `node dev/ship-check.ts` green; zero `src/sim/`, `src/world/`, `src/net/`, `server/`, or `WORLD_NS` diff.

---

## Open questions

Each proceeds on its recommendation unless the owner says otherwise; nothing waits for a playtest, and none adds a new currency, score, fast travel, or story.

1. **Ship Build 1 (Home Cowbell Court visual invitation: `3.4 m` coral/teal goal pennants, Goal A friend-playing finial ring, painted beach-ball topper on `town.ball-lever`) as a single view-only, zero-bump pass?**
   - **Recommended:** **Yes.** Fixes the one minute-1/minute-2 hangout visibility gap at Home with zero sim/wire/review overhead.
   - Answer: ___
2. **Leave `Quay Bell-Crane` and `Canopy Teeter-Log` Local (parked) rather than adding new presence keys now?**
   - **Recommended:** **Yes.** Both sit 45–90 minutes out and add presence-sync + independent review cost with zero benefit to a guest's first two minutes; all Home toys are already shared.
   - Answer: ___
3. **Close the Lane C backlog row once Part 16 Build B (`codex/lane-c-part16b`) and Build 1 above land, reopening only on fresh-guest playtest findings, the owner's copy pass, or an explicit owner call?**
   - **Recommended:** **Yes.** All five hubs have two or more plots and toys, checkpoint item 3 is met, and further Lane C work without watching a fresh guest would build ahead of evidence.
   - Answer: ___

---

## Parked

- **Owner-synced `[Placeholder: Quay Bell-Crane]` & `[Placeholder: Canopy Teeter-Log]`:** Optional zero-bump `createOwnerSync` passes (`quayCrane` / `canopySeesaw`, each requiring independent review + two-tab proof) if a co-op playtest at Port Quay or Canopy Town asks for it.
- **Owner copy & naming pass across all five towns:** Replace all `[placeholder]` building names, good names, board labels, and toy subtitles (`d-2026-11-11-the-story-and-characters-are-the-owner-s`).
- **`[Placeholder: Soapbox Garage]` & Home `plot5–plot8`:** Parked per [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed) and [lane-c-next](lane-c-next.md).

---

## Design review (2026-11-28)

Run on this brief by its author after rereading from the top. Checked against [DESIGN.md](../../DESIGN.md), [owner-calls.md](../agents/owner-calls.md), [decisions-core-loop.md](../decisions-core-loop.md), [decisions-rewards.md](../decisions-rewards.md), [decisions-process.md](../decisions-process.md), [decisions-look.md](../decisions-look.md), [decisions-characters.md](../decisions-characters.md), [direction.md](../direction.md), [backlog.md](../backlog.md), [playtests.md](../playtests.md), [context.md#design-work-rules](../agents/context.md#design-work-rules), [course-change.md](../plans/course-change.md), [start-flow.md](start-flow.md), [first-contribution-check.md](../reports/first-contribution-check.md), [lane-c-part16.md](lane-c-part16.md), [lane-c-part14.md](lane-c-part14.md), [lane-c-part8.md](lane-c-part8.md), [lane-c-next.md](lane-c-next.md), `src/entities/town/{court,plots,town-ready-cue,hangout,ball-targets,boathouse,shop,museum,house,residents,curio-shelf,model-railway,view}.ts`, `src/entities/ball/state.ts`, `src/entities/frisbee/state.ts`, `src/adapters/mushrooms.ts`, `src/place/{town-plan,home-station,layout,works-landing}.ts`, `src/prefab/builders/town-court.ts`, and research ([level-design](../research/level-design.md), [route-contract](../research/route-contract.md), [progression-flow-layout](../research/progression-flow-layout.md), [growing-towns](../research/growing-towns.md), [minigames-and-physics-minigames](../research/minigames-and-physics-minigames.md), [town-interiors](../research/town-interiors.md)).

### Calls table

| # | Call | Kind | Source or recommendation |
| --- | --- | --- | --- |
| 1 | Drop-in guests come first ("a guest helps in two minutes"); choice and hanging out live in towns; nothing waits for a playtest | Decided | [d-2026-11-27-course-change](../decisions-core-loop.md#d-2026-11-27-course-change), [d-2026-11-09-nothing-waits-for-a-playtest](../decisions-process.md#d-2026-11-09-nothing-waits-for-a-playtest), [DESIGN.md](../../DESIGN.md) principle 8 |
| 2 | Physics toys are optional fun with no score, currency, or `first contribution` credit | Decided | [DESIGN.md](../../DESIGN.md) principles 2 & 3, [first-contribution-check.md](../reports/first-contribution-check.md), [lane-c-part8.md](lane-c-part8.md) |
| 3 | Judge town space by how it works spatially, not by reworking a layout for a view from spawn; prefer world signs/objects over hovering text; `GOLD_ROPE` is reserved for dashed outlines | Decided | [owner-calls.md#spatial-town](../agents/owner-calls.md#spatial-town), [owner-calls.md#world-signs](../agents/owner-calls.md#world-signs), [d-2026-11-16-gold-outline-not-physical](../decisions-look.md#d-2026-11-16-gold-outline-not-physical) |
| 4 | Independent review is required only for what can desync players or lose saves (sim, server, world bump, or new presence keys); view-only passes ship on one proof look | Decided | [d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews), [DESIGN.md](../../DESIGN.md) state-sharing table |
| 5 | All new names/copy stay `[placeholder]`; none of The Boogler's copy is touched; soapbox stays removed | Decided | [d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s), [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed) |
| 6 | Add the Home Cowbell Court visual invitation (`3.4 m` coral/teal pennant poles on both goals, Goal A friend-playing finial ring within `10 m` / `remoteHoldsBall()`, painted miniature beach-ball topper at `~1.35 m` on `town.ball-lever`, `colliders: []`, `reducedMotion` static) | Default | Recommend yes (open question 1); purely visual, zero sim/wire/collider changes, cheap to tune or remove after a playtest |
| 7 | Keep `Quay Bell-Crane` and `Canopy Teeter-Log` Local (parked) rather than adding new presence keys now | Default | Recommend yes (open question 2); avoids presence-sync + independent review overhead on late-game outer-town toys that do not help a guest's first two minutes |
| 8 | Close the Lane C backlog row after Part 16 Build B (`codex/lane-c-part16b`) and Build 1 above land, reopening only on fresh-guest playtest findings, the owner's copy pass, or an explicit owner call | New | Recommend yes (open question 3); all five hub towns have ≥ 2 plots and toys, checkpoint item 3 is met, and continuing without a fresh-guest playtest would build ahead of evidence |

**Counts:** **5 Decided, 2 Default, 1 New.** **Widenings:** **None** (no recorded rule is widened or narrowed).

### Findings

1. **Port-from-Place / reuse fit check (`owner-calls.md#place-ports`):** Zero Place ports; reuses existing `town.ball-court`, `town.ball-lever`, `COLORS`, `remotes`, `remoteHoldsBall()`, and `reducedMotion`.
2. **Level design & Route Contract check (`level-design.md`, `route-contract.md`, `progression-flow-layout.md`):**
   - *Flow & walk-seconds (`5.6 m/s`):* `HALL_PAD` (`(-97, 14)`) to `HALL_BOARD` is `10.7 m` (`1.9 s`, `0°` ahead); `HALL` (`(-90.2, 11.0)`) to `TOWN_COURT.centre` (`(-120.1, 26.2)`) is `33.6 m` (`6.0 s`), well within the 10–20 s activity-cadence guide. Goal A (`(-117.9, 28.1)`) sits ~8.5 m south of the Hall→Statue sightline, so `3.4 m` pennants clear the `0.8 m` green bowl without moving the court or reworking the Round.
   - *Sightlines & what could not be seen:* **Stills via `npm run look` were not captured in this brief** (docs-only design pass); flagged as required proof in Done means 1–2.
   - *Route contract (Rules 1–3):* Zero new colliders, zero moved buildings, zero traversal height changes; no gate loses its meaning and nobody can be stranded.
3. **First meeting, solo vs. co-op, late arrival:**
   - *First meeting:* Fresh-room guests still land at `CAMP_PAD` (`start-flow.md`) and meet the town when the first bridge lands; guests joining a live room past Line 1 land at `HALL_PAD` facing `HALL_BOARD` (`0°`), then spot the court pennants and (when affordable) the ready-plot post as soon as they turn into the Round.
   - *Solo & co-op / late arrival:* Solo guests spot the court and ball-return lever immediately; late joiners read live `remotes` and Owner `ball` (`b`) state on arrival, lighting Goal A's friend ring immediately if a friend is already playing ball.

### Suspect or placeholder lines

- None of The Boogler's copy is touched; no characters are named.
- Build 1 introduces **zero new UI or board strings** (purely visual pennants, friend ring, and painted ball topper; existing `Bring the ball back` and `Plot ready!` remain owner placeholders).

*(Note: Per task scope — docs-only brief in `docs/brainstorms/lane-c-part17.md` — Calls 6 to 8 are ready to be logged in `docs/agent-calls.md` when the builder/orchestrator picks up Part 17.)*
