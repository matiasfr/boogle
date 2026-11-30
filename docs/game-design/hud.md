# 6.25 HUD feedback: sounds, motion, notices

The HUD answers every press within the frame, quietly, so the toys stay louder than the UI
([docs/research/ui-patterns.md](../research/ui-patterns.md), recs 1-5). Was the `?proto=uisfx` prototype ("UI that
answers"); the owner kept it (2026-11-01). Local and cosmetic: nothing here is synced.

- **Corners**: name chips and the Live count live in Pause on every platform. Only touch keeps the corner menu button; keyboard and gamepad use their menu controls. The HUD has no Boogle logo.
- **Sounds** ([src/ui/ui-sound.ts](../../src/ui/ui-sound.ts)): synthesized, C major pentatonic, on a bus about 8 dB under
  the master, each kind rate-limited.
  - _tick_ when something new lands in your hand: one soft E5 sine, 45 ms (`TICK = false` silences it).
  - _pop_ when the interact prompt appears or a notice arrives (at most one per 220 ms).
  - _thunk_ when a press acts (Take logs, Pick up): a marimba-like wooden tok on G4 over a soft low knock.
  - _deny_ (falling two notes) when a press can't act ("Can't grow here").
  - _count_ per step of the haul count: a small bright clink, climbing with the run (falling when you pour), resetting
    after 0.6 s.
  - _flap_ was used when a classic work-site plaque turned a row over: a quiet split-flap flutter (four tiny card clicks), louder the
    nearer you stand, silent past about 28 m.
- On phones the shared reward card sits above the action buttons in portrait and to their left in landscape.
- **Motion** ([src/ui/ui-kit.css](../../src/ui/ui-kit.css)): shared duration and easing tokens and a `linear()` spring
  (about 8% overshoot); things arrive in 240 ms and leave in 160 ms. The prompt sticker pops in, squashes on a press and
  shakes its head on a refusal; the name tag bounces when something new lands in your hand. Reduced motion turns the squash and shake off.
- On touch, the camera instruction steps aside while a floating interact prompt is on screen.
- **Legibility**: text read during play is 18 px (the held thing's name, the haul chip, notices), the prompt's verb 20 px,
  and every glass panel is 0.72 opaque so white text holds over clouds and foam.
- **Carried-resource tag** ([src/features/haul-stack.ts](../../src/features/haul-stack.ts)): the railway's [temporary carried-resource tag](place/carried-resources.md#carried-resource-display) shows one row of squares a kind (logs, then stone, then rails), each as long as that kind's capacity (logs 8 or 16 with the pack, stone 8 or 16 with the breaker, rails 8), filled in the kind's colour and empty at 30% of it; no numbers, total or icons. A row shows while carried, and for the hold after its kind is refused or grows. A full row takes a cream outline and shakes on a refused swing (reduced motion: a flash); each square pops as its piece lands. Beam, boiler and footing show their name only. Pause's "Carrying" section shows the same rows, static; the tag's accessible label keeps the exact counts. Squares replace the 15 November counts and the heavy-load warning (owner, 17 November: [separate capacities](../decisions-core-loop.md#d-2026-11-17-separate-capacities)). The 2-second hold, 200 ms fade and portrait docking stay. The classic Haul chip was retired on 13 November 2026.
- **One notification lane** ([src/ui/notify.ts](../../src/ui/notify.ts)): a single pill where the held thing's name tag is
  (under it on touch), for things only you need to know. One notice at a time, at most three waiting,
  the same text refreshing instead of stacking, 2.5 s by default. A hands note ("Can't grow here", "Nothing to plant
  here") is a coral _deny_ that goes first; "Boogle was updated" is a sticky _news_ notice with a Reload sticker
  ([telemetry-and-updates.md](telemetry-and-updates.md)) that waits under anything newer. The name tag gives way while
  a notice shows. On short landscape phones the notice sits left of Drop and Toss sits below Drop.
- **World first**: shared news stays in the world, never in the lane. Classic work-site plaques and their per-player contribution rows were retired on 13 November 2026.
- **Files.** [src/ui/](../../src/ui/), [src/features/held.ts](../../src/features/held.ts),
  [src/features/prompt.ts](../../src/features/prompt.ts), [src/features/haul-stack.ts](../../src/features/haul-stack.ts),
  [src/features/updates.ts](../../src/features/updates.ts).
  Stills at desktop and iPad size: `npm run scenario -- hud-glance` (on the railway, in a room jumped in at `awake`: Chop and Pick up prompts, the press squash, the name tag, the carry tag, the lane; the plaque has no railway surface, so no plaque stills). Listening pack: `node dev/audio/render.ts --only ui`.

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.
