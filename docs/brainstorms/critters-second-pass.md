> **Status: proposed (2026-11-28).** Light one-pass brainstorm (one agent, three lenses: Play Designer, Systems Architect, Creative Director) and author design review for the second pass of P3 backlog row **"Critters and life for the new environments"** ([backlog](../backlog.md); [decision](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules)). Baseline: `origin/main` `8cf2f1667` (all 11 places from [critters-new-world.md](critters-new-world.md) are on `main`, finishing with #2819). Active jobs in flight ([orchestrator-state](../agents/orchestrator-state.md)): `codex/lane-c-part11` (Ring Island Plot 2), `codex/lane-c-part13-toys` (Canopy/Ring/Gorge hangout replies), `codex/deploy-promote-image` — Build 1 below touches none of their files (`src/sim/`, `src/world/`, `server/`, `src/entities/ring-island/`, `src/entities/route-greybox/`). Every critter name and player-facing word below is a `[placeholder]` for the owner ([d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s)); none of The Boogler's copy, story, characters, or names are touched.

# Critters second pass: soft reaction audio, shared triggers & visibility, and one shared crossing visitor

**Seed** (owner, 6, 11, and 28 November 2026):
> "fish and gulls now live on the classic island only; give the new world its own critters and life" (6 November); "seem like things that'll be great to flesh out the game world and make it feel alive" (11 November); "2. yes please!" (28 November).

All 11 places from the first brief ([critters-new-world.md](critters-new-world.md)) are now built and on `main` (#2727 through #2819). That first brief parked two things by name: **soft local burst audio** (Open question 5) and **Tier 2 shared-schedule rare visitors** ([creature-ai-and-ecosystems.md](../research/creature-ai-and-ecosystems.md)). Code inspection of all 14 critter files also surfaced real gaps in the first pass: silent reactions in minutes 0–2, missing `reducedMotion` guards on the first three new-world areas, missing `remotes` reactions on the six outer areas, duplicated train-approach and ball-splash triggers, and a few species that read as tiny dots from the train deck.

---

## Code audit: what is built on `origin/main`

### 1. Inventory of all 11 route places (+ Original Island)

| Place & file | Species (`[placeholder]`) | Full count | Reacts to | Sound | Low Detail | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| **Home** (Camp ridge, gorge, west cove)<br>`src/features/critter-home.ts` | `[Gorge Minnows]` (L40)<br>`[Ridge Gulls]` (L40)<br>`[Meadow Flutters]` (L40, day only L218) | 40<br>12<br>38 | Minnows: `me`/`remotes` swim (3.5 m), moving ball (3.5 m), any moving engine (10 m).<br>Gulls: `me`/`remotes` run ≥3 m/s (4.5 m), ball (5 m), engine (14 m), track-layer wake (14 m, L235), tree chop (6 m, L236).<br>Flutters: any player (3 m), ball (3.5 m), engine (8 m). | None | Halved (20/6/19, L218); gull shadows off (L217) | **Not checked** (shader & JS keep moving) |
| **Camp & Quarry** (Split-rock Works)<br>`src/features/critter-quarry.ts` | `[Quarry Swifts]` (L104)<br>`[Seam Lizards]` (L104) | 24<br>36 | Both: `me`/`remotes` run ≥3 m/s (4 m, L118/136), moving Line 2/joined engine (22 m, L132) or at Quarry halt (18 m, cap sites, L133/144).<br>Swifts also: seam strike (`works.seams`, L126/144). Lizards hide at `lift === 1` (L147). | None | Halved (12/18, L142); swift shadows off (L141) | **Not checked** (shader & JS keep moving) |
| **Ring Island**<br>`src/features/critter-ring.ts`<br>`src/place/ring-wildlife-sites.ts` | `[Crossing Gulls]` (sites L4)<br>`[Reef Dartfish]` (sites L4)<br>`[Clover Flutters]` (day only L105) | 16<br>36<br>28 | Gulls: `me` glide/sprint or `remotes` ≥3 m/s (5 m), incoming Line 2/joined train (`vz < -0.1`, 38 m, L98).<br>Dartfish: `me`/`remotes` swim (5 m), ball splash (`sampledSpeed > 1.2`, 5 m, L94).<br>Flutters: `me` glide/sprint or `remotes` ≥3 m/s (6 m). | None | Halved (8/18/14, L105); gull shadows off (L104) | **Not checked** (shader & JS keep moving) |
| **High Gorge**<br>`src/features/critter-gorge.ts` | `[Canyon Swallows]` (L37)<br>`[Split-Water Fish]` (L36) | 18<br>36 | Swallows: local `me` glide/≥3 m/s (13 m, L55/85), joined Line 2 train exiting bore (`vz < 0`, 12 m, L63).<br>Fish: local `me` swim (6 m), ball splash (6 m, L51/91), moving train (30 m, L93). **No `remotes`.** | None | Halved (9/18, L75); swallow shadows off (L74) | Checked at load (shader L20; freezes `clock`, alarms, `lift = 0`, L49/83/114) |
| **Bell Rock**<br>`src/features/critter-bell.ts` | `[Skerry Terns]` (L72)<br>`[Tide-Pool Minnows]` (L72) | 18<br>36 | Terns: moving `ns`/`bay` train (44 m, L14/106).<br>Minnows: lower moving train (`y ≤ 9`, 20 m, L109), local `me` plunge (`vy < -1.2 && y < 2`) or swim (6 m, L94/119). **No `remotes`, no ball.** | None | Halved (9/18, L103); tern shadows off (L102) | Checked at load (shader L47; freezes `clock`/new alarms L92/123; existing `lift` still integrates L129) |
| **Canopy**<br>`src/features/critter-canopy.ts` | `[Canopy Flutters]` (L51, day only L85)<br>`[Bark Gliders]` (L52)<br>`[Cleft Swifts]` (L53) | 40<br>12<br>16 | Flutters: local `me` glide >3 m/s (10 m, L67/90), arriving `bay` train (40 m closing, half of pool, L75/92).<br>Gliders: local `me` within 10 m (L90/92).<br>Swifts: arriving `bay` train (40 m closing, both directions, L75–81/92). **No `remotes`.** | None | Halved (20/6/8, L85); glider & swift shadows off (L87) | Checked at load (shader L23; freezes `clock` & `lift`, L65/93) |
| **Sea cave & Saltpan**<br>`src/features/critter-cave.ts` | `[Cave Glow-Motes]` (L122, always-on)<br>`[Saltpan Skitter-Crabs]` (L122) | 40<br>20 | Motes: local `me` running >3 m/s inside hood (8 m, L141–152), arriving cave/joined train (30 m closing, L48/154).<br>Crabs: local `me` within 5 m (stays clear if stopped, L149–154), arriving train at Saltpan (even indices, L154). **No `remotes`.** | None | Halved (20/10, L147); no shadows | Checked at load (crab leg shader L109; freezes `clock` & `wake`, L138/153) |
| **Port Quay**<br>`src/features/critter-quay.ts` | `[Harbour Pelicans]` (L76)<br>`[Basin Sardines]` (L78) | 8<br>56 | Pelicans: approaching cave/joined train (54 m closing, L35/115), local `me` running >3 m/s on quay wall (5 m; stays up while roost occupied, L106–115).<br>Sardines: local `me` dive (`vy < -1.2`, 5 m, L141/149) or unheld falling ball (`ball.pose.v.y < -1`, 5 m, L143–149). **No `remotes`.** | None | Halved (4/28, L111/154); pelican shadows off (L110) | Checked at load (wing/tail shaders L60/83; freezes `clock`/`wake`/`split`, L101/114/148) |
| **The White Wall**<br>`src/features/critter-wall.ts` | `[Chalk Gulls]` (L59, 6 islets)<br>`[Deep-Span Fish]` (L59) | 16/islet (96 total)<br>56 | Gulls: approaching/escorted cave/joined train (`|along| < 55`, lateral `< 8`, vertical `< 6`, paces train, L88–110).<br>Fish: approaching train (`|along| < 55`, lateral `< 12`, turns & darts sideways, L88–94/113/120). | None | Halved (8/islet, 28 fish, L116); gull shadows off (L115) | Checked at load (pools L60; freezes `clock`, train tracking, `wake`, L76–112) |
| **Lantern Notch & causeway**<br>`src/features/critter-notch.ts` | `[Lantern Moths]` (L82, always-on)<br>`[Arch Swifts]` (L84)<br>`[Causeway Mullet]` (L180) | 40<br>16<br>56 | Moths: local `me` within 7 m widens orbit (L115); drifts 10 m to arch opening once lantern collected (L106–111).<br>Swifts: arriving/escorted `bay` train (`passage`, L34–64/91).<br>Mullet: approaching `ns` train parts school (`passage`, L183/196/203). **No `remotes`.** | None | Halved (20/8/28, L123/143/199); swift shadows off (L141) | Checked at load (pools L84/181; freezes `clock`/`swirl`/`wheel`/`scatter`, snaps `drift`, L109/112/194) |
| **Original Island (classic)**<br>`src/features/critter-fish.ts`<br>`critter-gulls.ts`<br>`critter-fireflies.ts` | `Fish` (`critter-fish.ts:31`)<br>`Gulls` (`critter-gulls.ts:18`)<br>`Fireflies` (`critter-fireflies.ts:13`) | 36<br>7<br>60 | Fish: `me`/`remotes` swim (3.5 m), ball splash (`sampledSpeed > 1.2`, 3.5 m, L115).<br>Gulls: `me`/`remotes` run ≥3 m/s (4.5 m), ball landing (`sampledSpeed > 1.8`, 5 m, L166).<br>Fireflies: night only (`skyNow.day < 0.35`, L70 — invisible under fixed daylight sky), no reaction. | None (ambient gull in `ambience.ts:269` is an unlinked timer) | **Not checked** (always full count; gull shadows always on L40) | **Not checked** (always animated) |

### 2. Review & leftover findings: already fixed vs. fix at the source in Pass 2

| Recurring finding (from `backlog.md:57` & `orchestrator-leftovers.md`) | Status on `origin/main` | Second-pass action |
| --- | --- | --- |
| **School reading as a school** (High Gorge backs above water / sunk out of sight #2768; White Wall took 3 extra passes #2813) | **Fixed for Quay, Wall, Notch** via shared `sardinePool`, `staggeredSchool`, `placeSchoolFish` in `src/place/wildlife.ts:46–107` | **Fix at source for Home/Ring/Bell (Build 2):** upgrade Home's `Gorge Minnows` (and optionally Ring/Bell) from plain cones with fixed `y` (`critter-home.ts:75,126`) to `sardinePool` + live swell `placeSchoolFish`. |
| **Joined-fleet train list** (Ring Island missed joined trains #2748) | **Fixed across all areas** via `wildlifeEngineIds()` in `src/place/wildlife.ts:19–23` (#2755) | Done. |
| **Departing / return-direction train misfires** (Canopy #2784, Notch #2819, Wall 16 m escort jump #2813) | **Fixed locally** in Canopy, Cave, Quay, Wall, Notch — each hand-rolled its own dot-product or `passage()` (`critter-notch.ts:34–64`); Home/Quarry/Ring/Bell still trigger on departing or direction-blind trains | **Fix at source (Build 1):** lift `passage()` into `src/place/wildlife.ts` as one shared `approachingTrain()` helper so every area shares the same direction-aware, escort-safe check. |
| **`sampledSpeed` at 60/120 FPS & stale `lastBallY` on remount/teleport** (`orchestrator-leftovers.md:9,18`) | **Partly fixed:** Bell plunge (`critter-bell.ts:94`) and Quay ball (`critter-quay.ts:145`) read physics velocity directly; `critter-fish.ts:115`, `critter-gulls.ts:166`, `critter-home.ts:209`, `critter-ring.ts:94`, `critter-gorge.ts:51` still difference `ballMesh.position` with stale `lastBallY` | **Fix at source (Build 1):** add `ballSplashNear()` and `ballMovingNear()` in `src/place/wildlife.ts` reading `ball.pose.p` / `ball.pose.v` (`src/entities/ball/state.ts`) and document `sampledSpeed` as render-interpolated only. |
| **Missing `reducedMotion` guards** (found in code audit) | **Broken on Home, Quarry, Ring, and classic Fish/Gulls/Fireflies**; `critter-bell.ts:129` still integrates an in-progress lift | **Fix at source (Build 1 for Home/Quarry/Ring; Build 2 for Bell/classic):** gate `wildlifePool` shader and `update()` motion on `reducedMotion` everywhere. |
| **Missing `remotes` on outer areas** (found in code audit) | **Missing in Gorge, Bell, Canopy, Cave, Quay, Notch** (only read `me.body`) | **Fix in Build 2:** add `remotes` visitor check so two friends see critters scatter for each other everywhere on the route. |
| **Tiny / faint species from player & train-deck vantage points** (`backlog.md:57`, White Wall gulls "a few pixels at the deck's distance") | **Open:** White Wall `chalk-gulls` (`scale 1.35` at 22–189 m, `critter-wall.ts:28–35,140`); Home `Meadow Flutters` (`0.34`, `critter-home.ts:253`) and Ring `Clover Flutters` (`0.42`, `critter-ring.ts:116`) | **Fix in Build 2:** bump White Wall gull scale (`1.35 → 2.1`) and bring their escort lane closer to the deck; bump flutter scale (`0.34 → 0.52`, `0.42 → 0.56`) so they read cleanly on desktop and 390 px phone. |
| **No-collider roost rocks** (`orchestrator-leftovers.md:14`, Ring & Bell) | Open low-harm P3 | Leave out of Pass 2 (cosmetic shore rocks; swimmers pass harmlessly). |

### 3. Existing nature & critter audio and audio rules

- **Critter sound today:** **Zero.** Every classic and new-world critter file is completely silent.
- **Nature ambience today:** Only `src/render/ambience.ts` (started by `src/features/ambience.ts`), routed to the `'ambience'` bus (`ambienceDb = -12 dB` in `src/render/audio-tuning.ts:14`, ducked `-9 dB` under voice via `duckAmbienceDb`, L54). It synthesizes looping brown-noise surf (`surfCrest: -21 dB`, `surfRest: -38 dB`, `inland: -11 dB`), inland breeze (`breeze: -32 dB`), and an unlinked distant herring gull `kyow` (`gull: -29 dB`, `gullFar: -9 dB`) on a random 28–75 s timer (L15–34, 231–306).
- **Reference loudness of trains, works, and feet:**
  - `src/render/machine-sfx.ts` (`'work'` bus, `0 dB`, `MACHINE_HEAR = 45 m` in `src/render/hearing.ts:5`): `chuff` (`-11` to `-7 dB`), `thump` (`~-8.5 dB`), `clank` (`~-18.4 dB`), `whistle` (`~-27 dB`).
  - `src/render/place-sfx.ts` (`'work'` bus): `treeBite` (`-25 dB` noise / `-28 dB` tone), `rockBreak` (`-21 dB`).
  - `src/render/locomotion.ts` (`'character'` bus, `0 dB`, `stepDistance = 18 m`): `footstepsDb = -19 dB`, `runningDb = -16 dB`, voice cap 8 total / 2 per emitter, 110 ms min interval, ±35 cents / ±1.5 dB jitter (`audio-tuning.ts:31–52`).
- **Binding audio rules (`docs/decisions-audio.md` Current rules & `.claude/skills/audio-design/SKILL.md`):**
  - Never restore cut sounds (wagon whistle/clacks, freight thumps, stoke roar/chuffs, grind, soapbox, opening-day call/bell/swap, groove loop).
  - Ambience direction: *"less white noise, more chill"* ([d-2026-11-01-tweak-with-references](../decisions-audio.md#d-2026-11-01-tweak-with-references)).
  - Procedural Web Audio only (zero recorded audio files in the repo), routed through an existing bus (`'ambience'`) so master volume, mute, and voice ducking apply automatically, with dB levels, pitch/gain jitter, and bounded voice caps.

---

## Pitch

All 11 places along the Sickle Isles now have reactive critters, yet every flock burst and fish scatter still happens in dead silence, the three opening areas lack `reducedMotion` guards, six outer areas ignore friends (`remotes`), and a few species read as tiny dots from the train deck. **Pass 2 makes the wildlife you already built feel unmistakably alive in three small, strictly view-only builds:** (1) soft procedural reaction audio on the `'ambience'` bus plus shared trigger/`reducedMotion` fixes starting on Home, Quarry, and Ring Island; (2) hooking that audio, `remotes` co-op reactions, and deck-distance readability tuning across the remaining seven outer areas; and (3) one Tier 2 shared-schedule rare visitor (`[Placeholder: Tide-Crest Manta]`) read from the shared room clock (`tickNow()`) with zero wire or sim changes, giving two friends on the sea crossing something to point at together.

**Principles served:** **8. Enjoyable alone and together** (peripheral audio feedback for a fresh guest's first 120 seconds at the Camp, plus friends hearing/seeing each other scatter flocks and sharing one timed crossing visitor), **10. Slapstick over precision** (a sprint or axe swing startling ridge gulls with a soft feathered burst), **11. Show, don't tell** (sound and clearer silhouettes telegraph passing trains and water edges without text), and **Pick how each feature shares state** (Local for reaction audio and flocks; Local derived from shared room clock for the crossing visitor — cheapest kind that works). **Principles bent:** None.

## Gut question

When a fresh guest sprints past the Camp boulders, chops their first tree, and rides out across the sea crossing with a friend, do the soft wing-flutter and water-plip cues — and spotting the same slow `[Placeholder: Tide-Crest Manta]` gliding past the crossing together — make the world feel tangibly inhabited without ever competing with the trains, works, or voice chat?

---

## Best suggestions (ranked)

Ranked by **(A) what a first-time guest notices in minutes 0–2 at the Camp and on their first ride**, and **(B) what two friends get that one does not**:

1. **`[Creative]` + `[Play]` + `[Systems]` (Rank 1 — Build 1) Soft local reaction audio (`src/render/wildlife-sfx.ts`) + shared trigger & `reducedMotion` cleanup on Home, Quarry, and Ring Island.**
   - *First-minute guest:* Highest immediate impact. A newcomer watching Station 1's bill or chopping a tree *hears* the ridge gulls burst off the boulders and the gorge minnows plip beneath the bridge even when the critters are at the edge of the screen.
   - *Two friends:* Because Home, Quarry, and Ring already react to `remotes`, a friend sprinting past a roost or splashing in the cove produces a soft localized flutter/plip at their spot on your screen.
   - *Systems win:* Fixes `reducedMotion` on Home/Quarry/Ring and replaces the stale-`lastBallY` / `sampledSpeed` trap with shared `ballSplashNear()` / `ballMovingNear()` and `approachingTrain()` helpers in `src/place/wildlife.ts`.
2. **`[Play]` + `[Creative]` (Rank 2 — Build 2) Co-op `remotes` reactions, outer-route audio hookup, and deck-distance readability pass.**
   - *First-minute guest & first ride:* Upgrades Home's `Gorge Minnows` to `sardinePool` + live swell `placeSchoolFish`, enlarges `Meadow`/`Clover Flutters` and `White Wall` `Chalk Gulls` so they actually read from the Camp ridge and moving train deck (fixing the "few pixels" proof debt from #2813).
   - *Two friends:* Adds `remotes` to the 6 outer features (Gorge, Bell, Canopy, Cave, Quay, Notch) so a friend running through Port Quay's pelicans or Saltpan's crabs scatters them — and triggers their soft audio burst — on your screen too.
3. **`[Play]` + `[Systems]` (Rank 3 — Build 3) One shared-schedule rare visitor (`[Placeholder: Tide-Crest Manta]`) on the Home–Ring–Gorge sea crossing, driven by `railwayWorldRead().tickNow()`.**
   - *First-minute guest:* Lower chance in minutes 0–2 (on a 4-minute loop), high magic on the first crossing ride (reminiscent of *Abzû* / *Wind Waker*'s sea silhouettes gliding under a bridge).
   - *Two friends:* Highest co-op payoff — both friends see the exact same silhouette surface at the exact same second and spot, solving the "look at that!" problem from [creature-ai-and-ecosystems.md](../research/creature-ai-and-ecosystems.md) with **zero wire, sim, server, or save changes**.

### Real tensions resolved

- **Audio richness vs. "less white noise, more chill" and train/voice clarity:** `[Creative]` wanted distinct calls per species; `[Systems]` and `decisions-audio.md` warned against harsh noise bursts, chorus spam from 56 sardines, and competing with voice chat or the track machine. **Resolved:** Route all critter cues through the existing `'ambience'` bus (so voice chat ducks them `-9 dB` automatically), sit them at `wildlifeDb = -18 dB` (~10–15 dB below works/trains), use warm low-passed/band-passed envelopes (300–1400 Hz), trigger on group alarm edges only, and enforce per-habitat cooldowns + a hard 2-voice cap.
- **Shared rare visitor sync kind vs. keeping Pass 2 zero-wire:** `[Play]` wanted a giant interactive visitor friends can splash at (Tier 3 Owner/Server); `[Systems]` noted that adding presence keys or `src/sim/` state triggers independent reviews, `WORLD_NS` coordination, and conflict with Lane C Parts 11–13. **Resolved:** Keep the visitor **Local derived from shared room clock** (`tickNow()` modulo a 4-minute cycle — pure view math, zero wire/sim change). Anything requiring shared state or interaction stays out.

---

## Audio design specification (Build 1 & Build 2)

| Reaction class | Species | Synth recipe (warm, low-passed — no harsh white noise) | Per-habitat cooldown | Distance range (`hearGain`) |
| --- | --- | --- | --- | --- |
| **Wing-lift burst** | Ridge Gulls, Quarry Swifts, Crossing Gulls, Canyon Swallows, Skerry Terns, Cleft Swifts, Harbour Pelicans (lower pitch), Chalk Gulls, Arch Swifts | 3–4 staggered soft band-passed brown/pink-tinted noise puffs (450–1100 Hz, Q 1.4, 55 ms each over ~220 ms) + optional faint soft descending sine-triangle chirp (~1100→750 Hz, 30% chance, -6 dB below flutter) | **3.5 s** | **18 m** (24 m for pelicans) |
| **Water-scatter plip** | Gorge Minnows, Reef Dartfish, Split-Water Fish, Tide-Pool Minnows, Basin Sardines, Deep-Span Fish, Causeway Mullet | 2–3 quick resonant low-passed droplet sweeps (500→1100 Hz, 40–60 ms) + soft 600 Hz splash tail (120 ms) | **2.5 s** | **18 m** |
| **Dry scuttle / bark-hop** | Seam Lizards, Bark Gliders, Saltpan Skitter-Crabs | 3 tiny dry high-band clicks (1400–2200 Hz, 18 ms each over ~110 ms, -4 dB trim) | **2.0 s** | **12 m** |
| **Silent (visual only)** | Meadow/Clover/Canopy Flutters, Cave Glow-Motes, Lantern Moths | None (insects/motes read visually; avoids annoying buzz) | — | — |

- **Loudness vs. trains & works:** Routed to `'ambience'` (`ambienceDb = -12 dB`, ducked `-9 dB` under voice). Authored trim `wildlifeDb = -18 dB` in `src/render/audio-tuning.ts` → peak ~`-30 dB` at 0 m, falling off quadratically via `hearGain(d, range)` (`src/render/hearing.ts`). By comparison, `machine-sfx.ts` (`'work'`, 45 m range) peaks at `-8.5` to `-11 dB` and `place-sfx.ts` `treeBite`/`rockBreak` at `-21` to `-25 dB`, so critters always sit cleanly underneath works, trains, and voice.
- **Anti-chorus guarantee (56 fish or 16 gulls reacting at once):**
  1. **Group-edge trigger only:** Each species pool tracks one `wasAlarmed` boolean (or rising edge of `alarmedCount > 0`) per habitat — never called inside the per-animal loop.
  2. **Per-habitat cooldown** (2.0–3.5 s above) + **global critter cooldown of 0.45 s** + **hard voice cap of 2 concurrent bursts** (excess calls drop silently).
  3. **Variation:** ±50 cents pitch jitter and ±1.5 dB gain jitter per trigger (following `.claude/skills/audio-design/SKILL.md` pattern 3).
- **Reduced motion & mute:**
  - **Muted (`isMuted()` or locked `AudioContext`):** `wildlife-sfx.ts` returns immediately before creating any audio nodes; `'ambience'` also routes through `master` (`masterGain() === 0` when muted).
  - **Reduced motion (`reducedMotion`):** Entry guard `if (reducedMotion) return;` silences all reactive bursts, matching the frozen visual poses.

---

## Shared rare visitor specification (Build 3)

- **Sync kind (`docs/agents/sync.md` & `DESIGN.md`):** **Local derived from shared room clock** — zero wire change, zero `src/sim/` or `server/` edit, zero `WORLD_NS` bump. Reads `railwayWorldRead()?.tickNow()` (the already-replicated server tick) and computes `phase = (tick % PERIOD_TICKS) / PERIOD_TICKS` over a deterministic **4-minute (`PERIOD = 240 s`)** closed loop through the Home–Ring–Gorge sea crossing (offline/unconnected fallback: `elapsed`). Because `DESIGN.md` states *"Shared schedules derive from replicated facts and the room clock"*, two friends in the same room see the `[Placeholder: Tide-Crest Manta]` surface at the exact same coordinates and second without any new network traffic.
- **Why not Owner or Server sync?** Owner presence or Server state would add network messages, review gates, and conflict surface for a purely cosmetic sighting; ranked against leaving it out, anything heavier than a clock-derived schedule is not worth it.
- **Shape:** One `src/features/critter-visitor.ts` plug-in (1 merged low-poly manta mesh with TSL vertex wing-undulation, ~180 tris, 1 draw, mounted only when the player is within 450 m of the crossing). Cruises just below the swell, surfaces cleanly for ~35 s near the Ring Island crossing / west cove sightline, throws a gentle ring of lit water droplets, and plays one low soft water-whoosh on `'ambience'` (within 35 m, respecting `reducedMotion` and mute). Always shown on low Detail (1 draw) so phone and desktop friends share the sighting.

---

## Shape (Smallest first build: Build 1)

- **Scope:** **View-only and local to each player.** One proof look, no independent review ([d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews)).
- **Conflict safety:** Touches **zero** files in `src/sim/`, `src/world/`, `server/`, `src/entities/ring-island/`, or `src/entities/route-greybox/` (completely clear of Lane C Parts 11–13).
- **Files Build 1 touches:**
  1. **New `src/render/wildlife-sfx.ts`** — procedural `'ambience'`-bus reaction cues (`playWildlifeBurst('flock' | 'school' | 'scuttle', x, z, opts?)`), quadratic `hearGain` distance falloff, per-habitat & 0.45 s global cooldown, 2-voice cap, pitch/gain jitter, `reducedMotion` & `isMuted()` guards, plus a small `wildlifeAudioState()` snapshot helper for tests/verification.
  2. **`src/render/audio-tuning.ts`** — add `wildlifeDb: db(-18, -40, 0)` tunable.
  3. **`src/place/wildlife.ts`** — add `ballSplashNear(x, y, z, radius)` / `ballMovingNear(x, y, z, radius)` reading `ball.pose`, lift `approachingTrain()` from `critter-notch.ts`'s `passage()` pattern, and add the doc-comment warning on `sampledSpeed` (`orchestrator-leftovers.md:9`).
  4. **`src/features/critter-home.ts`**, **`src/features/critter-quarry.ts`**, **`src/features/critter-ring.ts`** — wire group-edge `playWildlifeBurst()` calls, add missing `reducedMotion` guards, and switch ball checks to the new `wildlife.ts` helper.
  5. **`test/critter-triggers.test.ts`** — add unit cases for cooldown/voice-cap anti-chorus, `reducedMotion` silence + stillness on Home/Quarry/Ring, and `ball.pose` splash trigger (edits the existing test file so `review-stamp` stays `read`).
  6. **`docs/game-design/critters.md`** — document the reaction audio, cooldowns, and `reducedMotion` behavior in the same commit.
- **Risks & containment:**
  - *Audio loudness/pleasure cannot be judged from a headless look:* Log `wildlifeAudioState()` trigger counts in the proof and flag real-ear mix balance for the owner's next device session; `audio.wildlifeDb` lets him trim it live without a rebuild.
  - *Web Audio locked before first gesture:* `getAudio('ambience')` returns `null` safely until unlocked; never throws.

---

## Done means (Build 1: one proof look)

1. **Home Camp ridge & gorge proof look:** `npm run look` at `CAMP_PAD` (`toWorld(-13), -163`) and the gorge bridge (`local (-48, -82)`): confirm `[Placeholder: Ridge Gulls]` lift on sprint/chop and `[Placeholder: Gorge Minnows]` scatter on splash with `wildlifeAudioState()` recording **1** burst per group alarm (never 12 or 40), and **0** bursts while muted or under `reducedMotion`.
2. **Reduced-motion stillness check:** Verify Home, Quarry, and Ring Island critters hold resting poses and fire `0` audio bursts under `reducedMotion`.
3. **Ship check:** `node dev/ship-check.ts` green (including the new anti-chorus, `reducedMotion`, and `ball.pose` cases in `test/critter-triggers.test.ts`). Real-ear mix balance is explicitly reported as unverified until heard on a device.

---

## Open questions

At most five; each proceeds on its recommended answer unless the owner says otherwise, and nothing waits for a playtest.

1. **Start Pass 2 with Build 1 — soft local reaction audio on the `'ambience'` bus plus shared `wildlife.ts` trigger and `reducedMotion` fixes on Home, Quarry, and Ring Island — before Build 2 (outer-route audio, `remotes`, readability) and Build 3 (shared-schedule crossing visitor)?**
   - **Recommended:** **Yes.** Delivers the biggest first-minute feel upgrade at the Camp and fixes real `reducedMotion`/ball-trigger bugs in one small view-only build, completely clear of Lane C Parts 11–13.
   - Answer: ___
2. **Keep reaction audio strictly on the `'ambience'` bus at `wildlifeDb = -18 dB` (~10–15 dB under trains/works), with warm low-passed wing flutters, water plips, and dry scuttles — and keep flutters/moths/glow-motes silent?**
   - **Recommended:** **Yes.** Honors *"less white noise, more chill"* (`decisions-audio.md`), ducks automatically under voice chat, and avoids insect buzz.
   - Answer: ___
3. **Add `remotes` reactions to the six outer critter files (Gorge, Bell, Canopy, Cave, Quay, Notch) and bump deck-distance scale on White Wall gulls (`1.35 → 2.1`) and meadow/clover flutters (`0.34/0.42 → 0.52/0.56`) in Build 2?**
   - **Recommended:** **Yes.** Makes co-op consistent across the entire route and closes the White Wall "few pixels from the deck" readability debt.
   - Answer: ___
4. **Ship one shared-schedule rare visitor (`[Placeholder: Tide-Crest Manta]`, 4-minute loop read from `tickNow()`, zero wire/sim changes) on the Home–Ring–Gorge crossing in Build 3?**
   - **Recommended:** **Yes.** Gives two friends a true shared *"look over there!"* moment at zero sync cost; easy to cut or move if it doesn't land in play.
   - Answer: ___
5. **Keep all Pass 2 critters strictly cosmetic with no new reward, score, collectible, or ecosystem rule?**
   - **Recommended:** **Yes** (waits on the owner if he ever wants a collectible/tameable companion — none is added here).
   - Answer: ___

---

## Parked

- **Third pass (one line):** Critter reactions to built town hangouts (gulls roosting on Ring Island's Lookout Tower, flutters around Canopy's Wind Chime) and any weather-gated or interactive companions once town builds and weather settle.

---

## Design review (2026-11-28)

Reviewed in-context against [DESIGN.md](../../DESIGN.md), [owner-calls.md](../agents/owner-calls.md), [decisions.md](../decisions.md), [decisions-audio.md](../decisions-audio.md#current-rules), [decisions-look.md](../decisions-look.md#current-rules), [decisions-characters.md](../decisions-characters.md#current-rules), [decisions-process.md](../decisions-process.md#current-rules), [direction.md](../direction.md), [playtests.md](../playtests.md), [context.md](../agents/context.md#design-work-rules), [sync.md](../agents/sync.md), and the research index ([creature-ai-and-ecosystems.md](../research/creature-ai-and-ecosystems.md), [audio-and-music.md](../research/audio-and-music.md), [audio-architecture.md](../research/audio-architecture.md), [audio-mix.md](../research/audio-mix.md)).

### Tally

- **Decided:** 5
- **Default:** 6
- **New:** 2

*(Note: this is a docs-only brainstorm branch; when Build 1 starts, the 6 Default and 2 New calls below are logged at the top of their topic tables in `docs/agent-calls.md` with status `open`.)*

### Calls table

| # | Call | Kind | Source or recommendation |
| --- | --- | --- | --- |
| 1 | New-world critters remain view-only, cheap, reactive, with no ecosystem, no rewards, and no new sim/server/wire state | **Decided** | [backlog.md](../backlog.md) (P3 row); [d-2026-11-28-backlog-beyond-rail-rules](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules); [DESIGN.md](../../DESIGN.md) ("Pick how each feature shares state") |
| 2 | Every critter name and player-facing word is a `[placeholder]` for the owner; The Boogler's copy, story, characters, and names stay untouched | **Decided** | [d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s); [owner-calls.md#boogler-copy](../agents/owner-calls.md#boogler-copy) |
| 3 | Keep all cut audio silenced (wagon, freight, stoke, grind, soapbox, opening-day, groove); ambient audio aims for "less white noise, more chill" | **Decided** | [d-2026-11-01-cut-sounds](../decisions-audio.md#d-2026-11-01-cut-sounds); [d-2026-11-01-tweak-with-references](../decisions-audio.md#d-2026-11-01-tweak-with-references) |
| 4 | Shared schedules derive from replicated facts and the room clock (`tickNow()`), never from an elected tab or new wire state when cosmetic | **Decided** | [DESIGN.md](../../DESIGN.md) ("Shared schedules derive from replicated facts and the room clock"); [sync.md](../agents/sync.md) |
| 5 | View-only local builds ship on one proof look with no independent review; nothing waits for a playtest | **Decided** | [d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews); [d-2026-11-09-nothing-waits-for-a-playtest](../decisions-process.md#d-2026-11-09-nothing-waits-for-a-playtest) |
| 6 | Route critter reaction audio through `'ambience'` at `wildlifeDb = -18 dB` (~`-30 dB` pre-distance peak, 18 m range, 24 m for pelicans) | **Default** | Sits ~10–15 dB below works/trains, ducks `-9 dB` under voice automatically, live-tunable via `audio.wildlifeDb` |
| 7 | Per-habitat cooldowns (3.5 s flock, 2.5 s school, 2.0 s scuttle), 0.45 s global cooldown, hard cap of 2 concurrent bursts, ±50 cents / ±1.5 dB jitter | **Default** | Prevents 56-fish / 16-gull chorus spam and machine-gun repeats; matches `locomotion.ts` and `audio-design` skill |
| 8 | Flutters, Cave Glow-Motes, and Lantern Moths remain silent | **Default** | Visual motion carries them; avoids insect hum or harsh noise |
| 9 | Build 1 targets Home, Quarry, and Ring Island alongside `wildlife-sfx.ts` and shared `wildlife.ts` helpers (`ball.pose` + `approachingTrain` + `reducedMotion`) | **Default** | Reaches minutes 0–2 first, fixes 3 missing `reducedMotion` guards and stale `lastBallY` triggers, zero overlap with Lane C Parts 11–13 |
| 10 | Build 2 adds `remotes` to the 6 outer critter files, upgrades Home's minnows to `sardinePool` + live swell, and scales White Wall gulls (`1.35 → 2.1`) and flutters (`0.34/0.42 → 0.52/0.56`) | **Default** | Closes co-op parity gap and #2813 deck-distance readability debt; cheap tunables to adjust on a look |
| 11 | Build 3 visitor loop period is 4 minutes (`240 s`, ~35 s visible surface window) on the Home–Ring–Gorge crossing, kept visible on low Detail (1 draw) | **Default** | Frequent enough to catch on a crossing ride without feeling mechanical; keeping it on low Detail preserves shared phone/desktop sightings |
| 12 | Add procedural local reaction audio (wing flutters, water plips, dry scuttles) to critter scares — moving from silent Pass 1 to audible Pass 2 | **New** | Recommend **yes** (Open question 1–2): highest first-minute feel payoff at the Camp; proceeds on recommendation and logged in `agent-calls.md`, real-ear mix verified on next device session |
| 13 | Add one Tier 2 shared-schedule rare visitor (`[Placeholder: Tide-Crest Manta]`) driven by `tickNow()` on the sea crossing | **New** | Recommend **yes** (Open question 4): delivers a true two-friend *"look at that!"* beat at zero wire/sim cost; proceeds on recommendation |

### Findings

1. **Missing `reducedMotion` on the opening three areas (`critter-home.ts`, `critter-quarry.ts`, `critter-ring.ts`) and classic critters (caught in code audit):** Later areas (Gorge through Notch) all respect `reducedMotion`, while the first three areas every guest sees ignore it. **Action taken:** Folded `reducedMotion` guards for Home, Quarry, and Ring directly into Build 1 (and Bell's in-progress `lift` + classic critters into Build 2), plus an entry guard in `wildlife-sfx.ts`.
2. **Co-op asymmetry across the route (`remotes` missing in Gorge, Bell, Canopy, Cave, Quay, Notch):** Home, Quarry, and Ring scatter for friends, while all six outer areas only read `me.body`, meaning a friend running through Port Quay's pelicans or Saltpan's crabs does nothing on your screen. **Action taken:** Added `remotes` parity to Build 2 so both visual scatter and soft reaction audio work for friends everywhere.
3. **Recurring trigger bugs (`sampledSpeed` / stale `lastBallY` / hand-rolled `approaching`) belong in `src/place/wildlife.ts`:** Five files still difference `ballMesh.position` with a stale `lastBallY` across remounts, and five others hand-rolled train-approach dot products. **Action taken:** Build 1 lifts `ballSplashNear()`/`ballMovingNear()` (reading `ball.pose`) and `approachingTrain()` into `src/place/wildlife.ts`.
4. **Proof debt (docs-only brief, no browser look or ear check):** No `npm run look` stills or live Web Audio listening checks were run for this brief. Visual readability of Build 2's scale bumps and Build 3's crossing manta must be proven by `look` stills, and Build 1's real-ear mix balance against the track machine and ambience must be flagged as unverified until heard on a device (matching `audio-design` skill step 7).
5. **No scope, flow, or ordering conflict (`game-direction`, `progression-flow-layout`):** Purely cosmetic, zero colliders, zero changes to travel/work edges or first-frame Camp sightlines, and zero file overlap with Lane C Parts 11–13 or any railway rule file. Disposition: **proceed within existing P3 scope** when a free slot opens.
