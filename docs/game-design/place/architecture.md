# Place ? Prototype architecture and departures from the brief

[Place overview](../place.md)

## Departures from the brief

The default URL and the retired `?proto=place` entry both open the production railway. A WebSocket room owns shared rules and saves, including carried goods. The browser mirrors the room and keeps personal cosmetics and finds locally. The alpha freezes `WORLD_NS` at `v99` ([alpha wrap-up](../../plans/alpha-wrap-up.md#open-questions)). The prototype architecture below records the earlier Place implementation.

The machine doesn't come back by train: line 1 ends at the village, so it's already there, and a turntable hands it to line 2. The graybox turntable has a pale rim and paired dark rails within its existing disc footprint; collision and turning motion are unchanged.
Far Head and the extended grid aren't in `npm run level-check`, which doesn't know this land: `node dev/economy/place-level.ts` floods it from spawn at the player's slope limit and lists what's reachable in each state of the job.
Its cradle isn't solid, unlike the rest of it: a second shape on the flatbed's body made you fall through the deck (see below).
Most buildings are solid blocks you can't go inside; three you can (above).

## How it's built

The owner postponed further ECS adoption on 30 November ([alpha wrap-up](../../plans/alpha-wrap-up.md#what-happens-to-each-committed-effort)).

Static station kit batches and log pictograms use instance bounds for scene and shadow frustum culling.
Bounds refresh after placement and after asynchronous kit geometry replacement. Track kit batches invalidate
their sphere when a matrix changes, so the next render includes newly placed and falling pieces; settled
matrices incur no additional updates. Moving stock and terrain retain their existing culling policy.

The 6 November place-kit draw pass retains the existing shared-material batches, vertices, transforms,
instance indices and caster flags. Wood grain depends on local coordinates and instance index; regrouping
it would change pixels. The compatible feeder steel was already merged. This pass therefore enables bounds
on existing batches rather than introducing further merges or spatial-cell regrouping (art-kit-pipeline H5).
At matched solo production poses, named kit main + shadow draws fell from **18 + 14 to 14 + 3** at town,
**18 + 15 to 14 + 10** at T1 and **17 + 14 to 6 + 3** at cove. The existing
`dev/look/evals/place-draws.ts` measures actual backend calls; `place-kit-draws.ts` supplies the three poses.
Frozen same-state bounded/unculled comparisons changed **0 of 576,000 pixels** at each pose, with exact
repeat probes. These are Local presentation changes, with no collision, lockstep, shared-state or save change.
The full solo Place bot passed all expected beats with no graphics errors. No frame-time or device claim.

Trees remain instanced, with only active hit/fall poses updated. Standing trees have removable
static trunk bodies; this checkout already had the decorative colliders batched on one body,
so conversion adds body ownership rather than 362 previously absent trunk collisions.
The shared catalog retains planting exclusions. A fall tests its swept crown/trunk against
paths, future rails, station approaches, buildings and spawn, trying alternate directions.
Where no long footprint fits, an ordinary tree collapses at its base and leaves a low stump.
Settled logs are static; they are not a Rapier rigid-body pile. Contact blobs cover stumps
rather than retaining the old broad scenery-canopy patch.

Tree co-op stays inside the existing **prototype** authority/localStorage boundary. The stable
`placeCoop` message and presence tag names participating peers. The authority orders harvest, returns a matching request receipt,
and records issued wood/work. A follower reserves offered bag room and awards only an accepted
receipt once. Saved `treeHarvestV1` records contain all accepted tree work and felling; the duplicate legacy felled-ID/yaw representation is removed. Accepted logs
belong to the personal bag immediately; log flights only present that award, so a mid-flight
save retains it. This is not server-durable lockstep persistence: an authority crash before
replication/save remains a prototype limitation. Normal reload, duplicates, final-hit races
and snapshot restoration are checked through the existing look harness.

Round 4 visual repairs: the avatar uses its articulated sun shadow without a second square terrain patch. Short timber feet support sleepers at shallow ground transitions. Settled train crates have box colliders on the car's existing kinematic body; the carry surface follows each crate top while keeping the same platform identity. Loading and unloading under a standing rider adjust their support height without adding launch velocity; flying crates have no collision. Cart cargo behavior is unchanged.

Local, all of it, in localStorage per room (`boogle-place-v4` for solo, `boogle-place-coop-v2` for co-op; stable labels without migration). What's kept is in one place: `job.ts` holds `job` (the shared state, including `rung`, `score` and `ways`) and a list of **slices**: `sharedSlice(key, { get, set })` for what a `&coop=1` room has in common (saved and in the snapshot), `personalSlice` for what's this tab's own (saved only). Your position and facing are personal: while moving they save about every five seconds and on leaving. Reloading returns you to safe ground there; water, building footprints and moving platforms return you to spawn. Start over returns you to spawn. `index.ts` is thin; its comment maps the modules. Your back's log count is kept in `chop.ts` and drawn by the
game's bundle through `backSeam` (`src/features/haul-stack.ts`), with rails, a sack of stone, a pack frame and a big thing on your shoulder on the avatar. Pieces in the air are one instanced pool (`pieces.ts`, `send`); pieces joining a build fall from above
(`dropSet`), never scaled. Every building but the forge shares one construction set (`sites.ts`): its plan is the forge's, in a function. Boxes and the two tapered gable shapes use three instanced draws and three shadow draws for the town. Each house-plan gable keeps three roof-phase pieces: a base course and two tapered courses meeting the roof slopes. They fall separately, with the same build order, cutaway group and collider timing.

Gold pickups and secret-box discoveries save separately as bounded personal histories. The former `finds` key is no longer migrated. Opening a cosmetic box saves its reward and removes that box from the waiting list together, before the reveal finishes. Reloading during the reveal keeps the reward without reopening its box; other waiting boxes remain. These histories and cosmetics stay local to this browser and room, outside shared snapshots.

Each line's track is one instanced set sorted by where the machine drops each piece; 2 m slab colliders join as it passes. The
machine is the kit's look on two kinematic platforms; it advances in the physics step. Trains are the same kind of car on a small state machine (`rail.ts`: target stop, signed speed, dwell), not a clock, so a call can send one straight somewhere; `&coop=1` nudges it to the authority's. Pending local nudges are discarded on a full snapshot or authority election: a correction against the previous position must not move the restored train. A flatbed with a compound shape lost its deck collider in testing, so the flatbed stays a single box.

The land is one height function on a 2 m grid (`terrain.ts`, no three.js; 760 x 540 m with Far Head), drawn as one faceted mesh and collided as one heightfield. From the crossing: the
far plane and fog range (`src/proto/crossing/sky.ts`); production water owns the sea and frozen sky, the speed put back past the 237 m soft wall, the player's CCD
off. Numbers: `TUNE`, the bills (`LINKS`, `FORGE_BILLS`) and the plots (`TOWN`) in `src/place/layout.ts`. The run: `run.ts`. Rungs: `ladder.ts`. Cart and rack: `depot.ts`. Trains and cargo: `cargo.ts`; stations: `halts.ts`. Moments and the pull-out: `celebrate.ts`, through the existing `camConstraints` seam. Gifts, shelf and mounts: `gifts.ts`. Little guys: `folk.ts`. Crystals: `crystals.ts`. The town you go into: `town-life.ts` wires `rooms.ts`, `house.ts`, `shop.ts`, `museum.ts`, `residents.ts`, `talk.ts`, `growth.ts`; every word in `town-lines.ts`. Look evals: `dev/look/evals/place-job.ts`, `place-act.ts` and `place-town-coop.ts`.

The look (`src/place/look.ts`) is the default. It overrides `tod`. `&look=off` gives the old look; `&look=ground,light,contact,kit,mats,gtao` gives single layers (`all`, the default, leaves `gtao` out). Original look pass: [look-pass.md](../../plans/look-pass.md).

The staged [water graduation](../../archive/plans/water-graduation.md) registers the finalized `terrain.ts` grid after
`buildLand()`, through `water.ts`. Its valid world bounds are x 740–1520, z −280–260; the last row and column are
included explicitly rather than accepting `H`'s exterior −6 fallback as real ground. The Local shore atlas uses a
1024 m / 512² core and an 80-texel halo (2 m/texel); all eight resident layers are bounded, and an overflow reports
instead of evicting a visible shore. Bed/coast stays separate from projected obstacles used by wave shelter.
This registration supplies the production sea without reshaping Round 4 terrain.

The early Place entry used the [production water](../water.md), sampling the actual gorge/shore
provider. The old sea, crossing rectangles and separate demo are archived. `water=old` and `water=new` no
longer select a sea. The classic island, at the world's origin, shares this sea (6 November).
One late-morning atmosphere bake (`tod=0.24`) completes behind loading, with fixed-gain **Neutral** output.
It replaces the moving day/night sky, sun/moon billboards and faceted clouds; there is no sunset or night
on this path. Night-gated fireflies and lighthouse beams remain off wherever those systems are present;
future day/night-only activities need deliberately chosen times. Existing camera clip distances, fog range,
terrain remain; the 5 November colour defaults above own the palette. Swimming follows bounded asynchronous samples of those waves, and splash depth uses the registered
bed rather than the home island. Query-age limits, fallback and diagnostics are described with [home water](../island.md).
The beach ball's existing home-island return bounds remain unchanged; this does not introduce a place ball toy.

Surface swimming is automatic. Fast falls (at least 14 m/s) retain downward momentum for a plunge, then
buoyancy returns the player to the surface; there are no manual dive controls or breath mechanics.
Since 10 November the camera under the surface sees one flat fog toward the sea's deep colour
([water](../water.md#the-sea-10-november-2026)); marine snow and surfacing droplets were removed with Ultra.

With new water, the terrain includes its real submerged triangles and receives wave-driven caustics plus swash wetness
through material patches, preserving the look's colour/normal nodes. Only built trestle legs register water contacts;
resetting/removing their solids removes the corresponding contacts. Their analytic foam/spray footprints do not rebake
the shore atlas and never treat bridge decks as seabed. Dry bank/deck surfaces remain dry receivers.
