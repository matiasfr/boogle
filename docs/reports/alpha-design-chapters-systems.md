Chapters checked: 12 against `origin/main` at `30cac1fb2` (world v99).
Total: 46 corrections, counting each “was → now” entry below once.
Largest: the kiln casts all 32 footings; the free Blast pipe starts the wagon rollout; production room authority and carried goods belong to the host.

This is a source audit. No game, tests, build, browser, ship check or measurement ran. Not tested on a device. The “not verified” items are still open.

## Works (3)

Read `src/sim/railway-works-layout.ts`, `src/sim/railway-sys-works.ts`, `src/entities/railway/works-view.ts`, `src/entities/railway/breaker-view.ts`, `src/entities/railway/cradle-cues.ts` and `src/entities/railway/train-view.ts`.

- Fourteen footings in all → 32 across the stall, Pier, ring bents and counterweight. `src/sim/railway-works-layout.ts:23`
- Table turn starts the roll → table turn offers the Blast pipe, and the accepted fit starts the five-second wait before the roll. `src/sim/railway-sys-works.ts:80`
- Fourth car → wagon identified by its position behind the kit car. `src/sim/railway-works-layout.ts:62`, `src/entities/railway/train-view.ts:655`

Not verified: apron and jib distances, cinematic timings, exact footings board text at every stage and older rotunda geometry.

## Trains (2)

Read `src/sim/railway-train.ts`, `src/sim/railway-lines.ts` and `src/entities/railway/train-view.ts`.

- Planned coach → current riders' coach. `src/sim/railway-lines.ts:535`, `src/entities/railway/train-view.ts:1297`
- Future operating work without the wrap-up disposition → Home seat hold and dedicated cargo trains suspended; further turnout work and railhead traveller postponed. `docs/plans/alpha-wrap-up.md:85`

Not verified: every dispatch and headway case, stand and whistle timings by halt, and the legacy coach ramp clearances.

## Garage (10)

Read `src/entities/railway/garage-data.ts`, `src/entities/railway/garage-state.ts`, `src/entities/railway/garage-view.ts`, `src/sim/railway-sys-steel.ts`, `src/sim/railway-queries-works.ts`, `src/sim/railway-works-layout.ts` and `src/sim/railway-lines.ts`.

- “Held while the line builds” → “Locked while building”. `src/entities/railway/garage-data.ts:178`
- “Held until the line is laid” → “Locked in until this line's laid.” `src/entities/railway/garage-data.ts:174`
- “Swap (once)” → “Free swap (once)”. `src/entities/railway/garage-data.ts:181`
- “Re-pick used” → “Swap used”. `src/entities/railway/garage-data.ts:175`
- “Nothing to build” → “No multi-section haul”. `src/entities/railway/garage-data.ts:516`
- Garage and pool limits without the wrap-up disposition → G-f and shared pool step 4 suspended. `docs/plans/alpha-wrap-up.md:86`
- Home-only installation account → Port Quay opens after its cave line, with a separate table selection and the same room-wide line fit. `src/sim/railway-queries-works.ts:85`, `src/sim/railway-sys-steel.ts:216`
- Village stop at 18.25 m → 21.65 m, with freight positions kept on the coach move. `src/sim/railway-lines.ts:535`, `src/world/namespace.ts:121`
- Old car totals → removed totals that omit the riders' coach. `src/sim/railway-lines.ts:535`, `src/entities/railway/train-view.ts:1297`
- “Request stop” → “Request stop: <halt>”. `src/entities/railway/train-view.ts:1232`

Not verified: all line-specific fit gates, hold and timeout timings, car clearances and exact late-route kit readouts.

## Production T1 (6)

Read `src/proto/flags.ts`, `src/sim/railway-away.ts`, `src/sim/railway-cart.ts`, `src/sim/railway-sys-away.ts`, `server/src/host/world-host.ts`, `server/src/host/host-supply.ts`, `src/entities/railway/cart-tag.ts` and `src/entities/railway/cart-view.ts`.

- “More coming” among current states → shipment quantities beneath the four live states. `src/entities/railway/cart-view.ts:28`, `src/entities/railway/cart-tag.ts:46`
- Prototype available on explicit Place link → both links open production. `src/proto/flags.ts:5`
- Unshipped supply status → historical branch account. `src/sim/railway-sys-away.ts:332`, `server/src/host/world-host.ts:48`
- Great beam and boiler recovery left to a later slice → live supply pulse handles those recoveries. `server/src/host/host-supply.ts:24`
- Any absence fills rack and cart → removed blanket promise; the credit scales with time away and remaining demand. `src/sim/railway-away.ts:35`, `src/entities/railway/cart-tag.ts:30`
- Cart trip still owed a timing proof → linked the Station 8 delivery proof and kept the reversal outside its scope. `docs/reports/alpha-proofs-timed.md:46`

Not verified: trade prices and rider throughput beyond the `railPricePct` default, freight stops, exact cart road lengths and the workshop build’s live cuts.

## Carried resources (6)

Read `src/sim/railway-queries.ts`, `src/sim/railway-queries-line2.ts`, `src/entities/railway/sources.ts`, `src/entities/railway/back-down.ts`, `src/entities/railway/works-view.ts`, `src/features/haul-stack.ts` and `src/entities/wardrobe/menu.ts`.

- Rail upgrade still to design → Rail yoke doubles the room’s rail capacity after Q1's bill makes it available. `src/sim/railway-queries.ts:90`, `src/sim/railway-queries-line2.ts:61`
- “Hands full” → “Empty your back first”. `src/entities/railway/works-view.ts:1051`
- Big pickup sets cargo beside you → also leaves ordinary cargo in an open yard within reach. `src/entities/railway/back-down.ts:30`, `src/entities/railway/back-down.ts:58`
- Drops never transfer to a rack → tap drops one piece, full set-down may use an open yard. `src/entities/railway/sources.ts:746`, `src/entities/railway/back-down.ts:58`
- No guidance on full-screen moments → they hide the temporary tag while Pause's rows stay current. `src/features/haul-stack.ts:220`
- Wardrobe swap approach feedback presented as live → identified as prototype history. `src/entities/wardrobe/menu.ts:54`

Not verified: particle counts, notch geometry, rack offsets and all UI dimensions.

## Rewards (1)

Read `src/entities/railway/reward-data.ts`, `src/entities/railway/reward.ts`, `src/render/exposure.ts` and `src/render/exposure-tuning.ts`.

- “You got the hook shot” → “The hook shot” / “Pull yourself to a ring.” `src/entities/railway/reward-data.ts:12`

Not verified: every readable-material call site, named palette adjustment and screenshot colour.

## Abilities (2)

Read `src/sim/tune.ts`, `src/sim/railway-line2-layout.ts`, `src/entities/railway/glide-device-view.ts`, `src/entities/railway/reward-data.ts` and `src/entities/railway/reward.ts`.

- Glider's sea-gate cinematic described as current → explicitly the retired prototype; the production prize stands on the summit. `src/sim/railway-line2-layout.ts:190`, `src/entities/railway/glide-device-view.ts:107`
- Shared `job.tech` / `job.gate` account without scope → prototype implementation; production uses shared railway state. `src/entities/railway/glide.ts:1`

Not verified: remote worn technology, hook course geometry and the skip/camera rules across every eligible view.

## Finds (3)

Read `src/entities/wardrobe/state.ts`, `src/entities/wardrobe/index.ts`, `src/entities/wardrobe/menu.ts`, `src/render/cosmetic-parts.ts`, `src/entities/finds/state.ts`, `src/entities/finds/index.ts` and `src/entities/railway/reward.ts`.

- Shop stock, boxes and secrets arrive later → all belong to the live wardrobe. `src/render/cosmetic-parts.ts:518`, `src/entities/railway/reward.ts:45`
- Curio shelf brings the remaining cosmetics → shelf displays finds. `src/entities/wardrobe/state.ts:254`
- Finders' bay comes with F2 → the bay displays F2's secret gifts. `src/entities/finds/index.ts:16`

Not verified: every secret's trigger and missed-box timing, individual box odds and all stowaway poses. No decision found in the audit for the speculative pillar paragraph.

## Guidance (7)

Read `src/entities/railway/station-guides.ts`, `src/entities/railway/works-lines.ts`, `src/entities/railway/boiler-view.ts`, `src/entities/railway/back-down.ts`, `src/entities/railway/cart-tag.ts`, `src/entities/railway/cart-view.ts`, `src/sim/railway-queries-line2.ts`, `src/proto/flags.ts` and `src/features/jump-in.ts`.

- Production guides and Jump in disposition unstated → guides read accepted rows, and Jump in opens a separate seeded room when visible; removal postponed. `src/entities/railway/station-guides.ts:1`, `src/features/jump-in.ts:1`, `docs/plans/alpha-wrap-up.md:89`
- Boiler always uses dropped pickup reach and blocks any load → ordinary cargo sets down first, a big load or held item can block the pickup. `src/entities/railway/boiler-view.ts:661`, `src/entities/railway/back-down.ts:30`
- Objective absent on both links → production works objective, with exact ending prompts. `src/proto/flags.ts:5`, `src/entities/railway/works-lines.ts:38`, `src/entities/railway/works-lines.ts:158`
- Oldest visible tab described as the active room authority → prototype history. `src/adapters/railway-session.ts:1`
- Cart forge recall described as available on explicit Place link → retired prototype control. `src/proto/flags.ts:5`, `src/entities/railway/cart-view.ts:330`
- Live Delivered/Ready tag → prototype words; production hides the tag when service is off. `src/sim/railway-queries-line2.ts:100`, `src/entities/railway/cart-view.ts:330`
- 16-rail first shipment plus final shipment at Station 5 → one shipment can carry the full 24 rails. `src/sim/railway-cart.ts:20`

Not verified: every guide line, timing and reach value, cue table entry and boiler shot dimension.

## Sound (2)

Read `src/render/audio.ts`, `src/render/audio-tuning.ts`, `src/render/ambience.ts`, `src/render/fanfare.ts`, `src/render/place-sfx.ts`, `src/fall/index.ts`, `src/features/acts.ts`, `src/features/ending-card.ts`, `src/entities/railway/tools.ts` and `src/entities/railway/glide-wind.ts`.

- Live arrival/ending and reward mix absent from the chapter → fall and thanks card play the shared Music recipe; the act sting and reveal fanfares have their own cues. `src/fall/index.ts:239`, `src/features/ending-card.ts:59`, `src/render/fanfare.ts:79`, `src/render/reward-reveal.ts:251`
- Listening table without production routing → second jump, hook and cloth cues on Work; glide wind on Ambience. `src/entities/railway/tools.ts:403`, `src/render/place-sfx.ts:163`, `src/entities/railway/glide-wind.ts:1`

Not verified: area-by-area ambience, perceived loudness, the offline recipe’s parity and all axe animation/particle timings.

## Architecture (3)

Read `src/proto/flags.ts`, `src/world/namespace.ts`, `server/src/host/world-host.ts`, `src/adapters/railway-session.ts`, `src/entities/wardrobe/state.ts`, `src/entities/finds/state.ts` and `src/place/look.ts`.

- Prototype localStorage/slices account with no current entry point → v99 host rules and durable room state, browser mirror and personal browser cosmetics/finds. `src/proto/flags.ts:5`, `src/world/namespace.ts:178`, `server/src/host/world-host.ts:48`, `src/adapters/railway-session.ts:1`
- Active ECS work unstated → further adoption postponed. `docs/plans/alpha-wrap-up.md:90`
- Default URL described inside prototype water history and original look plan called to-dos → early Place entry and original look pass. `src/proto/flags.ts:5`, `src/place/look.ts:1`

Not verified: current water/terrain implementation parameters, look query options in production, and older geometry/batching claims.

## Measured (1)

Read the historical chapter and `docs/reports/alpha-frame-times.md` and `docs/reports/alpha-proofs-timed.md`.

- Historical readings lacked a current pointer → linked the alpha frame and timed proof reports; all readings retained. `docs/reports/alpha-frame-times.md:7`, `docs/reports/alpha-proofs-timed.md:1`

Not verified: original local evidence files or timings. No readings were repeated.

## Cross-references and possible game defects

- Other job, `docs/game-design/place/run.md:132`: the eighth freight crate is described as opening the forge. The production forge account describes the roof crew starting when the forge lights. Check against the live forge view before retaining the freight trigger.
- Other job, `docs/game-design/place/town.md:88`: bracketed welcome-back text reads as literal copy. The produced string has no brackets. `src/features/welcome-back.ts:160`
- Related report, `docs/plans/alpha-sound-audit.md:3`: the opener still says no arrival or ending music callers. Both now exist. `src/fall/index.ts:239`, `src/features/ending-card.ts:59`
- Possible player-facing defect: the live Rail yoke reward and verb still contain brackets. `src/entities/railway/reward-data.ts:9` (Confirmed by the orchestrator and fixed in the ship that carries this report: “Take the yoke” and “A rail yoke”, drafts for the owner’s edit.)
- No differing quoted line of The Boogler's was identified in the checked claims.
