# A breeze at Home

1. Share a renderer-clock wind node in `src/render/wind.ts`. In `src/place/look.ts` let Home's existing green crowns read the passing wave. A fixed 1200 × 750 Camp ridge motion sheet should show neighbouring tips bending together above steady trunks. Capture the same camera with reduced motion.
2. Let a verge of grass beside the Camp path read the same node. Extend the near tuft batch in `src/place/meadow-flowers.ts`, using the blade study in `src/debug/look-world.ts`. Keep the walked surface clear. One low camera looking along the path should catch the gust in grass and crowns together.
3. Extend `src/render/particles.ts` and `src/render/particle-effects.ts` with round puffs and local emitters at the track machine and chimneys. One working-machine look should show puffs drifting away while the operator stays visible.

4. Drift one broad cloud field across Home’s meadow and exposed gorge slopes. Sample the existing cove tile in the ground material before the path layer. Inspect the ridge over 20 seconds and the forge in the deepest shade.
5. Give one river bend a downstream flow cue and gather foam where the current meets one rock.
6. [x] Break up the wash on one beach and let foam collect around the piles of one pier.
7. Soften distant sun glitter as the player moves along the west arrival landing. Check a moving eye-height camera and repeat its first pose at low Detail.

8. Make the first axe bite throw a visible fan of cut wood from the struck face. Capture one accepted chop at Home from player height.

9. Fly two pinned pennants above the first station bill at Camp. Inspect an uncaptioned sequence from the arrival approach.

10. Expose worn timber at the lower corners of the first Camp bill. Compare the same approach before and after.

11. Tint the existing distance fog toward the sun. Check Ring Island across the water, the Home ridge at phone width, the Dev night at the sea cave and the WebGL 2 fallback.

These steps use local presentation. Shared rules, wire, saves, WORLD_NS and railway files are outside this work. Low Detail retains crowns and the existing tuft batch. The near blades now use one sine in place of two and reuse the same texture samples. Thin puff emission in step 3. With reduced motion keep foliage still and omit ambient puffs.

## Design review (2026-11-28)

Decided (2): the living-world pass fits the owner's work beyond railway rules ([28 November](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules)). The meadow already dresses Home and keeps clear of work and walking surfaces ([14 November](../decisions-look.md#d-2026-11-14-the-meadow-is-the-default-ground)). Step 2 therefore extends the existing tufts. The [research](../research/living-world-shaders.md) supplies the order.

Defaults (3): one gentle wave about every four seconds, up to 0.24 m at a crown tip; one grassy verge beside the Camp path; retain crowns at low Detail and suppress optional motion under reduced motion. New calls: none.

Step 1 adds zero draws, vertices, textures or custom uniforms. Each crown vertex samples one sine using the existing renderer time uniform and its horizontal position, weighted toward the top. No per-object updates or per-frame allocations.

Step 2 reuses the spare keep-map channel for the Camp ridge bend and the tread mask for its verge. The near tuft batch before and after is one draw and 23,000 triangles on desktop, one draw and 9,200 triangles on phone. No new texture, render pass, per-frame allocation or CPU update.

Step 3 uses the existing particle pool and sprite draw. Only live puff slots sample the wind during compute. Each resident stack uses its existing view update, with births within 90 m of the camera. Ambient intervals are 0.65 s for the awake layer, 0.8 s for the lit forge and 0.85 s for the lit kiln. Lower Detail doubles those intervals. The operator's chuff still follows the machine's movement. Puffs expand and fade over three seconds.

The sun and sky fill light the cream pigment at birth so the puffs share the scene exposure. Two overlapping soft volumes give each puff one round outline. Births vary in diameter, orientation, rise and lateral velocity. [Working layer](living-world/working-stack-motion.jpg), [lit kiln](living-world/lit-kiln.jpg), [lit forge](living-world/lit-forge.jpg).

### Step 4 review

| Call | Kind | Reason |
| --- | --- | --- |
| Preserve the meadow dressing and packed-earth tread | Decided | The [meadow](../decisions-look.md#d-2026-11-14-the-meadow-is-the-default-ground) and [plain path](../decisions-look.md#d-2026-11-15-plain-path-climbs) remain readable while the player works. |
| Deepest shade multiplies linear RGB by 0.88, 0.90, 0.94 | Default | Cool the grass gently. The material tint affects both direct and indirect light. |
| Repeat every 112 m | Default | The warped lobes in the cove tile's blue channel give patches roughly half the repeat width. |
| Drift at 0.9 m/s along the shared wind | Default | The production sky bakes its clouds at load. Slow ground drift suggests the same weather without tracking individual cloud shapes. |

The local camera receives one filtered sample per ground fragment at every Detail level. Reduced motion fixes the UVs in world space. The existing tile, terrain draws and path overlay carry the effect. The forge and signs use their own materials.

From the ridge the clearest movement is on the open grass beside the logs. The broad cool patch slides away and the slope brightens. Both bends of the packed path stay clear. [Before](living-world/cloud-before.jpg) · [20-second ridge sheet](living-world/cloud-ridge-motion.jpg)

The fixed pattern reaches full strength at the forge bill board. Its log count and delivery frame are legible, and the grass stays steady as workers pass. [Forge](living-world/cloud-forge.jpg) · [12-second reduced-motion comparison](living-world/cloud-forge-reduced.jpg)

## Lit particles (after step 3)

Ordinary timber chips read almost black against the grass, landing dust darkened the timber behind it and the forge's rail-conversion exhaust drew charcoal against blue sky. Fresh-cut chips already read pale through exposure compensation. Physical effects now declare `daylight: true`. The pool multiplies all three colour keys by the stack puffs' sun and sky at birth, using reusable colours and the existing draw. Emissive and reward calls keep their authored RGB and intensity.

The four matched views replay the production birth recipes at the Camp and forge. The chop stays pale, timber shows its three browns, the landing ring reads sandy and the conversion exhaust reads pale against the sky. The sheets exercise the view independently of the progression triggers. [Before](living-world/particles-before.jpg) · [After](living-world/particles-after.jpg).

With the Dev sun below the horizon (`sky.time = 0.75`) and sky fill reduced to 0.45, the dust is dim ochre against the grass and the nearby teal reward motes stay bright. The game normally holds its summer lighting. [Night lighting check](living-world/particles-night.jpg).

The kit-change puff now takes its light from the sun and sky. Replaying its birth recipe over a fitted engine shows soft white steam crossing the red barrel, with the brass bands still visible. Granting the teacup at the curio shelf shows ivory paper and slightly warmer gold glints against the dark board. Only the paper takes daylight; the glints retain their exposure compensation. [Kit-change steam](living-world/kit-change-steam.png) · [Curio shelf](living-world/curio-teacup.png).

<details>
<summary>Pool callers and their authored sRGB colours</summary>

| Lighting | Effect | Colours |
| --- | --- | --- |
| Daylight | Landing, rail lay, construction, hauling, impacts and other shared contact rings | `#cdbb9a → #d8cbb1 → #e0d8c5` |
| Daylight | Ordinary timber, fresh-cut wood and bark, stone, shed leaves | Timber `#e5b77c #bb793e #f2d2a0`; cut `#f0d7a4 #e3c48b #f6e2b8 #7a5430`; stone `#9caaa9`; leaves `#4f9c44 #3f8a3a` |
| Daylight | Guest dust, skid/splat and title dust, sand impact, crate landing, sea gate, title splinters, fall streaks | `#e9dcc0`, `#e8d6a6`, `#f1dca8`, `#d8c49a`, `#d8cdb4`, `#a97a48`, `#ffffff` respectively |
| Daylight | Wake rust, flake, dust, soot and steam | `#8a5a34 #6d4426 #cdb48c #7c7770 #f6f4ee` |
| Daylight | Forge whistle, conversion exhaust, garage steam, roundhouse steam, Works ash and demolition dust | `#f6f4ee`, light-look `#d9d5cc` or `#5d5a55`, `#e9eef2`, `#ece8e0`, `#d9d4cb`, `#cfc6b3` |
| Daylight | Water-entry foam, crossing prototype spray and loco smoke, glider wingtip wisps | sRGB (0.96, 0.99, 1), `#ffffff`, `#ece8e0`, `#f4efe4` |
| Already daylight | Ambient track-machine, forge and kiln stacks | `#eee8dc`, now through the shared path |
| Authored glow | Axe aura and second jump, find, great tree, boiler, breaker, roundhouse, Ring rivet | Axe `#fff4bd #ffd36b #c9b8ff`; find `#bfe9ff`; tree `#ffd76a`; boiler/breaker/roundhouse `#ffdc7a`; rivet `#ffd25a` |
| Authored glow | Workshop fire, Works flame and embers, forge reward sparks, garage sparks, folk and dino sparks | Workshop `#ffe9a8 → #ff8a1c → #a8260a`; Works `#ff7a1c #ffb14a`; forge `#ffb347 #fff1c2`; garage `#ffd27a`; folk `#ffd98a`; dino `#fff4b8` |
| Authored glow | Crossing, pier and Far Head fireworks and trails | `#ffcc63 #39e6c6 #ff7272 #b9a0ff`, trail `#ffe9b0` |
| Authored celebration | Reward/chest sparkles and opening dust ring, ability motes and plinth, fanfare and box confetti | Gold `#ffd76a`, teal `#39e6c6`, ability tints `#428bff #ac72ff #ff9466` and ivory `#fff4dc`; ring uses the contact dust keys; confetti `#ff4f4f #ffcf33 #2f8cff #4fdc7a #ff7ad9 #ffffff` |
| Daylight | Train kit-change steam and curio-shelf paper | `#e9eef2`, `#ded5c2` |
| Authored glow | Curio-shelf gold glints | `#ffe9a8`, scaled by `readableIntensity()` |
| Protected, original path | Train running smoke and workshop flue smoke | `#ece8e0`, `#5d5a55` |

Only fresh and ordinary timber, landing dust and rail-conversion smoke were replayed for this comparison. The ambient stacks have step 3's looks. Rail-lay contacts, stone, leaves, the other dust and smoke callers, spray, air wisps, protected effects and glows beyond the teal reward motes were audited in source only in this pass.

In the daylight follow-up, a soft grey puff trails the moving engine above the open wagon, visible against the blue sky. Inside the lit workshop, a darker puff crosses the lower edge of a white cloud between the rafters. Both keep their original colour and exposure. [Running train](living-world/running-smoke.png) · [Workshop flue](living-world/workshop-flue.png).

</details>

## Step 5 review

Decided (1). The first Camp walk introduces a living Home, following the beyond-rail decision of 28 November. The northwest gorge arm carries that walk over the water.

Default (2). Use the first waterline slab downstream of the Camp footbridge, canyon.12. It is within sight of the crossing and near the orange school's channel. A few narrow streaks travel northwest at 0.8 m/s and foam gathers on the southeast shoulder. Reduced motion holds the cue still. Lower Detail omits it. New calls (0).

Use the existing water draw and the renderer clock. Check a fixed downstream view over ten seconds and repeat the camera with reduced motion.

Cost by construction is zero added draws, passes and texture samples. The water shader checks a 15 m radius around the rock. Inside it, two projected coordinates shape the travelling streaks and an elliptical distance shapes the fixed rim. The existing sea-detail switch disables that work on the low grid. There is no per-frame CPU update or allocation for the cue.

From downstream looking back at the footbridge, pale streaks advance into the foreground and a white edge holds against the left-bank slabs. With reduced motion the streaks occupy the same places ten seconds apart. [Flow over ten seconds](living-world/bend-motion.jpg) · [Reduced motion](living-world/bend-still.jpg).

## Step 6 review

Decided (1). Keep the existing cyan shallows and pale foam lip from the 10 November water decision. Both sites are on the west arrival shore, where a player can walk from the timber landing to the sand pocket.

Defaults (2). Break the wash along the pocket around z 40 m into neighbouring lobes with different phases. Hold compact tongues of foam on the west-southwest sides of the landing piles, in the direction of the dominant swell. Reduced motion fixes both patterns and low Detail omits them. New calls (0).

The full-detail sea shader uses the existing swell phase and shared wind. The two local masks add no draws, textures, texture samples, render passes, per-frame allocations or CPU updates.

From the sand, separate crescents advance and retreat over ten seconds. From wading height, short tapered wakes stay attached to the two wet timber piles. Both new patterns hold under reduced motion. The landing geometry loads between the reduced beach frames. [Beach wash](living-world/beach-motion.jpg) ? [Beach with reduced motion](living-world/beach-reduced.jpg) ? [Pier piles](living-world/pier-motion.jpg) ? [Pier with reduced motion](living-world/pier-reduced.jpg).

Under the landing, a shorter reach and a wider feather let the sand show through the wash. The nearest lobe has a soft, broken tip. [Matched landing view and low-Detail check](living-world/wash-glitter-before-after.jpg).

## Step 7 review

A narrower threshold on the same two crossing crests brings out short, isolated dashes in the blue water beyond the landing piles. The offshore crop above shows their scale.

New call (1). Give crossing glitter the next pass. The sea is visible on arrival before the player chops or builds, and ranks ahead of pinned station pennants. The existing sea draw filters progressively toward overlaps between the blurred borders of its two wave samples as their footprint grows. Reduced motion and lower sea Detail omit this refinement. No added draws, texture reads or CPU updates.

From the west arrival landing the first pass spread the glints into broad lines. Multiplying the two blurred crests breaks them into short, faint highlights offshore. The bright net in the foreground is the seabed. [Six metres along the landing](living-world/arrival-glitter.jpg) ? [Low Detail at the first pose](living-world/arrival-glitter-low.jpg).

## Step 8 review

Decided. Accepted chops give immediate local feedback and the notch shows lasting progress.
New. Pick the ordinary starter axe bite, the first deliberate tool contact after waking the layer. The research ranks it ahead of pennants.
Default. Aim airborne chips into the existing 2.5-radian fan around the cut normal and enlarge them by 60%. Lower Detail halves airborne births, rounded up. Three smaller flakes settle beside the trunk. With reduced motion, only those three appear, already at rest. Reuse the existing sprite pool, light and floor. The change adds no draw or texture sample.

In the uncaptioned four-frame sequence the bare trunk gains a notch, several pale slivers burst out past the player and the lowest fall to the grass. The capture submits one starter chop in the awake room. [First chop](living-world/first-chop.jpg).

At the lowest Detail setting, three large slivers fan out above three smaller flakes on the first accepted bite. [Low Detail, two frames](living-world/first-chop-low.png). With reduced motion the same chop originally left bare grass below the notch. After the fix, three pale flakes sit between the trunk and the player's feet. [Before](living-world/first-chop-reduced-before.png) · [After](living-world/first-chop-reduced.png).

## Step 9 review

Decided. Use the shared breeze and an opaque batch. Default. Extend the two posts on the first station bill, which already faces the landing pad. Keep both flags above the lettering. The tapered shape and red-orange and amber colours are placeholders for the owner's look. New calls (0).

Eight sections carry each tip from hanging to lifted. Reduced motion leaves the cloth hanging. Lower Detail omits the batch. The two cloths add 30 triangles and the post extensions add 24, one draw in total. The research's 0.04 ms is an estimate. No texture samples or CPU frame update are added.

From the approach the amber tip opens against the sky and folds back toward its pin. The orange tip follows beside the tower while the sign and its posts stay fixed. [Camp pennants](living-world/camp-pennants.jpg).

## Step 10 review

New. Pick worn timber on the Camp bill. Its lower corners are within reach on the first walk, and the exposed wood reads in daylight. Sunset and moonlit fog would require another time of day. Default. Keep the two patches asymmetric and follow the grain along the bottom edge, clear of both text rows. Use the existing painted canvas. Low Detail and reduced motion retain the static wear at the same cost as the clean bill.

From the Camp approach, the clean black border breaks into two bare timber corners with lengthwise streaks. The log count remains legible. The two paths are baked into the existing sign face when its contents change. Zero added draws, triangles, texture reads, per-pixel shader work or frame updates. [Matched before and after](living-world/camp-bill-wear.jpg).

## Step 11 design review

| Question | Decision |
| --- | --- |
| How much air can a long crossing carry? | Keep the existing route-specific near and far distances. Tint the sky gradient with the shared warm glow colour, weighted by view direction and solar elevation. |
| Where does outdoor air end? | Blend the outdoor colour into the existing cave colour using the cave owner's underground fraction, including on a flat sky. |
| How should the Dev night read? | Below the sun bake's cutoff, use a cool horizon and darker blue zenith with the existing hemisphere fill. The default visit stays at summer late morning. |
| What does Detail pay for? | The material fog mix adds arithmetic on both backends, with zero added draws, triangles, texture samples or passes. It has no motion. The 0.08 ms allowance is a target. |

The arch and the separate peaks of Ring Island remain visible from Home and from the longer crossing. [Home ridge](living-world/day-tinted-fog-ridge.jpg) | [390 px](living-world/day-tinted-fog-phone.jpg) | [Long crossing](living-world/day-tinted-fog-crossing.jpg) | [Forced WebGL 2](living-world/day-tinted-fog-gl2.jpg).

Setting Dev sky time to 0.75 stopped WebGPU frames on the baseline. With the night gradient bound before compilation, the same control and camera show a dark blue sky above the readable West cave entrance, cliff and path. [Night control before and after](living-world/day-tinted-fog-cave.jpg). GPU timing and physical-device testing remain open.
