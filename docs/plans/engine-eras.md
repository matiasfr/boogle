> **30 November 2026.** Written by the orchestrator in the sprint, against the local main. Owner, the same day, in the orchestrator thread: "I also want us to develop newer train engines instead of just boilers so that we can update the look of the trains as we progress, you know, up to modern cargo and bullet train styles. I want you to iterate on the models and show them to me". Part of [the sprint](sprint.md): it lands on the local main and nothing is pushed.

# Engine eras: the train grows up

## In short

Today an upgrade changes the engine’s boiler. From here an upgrade can change the whole engine, so the train a room rides looks newer as the room progresses: from the stubby steam toy, through a diesel and an electric, up to a bullet train, with a modern cargo engine for the cargo trains.

Round 1 is models only. Four new engines are modelled side by side and shown to him. Nothing is wired into the game, and no rule, speed, price or word changes, until he has picked looks.

**Serves** DESIGN.md’s “Show, don’t tell” and “Telegraph everything”: a room’s progress is read off the train itself.

## The ladder

A proposal, his to change. It adds no step to the game: each engine takes a speed step the train ladder already has ([train progression](../decisions-rail.md#d-2026-11-15-train-progression)).

| Era | Engine | Asset id | Where it would sit | Character |
| --- | --- | --- | --- | --- |
| 1 | The stubby steam toy | `engine` (on main) | The first train, 14 m/s | Kept as it is |
| 2 | Diesel | `engine-diesel` | The 20 m/s step, “the first upgrade” | A chunky mid-century hood diesel: a short rounded nose, a long engine hood with louvres and roof fans, one big headlight |
| 3 | Electric | `engine-electric` | The 25 m/s step | A smooth 1960s electric streamliner: a rounded cab front with a wrap-round windscreen, a small folded pantograph as an ornament, a clean skirted body |
| 4 | Bullet | `engine-bullet` | The 30 m/s step | A stubby bullet train power car: a long sloped nose that starts ahead of the cab, a faired body with the wheels skirted, a nose light |
| Cargo | Modern cargo | `engine-cargo` | The cargo trains’ own engine | A big modern freight diesel-electric: a wide flat-fronted cab, a tall boxy hood, handrails and walkways, ditch lights |

## What every engine keeps

These hold the game’s rules still, so a new body is a view-only swap later.

1. **The origin, frame and coupling** of `assets/src/engine.py` and `engine.json`: on the rail, mid-frame, the frame ±0.8 m by ±1.5 m at scale 1.25. A nose may reach ahead of the frame by up to what its era needs; the recipe states the overhang, and the back end and coupling do not move.
2. **The walk-in cab, fitted to Buddy**: the same floor height, door openings, headroom, stool and standing room, in the same place (`engine.json`’s `cab` and `stool`, `ENGINE_CAB` in the game). Buddy walks in, sits and looks out ahead in every era.
3. **The part names**: `engine_body`, `engine_door`, `engine_stool`, and one node per thing the game swaps or moves, each one mesh with vertex colours and the game’s own materials. Steam’s `engine_rods`, `engine_boiler` and `engine_lashing` are dropped where an era has none.
4. **One family**: the stubby toy proportions of engine A, broad toy-like surfaces, chunky readable shapes, no small detail ([lo-fi is character](../agents/owner-calls.md#lo-fi)). The body stays Boogle red (`e8392a`) with dark running gear, so it reads as the same train growing up; each era adds one accent of its own.
5. **Wheels**: the axles stay where they are. An era that hides its wheels (the bullet’s skirts) or wants bogies says so in its recipe notes; how the game’s wheel batch is drawn or hidden is a wiring question for later.
6. **Budgets**: 256 KB a model, as engine A.

## How round 1 runs

One job an engine, four side by side, each following the [asset-author skill](../../.claude/skills/asset-author/SKILL.md): a previz from a real game still and a front, side and back sheet first ([previz before modelling](../agents/owner-calls.md#previz)), then one parametric Blender recipe (`assets/src/<id>.py` with its JSON), the built GLB, the inspection sheet, and the model staged with Buddy in the cab and beside engine A at game distance. Each gets its entry in the asset viewer ([owner call](../agents/owner-calls.md#asset-viewer)). At most two repairs, then it stops with one question for him.

The orchestrator puts the four beside engine A on one sheet and shows him. He says what to change, and the next round goes back to the same threads.

## After he picks

Not started, and each is its own step: wiring an era’s body to its speed step in the engine kit and the garage’s install moment; what the garage calls the upgrade once it is not a boiler (his words); the cargo trains taking the cargo engine; sounds for a diesel, an electric and a bullet; whether the passenger car and wagons get era looks too.

## Design review (30 November 2026)

| # | Call | Kind |
| --- | --- | --- |
| 1 | New engines, not just boilers, up to modern cargo and bullet styles | Decided (owner, 30 November) |
| 2 | Four new engines for round 1: diesel, electric, bullet, modern cargo | Default (the orchestrator’s reading of “up to modern cargo and bullet train styles”) |
| 3 | Each era takes a speed step the ladder already has; no new step, price or rule | Default; nothing is wired until he picks |
| 4 | The cab, frame, origin and part names of engine A are kept in every era | Default |
| 5 | The body stays Boogle red in every era | Default; his to change on the first sheet |

## Open questions

1. **Are these the right four?** Recommended: **yes for round 1**; a late-steam express or a second diesel can be added when he has seen them.
2. **Does the train stay red through every era?** Recommended: **yes**, with one accent an era. The first sheet shows it.
