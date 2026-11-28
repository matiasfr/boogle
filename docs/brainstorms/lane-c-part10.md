> **Status: proposed (2026-11-28).** Light one-pass brainstorm (one agent, three lenses: Play Designer, Systems Architect, Creative Director) and author design review for Lane C Part 10, following Parts 1–4 on Home ([lane-c](../plans/lane-c.md)), Part 5 on Ring Island ([lane-c-next](lane-c-next.md), #2691, v85), Part 6 on High Gorge ([lane-c-part6](lane-c-part6.md), #2710, v87), Part 7 on Canopy Town ([lane-c-part7](lane-c-part7.md), #2741, v90), Part 8 "Towns come alive" ([lane-c-part8](lane-c-part8.md), #2752, zero bump), and Part 9 on Port Quay ([lane-c-part9](lane-c-part9.md), landing as world v92 on `codex/lane-c-part9`) for [course-change](../plans/course-change.md#lane-c-towns-are-the-hangout). Baseline: `origin/main` `9f657097f` (with #2772). `npm run inflight`: nothing unmerged on `wip/`, `ship/` or `claude/` this week; [orchestrator-state](../agents/orchestrator-state.md) lists `codex/lane-c-part9` (world v92) and `codex/lane-b-halt-racks` (world v91) in flight. All building names, board words and prompts below are `[placeholder]` for the owner ([d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s)); none of The Boogler's copy is touched.

# Lane C Part 10: Readable Staked Plots (make unbuilt room-pick plots unmistakable and social for guests)

## Pitch

All five hub towns on the ring — Home's Round, Ring Island, High Gorge, Canopy Town, and Port Quay — now have room-picked hangout plots (Parts 1–9). Yet for a guest who has never seen a staked plot before, an unbuilt choice plot is still easy to walk right past or misread:

- **Silent & invisible when saving:** On Home's Round (`src/entities/town/plots.ts:394`), if the strongbox is short of the price (`money < price`), **no gold ghost draws at all**; even when affordable, the toy silhouette (`c.toy`) only appears within 3.2 m while targeting a board (`plots.ts:514`). At outer hubs (`ring-island/town-plots.ts`, `gorge-town-plots.ts`, `canopy-town-plots.ts`), the ghost stays frozen on option A from afar with no corner stakes or plot boundary, so an arriving guest assumes only one fixed building is offered.
- **Plain text signs with no "pick 1 of 2" or toy-verb read:** `src/entities/town/plot-board.ts` paints four identical cream lines (`[Name, '+1 rider / minute', 'Price 150', 'Box 180']`) with no badge saying you are choosing one of two buildings, no plain cue of *what you actually do there*, and no visual contrast between "ready to buy now!" and "still saving Boogles".
- **Canopy Town dead-board friction:** `src/entities/route-greybox/canopy-town-plots.ts:160` gates `targets.push(...)` on `money >= price`, so a guest walking up to Canopy's boards while short of Boogles gets **no prompt at all** (not even `Need X more Boogles`), unlike Home, Ring Island, and High Gorge.
- **No co-op presence at the choice:** When two friends stand at twin boards deciding which building to pick, neither can tell which board the other is standing at or leaning toward, even though `remotes` already broadcasts every player's live position.

**Part 10 makes every unbuilt staked choice plot across all five hub towns immediately noticeable from the station/ramp, self-explanatory in one glance, and social for friends standing together — with ZERO railway rule changes, ZERO server edits, and ZERO `WORLD_NS` bump.** One small shared view helper (`src/entities/town/choice-plot-cues.ts`) plus upgrades to `plot-board.ts` and the five town plot views gives every staked choice plot:

1. **Overhead non-gold twin-board bunting & ready pulse:** A light timber crossbar/bunting string with coral/teal triangular pennants spanning the `±1.2 m` gap between the twin boards (`y ≈ 2.25 m`, `colliders: []`, keeping `GOLD_ROPE` strictly for dashed outlines per [d-2026-11-16-gold-outline-not-physical](../decisions-look.md#d-2026-11-16-gold-outline-not-physical)). Pennants flutter and the 3D toppers gently bob (`±0.06 m`, still under `reducedMotion`) when `money >= price`, and hang calm when saving.
2. **One-glance board face (`plot-board.ts`):** A top `[Placeholder: PICK 1 OF 2]` badge (warm highlight when affordable, muted when saving), the `[placeholder]` title, a 2–4 word `[placeholder]` toy-verb subtitle (what you do there), and a compact `+1 rider/min` + Boogle `have / need` progress bar.
3. **Approach-readable ghosts & outer-town stakes (even while saving):** From afar (`> 3.2 m`), an unbuilt choice plot gently alternates its dashed gold ghost between Option A and Option B every 4 s (static on A under `reducedMotion`), showing both house and toy silhouettes so a guest walking out of Home's Hall or off a train ramp sees two distinct toys can stand there; standing at either board locks its ghost with a wooden `knock(0.3, 0.5)` clack even when `money < price`. Outer-town plots gain Home's 4 corner stakes + perimeter string, and Canopy's dead-board bug is fixed.
4. **Wordless co-op board pointing:** Reading existing `remotes` presence (`src/netplay/net.ts`), whenever a friend stands within `2.2 m` of Board A or Board B, a small **friend-coloured bobbing ring** lights above that board's topper — letting two friends silently vote/compare by standing by their pick, followed by a celebratory pop (`splash` + `chordSound`) on the winning board when either commits the 1 s hold.

**Principles served:** Core loop ("choice and hanging out live in the towns, where every building adds something to do"), **2. Physics toys are optional fun**, **3. Side activities are never required**, **7. Telegraph everything**, **8. Enjoyable alone and together** (drop-in guest first), **10. Slapstick over precision**, and **11. Show, don't tell**. **Principles bent:** None.

## Gut question

When a guest who has never seen a staked plot steps out of Home's Station Hall (or off a train at any hub town) and sees two boards with fluttering bunting and an alternating gold silhouette, do they understand within seconds — without being told — that the room gets to pick one of two new hangout toys to build there?

---

## Candidates weighed (ranked)

| Rank | Candidate | Verdict | Why |
| --- | --- | --- | --- |
| **1** | **Readable Staked Plots (view-only, zero bump, all 5 hub towns)** | **Recommended (Part 10)** | Directly serves **"a guest helps in two minutes"** (guests land at Home's hall board 4 s from `plot3`) and **"the room picks what goes on a plot"** across all five towns now that Part 9 finishes every hub's first plot. Fixes real code gaps we verified (`plots.ts:394/514`, `plot-board.ts`, `canopy-town-plots.ts:160`, missing outer-town stakes/clack, zero co-op board presence), takes **zero `WORLD_NS` bump**, ships in parallel beside `codex/lane-c-part9` (v92) per [d-2026-11-28-backlog-beyond-rail-rules](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules), and automatically upgrades every future Offer 2/3 plot. |
| **2** | **First freight-staked second plot at Ring Island (`town = 1, slot = 17`) + outward Quarry stone yard** | **Deferred to Part 11** | Natural next rule-bump milestone to make [d-2026-11-25-recommendations-taken-pool](../decisions-rewards.md#d-2026-11-25-recommendations-taken-pool) real on an outer hub, but needs multi-yard-per-line sim work (`lineYard`, directional `freightStop`/`freightLoads`/`freightArrives`, `checkTrade`), new Ring Island plot siting off `STACK_KEEP`, and another `WORLD_NS` bump queuing behind Part 9's v92, with zero impact on a guest's first two minutes. |
| **3** | **Second "towns come alive" pass across the five built hangouts** | **Deferred** | Part 8 (#2752) just shipped cross-play, crowd cheers, and passing-train greetings, and Part 9 already wires Port Quay into `signal-answers.ts` and `greeting.ts`; another polish pass on already-built outer toys helps fresh guests less than making unbuilt staked plots readable first. |
| **4** | **`[Placeholder: Soapbox Garage]`** | **Parked** | Retired by [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed) with `src/proto/soapbox/` deleted; rebuilding an Owner-synced vehicle, steering/seat handoff, and water recovery is a multi-week vehicle project, not one small build, and would require an owner call to revive. |

---

## Best suggestions (ranked)

1. **`[Creative]` + `[Play]` Add a non-gold twin-board bunting bridge (`y ≈ 2.25 m`) and `[Placeholder: PICK 1 OF 2]` + toy-verb + progress-bar board face (`plot-board.ts`).** *Why:* Right now two side-by-side brown boards read as two unrelated signs; bridging them with coral/teal bunting visually groups them as *one* choice (like *Animal Crossing* / *Breath of the Wild* Tarrey Town construction stalls), while a 2–4 word toy verb (`[Placeholder: Bouncy mushrooms]`, `[Placeholder: 3 brass horn pads]`, etc.) and Boogle progress bar make the choice legible at one glance without any HUD or tutorial text (DESIGN 7 & 11). Keeping bunting coral/teal preserves [d-2026-11-16-gold-outline-not-physical](../decisions-look.md#d-2026-11-16-gold-outline-not-physical) ("gold used for nothing else" beyond dashed ghosts).
2. **`[Play]` + `[Systems]` Alternate the dashed gold ghost between Option A and Option B every 4 s from afar, and allow previewing either ghost even when `money < price`.** *Why:* On Home's Round, `plots.ts:394` hides the ghost completely when `money < price` and hides the toy ghost (`c.toy`) whenever the player is more than 3.2 m away; on outer towns, the ghost sits stuck on Option A. Showing a gentle 4 s A ↔ B alternation from the approach (and locking immediately to whichever board you stand by, even while saving, with `knock(0.3, 0.5)`) lets a guest walking out of the Station Hall immediately see *two different toys* competing for the plot.
3. **`[Systems]` Extract one shared `createChoicePlotCues` helper (`src/entities/town/choice-plot-cues.ts`) used by all five towns, and fix Canopy's unaffordable board bug.** *Why:* Ring Island, High Gorge, Canopy Town, and Port Quay all copy-pasted the twin-board loop, missing corner stakes, the `knock` clack, and (at Canopy, `canopy-town-plots.ts:160`) the unaffordable `Need X more Boogles` prompt. One small helper (~120 lines) eliminates drift across all five hubs and automatically covers future Offer 2/3 plots.
4. **`[Play]` + `[Creative]` Show a friend-coloured bobbing ring on a board's topper when a remote friend stands within 2.2 m (`remotes` presence).** *Why:* Zero server rules and zero wire messages (`hangout.ts:134` already reads `remotes`), yet it turns buying a town building into a genuine two-player moment: friends can walk up to opposite boards, see each other's pick highlighted in 3D, and debate wordlessly before one holds Interact for 1 s.
5. **`[Creative]` Add a celebratory win-pop (`splash` + `chordSound`) on the chosen board when `Plot.at >= 0` lands.** *Why:* Right now on outer towns, both boards simply vanish on the accepted buy tick (`record.setEnabled(false)`); a brief dust/sparkle burst and warm chord on the winning board makes the room's decision feel like an occasion for everyone standing nearby (solo or co-op).

### Real tensions resolved

- **Gold bunting vs. `d-2026-11-16-gold-outline-not-physical`:** `[Creative]` initially considered a gold ribbon between the boards to match the strongbox's Boogles; `[Systems]` flagged that `d-2026-11-16-gold-outline-not-physical` reserves `GOLD_ROPE` strictly for dashed "a part goes here" outlines. **Resolved:** Use warm town-festive **coral (`#e15b53`) and teal (`#369f91`)** bunting (matching `town.ball-court`'s existing bunting palette in `src/prefab/builders/town-court.ts:150`) and keep `GOLD_ROPE` solely for the breathing dashed building/toy ghosts.
- **Ghost visibility when `money < price` vs. "ready to buy" readability:** `[Play]` worried showing the gold ghost while short of Boogles could trick a guest into thinking they can buy right now. **Resolved:** Keep the ghost visible only when **standing near a board** (`≤ 3.2 m`) while `money < price` (so you can inspect what you're saving for), while reserving the **distant alternating ghost + fluttering bunting + topper bob** strictly for `money >= price` — creating an unmistakable visual jump the moment the strongbox crosses the price!
- **Overlap with in-flight `codex/lane-c-part9` (Port Quay, v92):** `[Systems]` noted `codex/lane-c-part9` is adding `src/entities/route-greybox/quay-town-plots.ts` right now. **Resolved:** Part 10 touches zero sim/server files and zero `leg4` files; if Part 9 has already merged when Part 10 builds, the builder wires `createChoicePlotCues` into `quay-town-plots.ts` in the same pass (otherwise it's a 5-line follow-up).

---

## Shape

- **Sync kind (plainly):** **View only and Local, with ZERO railway rule changes, ZERO server edits, ZERO wire/save changes, and ZERO `WORLD_NS` bump.** Ships on orchestrator read (`review-stamp` marks `read`).

| State | Kind | Authority | Saved |
| --- | --- | --- | --- |
| Twin-board bunting bridge, ready flutter, topper bob, outer-town corner stakes & perimeter string | **Local** (derived from replicated `Plot` & `Till` rows) | Each tab | No |
| Choice board face (`PICK 1 OF 2`, toy-verb subtitle, Boogle progress bar) | **Local** (`paintBoard` canvas texture) | Each tab | No |
| Approach 4 s A ↔ B ghost alternation & near-board preview while saving | **Local** (`createGhostOutlines`, static under `reducedMotion`) | Each tab | No |
| Friend-coloured topper ring when a remote friend stands within 2.2 m of a board | **Local** (derived from existing **Owner** `remotes` avatar presence) | Each tab | No |
| Winning-board pop (`splash` + `chordSound`) on accepted `Plot.at >= 0` | **Local** (edge-triggered on replicated `Plot.at` transition) | Each tab | No |

- **Where it stands (zero new plots or colliders):** Mounts purely on the **existing** twin-board pairs (`±1.2 m`) and unbuilt plot footprints already verified on main:
  - **Home's Round:** `plot3` (`(-90.5, 33.0)`, ~22 m / ~4 s from Hall doorway), `plot1` (ring 220°), `plot4` (ring 310°) (`src/place/town-plan.ts`, `src/entities/town/plots.ts`).
  - **Ring Island:** `STACK_KEEP` (`RING_HANGOUT`, ~18 m / ~3 s from west platform ramp) (`src/entities/ring-island/town-plots.ts`).
  - **High Gorge:** `TOWN_PAD` Plot 1 (`GORGE_HANGOUT`, ~14 m / ~2.5 s from concourse) (`src/entities/route-greybox/gorge-town-plots.ts`).
  - **Canopy Town:** `stand-in town` near corner (`CANOPY_HANGOUT`, ~12 m / ~2.1 s from `platform-home-ramp`) (`src/entities/route-greybox/canopy-town-plots.ts`).
  - **Port Quay (once Part 9 merges):** `town` reserve (`QUAY_HANGOUT`, ~13.9 m / ~2.5 s from `yard-ramp`) (`src/entities/route-greybox/quay-town-plots.ts`).
  - All added meshes (overhead bunting bar at `y ≈ 2.25 m`, topper ring, outer-town corner stakes/string) have `colliders: []`, stay inside each plot's cleared footprint/board span, and are checked by `npm run level-check`.
- **Existing code reused from Parts 5–9:**
  - `town.choice-board` prefab & 3D toppers (`src/prefab/builders/town-court.ts`, `src/content/prefabs/town-court.ts`).
  - `paintBoard` (`src/entities/town/plot-board.ts`).
  - `createGhostOutlines` (`src/render/ghost-outline.ts`, keeping `0.6` opacity & 6 s breath).
  - `remotes` (`src/netplay/net.ts`, as in `src/entities/town/hangout.ts:134`).
  - `knock` (`src/render/fanfare.ts`), `chordSound` (`src/features/honk.ts`), `splash` (`src/render/splash.ts`).
  - `reducedMotion` (`src/constants.ts`).
- **Files it would touch (client view & unit tests only):**
  - New `src/entities/town/choice-plot-cues.ts`: shared helper for the `±1.2 m` bunting crossbar, topper ready-bob, friend-coloured topper rings (reading `remotes`), optional 4-corner stakes/string for outer towns, pure 4 s approach preview selector (`choicePreviewKind`), and winning-board pop.
  - `src/entities/town/plot-board.ts`: extend `paintBoard` for choice offers with `[Placeholder: PICK 1 OF 2]` header badge, 2–4 word `[placeholder]` toy-verb subtitle table by `PLOT_KIND`, and a Boogle `have / need` progress bar (leaving freight-threshold boards and single-option Loader Yard boards clean and unchanged).
  - `src/entities/town/plots.ts`: wire `createChoicePlotCues` onto Home's choice plots (`plot3`, `plot1`, `plot4`), enable distant 4 s A ↔ B ghost + toy-ghost alternation when affordable, and allow near-board preview when `money < price`.
  - `src/entities/ring-island/town-plots.ts`, `src/entities/route-greybox/gorge-town-plots.ts`, `src/entities/route-greybox/canopy-town-plots.ts` (and `quay-town-plots.ts` if Part 9 is on main): wire `createChoicePlotCues` (bunting, corner stakes, topper bob, friend rings, `knock` clack, 4 s approach alternation, win-pop) and fix Canopy's `money >= price` gate on `canopy-town-plots.ts:160` so unaffordable boards show `Need X more Boogles`.
  - Unit tests (`test/` — pure tests for `choicePreviewKind` 4 s cycle / `reducedMotion` / focus override and `remotes` nearest-board ring selection) + `docs/game-design/trade.md`.
- **Solo vs. two friends:**
  - **Solo:** Spots an affordable staked plot across Home's Round or off any hub ramp from the fluttering bunting and alternating 3D ghost; reads `PICK 1 OF 2`, what each toy does, and the Boogle bar in one glance; can preview both silhouettes even while saving (including at Canopy Town); and feels the wooden clack + celebratory pop when picking.
  - **Two friends (what one does not get):** Standing together at a staked plot, each sees a friend-coloured ring bobbing above whichever board their partner stands by — turning a silent solo hold into an in-world "let's pick this one!" co-op debate with zero chat or menu, capped by a shared burst when either friend commits.
- **Risks & containment:**
  - *Bunting crossbar clipping `plot3`'s tight 1.15 m curio-shelf clearance on Home:* Keep the crossbar strictly inside the existing `±1.2 m` board post span (width `2.4 m`, `y = 2.25 m`, `colliders: []`), never extending past the boards' outer edges, and verify in `npm run level-check` + a `house-ready` still.
  - *Visual noise / gold-grammar violation:* Keep bunting coral/teal (`town.ball-court` palette), never `GOLD_ROPE`; stop all pennant flutter, topper bob, and 4 s ghost swapping under `reducedMotion`.
  - *Canvas text overflow at phone width (390 px):* Keep every toy-verb subtitle under 22 characters and verify the `house-ready` still at `390 × 844`.

---

## Done means

1. **Home Round approach & phone width (`--rail-seed house-ready`):** `npm run look` from Home's Hall doorway looking toward `plot3`, plus a close-up at `390 × 844` phone width. Visible: coral/teal bunting bridging the twin boards, `[Placeholder: PICK 1 OF 2]` header, toy-verb subtitles, full Boogle bar, and the gold house + toy ghost visible from the approach and alternating between Seed Shed and Horn Pavilion.
2. **Saving-up state & Canopy fix (`--rail-seed canopy-reached`, `--eval` with `boogles < 150`):** `npm run look` at Canopy Town's `stand-in town` boards. Visible: corner stakes + string around the unbuilt plot, muted bunting, partial Boogle bar (`< 150 / 150`), `Need X more Boogles` prompt active when standing within 3.2 m, and the gold ghost previewing whichever board the player stands beside.
3. **Co-op board pointing & win-pop (two-tab `--rail-seed ring-joined` or `house-ready`):** Tab A stands by Board A while Tab B stands by Board B; still shows the friend-coloured ring bobbing above the partner's board topper. Tab A holds Interact for 1 s; both tabs see the winning board's burst and construction start cleanly.
4. **Checks:** `npm run level-check` passes on Home and outer hubs; focused unit tests for `choicePreviewKind` and remote-board selection pass; `node dev/ship-check.ts` green; zero `src/sim/railway-*.ts`, `server/src/`, or `WORLD_NS` diff.

---

## Open questions

Each proceeds on its recommendation unless the owner says otherwise; nothing waits for a playtest.

1. **Is Lane C Part 10 this zero-bump, view-only "Readable Staked Plots" pass across all five hub towns (ahead of Ring Island's freight-staked Offer 2 in Part 11)?**
   - **Recommended:** **Yes.** All five hub towns now have room-picked plots (Parts 1–9), yet unbuilt choice plots are easy for a guest to miss or misread; this pass directly serves "a guest helps in two minutes", ships in parallel beside Part 9 (v92) with zero world wipe, and upgrades every future Offer 2/3 plot too.
   - Answer: ___
2. **Alternate an affordable unbuilt choice plot's dashed gold ghost between Option A and Option B every 4 s from afar (static on A under reduced motion), and let players preview either option's ghost up close even while `money < price` (fixing Canopy's hidden unaffordable prompt too)?**
   - **Recommended:** **Yes.** Shows guests from across the Round or train ramp that two different toys are on offer, while keeping the distant alternation + fluttering bunting reserved for when the room can actually afford it.
   - Answer: ___
3. **Use non-gold coral/teal bunting bridging the twin boards plus a `[Placeholder: PICK 1 OF 2]` badge, short `[placeholder]` toy-verb subtitle, and Boogle progress bar on `paintBoard`, keeping `GOLD_ROPE` strictly for dashed outlines (`d-2026-11-16-gold-outline-not-physical`)?**
   - **Recommended:** **Yes.** Visually groups the twin boards as one choice, explains what each building does in one glance without HUD text, and preserves the repo's gold-outline grammar.
   - Answer: ___
4. **Show a small friend-coloured bobbing ring on a choice board's topper when a remote friend stands within 2.2 m (derived locally from existing `remotes` presence, zero wire/server edits)?**
   - **Recommended:** **Yes.** Gives two friends a wordless, in-world way to point at and compare options together at zero network or server cost.
   - Answer: ___

---

## Parked

- **Ring Island Offer 2 (`town = 1, slot = 17`) + outward Quarry stone yard (Part 11 candidate):** First freight-staked second plot on an outer hub under [d-2026-11-25-recommendations-taken-pool](../decisions-rewards.md#d-2026-11-25-recommendations-taken-pool) (requires directional multi-yard-per-line sim work + 1 `WORLD_NS` bump).
- **High Gorge, Canopy Town, and Port Quay Offer 2 & Offer 3:** Freight-staked plots once outward Ringworks steel, Gorge copper, Saltpan salt, and Canopy fibre yards exist.
- **`[Placeholder: Soapbox Garage]`:** Dedicated vehicle-promotion pass (rebuilding the retired `?proto=soapbox` cart from scratch; waits on an owner call to reopen [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed)).
- **Owner-synced shared Quay buoy-ball & outer-town folk cheers (`ring-folk`):** Second polish pass on built outer-town hangouts once Port Quay settles.
- **Town folk & named residents at outer hubs:** Owner's story/character pass per [d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s).

---

## Design review (2026-11-28)

Run on this brief by its author after rereading from the top. Checked against [DESIGN.md](../../DESIGN.md), [owner-calls.md](../agents/owner-calls.md), [decisions-core-loop.md](../decisions-core-loop.md), [decisions-rewards.md](../decisions-rewards.md), [decisions-look.md](../decisions-look.md), [decisions-controls.md](../decisions-controls.md), [decisions-characters.md](../decisions-characters.md), [decisions-process.md](../decisions-process.md), [direction.md](../direction.md), [playtests.md](../playtests.md), [context.md#design-work-rules](../agents/context.md#design-work-rules), [campaign-outline.md](../plans/campaign-outline.md#towns-at-the-hubs), [town-layout.md](../plans/town-layout.md), `src/entities/town/plots.ts`, `src/entities/town/plot-board.ts`, `src/entities/town/hangout.ts`, `src/prefab/builders/town-court.ts`, `src/content/prefabs/town-court.ts`, `src/render/ghost-outline.ts`, `src/entities/ring-island/town-plots.ts`, `src/entities/route-greybox/gorge-town-plots.ts`, `src/entities/route-greybox/canopy-town-plots.ts`, and research ([growing-towns](../research/growing-towns.md), [level-design](../research/level-design.md), [route-contract](../research/route-contract.md), [minigames-and-physics-minigames](../research/minigames-and-physics-minigames.md), [comedy-in-games](../research/comedy-in-games.md)).

### Calls table

| # | Call | Kind | Source or recommendation |
| --- | --- | --- | --- |
| 1 | Towns are where choice and hanging out live; every building adds something to do and the room picks what goes on a plot | Decided | [d-2026-11-27-course-change](../decisions-core-loop.md#d-2026-11-27-course-change) |
| 2 | Drop-in guest comes first: a guest can read what the room is building and help without being led | Decided | [DESIGN.md](../../DESIGN.md) principle 8; [d-2026-11-27-course-change](../decisions-core-loop.md#d-2026-11-27-course-change) |
| 3 | Dashed gold outlines mean "a part goes here" (`0.6` opacity, 6 s breath), with gold used for nothing else | Decided | [d-2026-11-16-gold-outline-not-physical](../decisions-look.md#d-2026-11-16-gold-outline-not-physical); [d-2026-11-18-decisions-page-look](../decisions-look.md#d-2026-11-18-decisions-page-look) |
| 4 | Keyboard E's 1 s hold-only plot buy and 3.2 m board reach stay | Decided | [d-2026-11-18-decisions-page-controls](../decisions-controls.md#d-2026-11-18-decisions-page-controls); [d-2026-11-18-decisions-page-rewards](../decisions-rewards.md#d-2026-11-18-decisions-page-rewards) |
| 5 | Keep the backlog stocked with work that touches no railway rule file so free slots run side by side | Decided | [d-2026-11-28-backlog-beyond-rail-rules](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules) |
| 6 | Building names, board words and prompts stay marked placeholders; none of The Boogler's copy is touched; soapbox stays removed | Decided | [d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s); [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed) |
| 7 | Make Lane C Part 10 this zero-bump, view-only "Readable Staked Plots" pass across all five hub towns rather than Ring Island Offer 2 (Part 11), a second "towns come alive" pass, or the soapbox | New | Recommend yes (open question 1); highest leverage for drop-in guests and ships beside Part 9 (v92) with zero world wipe |
| 8 | Alternate an affordable unbuilt choice plot's dashed gold ghost between Option A and Option B every 4 s from afar (static under reduced motion), and allow near-board preview even while `money < price` | New | Recommend yes (open question 2); lets guests see two distinct toys from the Hall or train ramp while keeping distant alternation/flutter tied to affordability |
| 9 | Show a small friend-coloured bobbing ring on a choice board's topper when a remote friend stands within 2.2 m (derived locally from existing `remotes` presence, zero wire/server edits) | New | Recommend yes (open question 4); adds wordless co-op deliberation at zero network or server cost |
| 10 | Hang a non-gold coral/teal bunting crossbar (`y ≈ 2.25 m`, `colliders: []`) between each choice plot's twin boards (`±1.2 m`), fluttering with topper bob (`±0.06 m`) when affordable and still when short | Default | Recommend yes (open question 3); visually pairs the twin boards as one choice while respecting `GOLD_ROPE` exclusivity |
| 11 | Upgrade `paintBoard` (`src/entities/town/plot-board.ts`) for choice offers with a `[Placeholder: PICK 1 OF 2]` header badge, a 2–4 word `[placeholder]` toy-verb subtitle per `PLOT_KIND`, and a Boogle `have / need` progress bar | Default | Cheap to tune after playtest; makes what each building does readable without HUD text |
| 12 | Add 4 corner stakes + perimeter string, the wooden `knock(0.3, 0.5)` swap clack, and a winning-board burst (`splash` + `chordSound`) to outer-town unbuilt choice plots to match Home's Round | Default | Unifies all five hub towns under one visual grammar (`choice-plot-cues.ts`) |
| 13 | Fix Canopy Town's unaffordable board bug (`canopy-town-plots.ts:160`) so `money < price` still registers the `Need X more Boogles` blocked prompt like Home, Ring Island, and High Gorge | Default | Removes a silent dead-board interaction trap for guests arriving with `< 150` Boogles |

**Counts:** **6 Decided, 4 Default, 3 New.**

### Findings

1. **Port-from-Place / reuse fit check (owner call "Port from Place only what still fits"):**
   - **Existing `town.choice-board`, `paintBoard`, `createGhostOutlines`, `remotes`, `knock`, `splash`:** All live production systems; unifying them into `choice-plot-cues.ts` earns its place and removes outer-town drift.
   - **Retired `?proto=soapbox`:** Still does *not* earn its place — deleted from `src/` and parked.
2. **Level design & Route Contract check (`level-design.md`, `route-contract.md`):**
   - *No new plots, buildings, or colliders:* Every added cue is non-solid (`colliders: []`) and stays inside the existing `±1.2 m` twin-board span and unbuilt plot footprints already proved on Home, Ring Island, High Gorge, Canopy Town, and Port Quay.
   - *Sightlines & walk-seconds:* At Home, `plot3` stands 22 m (~4 s) from the Station Hall doorway where mid-game guests land (`d-2026-11-28-first-fall-lands-at-the-works`); at outer hubs, boards stand 2.1–3 s off each platform/yard ramp. Adding overhead coral/teal bunting and a 4 s alternating toy ghost makes every staked choice plot legible from the arrival sightline without cluttering the dock→statue→hall axis.
   - *Route contract (Rules 1–3):* Zero gates, movement abilities, or work edges are touched; nobody can be stranded or snagged because all new cues are non-solid. Exact clearance of `plot3`'s crossbar against the adjacent curio shelf (`1.15 m` gap) is verified by `npm run level-check` and the `house-ready` look in the build pass.
3. **First meeting, solo vs. co-op, late arrival:**
   - *First meeting:* A guest who has never seen a staked plot immediately reads the paired bunting, `PICK 1 OF 2` badge, toy-verb subtitle, and alternating 3D ghost — zero tutorial text needed (DESIGN 11).
   - *Solo:* Gets the full visual read, near-board preview while saving (including Canopy), tactile swap clack, and winning-board celebration.
   - *Co-op & late joiner:* Friends standing at twin boards see each other's colour-coded topper ring in real time via `remotes`; late joiners read replicated `Plot` / `Till` rows and see the exact same ready/saving state immediately.
4. **Research alignment:** Follows [minigames-and-physics-minigames](../research/minigames-and-physics-minigames.md) recs 1–2 (toy first, one-glance read), [growing-towns](../research/growing-towns.md) (plots clearly staked in town), and [level-design](../research/level-design.md) (noticeable landmark/activity cues every few seconds). No research recommendation contradicted.

### Suspect or placeholder lines

- None of The Boogler's copy is touched; no characters are named.
- New placeholder board strings for the owner: `PICK 1 OF 2`, `Ready — Hold to build`, and the short 2–4 word toy-verb subtitles per `PLOT_KIND` (`Bouncy mushrooms`, `3 brass horn pads`, `Gliding disc & cans`, `3-cup town golf`, `Ball-hit splash tub`, `Spyglass & glide deck`, `Ring the harbour bell`, `Canyon echo horn`, `3 hook rings & raft`, `Bounce net & hoops`, `Bamboo wind chime`, `Harbour foghorn`, `6-pin buoy lane`).

*(Note: Per task scope — docs-only brief in `docs/brainstorms/lane-c-part10.md` — Calls 7 to 13 are ready to be logged in `docs/agent-calls.md` when the builder/orchestrator picks up Part 10.)*
