# Place ? West cove

[Place overview](../place.md)

### The shore: the west cove

**The west cove is the shore (6 November).** The owner chose it over the plain grey-box coast ("I really like the cove. It
looks a lot nicer."), so every Place entry has it: the default game, the production railway and the other Place variants
share one terrain, one collision surface and one sea. The earlier `terrain=cove` flag, its `proto-place-cove` room, its
prototype-card variant and the `coveView=shape|dry` art views are gone; there is no alternative coast. Its gameplay role is
a vista and natural boundary beside the arrival climb, not a new reward destination or required route. From the first turn
at world (813,10), the broad path leads toward (823,28) and town while the cove sits to the right. The low pocket remains
physically accessible for an optional pause and return; no reward, directed side path or invisible barrier is added. The
default playthrough bot walks the pocket beach dry and back up the climb as its first beat, which proves access, not
newcomer motivation. [Round-six rationale](../../plans/terrain-pilot.md#round-6--gameplay-rationale-before-the-look)
records the source-backed choice before the look revision. Previz supplies reference, not a matching target.
One headland at local z 34–74 rises out of the beach and wraps into the positive-z cove shoulder;
the bounded inland blend stops before town and protects the complete landing fade, path shoulders and rail formation.
The heightfield owns the sandy pocket, submerged shelf and backing slope. A bounded one-metre patch at local
x -212…-160, z 16…78 refines the surface; the rest keeps its two-metre grid. Five disjoint heightfields match
the rendered surface, and protected route samples retain their original heights. One connected rounded cliff and
three low rounded waterline buttresses use two opaque cullable batches and the exact same
1,942 triangles for collision. The toe shares the face's skin and rounded cap, with no intersecting end-wall ramp or
small stepping fragments. The rear return and nose closure are fitted below the finished soil, retaining one
rounded mass without exposed end-wall slivers. The shore adds 6,778 render triangles in total (4,836 of them the fine patch).
Beyond local z48, the far cap begins its return earlier, easing into the buried backing across a wider shoulder;
the played toe and front lip retain their positions. This removes the steep exposed rear-return strip.
No added lights, post passes or per-frame terrain uploads.
The pocket has a gentler beach profile: the first 0.3 m above water spans about 1.9 m at local z 40.
Bounded carving and backing-height matching retain the complete route protection mask.
The owner's smooth Odyssey base and adjustable Sunshine strata follow the [revised pilot plan](../../plans/terrain-pilot.md).
Island-aligned triplanar rock and planar turf pigment use three original 512² linear RGBA8 maps (4 MiB with mips).
Slope and elevation select semantic layers; authoritative path coverage stays separate from pigment. A broad soil-slope
field stabilizes coverage independently of lighting normals. An 80 × 70 R16F texture (11,200 bytes, no mips)
reconstructs a regular two-metre sampling of the soil slope with bicubic filtering, so protected coarse triangles do not
stamp square or diagonal corners into the pigment border. It uploads once and is disposed with its ground
material; it replaces the per-vertex slope buffer. Actual surface slope limits turf eligibility near the walkable
cutoff, without applying the full rock/turf selection a second time,
so steep barriers remain sandstone. Branch-free microheight blending keeps texture sampling outside divergent
per-pixel conditionals before a soft turf edge; original grouped blade
strokes and a restrained under-lip shade replace broad turf noise. The kit has a small
opaque cap overhang. Sand takes priority on low walkable beach slopes; turf is suppressed at the wet shoreline.
Golden sand, orange sandstone and richer green turf use unequal sediment beds, three related pigments by default,
slow lateral warp and slight edge erosion. Thin dark accent lines are removed at the owner's round-seven request;
the broad irregular warm beds remain. Bedding is restricted to exposed steep rock;
gentle shoulders stay plain. Defaults are strength 0.6, bed scale 2.4 m and irregularity 0.6; the rock/turf threshold
is normal-Y 0.8 with a 0.12 blend, and bedding fades at 0.68 with a 0.1 blend. The cap and soil share a bounded
static tangent field and semantic cap coverage at their join, avoiding a lighting crease or isolated painted strip.
Cap coverage stores the weight and its premultiplied turf contribution: zero-weight corners no longer pull an
interpolated target toward rock and create orange pinholes. These material repairs preserve the approved #1034
geometry, protected routes, two kit draws and 6,778 added render triangles. Total cove texture storage is
4,205,500 bytes, within the 4.33 MiB proof envelope; no extra light or pass is added.
These presentation fields leave the shared support positions and collision triangles unchanged.
All 63 look settings are local tunables
(`cove.*`); none changes collision or simulation. Idle Buddy cancels gravity tangent to actual walkable static support
while retaining normal pressure, so standing on the beach does not slide. Moving input, swimming, moving decks, jumps and
upward impulses keep their normal behavior. Seven sampled eight-second post-stop assertions remain in the motion fixture;
results are sampled, not exhaustive contact coverage.
The [prior assessment](../../research/terrain-pilot-followup.md) preserves round-two evidence, which predates this geometry.
Water depth comes from the same terrain/solid surface. (Since 10 November there are no wave obstacles, swash, film or
sand foam: the receivers keep wetness, caustics, the damp band, pores and sheen; see
[water](../water.md#the-sea-10-november-2026). The rest of this paragraph is history.) Existing receiver
wetness and caustics stay separate from water foam. Cove sand adds the Ultra Water demo's damp pigment,
footprint-faded ripples and thin-film sheen using the existing swash/drying clock. Persistent dampness and dynamic
drying contributions remain separate, so the static band cannot mask recovery between waves. The stronger drying
contrast uses the existing backwash clock; filtered sand-tinted foam covers sand only. Cove rock contact uses the
ocean's contact foam rather than the former dotted ground-swash lace. Submerged cove sand remains continuously wet
below the swash sampler's −0.3 m cutoff, avoiding an angular dry-colour contour underwater; exposed sand still dries
with the shared backwash clock.
Local presentation and static Owner collision; no new save or lockstep state, so `WORLD_NS` did not move. H uses the
actual grid triangles plus kit surfaces. The tree catalog is captured before the shore is shaped, so tree IDs, harvest
state, progression and The Boogler's copy are unchanged. Owner playtest and device validation remain pending.
Serves DESIGN.md 11, Show, don't tell. The cove's collision audit is `npm run level-check -- --cove` (its look eval
`terrain-cove.ts` was deleted in M13c).

*Deleted in M13e (a `?proto=place` address now joins a shared room, whose land must not change):*
`?proto=place&water=new&shelf=demo` was a Local geometry-only A/B experiment. It copied the owner's measured Ultra
Water bearing-95 beach profile onto the east shore at world (1219.513, 8.505), oriented 95° clockwise from north.
The exact-profile strip is 70 m wide, blending to unchanged terrain by 110 m; cross-shore blending runs from
−30 to −10 m inland and +60 to +90 m offshore. Its offshore bar is intentional. The finished 2 m height grid supplies
the existing faceted mesh, heightfield collider, ground lookup and shore bake. Colour rules and water code are unchanged.
Without both `proto=place` and `shelf=demo`, the original heights are retained. This is a comparison, not a new shore default.
