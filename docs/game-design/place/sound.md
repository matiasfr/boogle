# Place ? Sound and axe presentation

[Place overview](../place.md)

## Sound

On the alpha route, the act title after the fall can play a two-chord sting. A recent fanfare suppresses it. The fall and the thanks card both start the route music on the Music bus. A live reward plays its fanfare on each eligible page when its card is visible. The [sound audit](../../plans/alpha-sound-audit.md) traces the route's sounds and buses, and the [listening sheet](../../plans/alpha-listening-sheet.md) records what to listen for.

### Local mix and Buddy contacts (5 November 2026)

The five authored buses are Music −8 dB, Ambience −12 dB, SFX 0 dB, UI −8 dB and
Voice 0 dB. Character and Work feed SFX at 0 dB; Social feeds it at −3 dB. The
Boogler retains his formant voice and a −12 dB phrase calibration. UI's former
0.4 helper gain is folded into its bus once. User category gains, voice ducking
and authoring trims are separate; master volume/mute follows processing. The
initial output calibration is −1.94 dB, not a whole-game loudness certification.
The existing Dev Tunables panel exposes bounded Local audio controls, actual
node readings, reset and named A/B mix snapshots. Nothing is sent to room state.

Buddy's common distance-driven walk/jog/sprint phase supplies alternating foot
contacts. Six procedural takes per material avoid the previous two takes;
pitch varies ±35 cents and level ±1.5 dB. Source contacts are calibrated to
−12 dBFS peak; walking uses −19 dB, running −16 dB (both 11 dB below #1019), deliberate first takeoff
−15 dB and normal landing −13 dB. These remain bounded Local dB tunables, with room to turn them down to −40 dB.
Landing strength follows the observed airborne
apex, interpolating soft −6 dB through normal to heavy +4 dB, with capped gain.
A landing consumes its contact moment. Swimming, airborne steps, seated/riding,
down, stationary, teleport and resume transitions suppress or reset contacts.
First-jump effort follows the local controller's accepted launch, so uneven
ground crests and rejected presses remain silent. Remote presence has no jump
intent; friends retain steps and landings without inferred takeoff effort.

Ground/support metadata selects grass, sand, wood, rail panel or shallow water;
decks above water keep their solid material. Unclassified supports fall back
to grass. Remote contacts use the existing smoothed Buddy motion, an additional
−6 dB trim, body-relative distance and camera-yaw pan. Steps fade from 1.5 to
18 m (landings reach 30 m), with two events per emitter and eight overall,
reserving two slots for local contacts. No per-foot network messages are added.

The 5 November owner replay found #1019 too loud and too much like white noise.
Contacts now use a softly attacked 80–300 Hz body, with a 5–10 ms window of random-phase
band-limited texture (modes below 1.8 kHz), rather than a sustained noise tail.
Grass is muffled brush, sand dull scrunch, wood hollow resonance, rail a damped inharmonic tap,
and shallow water adds a small descending bubble. The next contact reads `character.footstepStyle`:
**0 = A soft thump** (default), **1 = B textured**, **2 = C toy tick**. The numeric selector uses the
existing Dev Tunables interface; the source cache includes style. Take bags, pitch jitter, cadence,
distance rules and bus routing are unchanged. Intended balance: felt under other cues, with jump/land
a little more present; subjective approval still needs the owner's audition.

Render the matched pack with `node dev/audio/render.ts --offline-locomotion --out .look/codex/footsteps-v2/listen`.
It contains A/B/C and an offline-only v1 source snapshot: five surfaces × walk/run/jump+land, six identical
take seeds per file, 48 kHz mono float WAVs and FFmpeg peak/RMS/LUFS metrics beside each style.
The v1 snapshot is tooling only; it never enters a game build. No old build is launched. Source peaks
are calibrated; listening files are not normalized. These omit the live master/compressor and other
sounds, so cannot establish in-game masking or device balance. Not tested on a device.

Hot UI thunk, pickup, minigame and machine recipes are reduced before the bus;
the thunk's overlapping low body and tail are reduced, and clinks share their
coherent fundamental. Quiet work cues keep their intentional differences; the
pending wave recipe and The Boogler's copy are unchanged. All mix/variation
levels are Local tunables. Measurement commands, before/after tables, listening
files and limits are in [the build report](../../research/audio-build.md).
Balance, fatigue and real-time feel remain owner listening questions. Not tested
on a device.

### Axe presentation and stage review

Earned hats use a common fit for local and remote wearers and shop try-on; the conductor hat follows Head rigidly with its hollow brim, as described in [player.md](../player.md).
Shallow bases clear the forehead; enclosing shells retain their authored seating depth.
Reward reveals clear the current hat's actual bounds plus the
item's half-height and bob, with camera distance fitted to the whole show's height and
vertical field of view. Great beams sit
beside the shared brim envelope instead of crossing through it. These are Local visual
fits; clothing presence, cargo ownership and interactions are unchanged (DESIGN.md 11).

The boiler uses the same side-clearance envelope at a low carrying height, leaving the
face and hat visible instead of hovering above the crown. Its world pickup mesh, size,
ownership and fitting interaction stay unchanged; game and asset stage share this fit.

The equipped starter, multi-axe, proper axe and proper multi-axe share `axe-models.ts`
with the reward displays and Buddy's Local asset stage. Their handles are 0.64 and 0.80 m
(previously 0.80 and 1.08 m); the proper head remains broader, brighter and gold-edged.
The pick points out from an overlapping metal eye on the back of the head. These are
code-authored toy primitives, not a new GLB, skeleton or skin-weight pipeline.

`chop-motion.ts` defaults to the pre-#924 floating axe arc in the back socket, without
two-arm posing or extra body lean (owner: Start animation simple). The current axe meshes,
**0.12 s contact**, **0.24 s restart interval**, 35 ms bite hold and 0.90 s visible tail remain.
The experimental two-arm pose stays in `chop-motion.ts` (`chopPresentation.twoHanded`), but its Dev → Tests
toggle went with the Tests panel (M13e), so nothing turns it on; it is Local, off on every reload and never saved or sent. The asset stage
uses the same default floating arc and socket. Strokes, yields, costs and saved/wire state
remain unchanged. Full-back refusal lifts sideways; hardwood refusal recoils sooner.

**Floating axe summon (owner, 5 November):** the original floating axe stays. Four small ivory
twinkles at its head and handle mark appearance (115–160 ms); two smaller twinkles mark
vanishing (95–110 ms). Owner-approved particle research step 1 replaces the soft dots with
crisp ivory four-point SDF glints: a brief size/opacity pop and at most 0.32 radians of spin.
The existing pool and material carry this opt-in look; the summon itself adds no smoke,
puff cloud, second pool or post pass. Only visibility edges emit: repeated presses while it stays out
do not summon it again. Reduced motion suppresses these decorative particles. This is Local,
on the same axe presentation path; no new presence is added. The separate
`codex/chop-animation-timing` two-handed retuning trial is parked and remains unshipped.
The `/character/` chop loop uses the production pose and sparkle emitter, with an explicitly
inspection-only 0.2 s lead-in and 0.3 s hidden gap so both edges can be reviewed at speed 0.25.
The isolated stage hosts the same particle implementation; the game still owns one pool.
Stage `light=production` uses the frozen sky with production Neutral and 0.16 exposure;
`sparkle=round` is the old-dot inspection control. Compare both at speed 0.25 and check Place too.

**Appear, strike, return, vanish (owner playtest, 6 November):** "When it pulls back, it looks weird"; the
particles should last "as long as it's existing". `applyFloatingChopPose` now pops the axe in beside your right
side (scale 0.15 → 1.12 → 1 over 60 ms, a small upward cock, never behind the back), strikes in one accelerating
arc whose blade marker lands exactly on the bark contact on the unchanged 0.12 s beat (production: the cut's
radius and 1.1 m height facing you; legacy Place: its raycast hit; the stage: its trunk), holds the 35 ms bite, eases home by 0.40 s, floats with a 1.6 cm
bob, then swells, half-twirls and shrinks out from 0.72 to 0.90 s. Hardwood refusal kicks up and returns; a full
back lifts sideways and returns. A press while it is still out restarts the strike from where the axe is, with no
second pop. The grip stays at least 0.4 m out on the tree's side (right unless the tree is clearly left) and rests
beside the hip, so neither the path nor its trail crosses the face. `sparkleAxe` emits ten glints on appearance, a continuous ivory-gold-lilac aura and blade trail while
visible (36 a second plus 16 per metre of blade travel, at most 8 a frame, `readableIntensity()`), and eight on
vanishing: about 70 births a cycle in the shared pool. In production a partner's accepted chop, rock break or beam
stroke shows their axe from the contact beat, in step with the chips. All Local; contact timing, restart cadence,
rules and wire state are unchanged. Storyboard and review evidence are in the handoff.

**Contact particles (5 November):** accepted chops fling small tapered timber chips from the cut,
out toward the approach side. Their rotation, changing projected thickness, gravity and short ground
rebound distinguish them from glints. Rock contacts use grey quad fragments. Rock breaks and existing
cargo/construction thuds use low-alpha procedural billows with size, opacity and colour curves.
Logs dropped onto ground piles billow on flight completion, with two small timber chips.
An accepted great-beam set-down emits outward along seven sites on each side of its full contact length,
with six small chips. The denser, low lobes expand and roll, lose outward speed, then settle under gravity
as their opacity fades. Drop height scales count, size, spread and lifetime, capped at 4 m: logs use
release-to-contact height, beams estimate carried-centre-to-ground-centre height from the existing local
or remote carrier pose (1.6 m fallback when absent). Rock breaks use their radius as collapse height
and retain the strike's existing fragments. Rejected/repeated cargo requests and restored ground state do not emit.
This decorates the existing instantaneous set-down; it adds no beam fall animation or physics.
All use the shared 720-slot pool and one draw (256 births/frame); a beam requests 48–90 births, a proper
chop 18, a landing 4–12, a log 12–22. Reduced motion suppresses the new decorations. Timber/dust retain
intensity one under the readable-reward policy. Recipes live in `render/particle-effects.ts` with typed
Local authoring values; they do not change strokes, rewards, ownership, saves or wire state.

Local tree contact raycasts the real faceted trunk from the approach direction; accepted
chips/log flights use that same point. Arm reach is bounded to preserve Buddy's proportions:
the existing 3.2 m ordinary / 4.6 m great-tree interaction radius exceeds a natural held
axe reach, so distant valid presses can still award wood while the blade falls short.
No physics travel or interaction-range change is hidden in this presentation pass.
Partners retain the existing accepted tree/chip/audio effects; there was no remote axe
animation or chop-presence field, and this pass adds neither. Co-op success effects still
wait for the accepted receipt, so network-delayed effects are not guaranteed to coincide
with the local pose. The stage review measures grip, cutting-edge contact and shaft/head/
torso proximity; signed nearest-face samples are candidates, not collision proof.

Tree contact distinguishes three local cues: a dry bite with a low wooden body and splinters,
a short hard woody rebound with a blade ring, and a soft strap/wood rattle for a full bag.
The visible cut is a thin, pale, faceted wood bite seated partly in the bark, rather than a projecting dark box. Accepted work still widens it; a refusal leaves only the existing shallow scuff.
The bite holds the axe pose briefly, bends the trunk and delays the crown; the rebound pulls
the axe back and leaves one shallow scuff; the full-bag gesture points back toward the bundle.
Repeated refusals within a second are quieter. Neither refusal plays a collection melody or
changes tree progress. These cues use the existing procedural SFX bus; heard balance and feel
remain owner listening/playtest questions.

Round 4's action cues use the existing SFX bus (`src/render/place-sfx.ts`), with camera-distance falloff and finite procedural sources. They replace the generic sounds at the same presentation beats; no gameplay timing, costs, routes or copy changes. The cart's quiet wheel and paired effort cues follow its travel in the existing render update; snapshot jumps skip accumulated contacts. At most eight of these new cue events overlap (at most forty sources), separate from legacy audio. Rarity adds notes and tail length, not level. This follows construction-sound recommendations 1–5 and 10, audio-architecture recommendation 11, and collect-sounds' attack/body/bounce recipe; DESIGN.md **11. Show, don't tell**.

Listening list for the owner (the implementing agent cannot hear; timbre, balance in play and fatigue need a person's judgment):

| Moment                         | Intended sound                                         |
| ------------------------------ | ------------------------------------------------------ |
| Rock breaks                    | Dry stone crack, low body and a short scatter of grit. |
| Great tree starts falling      | Descending wooden groan with a splintering attack.     |
| Great tree lands               | Broad, dull trunk impact with a soft crown rustle.     |
| Trunk reaches your shoulder    | Wooden knock and a brief rising effort.                |
| Common box reveal              | One warm bell with a tiny bright bounce.               |
| Rare box reveal                | Root and fifth with a short metal sparkle.             |
| Wonder box reveal              | Three rising notes with a longer, quiet shimmer.       |
| Second-jump pickup             | Two rising elastic notes.                              |
| Hook pickup                    | Small metal strike resolving upward.                   |
| Glider pickup                  | Airy swell opening into a soft fifth.                  |
| Second jump used               | Short air puff with a subtle rising body.              |
| Hook fired                     | Tight cable zip dropping away from the hand.           |
| Hook released or pull finished | Dry metal tug.                                         |
| Glider opened                  | Cloth-like snap and a short breath of air.             |
| Glider closed                  | Small folding swish that settles quickly.              |
| Cart rolling                   | Quiet paired wooden wheel knocks.                      |
| Cart pushers                   | Two soft breathy efforts as they shove.                |
| Cart stops                     | Brief brake rub and a wooden settling knock.           |
| First path opens               | Restrained root, fifth and octave.                     |
| See-saw bounces                | Springy wooden creak rising into the launch.           |

Render the same recipes without normalization via `node dev/audio/render.ts --offline-place` using this job's browser broker. Its manifest distinguishes raw SFX-bus peaks from the live master mix; it cannot establish perceived loudness or speaker quality. In production the second-jump puff, hook fire and finish, and glider opening and closing use Work. The glide wind uses Ambience.

Quiet ambience under everything, in the live game since 9 November as well as here (`src/render/ambience.ts`, started by `src/features/ambience.ts` in Place's world; on the ambience bus, so it starts with the first press, ducks under voices and follows the volume): slow swells of low-passed brown noise, one on each side on its own clock; far gulls every half a minute to two minutes (a lone mew, a pair, a long call, sometimes an answer), panned around; a faint wandering breeze that gives way to the sea at the shore. The sea is loudest within about 18 m of the shore, a little under that on the river bank, and fades by 150 m to 11 dB down, with height counting as distance; it leans towards the water's side as you turn. Numbers: `LEVELS` and `FEEL`. `&ambience=off` turns it off and `&ambience=-6` moves it in dB. Hear it away from the game: `node dev/audio/render.ts --only place`.
