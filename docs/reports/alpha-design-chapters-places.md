Chapters checked: 13 against `origin/main` (world v99).
Corrections: 64.
Largest corrections: the full route and ending, automatic Saltpan freight, and the Camp axe handoff before engine wake.

Source-only audit. The requested map command stopped on a missing `oxc-parser` dependency. No game, test, build, browser, look or bot ran. Not tested on a device. Known proof gaps are listed under each chapter. No suspect quotation of The Boogler's copy surfaced in the lines checked.

## run

- Code read — src/entities/railway/beam-drag.ts, greeter.ts, reward.ts, stations.ts, works-lines.ts and forge-finish.ts; src/sim/railway-line-layout.ts, railway-line2-layout.ts, railway-cart.ts, railway-queries.ts, railway-sys-line1.ts, railway-sys-line2.ts, railway-sys-away.ts, railway-sys-trains.ts, railway-route.ts, railway-sys-route.ts, railway-trade-layout.ts and railway-sys-steel.ts; src/features/ending-card.ts; src/proto/flags.ts
- Proper axe required for the beam → first axe can fell the great tree (`src/sim/railway-sys-line1.ts:279–296`)
- No regrowth → room supply pulse regrows trees (`src/sim/railway-sys-away.ts:246,309; src/sim/railway-supply.ts:5`)
- Permanent felling → ordinary tree renewal (`src/sim/railway-sys-away.ts:309–325`)
- Wake it up prompt → Take axe handoff and engine wake on funding (`src/entities/railway/greeter.ts:218; src/sim/railway-sys-line1.ts:131–145`)
- Multi-axe at wake → accepted axe handoff before wake (`src/entities/railway/greeter.ts:218; src/entities/railway/reward.ts:285–287`)
- 16 rails and two Q5 trips → 24 rails and one Q5 trip (`src/sim/railway-cart.ts:20; src/sim/railway-line2-layout.ts:98–99`)
- Prototype train-fed forge roof and town building → hand-fed roof and live settlement freight (`src/entities/railway/forge-finish.ts:1–5; src/sim/railway-trade-layout.ts:85–140; src/sim/railway-sys-steel.ts`)
- Prototype ending at the Pier → built route through Ring Island and back to the Original Island (`src/sim/railway-line2-layout.ts:113–144; src/sim/railway-route.ts:164–272; src/sim/railway-sys-route.ts:199–205; src/features/ending-card.ts:52`)
- Present-tense prototype save contract → retired prototype history (`src/proto/flags.ts:5; src/sim/railway-sys-trains.ts:418–427`)
- Stale status for crystals → personal finds (`src/entities/town/town-lines.ts; src/entities/railway/forge-rewards.ts`)
- Old objective correction as current status → historical correction (`src/entities/railway/works-lines.ts:103–109`)
- Trains come last → trains wake before the later railway (`src/sim/railway-line2-layout.ts:113–144`)
- Local station 1 numbering → Station 4 (Q1) (`src/entities/railway/works-lines.ts:103; src/sim/railway-line2-layout.ts:41`)
- Local station 3 numbering → Q3 (`src/sim/railway-line2-layout.ts:69–93`)
- Local station 4 numbering → Q4 (`src/sim/railway-line2-layout.ts:83–93,154`)
- Local station 6 numbering → Station 9 (`src/place/layout.ts:350; src/sim/railway-line2-layout.ts:113–124`)
- Local station 6 numbering → Station 9 (`src/place/layout.ts:350; src/sim/railway-line2-layout.ts:113–124`)
- Former objective string presented as live → historical wording (`src/entities/railway/works-lines.ts:103–109`)
- Present-tense cargo description → historical prototype behavior (`src/proto/flags.ts:5`)
- Not verified — Opening walk lengths, shot and cue timings, every seat and retry detail, early cosmetic odds and score awards. The historic prototype cargo keys have not been checked against the retired build.
- Cross-references to check in the other chapters — Check guidance’s old wake/axe references and the wording of the late-route objective in works. Check rewards against the as-built gift catalog.
- Possible game defects — None found in this read.

## line-1

- Code read — src/entities/railway/greeter.ts, reward.ts and hook-view.ts; src/sim/railway-line-layout.ts, railway-queries.ts, railway-sys-line1.ts, railway-sys-line2.ts and railway-sys-away.ts; src/world/namespace.ts and railway-namespace.ts; dev/look/bots/railway/quarry.ts
- Unshipped slice → production railway (`src/sim/railway-line-layout.ts:24–27`)
- 40 logs → 32 logs at T3 (`src/sim/railway-line-layout.ts:27`)
- Branch-only scope → historical slice records (`src/sim/railway-line-layout.ts:24–27`)
- Two stone per hit throughout → one before T3 is funded, two after (`src/sim/railway-sys-line1.ts:114; src/sim/railway-queries.ts:105`)
- Later-slice-only features → built route features (`src/sim/railway-sys-line2.ts:153,292; src/entities/railway/hook-view.ts:24; dev/look/bots/railway/quarry.ts:381,397`)
- v10 as current → v10 history and v99 room names (`src/world/namespace.ts:178,191; src/world/railway-namespace.ts:5`)
- Obsolete dev spine and proof claim → earlier build context (`src/proto/flags.ts:5; src/world/namespace.ts:178`)
- Stop pending owner verdict → preserved owner question without a hold (`docs/plans/alpha-wrap-up.md:44`)
- Not verified — Historical CI and broker results, timber approach measurements, rack render quantities and gift routing at every destination.
- Cross-references to check in the other chapters — Check production-t1’s old wake wording against the accepted handoff in greeter.ts. Check carried-resources for pre-T3 stone yield.
- Possible game defects — None found in this read.

## line-2

- Code read — src/entities/railway/halt-map.ts, leaf-view.ts, crossing-view.ts, car.ts and works-lines.ts; src/entities/ring-meet/view.ts and src/entities/ring-steel/view.ts; src/sim/railway-line2-layout.ts, railway-lines.ts and railway-sys-ring.ts
- Six-stop v26 map → live Railhead and Ring Island stages (`src/entities/railway/halt-map.ts:50–53`)
- Glint owed → rivet glints when the leaf lands (`src/entities/railway/leaf-view.ts:6; src/entities/ring-meet/view.ts`)
- Fender as the next step → present crossing behavior only (`src/entities/railway/car.ts:32,94; docs/plans/ring-island-crossing.md:92`)
- Generic placeholder status → exact steel works heading (`src/entities/ring-steel/view.ts:35,169–175`)
- Not verified — Wheel offsets and the eased bend envelope, cumulative playtest measurements, all moving-head boarding cases, and the exact splash, pawl and bracket effect coverage. The legacy long-boiler objective sequence and the current long-engine collider fit were not traced end to end.
- Cross-references to check in the other chapters — Check trains for pre-Railhead maps and any wording about already-shipped fender behavior.
- Possible game defects — Players may still be carried along the Ring Island track when hit at the plank crossing. The car uses kinematic collision and deck carry, and the proposed sideways fender is still unchecked in the crossing plan. See src/entities/railway/car.ts:32,94 and docs/plans/ring-island-crossing.md:92. Current extent unverified.

## far-head

- Code read — src/sim/railway-line2-layout.ts and railway-cart.ts; src/entities/railway/sea-gate-view.ts and sea-gate-shot.ts; src/world/namespace.ts
- Bare v20 status → historical proof version and current frozen world (`src/world/namespace.ts:178`)
- Not verified — Exact sightlines, hook-to-jamb distance, shot framing, effect timing and historical seam-walk samples. No quiet Far Head timing was collected here.
- Cross-references to check in the other chapters — Check measured for old Far Head timing being used as a current estimate.
- Possible game defects — None found in this read.

## bell-rock

- Code read — src/sim/railway-route.ts; src/entities/route-greybox/leg-view.ts, leg2-layout.ts and phase-guides.ts; src/content/levels/leg2.ts
- Layout-only description in present tense → original massing in past tense (`src/entities/route-greybox/leg-view.ts:1597,1618`)
- Free cam or swimming only → built rail access to both levels (`src/sim/railway-route.ts:181,194`)
- Separate work → S5/S6 deferred pending the owner's walk (`docs/plans/alpha-wrap-up.md:78`)
- Connected (placeholder) → Connected (`src/entities/route-greybox/leg-view.ts:125,1465`)
- Telemetry-only and blanket placeholder status → current boards and prompts described directly (`src/entities/route-greybox/leg-view.ts:1506–1509`)
- Not verified — Old stall board variants, every pad dimension and crossover distance, and whether the lower slipway is the sole swimming exit at all tide/approach positions.
- Cross-references to check in the other chapters — Check guidance’s West landing survey description for old station scope, and works for the current incline frame.
- Possible game defects — None found in this read.

## high-gorge

- Code read — src/sim/railway-lines.ts, railway-route.ts and railway-sys-route-kit.ts; src/entities/route-greybox/leg-view.ts; src/entities/railway/halt-map.ts; src/content/levels/gorge.ts
- Old stack halt name → numbered Stack head name (`src/sim/railway-lines.ts:168`)
- Old stack halt name → numbered Stack head name (`src/sim/railway-lines.ts:168`)
- Blanket placeholder and presentation status → documented labels without the old status (`src/entities/route-greybox/leg-view.ts:116–121,317,1420`)
- Pickup and barrier conflated with old plate placement → exact board states and first-frame placement (`src/entities/route-greybox/leg-view.ts:1404–1420,1588–1600`)
- Not verified — Bridge and cutting dimensions, authored massing counts, exact display scales, full temporary-head retention behavior and train unload arcs.
- Cross-references to check in the other chapters — Check guidance for the old incline barrier position and the distinction between pickup prompt and plate.
- Possible game defects — None found in this read.

## canopy

- Code read — src/sim/railway-route.ts, railway-queries-route.ts and railway-sys-route.ts; src/entities/route-greybox/leg-view.ts, phase-guides.ts and canopy-town-plots.ts; src/entities/railway/works-lines.ts; src/features/ending-card.ts
- Placeholder meeting board → live board, prompt, and shared arrival with a local card (`src/entities/route-greybox/leg-view.ts:1303,1655; src/sim/railway-sys-route.ts:199; src/features/ending-card.ts:112`)
- Obsolete objective list and telemetry-only claim → exact cloth objective (`src/entities/railway/works-lines.ts:36,42,63–70; src/entities/route-greybox/leg-view.ts:1506–1509`)
- Ride objective alone → post objective after the halt is reached (`src/entities/railway/works-lines.ts:38,158; src/entities/route-greybox/leg-view.ts:1508–1509`)
- Unqualified objective text → play record objective (`src/entities/route-greybox/leg-view.ts:1506–1520`)
- Unqualified objective text → play record objective (`src/entities/route-greybox/leg-view.ts:1506–1520`)
- Local card after live change → explicit restore and late-join baseline (`src/features/ending-card.ts:88–92,112–130`)
- Not verified — Every platform dimension and terrain clearance, full Canopy toy response rules, and the ending card across every blocked local state.
- Cross-references to check in the other chapters — Check guidance for the post cue after the final halt and abilities for the distinction between the Needle Bell glider and Canopy cloth.
- Possible game defects — Lantern Notch has no dedicated return cue to Bell Rock. This is listed as P3 and left in docs/plans/alpha-punch-list.md:98. The return uses the bay row in src/sim/railway-route.ts:250–259 and reverses direction before the causeway on the ns row at :263–272.

## port-quay

- Code read — src/sim/railway-route.ts, railway-queries-trade.ts, railway-trade-layout.ts and railway-sys-route-kit.ts; src/entities/route-greybox/massing-quay.ts, quay-roundhouse.ts and leg-view.ts; src/entities/town/plot-board.ts; src/world/namespace.ts
- Request-only Saltpan description → automatic outward salt service and the second plot's trigger (`src/sim/railway-queries-trade.ts:139,190; src/sim/railway-trade-layout.ts:125,204; src/entities/town/plot-board.ts:25`)
- Roundhouse mounting next → Roundhouse mounted (`src/entities/route-greybox/massing-quay.ts:22; src/entities/route-greybox/quay-roundhouse.ts:13`)
- Local branch → version that introduced the built Wall (`src/world/namespace.ts:151; src/sim/railway-route.ts:241`)
- Not verified — The five-bay clearance figures, ramp and platform measurements, and the complete timing and rider precedence for Kit 6.
- Cross-references to check in the other chapters — Check trains for Saltpan freight waiting for the Wall bill. Check garage for wording that implies suspended G-f or separate cargo trains are live.
- Possible game defects — None found in this read.

## west-cove

- Code read — src/proto/flags.ts; src/place/terrain.ts, land.ts and cove.ts; dev/look/bots/railway/opening.ts
- Separate Place variants → the current game and its retired alias (`src/proto/flags.ts:5; src/place/land.ts:1`)
- Cove walk presented as current first bot beat → historical access proof (`src/place/terrain.ts:550–575; dev/look/bots/railway/opening.ts`)
- Not verified — Exact triangle, field and texture counts, material tuning totals, sampled support slope and idle-motion fixture results.
- Cross-references to check in the other chapters — Check measured for provenance of the cove geometry and timing figures.
- Possible game defects — None found in this read.

## meadow

- Code read — src/place/meadow-flowers.ts, meadow-field.ts and meadow-flags.ts; dev/ground/meadow-audit.ts
- About 1 ms rendered as a cost estimate → historical sample under load (`src/place/meadow-flowers.ts:74–84`)
- Not verified — Per-tier triangle totals, drift counts across the entire keep map, exact bake times and the historical collider audit totals.
- Cross-references to check in the other chapters — Check measured for the older under-load meadow estimate.
- Possible game defects — None found in this read.

## needle-bell

- Code read — src/entities/railway/hook-path.ts and hook-view.ts; src/place/tech-layout.ts; dev/look/bots/railway/quarry.ts and play.ts
- Downward reload proof still owed → fixture covers t2 to t1 (`dev/look/bots/railway/play.ts:53–62`)
- Not verified — Drop-return distances and historical passes, exact camera and ring-visibility bounds, and motion/audio timings across all controls. The reload fixture was read only.
- Cross-references to check in the other chapters — Check abilities and guidance for old claims that the downward reload case has no fixture.
- Possible game defects — None found in this read.

## landscape

- Code read — src/place/home-station.ts, layout.ts and terrain.ts; src/content/levels/lookout.ts; src/entities/lookout/view.ts; src/entities/railway/home-station-view.ts and turnout-route.ts
- Separate Place telescope until D1 → retired address opens the current game (`src/proto/flags.ts:5`)
- Built automatic turnouts only → built behavior and owner disposition for further work (`src/entities/railway/turnout-route.ts; docs/plans/alpha-wrap-up.md:90`)
- Not verified — Full Home clearances, rack geometry measurements, static-clearance audit samples, terrain spans and all exterior sightlines.
- Cross-references to check in the other chapters — Check architecture for a separate current Place entry, and measured for home-layout samples from older commits.
- Possible game defects — None found in this read.

## town

- Code read — src/place/town-blockout.ts, home-station.ts and railway-names.ts; src/content/levels/town-blockout.ts; src/entities/town/blockout.ts, rooms.ts and town-lines.ts; src/entities/railway/greeter.ts; src/features/welcome-back.ts; src/proto/flags.ts
- Planned unveiling as a follow-up → scaffold stays in the alpha (`src/content/levels/town-blockout.ts:66–75; docs/plans/alpha-wrap-up.md:116`)
- Production shore and separate Place worker → Sleeves at Home (`src/proto/flags.ts:5; src/place/home-station.ts`)
- 34 m with a later caveat → current 48 m door range (`src/entities/town/rooms.ts:84,565`)
- Bracketed draft → display name (`src/place/railway-names.ts:18`)
- Bracketed source comment → displayed row (`src/features/welcome-back.ts:160–161`)
- Grey blocks described as live → B3 history (`src/place/town-blockout.ts:9,30–36`)
- Permanent grey blocks → live outlined plots with mats (`src/place/town-blockout.ts:9,30–36`)
- Statue later → unfinished statue stands (`src/content/levels/town-blockout.ts:70–75`)
- Not verified — Every furniture and plot dimension, shop price arithmetic, room and memory edge cases, train-set scales and cadence, and historic draw totals. Driver dialogue stays with the owner.
- Cross-references to check in the other chapters — Check guidance for the off-shore Sleeves wording and rewards for pre-Round wardrobe or shop staging.
- Possible game defects — None found in this read.
