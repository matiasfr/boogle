# Alpha sound audit

Production route, traced from main `77b7c3f09`. The [wrap-up](alpha-wrap-up.md) asks for arrival and ending music. Neither state has a production caller. The act title already has a two-chord sting after the fall. Reward cards already have a separate fanfare on each eligible page, even when the second card waits behind the first.

**Reading the tables.** L means only this player's page. S means a shared receipt, message or replicated transition reaches another eligible page. N means a nearby page can synthesize its own cue from a displayed pose, clock, contact or local alarm. N does not guarantee matching onsets. Work, Character and Social feed SFX. RTC denotes the separate live microphone playback path. Distance, voice limits, audio unlock and mute still apply. A verdict of `fires` traces a reachable generator, not a recorded output. A prompt thunk acknowledges the input before the server answers.

## Route actions

### Fall / Camp

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Intro joints, creaks, rattles and landing | `src/fall/index.ts:248,252,253,373` | introJoint, introCreak, introRattle, knock | SFX L | fires |
| Walk, jump, land | `src/render/locomotion.ts:212,226,242` | material contact; takeoff self only, nearby feet and landings reconstructed | Character L/N | fires |
| Chop, refuse hard wood, refuse full pack | `src/entities/railway/sources.ts:551,756,819` | treeBite, treeRebound, bagFull; refusals self only | Work S/L | fires |
| Shoulder, drag and set down a great beam | `src/entities/railway/works-view.ts:972`, `src/entities/railway/beam-drag.ts:213,224` | shoulder, shape-specific drop and scrape | Work S | fires |
| Prompt appears, take/carry, feed, blocked press | `src/features/prompt.ts:75,96` | pop, thunk, deny; immediate input feedback before acceptance | UI L | fires |
| Talk to guide or resident | `src/components/phase-guide/view.ts:116`, `src/entities/town/residents.ts:292`, `src/render/npc-voice.ts:275` | procedural babble at streamed speech | Voice L | fires |
| Carry off a pile / drop one or the whole load | `src/entities/railway/sources.ts:445,456,482`, `src/player/cargo-drop.ts:32` | knock as each dropped piece lands, pop when taken piece reaches back | SFX S | fires |

### Home

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| House assembles | `src/place/sites.ts:138` | every third landing thumps during live construction | Work N | fires |
| Garage install, hold and refusal | `src/entities/railway/garage-view.ts:702,791,812,921,927,937`, `src/features/garage.ts:341` | deny, cordPull, count, thunk, thump; Installed label pops locally | UI L / Work N | fires |
| Forge reward call and delayed shared cut | `src/entities/railway/forge-call.ts:99`, `src/entities/railway/boiler-view.ts:434,483,552` | whistle on cut, hand-back or fallback; one claim per page | Work S | fires |
| Honk, ping and tap a reply | `src/features/honk.ts:71,86`, `src/features/ping.ts:121,290,296,340` | honk notes, two-note ping or reply; honk reply uses its own honk once | Social S | fires |
| Leave it here / Give to works | `src/entities/railway/halt-yard-prompt.ts:22`, `src/features/prompt.ts:96` | interaction thunk for actor | UI L | fires |
| Pull halt lever / request from aboard | `src/entities/railway/halts-view.ts:291,637`, `src/entities/railway/train-view.ts:1155` | lever clank or onboard bell | Work S | fires |
| Train departs / joins from shed | `src/entities/railway/train-view.ts:1459,1321` | engine whistle on live phase edge | Work S | fires |
| Routine train arrival without freight | `src/entities/railway/train-view.ts:1302` | RUN to STAND drives crowd and steps, no general arrival cue found; use a soft machine bell at this transition | — | missing P2 |
| Lay a section | `src/entities/railway/track-machine.ts:339,610,615,618` | machine chuffs, thump and clank on placement beats | Work S | fires |
| Home horn pads / greeting | `src/entities/town/hangout.ts:102,158,162` | colour note, shared chord, softer greeting | Social N | fires |
| Putt cups, tip tub, score at court / boathouse | `src/entities/town/ball-targets.ts:102,104,128`, `src/entities/town/court.ts:157`, `src/entities/town/boathouse.ts:93` | fanfare, chord, clank or goal bell from displayed ball | SFX / Social / Work N | fires |
| Bounce on a planted cap | `src/adapters/mushrooms.ts:82` | contact launches and squashes cap without calling fanfare.boing; reuse that generator on launch | — | missing P3 |
| Throw a disc or ball | `src/player/hands.ts:181,184` | launch commits velocity; no release sound. Use a short quiet gliderOpen recipe on release | — | missing P3 |
| Nearby voice | `src/features/voice.ts:105,113` | remote microphone, element volume or distance gain to destination; independent voice-chat mix, requires permission | RTC S | fires |
| Sit / stand | `src/entities/railway/seat.ts:167,190` | pop on successful sit and deliberate stand/jump | SFX L | fires |
| Funded frame swings shut | `src/entities/railway/stations.ts:564`, `docs/agent-calls.md:302` | deposit can sound; no gate cue (agent-calls row 302) | — | silent by decision |
| Works signal changes sites | `docs/agent-calls.md:625` | Lane A call 10, silent hand-over | — | silent by decision |
| Hotbar, notices and sliders | `src/features/held.ts:145`, `src/ui/notify.ts:96`, `src/features/pause.ts:222` | tick, pop or deny | UI L | fires |

### Quarry / Far Head

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Break seam and work breaker | `src/entities/railway/breaker-view.ts:157,158,285,286` | rockBreak, thump, clank | Work S | fires |
| Load, push, stop and unload cart | `src/entities/railway/cart-view.ts:262,304,315,319,323` | rack thump, load clank, cartRoll, cartPush, cartStop | Work S | fires |
| Feed kiln and catch output | `src/entities/railway/works-view.ts:759,762,842` | chuffs at mouth, thump and material landing clank/thump | Work S | fires |
| Axe, pack, double jump, hook, glider and Steam cards | `src/entities/railway/reward.ts:41`, `src/entities/railway/ability-arrival.ts:77,92,394`, `src/render/reward-reveal.ts:128,251` | each page's reveal queue plays fanfare(true) at visible face; solo/personal box only on recipient page | SFX S | fires |
| Second reward during first cut or blocked by seat/talk | `src/entities/railway/ability-arrival.ts:384,396`, `src/render/reward-reveal.ts:128,251` | owed card waits; its own visible face fires the fanfare | SFX S | fires |
| Late ability without live card | `src/entities/railway/ability-arrival.ts:259` | pickupJump, pickupHook or pickupGlider at recipient; historical state has different presentation from live card | Work L | fires |
| Open tiered box | `src/render/crate-show.ts:82` | boxCommon, boxRare or boxWonder before the personal card | Work L | fires |
| Use second jump | `src/entities/railway/tools.ts:401` | increments jumps and emits sparkles; use secondJump at accepted impulse | — | missing P2 |
| Hook fire and finish | `src/entities/railway/hook-view.ts:238,245` | hookFire, hookLatch | Work L | fires |
| Glider opens, flies, closes | `src/entities/railway/glide-view.ts:157,209` | gliderOpen / gliderClose, speed-dependent filtered wind | Work / Ambience L | fires |
| Far Head completion / wildlife scatters | `src/entities/railway/far-head-view.ts:112,113`, `src/features/critter-quarry.ts:153,176` | fanfare and whistle; site alarm on local live reaction | SFX / Work S; Ambience N | fires |

### Crossing / Ring Island

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Winch catches, traveller runs and settles | `src/entities/railway/railhead-view.ts:743,747,753,757,760` | bell and clank, chuffs, bogie thumps, closing bell; shared haul clock skips stale beats | Work S | fires |
| Crossing finishes | `src/entities/railway/crossing-view.ts:523,559` | fanfare, whistle | SFX / Work S | fires |
| Harbour bell, soft greeting and shift whistle | `src/entities/ring-island/town-plots.ts:181,210`, `src/entities/ring-folk/view.ts:179` | bell, whistle on crew swap | Work S/N | fires |
| Crew cheers on pull or finished plot | `src/entities/ring-folk/view.ts:225,236,264` | crew poses; initiating bell can already sound. Use one quiet fanfare per accepted cheer onset, outside the per-person pose | — | missing P3 |
| Ring pick / recall | `src/entities/ring-island/second-plot.ts:57,72,99`, `src/features/prompt.ts:96` | actor's interaction thunk; no ringer on claim/reset | UI L | fires |
| Toss ring on release | `src/entities/ring-island/second-plot.ts:85,96` | press thunks before charge, release only sets velocity; use soft existing knock at successful release, keep clank for posts | UI L | wrong bus / wrong trigger P3 |
| Look through lookout, glide away | `src/entities/ring-island/town-plots.ts:146`, `src/features/prompt.ts:96`, `src/entities/railway/glide-view.ts:209` | scope prompt thunk, ordinary glider canopy | UI / Work L | fires |
| Hit a post | `src/entities/ring-island/second-plot.ts:66,112,140` | pitched clank for authority hit and new remote hit | Work S | fires |
| Rare ray, startled shore animals | `src/features/critter-visitor.ts:94`, `src/features/critter-ring.ts:144,151` | visitor burst within 35 m on surfacing; site alarms | Ambience N | fires |

### Stack / High Gorge

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Canyon horn and its wall reply, raft contact | `src/entities/route-greybox/gorge-town-plots.ts:174,180,286,302` | canyonHorn, delayed echo, raft bell | Work S/N | fires |
| Hook three distinct rings | `src/entities/railway/hook-shot.ts:198,203`, `src/entities/railway/gorge-hook-chime.ts:9` | rising windChime beat on successful local pulls; final chord at line 206 | Work / Social L | fires |
| Splash-Board rings | `src/entities/route-greybox/gorge-splash-board.ts:83,84` | three pitches, quick different rings add low bell | Work N | fires |
| Passing train disturbs wildlife | `src/features/critter-gorge.ts:95,134,137` | site alarm on live reaction | Ambience N | fires |

### Bell Rock

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Take seeds, feed section, take rack goods | `src/entities/route-greybox/leg-view.ts:1553,1578,1612`, `src/features/prompt.ts:96` | thunk or deny on input | UI L | fires |
| Bell Rock wildlife | `src/features/critter-bell.ts:75` | site alarm on alarm edge | Ambience N | fires |

### West landing

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Touch down / resume route | `src/fall/index.ts:359,373`, `src/render/locomotion.ts:226` | impact, then normal material contacts after recovery | SFX / Character L/N | fires |

### Canopy Town

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Buy town plot | `src/entities/town/choice-plot-cues.ts:74,104` | winner chord on offer to purchased edge, focus knock | Social N / SFX L | fires |
| Bounce through hoops, bamboo chime, answer | `src/entities/route-greybox/canopy-town-toys.ts:143,146`, `src/entities/route-greybox/canopy-town-plots.ts:47`, `src/entities/town/signal-answers.ts:52` | windChime, sequence chord, softer answer | Work / Social N | fires |
| Teeter-Log launch and landing | `src/entities/route-greybox/canopy-teeter-log.ts:60,87,94`, `src/render/locomotion.ts:226` | high-end thump, drum knock, normal body landing; peers infer a diving friend, manual press local | Work / SFX / Character N/L | fires |
| Take cloth / open canopy barrier | `src/entities/route-greybox/leg-view.ts:1613,1621`, `src/features/prompt.ts:96` | interaction thunk or deny | UI L | fires |
| Perch wildlife | `src/features/critter-canopy.ts:122` | nearby site alarm | Ambience N | fires |

### Port Quay

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Greeting, foghorn and distant answer | `src/entities/route-greybox/quay-town-plots.ts:53`, `src/entities/town/pull-signal.ts:36,77`, `src/entities/town/signal-answers.ts:52` | soft greeting, foghornNote and soft reply | Work S/N | fires |
| Plot purchase pop | `src/entities/town/choice-plot-cues.ts:74`, `src/features/prompt.ts:96` | winner chord on offer edge plus buyer's thunk | Social N / UI L | fires |
| Buoy alley hits / strike | `src/entities/route-greybox/quay-town-toys.ts:126,127` | pin thump, strike bell when model reports event | Work N | fires |
| Bell-Crane three notes | `src/entities/route-greybox/quay-bell-crane.ts:61,65` | one pitched bell per crossing; all three within three seconds add chord; local shove or observed runner | Work / Social N/L | fires |
| Harbour flock and water wildlife | `src/features/critter-quay.ts:161,200` | wings and plip alarms | Ambience N | fires |

### White Wall

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Sea cave critters and wall wildlife | `src/features/critter-cave.ts:143,190`, `src/features/critter-wall.ts:135,152` | scuttle and flock/school site alarms | Ambience N | fires |
| Feed, refuse and open leg | `src/entities/route-greybox/leg-view.ts:1553,1623`, `src/features/prompt.ts:96` | thunk/deny on local press | UI L | fires |

### Lantern Notch / Causeway

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Open Notch, lantern and causeway progression | `src/entities/route-greybox/leg-view.ts:1617,1630,1635`, `src/features/prompt.ts:96` | interact thunk or deny | UI L | fires |
| Cliff wildlife wheels | `src/features/critter-notch.ts:166` | local site alarm | Ambience N | fires |
| Moths, glow-motes, flutters | `src/features/critter-ring.ts:30`, `src/features/critter-cave.ts:168`, `docs/agent-calls.md:601` | visual-only reaction by decision | — | silent by decision |

### Original Island / thanks card

| Moment | Call site | Cue and trigger | Bus and listener | Verdict |
|---|---|---|---|---|
| Thanks card appears on each live page once free | `src/features/ending-card.ts:40,122` | no reveal cue; use ending music onset below for card opening | — | missing P2 |
| Close after guard expires | `src/features/ending-card.ts:24,36,49` | dismiss then close, including observer pointer and pad; use uiSound('tick') on accepted dismissal | — | missing P2 |

## Ambience and music

The production feature starts one bed per page. Once entered with a body and unlocked audio, it fades in, follows water distance and elevation, and schedules gulls. A hidden tab fades down and resumes when visible. Outside the baked grid the horizontal distance to sea becomes zero. There is no area-boundary stop or indoor filter. Thus a hut with an outdoor bed qualifies as covered; whether surf belongs inside it is a listening question. Cave ambient materials control light. The two cave entries below describe opposite sides of the same crossing.

| Area / moment | Source | Start and stop | Bus / listener | Verdict |
|---|---|---|---|---|
| Fall / Camp — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Fall / Camp — Arrival music | `src/fall/index.ts:231`, `src/features/acts.ts:138` | ride SFX then title sting after recovery; no Music state at fall. Reuse actSting chord voicing on Music | — | missing P2 |
| Home — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Home — Home / act title | `src/features/acts.ts:102,138`, `src/render/fanfare.ts:91` | two finite chords on title; suppressed within 10 s of fanfare. No separate Home music transition | SFX L | fires |
| Quarry / Far Head — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Crossing / Ring Island — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Stack / High Gorge — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Bell Rock — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Bell Rock — Sea cave approach | `src/render/ambience.ts:104,126,310` | same outdoor bed; no portal or hut transition | Ambience L | fires |
| West landing — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| West landing — Sea cave exit | `src/render/ambience.ts:104,126,310` | same outdoor bed; no portal or hut transition | Ambience L | fires |
| Canopy Town — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Port Quay — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| White Wall — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Lantern Notch / Causeway — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Original Island / thanks card — Area bed | `src/features/ambience.ts:9`, `src/render/ambience.ts:126,310,340` | continuous surf, breeze, occasional gull from entry through area exit; fades on hide | Ambience L | fires |
| Original Island / thanks card — At the hut | `src/render/ambience.ts:104,126,310` | same outdoor bed; no portal or hut transition | Ambience L | fires |
| Original Island / thanks card — Ending music | `src/features/ending-card.ts:40,122` | no start or stop; reuse actSting voicing on Music for the live ending | — | missing P2 |

The Music bus exists in `src/render/audio.ts:8`. The [audio decisions](../decisions-audio.md#current-rules) cut the synthesized groove and the old wagon, freight, stoke, grind, soapbox and opening-day recipes. Keep those cuts. The railway departure whistle and track machine documented above have distinct callers. The [listening sheet](alpha-listening-sheet.md) includes the intended repairs.

## Counts

One count per table row. Card appearance and ending music describe two requirements served by the same proposed cue.

| Area | Fires | Silent by decision | Missing | Wrong trigger or bus |
|---|---:|---:|---:|---:|
| Fall / Camp | 8 | 0 | 1 | 0 |
| Home | 15 | 2 | 3 | 0 |
| Quarry / Far Head | 11 | 0 | 1 | 0 |
| Crossing / Ring Island | 8 | 0 | 1 | 1 |
| Stack / High Gorge | 5 | 0 | 0 | 0 |
| Bell Rock | 4 | 0 | 0 | 0 |
| West landing | 3 | 0 | 0 | 0 |
| Canopy Town | 6 | 0 | 0 | 0 |
| Port Quay | 6 | 0 | 0 | 0 |
| White Wall | 3 | 0 | 0 | 0 |
| Lantern Notch / Causeway | 3 | 1 | 0 | 0 |
| Original Island / thanks card | 2 | 0 | 3 | 0 |
| Total | 74 | 3 | 9 | 1 |

## Fix jobs

Each job owns its listed files. Music uses the existing two-chord recipe and a bounded duration, with no new track or asset.

1. **Arrival and ending, P2.** In `src/render/fanfare.ts`, expose the existing chord voicing with Music output, leaving the ordinary SFX title sting and its suppression intact. In `src/fall/index.ts`, start it once on the actual intro ride after audio unlock. In `src/features/ending-card.ts`, start it at visible thanks on each eligible page, end or fade on Close, and play a UI tick only on successful dismissal. This covers all three ending gaps. Keep the post-fall title from musically doubling the arrival.
2. **Train arrivals, P2.** In `src/entities/railway/train-view.ts`, use the existing quiet bell on a live running-to-standing passenger arrival, once per train in earshot. Skip restores and cargo-only swaps.
3. **Second jump, P2.** In `src/entities/railway/tools.ts`, fire the already-authored secondJump recipe at the consumed impulse. A rejected or held input must stay quiet.
4. **Home toys, P3.** In `src/adapters/mushrooms.ts`, play the existing spring boing on the bounce edge. In `src/player/hands.ts`, give an actual ball/disc release one quiet air cue.
5. **Ring Island, P3.** In `src/entities/ring-folk/view.ts`, sound one soft crew response on the existing group onset. In `src/entities/ring-island/second-plot.ts`, give a successful release a soft knock. Keep the pitched scoring clank exclusive to a post.

## Proof and limits

Ran `node --experimental-test-module-mocks --test test/ability-arrival.test.ts test/critter-visitor.test.ts test/growing-plot-cues.test.ts test/ring-toss-sync.test.ts` (62 passed). The ability harness records placeSound calls, distinguishes Steam card versus fallback flourish, waits through occupied input and drains two owed rewards separately. The ray cases check onset counts across frame rates, reconnects and a hitch. The ring case separates a live ringer from a late snapshot. Plot tests prove state/display preconditions only. The card's actual fanfare is traced from its visibility edge to the finite oscillator recipe. These tests do not render a live two-player mix.

A production source search for Music bus callers and secondJump found the bus and recipe but no play request. Inspection of dismiss/close and the train phase edges found no audio request at the flagged transitions. An existing running page can expose `ambienceState()` from `src/render/ambience.ts:328` (graph, active voices, wash and levels); this audit did not sample a live graph. Masking, relative loudness, independent local physics timing, iPhone Nearby recovery and what either person actually hears remain open. Nothing was listened to; not tested on a device.
