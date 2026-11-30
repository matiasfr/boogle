Chapters checked — 23 assigned chapters and three read-only copy chapters against `origin/main` at `275d6baed` (world v99).\
Total corrections — 54, counting each “was → now” entry once.\
Largest corrections — the Boathouse frisbee and live hand rules, current water and cave fog, and the status of the retired prototypes.

Source-only audit. No game, tests, builds, ship checks, browser, look or bot tools ran. Not tested on a device. Each “Not verified” entry identifies a claim left open.

## Water (3)

Read `src/render/water/surface.ts`, `coast.ts`, `field.ts`, `swell.ts`, `underwater.ts`, `flags.ts`, `frozen-sky.ts` and `live.ts`.

- Passes have not started → their status at the dated pipeline checkpoint (`src/render/water/surface.ts:331–372` shows later surface work).
- Coast texture allocation stated as current → dated 10 November measurement (`src/render/water/coast.ts` and its shore providers determine the allocation).
- Flat underwater fog → scene-depth absorption and sea or pond tint (`src/render/water/underwater.ts:13–40`).

Not verified — Current coast allocation and bake time, historical tuning preset values and captures, or comparative rendering cost. The load-time observation from a loaded machine remains historical and is not timing evidence.

## Haul (1)

Read `src/features/haul-stack.ts`, `src/player/haul-back.ts`, `src/proto/flags.ts` and the prototype and classic-transport removal diffs.

- Only classic retirement noted → live railway carried resources and bundle view identified separately (`src/features/haul-stack.ts:1`).

Not verified — Numeric claims about archived haul, wave, magnet, era and wagon builds. Old implementation links are already described as historical. The live carried-resource chapter has its own audit.

## Trade (7)

Read `src/sim/railway-trade-layout.ts`, `railway-queries-trade.ts`, `railway-sys-trade.ts`, `src/entities/railway/till-view.ts`, `garage-data.ts`, `src/entities/town/plot-board.ts`, `plots.ts`, `town-lines.ts` and `src/entities/route-greybox/quay-bell-crane.ts`.

- 17 November presented as the current date of the whole chapter → first recorded date (`src/sim/railway-trade-layout.ts:118–139` includes later freight).
- Dedicated cargo trains unmentioned → planned and suspended on 30 November (`docs/plans/alpha-wrap-up.md:88`).
- Exact salt and kit arrival times as rules → observations of the recorded runs. The live yard definitions set eligibility, cadence and capacity (`src/sim/railway-trade-layout.ts:118–129`).
- Six trains described in present tense → R2b review fleet (`src/sim/railway-lines.ts:720–726` constructs live rows).
- Driver name and dialogue described as bracketed placeholders → drafted name and dialogue exist (`src/entities/town/town-lines.ts:162–184`). The chapter quotes no new character lines.
- Bracketed shove prompt → “Shove buoy” (`src/entities/route-greybox/quay-bell-crane.ts:50–54`).
- Bracketed copper delivery and first-plot prompts → “High Gorge trains bring copper” and “Build Plot 1 first” (`src/entities/town/plot-board.ts:20–25`).

Not verified — Original salt/kit run conditions, exact coach geometry and shuffle timing, all fare amounts at specific halts, original away-sack measurement and proof, and every toy's response and deployment geometry.

Copy to check — The bracketed chapter spellings of the Canyon Splash-Board, Quay Bell-Crane and Canopy Teeter-Log differ from the unbracketed names in `src/place/railway-names.ts:19–21`. Those are owner names. The comment at `src/entities/town/town-lines.ts:159–161` still says every driver field is marked as a placeholder.

## Soapbox (2)

Read the active feature glob in `src/main.ts`, `src/proto/flags.ts` and the deletion of the soapbox loader and sources in `35a68a646`.

- The old flag still loads the cart → the code is removed and the chapter describes the old build (`src/main.ts:43`, deletion in `35a68a646`).
- Undated not-built list → plans for the retired prototype, absent from alpha (`35a68a646`).

Not verified — Archived prompts, handling, ghost, sound and measurements. Historical tooling paths and flags remain as records.

## Island (4)

Read `src/constants.ts`, `src/world/grid.ts`, `src/island/classic-zone.ts`, `src/physics/toy-ground.ts`, `src/entities/town/index.ts`, `court.ts`, `boathouse.ts` and `src/sim/railway-route.ts`.

- Island placement awaiting a decision → Original Island is the live railway's return at the ending (`src/sim/railway-route.ts:252–272`).
- Lighthouse pickup and refill → former pickup retired (`docs/plans/server-owned-state.md:79`; current source `src/entities/town/boathouse.ts:48–66`).
- Ball spawns at the classic court → classic default, with production spawn at the Round (`src/physics/toy-ground.ts:12–16`, `src/entities/town/index.ts:38–39`, `src/entities/town/court.ts:25–32`).
- Cave pond ball play as live advice → classic behavior. The live ball returns to the Round outside Home's bounds (`src/entities/ball/state.ts:209–214`, `src/entities/town/court.ts:25–32`).

Not verified — Exact generated scenery counts, sprint times, all POI dimensions, rest/spawn locations under every flag, and historical Metal and CI cost.

## Place (3)

Read `src/proto/flags.ts`, `src/entities/railway/arrival.ts` and `src/player/arrival.ts`.

- Present-tense 4 November entry → historical entry (`src/proto/flags.ts:5–15`).
- Present-tense 4 November progress handoff → historical progress record (`src/proto/flags.ts:5–15`).
- Dated fork and old dock entry presented as live → historical arrival and fork amendment (`src/entities/railway/arrival.ts`; `src/proto/flags.ts:5–15`).

Not verified — Old room saves, prior entry flags, and all live first-run and personal return cases. The link to the arrival section belongs to the companion chapter audit.

## Critters (1)

Read `src/island/classic-zone.ts` and `src/features/critter-home.ts`, `critter-wall.ts`, `critter-visitor.ts` and `critter-fireflies.ts`.

- Broad Local description → Local cosmetics with the crossing visitor timed from the room clock (`src/features/critter-visitor.ts:77–98`).

Not verified — Every habitat's population, motion/reaction thresholds, sound limits and quality variants. The creature names stay as written.

## Sickle greybox (2)

Read `src/entities/sickle-backdrop/index.ts`, `view.ts`, `src/features/proto-greybox.ts`, `world-blockout.ts`, `src/sim/railway-lines.ts` and `railway-trade-layout.ts`.

- No per-frame backdrop work → draw range changes when live Port Quay mounts (`src/entities/sickle-backdrop/index.ts:9–17`).
- All future routes read as plans for live trains → service catalog describes the planning routes (`src/sim/railway-world-lines.ts`, `src/features/world-blockout.ts:1–6`).

Not verified — Review-ride furniture, all lengths and alignments, live fleet count after the join, exact handoff priorities and Gorge toy dimensions. The owner-name discrepancy for the Gorge plot is recorded under Trade.

## NPCs (0)

Read `src/player/conversation.ts`, `src/place/talk.ts`, `src/entities/town/residents.ts` and `town-lines.ts`. The shared input layer, touch guard and Moss's quoted line match the source read.

Not verified — Complete keyboard/controller mapping on devices, the camera settling time, per-card pixel sizes, and every resident's intro and answer path.

## Crossing (3)

Read `src/features/proto-crossing.ts` and `src/proto/crossing/index.ts`, `tuning.ts`, `sky.ts` and `world.ts`.

- Active `tod` and world-clock lighting → historical and replaced by the frozen sky (`src/proto/crossing/sky.ts:1–17`).
- Four sea rectangles still in use → former approach replaced by the shared sea (`src/proto/crossing/sky.ts:1`, `src/render/water/surface.ts`).
- Hook restores speed past soft wall → prototype disables that wall (`src/proto/crossing/index.ts:29`).

Not verified — Actual elapsed ride and skim times, all platform dimensions and look claims, and the old prototype room naming convention.

## Ball (4)

Read `src/entities/ball/state.ts`, `sync.ts`, `src/entities/town/court.ts`, `index.ts`, `src/render/water/field.ts`, `src/player/input.ts` and `hands.ts`.

- FFT wave samples → CPU samples of the visible swell (`src/render/water/field.ts:1–20`).
- Clamped vertical drag input and delayed samples → relative vertical drag and synchronous live water lookup (`src/entities/ball/state.ts:168–198`, `src/render/water/field.ts:11–23`).
- Unspecified lever placeholder → “Bring the ball back” (`src/entities/town/court.ts:80`).
- Classic spawn and back carry described as live → classic spawn is the default outside the production railway, with the ball held in the hand (`src/entities/town/index.ts:38–39`, `src/player/hands.ts:105–119,240–246`).

Not verified — Every material/restitution value, touch button transition and room handoff interval. The latency sentence is not a new measurement.

## Sky prototype (1)

Read `src/main.ts`, `src/proto/flags.ts` and `src/render/water/frozen-sky.ts`. The prototype loader is absent from the feature glob on main.

- Parked description could read as loadable → explicitly retired prototype record (`src/main.ts:43`; loader deletion in `35a68a646`).

Not verified — Archived cloud counts, optics, and old water seams or iPad cost.

## Minis (2)

Read `src/main.ts`, `src/proto/flags.ts`, the removal in `35a68a646` and the live ball targets in `src/entities/town/ball-targets.ts`.

- Active-looking flag instructions → removed loader and historical toys (`src/main.ts:43`; removal in `35a68a646`).
- Not-built list without scope → plans for this prototype, out of alpha (`35a68a646`).

Not verified — Archived golfing and hopping dimensions, bests, prompts and run timings. Home's golf target and Boathouse disc are separate implementations.

## Dino and guest (1)

Read `src/main.ts`, `src/features/dino.ts`, `src/guest/dino.ts` and `engine.ts`.

- Location described without the island → Original Island wine-cellar mouth (`src/guest/dino.ts:1–3,22`, `src/features/dino.ts:202–206`).

Not verified — Hosted resource availability, guest movement/collision and peer pose in play. The chapter's existing two-player, gamepad, touch and location caveats remain.

## Throwing (2)

Read `src/player/hands.ts`, `throw.ts`, `throw-curve.ts`, `src/physics/flight.ts`, `src/entities/frisbee/state.ts` and `src/entities/town/boathouse.ts`.

- Generic item landing reads as current → explicitly retired classic flight (`src/player/hands.ts:43–45,205–214`).
- Lockstep `gift.toss` heading reads as live → retired classic sync (`src/player/hands.ts:43–45`; `src/entities/frisbee/state.ts:44–56` for live disc presence).

Not verified — All archived tuning values and current ball/disc preview match against their displayed trajectories.

## Held (5)

Read `src/player/inventory.ts`, `hands.ts`, `src/features/held.ts` and `src/entities/frisbee/state.ts`.

- Any displaced item lands ahead → a seed bag disappears, ball and disc release through their own paths (`src/player/inventory.ts:31–37`, `src/player/hands.ts:95–102`).
- Generic charging and arriving-item behavior → specific Sprout and Throw actions (`src/player/hands.ts:81–82,205–214,235–237`).
- Shared gift operations put objects into the world → separate Owner toys and retired gift operations (`src/player/hands.ts:43–45,95–102`).
- Classic gifts and palms as providers → live examples (`src/player/hands.ts:111–120`, `src/adapters/mushroom-stall.ts:22–28`).
- Live queued gift-loss footnote → historical limit (`src/player/hands.ts:43–45`).

Not verified — Held-label layout on devices and all interaction tie-breaks and contention paths.

## Caves (1)

Read `src/features/pois.ts`, `src/pois/caves/index.ts`, `network.ts`, `src/physics/water-field.ts` and `src/render/water/underwater.ts`.

- Near-plane lens grid and wet-lens exit → camera-position test and depth-based pond fog (`src/render/water/underwater.ts:22–40`).

Not verified — Every mouth transition and safety relocation, mesh baking details and phone access/appearance audit.

## Day-night (1)

Read `src/features/sky.ts`, `src/constants.ts`, `src/render/water/flags.ts` and `frozen-sky.ts`.

- Evening awaiting a decision → opt-in prepared preview already exists (`src/render/water/flags.ts:4–6`, `src/render/water/frozen-sky.ts:329–376`).

Not verified — Historical performance comparisons and appearance of dormant content on all preview settings.

## Mushrooms (2)

Read `src/adapters/mushrooms.ts`, `mushroom-stall.ts`, `src/features/mushrooms.ts`, `src/player/hands.ts`, `src/entities/town/court.ts`, `src/place/town-plan.ts` and `server/src/host/hosted-room.ts`.

- Seeds can be thrown → throwing seeds belonged to the classic gift flight (`src/player/hands.ts:43–45,205–214`).
- Round radius stated without the Old Island implication → railway uses that rule even for seeds picked up at the classic stall (`src/entities/town/index.ts:38–39`, `src/entities/town/court.ts:25–32`, `src/adapters/mushrooms.ts:220–225`).

Possible game defect — The Original Island stand can still offer “Take” (`src/adapters/mushroom-stall.ts:22–28`), but production globally binds the sproutable area to the Round. Trying to sprout there can yield “Can't grow here” (`src/player/hands.ts:212`). This was inferred from source.

Not verified — Acceptable spots on every slope and all relay/rate-limit edge cases in a live room.

## POIs (3)

Read `src/constants.ts`, `src/physics/toy-ground.ts`, `src/entities/town/court.ts`, `boathouse.ts`, `src/features/pois.ts`, `src/pois/lighthouse/index.ts` and `src/pois/caves/network.ts`.

- Court listed as the live ball spawn → classic default and production Round spawn (`src/entities/town/court.ts:25–32`).
- Lighthouse pickup and night lamp listed as live → pickup retired and lamp dormant at fixed time (`docs/plans/server-owned-state.md:79`, `src/render/water/frozen-sky.ts:76`).
- Pond holds the live ball → pond provides still water, with ball play subject to the production bounds (`src/pois/caves/index.ts:356–362`, `src/entities/ball/state.ts:209–214`).

Not verified — Every built POI coordinate and passage clearance. The global live ball binding also makes the original cave pond's ball play worth checking (`src/entities/ball/state.ts:209–214`, `src/entities/town/court.ts:25–32`).

## Gifts (2)

Read `src/entities/town/boathouse.ts`, `src/entities/frisbee/state.ts`, `src/boogler/play.ts` and `src/sim/gift-catalog.ts`.

- Classic retirement with no later shared toy → Boathouse disc has its own Owner physics (`src/entities/town/boathouse.ts:48–66`, `src/entities/frisbee/state.ts:44–56`).
- Seeds alone are obtainable → seeds and Boathouse frisbee fit the live gift path (`src/boogler/play.ts:211–232`, `src/sim/gift-catalog.ts:18–24`).

Not verified — The disc's complete return-to-rack sequence after a present in a multiplayer room.

## Items (2)

Read `src/sim/gift-catalog.ts`, `src/features/held.ts`, `src/world/rules/boogler.ts` and `src/entities/town/boathouse.ts`.

- Classic wire state and old version note → live presence and gift command, classic operation retired (`src/features/held.ts:186–193`, `src/world/rules/boogler.ts:27`).
- Lighthouse perch source → Boathouse rack (`src/entities/town/boathouse.ts:48–66`).

Not verified — Archived catalog version history. The preserved frisbee catalog source field still says perch, reflecting its original role (`src/sim/gift-catalog.ts:18–24`).

## Social (2)

Read `src/features/ping.ts`, `honk.ts`, `voice.ts`, `src/sim/social.ts`, `src/player/account-page.ts` and `server/src/host/hosted-room.ts`.

- “Rails here” → “Rails here!” (`src/sim/social.ts:5`).
- Literal-looking square brackets around V → displayed input glyph followed by “mutes” (`src/features/voice.ts:429–430`).

Not verified — Voice audibility, reconnects, iOS routing, same-account takeover and lost PIN replies in play. Some comments still call the current labels placeholder copy. The literals read in those paths have no placeholder brackets.

## Boogler (read-only)

Read `src/boogler/hud.ts`, `play.ts`, `talk.ts`, `src/sim/gift-catalog.ts` and `src/entities/town/boathouse.ts`.

- Suspect statement — `docs/game-design/boogler.md:120` says the frisbee has no source. The live Boathouse supplies it and held catalog kinds are considered by the gift menu (`src/entities/town/boathouse.ts:48–66`, `src/boogler/play.ts:211–232`).
- Not verified — Every travel, presence and reconnect case, dialogue variant and all timing constants.

## Boogler lore (read-only)

Read `src/boogler/lines.ts` and `talk.ts`. Story threads still use the ordinary talk menu and preserve progression by thread.

- Suspect statement — Gary's `card` item is historical. The current three-kind catalog contains no card (`src/sim/gift-catalog.ts:10–34`). Leave the lore wording to the owner.
- Not verified — Every lore quotation and flags reached by each dialogue choice.

## Retired classic copy (read-only)

Read `src/sim/gift-catalog.ts`, `src/features/welcome-back.ts` and `docs/plans/server-owned-state.md:79`. The catalog still has the lines at the documented locations. The retired opening-day notice did not appear in the live source search.

- Not verified — The original exhaustive assertion about every retired adapter and prototype.

## Cross-references and player-visible copy

- `docs/game-design/controls.md:56` still presents `?proto=soapbox` in the controller contexts. `docs/game-design/glossary.md:7` uses classic `gift.toss` and `pile.take` as examples. The index at `docs/game-design.md:82–92` lists flags for the retired soapbox, minis and sky prototype chapters. These files are in the companion audit.
- The Island POI row still calls the meadow The Boogler's home while the same chapter describes his hut beside the windmill fields. That may distinguish his wandering centre from his house. The owner can settle their wording.
- Historical links to removed files in the prototype chapters and the local evidence links in Water were already present. Their targets were not re-created.
- In source read for these chapters, the bracketed draft tokens called out in Trade are not in the corresponding live string values. No confirmed player-visible literal containing square brackets or the word “placeholder” surfaced in those paths. This was not a whole-game string audit.
