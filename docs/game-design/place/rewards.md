# Place ? Readable ink and rewards

[Place overview](../place.md)

## Readable ink and rewards

Camera-facing labels divide linear RGB by the shared
**surfaceExposure** in `render/exposure.ts`. There is no separate 10.9195 multiplier. Crystal and gold pickup glints,
chest/box sparkles, reward-show sparkles, confetti and celebration fireworks use the same policy in the existing
particle pool, and since 10 November so do the sea's splash droplets (`src/render/splash.ts`; at intensity one they
drew dark grey on the lit sea). Dust, smoke, steam, cloth puffs and already-HDR impact stars retain intensity one.
Alpha, soft edges, fade/shrink, fog, depth occlusion and underwater attenuation are preserved; other routes retain
their original brightness. This is Local presentation, with no shared state or save change.

Implements recommendations 1 and 3 of `docs/research/dark-unlit-exposure.md`, joined to the owner's fixed-exposure
decision on 5 November. Compensation follows the authored surface gain in Dev and production; the explicit
underwater fog remains intentional. No scene/meter dependency or CPU GPU readback is introduced.
The material helper applies at most once per owned material. Sky and water settings are unchanged.
Serves **DESIGN.md 7, Telegraph everything**.

**Remote names (5 November, approved follow-up).** Player-name sprites use that same full surface-gain
compensation once, at `avatars.makeLabel`, matching station labels. The existing sRGB name canvas,
translucent backing, alpha, fog, depth and underwater composite remain.
Names are Local presentation, with no identity, presence or save change. The three-way main/.12-before/.12-after
readability comparison is in [colour defaults](../../research/color-defaults.md#remote-name-follow-up).

The existing Dev Water/Post **fixed gain** control owns both exposure and inverse compensation;
`readable.referenceGain` is retired. Newly emitted reward particles pick up changes immediately;
living particles retain their spawn intensity until they expire. Smoke, dust and the pool's default intensity
are not compensated. No call site applies both the material helper and particle intensity.

**Glows, devices and markers (6 November).** The owner saw the jump device's teal gimbal render near-black
teal in daylight: unlit and emissive colours authored at display range were still multiplied by the 0.12 surface
gain, and the classic island's glows joined that gain when it became part of the one world. The same policy now
covers them. `readableUnlit` applies to the jump device glyph and beacon, path lanterns, `softGlow` (reward beams,
gift glows, train lamp beams, museum haze), work-site rings, the throw preview, ping rings, honk notes and
sparkles, gift and Boogler sprites, the off lighthouse lamp and cave glow stones. `readableGlow` divides only the
emission of lit glows (tech devices and apron band, crystals, the far shard, museum specimen, hook cable, forge,
workshop and loco fires, gold finds, Boogler orb/pops, cave pond); their albedo still takes scene light and live
`emissiveIntensity` changes still apply. Shaded-face fills (Buddy's colour fill, slab faces, room fill), airborne
and classic clouds, fish, contact blobs, already-HDR impact stars, dust and smoke are unchanged. Local
presentation only. Matched default-game stills: the gimbal went from sRGB 0,85,71 (the owner's screenshot reads
34,84,72) to 26,226,193 against authored #39e6c6, with the lit pillar top unchanged; work-site rings, cave glow
stones and the path lantern read in their authored colours. The far shard barely changes, since its sunlit albedo
dominates. Frozen stills only; not tested on a device.

**Railway rewards and line two (6 November playtest follow-up).** The production railway's T1/T2 boxes had copied
Place's box sparkles, confetti and opening dust without the reward intensity, so the conductor's hat burst drew at
the 0.12 gain: confetti measured sRGB 93,13,3 (red), 3,81,33 (green), 2,61,94 (blue). Every reward celebration
now comes from `render/reward-particles.ts`, which applies the inverse gain itself (Place gifts, the railway
boxes and the reveal's sparkle); the same burst reads 239,63,60, 56,213,109 and 35,131,240 against authored
#ff4f4f, #4fdc7a and #2f8cff. Line two's hook device and winch drive now use `readableUnlit` / `readableGlow`
like their Place originals: the hook gimbal went from 0,85,71 to 26,226,193, the jump device's value. Taking the hook device shows "The hook shot" / "Pull yourself to a ring." through the
railway's one reveal queue, as the jump device does; before, it played only a sound. Box landing dust stays
ordinary contact dust. Frozen stills only; not tested on a device.

**Owner colour defaults (5 November, for now).** Real-sea Place and crossing use surface gain **0.12**, retained
underwater **+0.81 EV** (removed with Ultra on 10 November), key gain **1.12** and fill gain **3.2**. Place's grass pigment strength is **0.35** and
its albedo gain **0.7**. Selective green/timber/accent adjustments, the building instance palette and Buddy's
albedo-only saturation adjustment reproduce round five's pick at their material owners.
Production opening buildings, forge scaffold and source trees use those same material owners. Tapered gable
instances receive palette updates through the same piece-index routing as their transforms. The 5 November
repair restores the treatment omitted by the production extraction; it does not retune the sky, lights or exposure.
Physical painted boards and the shop price atlas use roughness-1, metalness-0 `MeshStandardNodeMaterial`,
the same sRGB canvas textures, scene lights and received shadows; no emissive floor or inverse-gain compensation.
Indoor paper is greyer than the former unlit paper. Sprite labels and rewards keep readableUnlit exactly once.
There is no `colourCase` route, restored research fork board or alternate preview path. TIMBER CAMP/QUARRY fork
signs stay retired. No copy, gameplay, shared state, save, water or sky parameter changes accompany this choice.
