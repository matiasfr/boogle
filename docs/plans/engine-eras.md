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
| 2 | Diesel | `engine-diesel` | The 20 m/s step, “the first upgrade” | A proper modern diesel (his words, round 2): a full-width body with the cab at the front behind a raked windscreen, a long engine room with grilles and roof fans, bogies under each end. Round 1’s mid-century hood diesel on engine A’s cab is retired |
| 3 | Electric | `engine-electric` | The 25 m/s step | A smooth 1960s electric streamliner: a rounded cab front with a wrap-round windscreen, a small folded pantograph as an ornament, a clean skirted body |
| 4 | Bullet | `engine-bullet` | The 30 m/s step | A stubby bullet train power car: a long sloped nose that starts ahead of the cab, a faired body with the wheels skirted, a nose light |
| Cargo | Modern cargo | `engine-cargo` | The cargo trains’ own engine | A big modern freight diesel-electric: a wide flat-fronted cab, a tall boxy hood, handrails and walkways, ditch lights |

## What an engine is free to change, and what it keeps

**Round 2, from his words on the first diesel** (owner, 30 November 2026, shown it beside engine A): "This just looks like the same engine with the same housing. I really want it to look like a proper modern diesel engine. The location of the little guys can completely change. And even the body could be a little bit different in terms of the size and everything. Let's make something that looks really nice and also could have different colors". Round 1’s rules kept engine A’s cab, frame, part names and red, and that is what made the diesel read as the same engine. They are replaced by these.

**Free to change, in every era:**

1. **The whole body.** Each engine is designed as its own locomotive from the rails up: its own length, height, width, nose, roof line and running gear. It should look like a proper engine of its kind first, and like a Boogle toy second. Engine A’s cab box, frame and buffer beams are not reused.
2. **Where the riders are.** The driver’s place and any place for Buddy and the little guys go wherever that kind of engine has them: a cab at the front behind a windscreen, a cab at each end, a nose cockpit, a walkway and a rear cab. Buddy must still be able to get in through a door, stand or sit, and see out; that is the only cab rule.
3. **The size.** It may be longer, taller or wider than engine A, as its kind wants. The recipe states its length, height and width beside engine A’s, and says whether it still fits the Roundhouse’s turntable deck, a works bay and a platform’s stopping place (read their sizes from the code; a miss is reported, not designed around).
4. **The colours.** Every engine is built to be painted: the main body colour is one named region the game can repaint, with a second region for the stripe or accent. Each is shown in at least four liveries, Boogle red among them.

**Kept:**

1. **The rail.** The origin on the rail line, the track gauge, and the coupling height at the back, so it stands on Boogle’s track and pulls Boogle’s cars.
2. **The look of the game.** Broad toy-like surfaces, chunky readable shapes and few small details ([lo-fi is character](../agents/owner-calls.md#lo-fi)), in the game’s own materials. A real locomotive’s proportions may be shortened to suit, but not back to engine A’s.
3. **Buildable as data.** One parametric recipe and one GLB an engine, one node per thing the game would move or swap (doors, wheels or bogies if they turn, a pantograph), vertex colours, 256 KB.

Round 1’s “view-only swap” no longer holds. A body with a different size and different seats changes the engine’s collider, seats, door and coupling length in the shared rules, so wiring an era into the game is a rules job with a world bump, done after he has picked looks.

## The bullet: three directions (30 November)

Round 2’s bullet was a smooth lofted skin and came out lumpy. Round 3 rebuilt it from four flat planes, and he said: "The bullet train is kind of ugly. Maybe we can use a better design or another iteration". A bullet train’s character is its curved nose: flat facets lose it and a careless loft ripples. So three designs are built side by side, each with curved forms on regular cross-section rings, for him to pick a direction:

| Variant | Asset id | Design |
| --- | --- | --- |
| A | `engine-bullet-a` | The classic round nose of the first bullet trains: a friendly round nose cap, big round headlights, a split windscreen above like eyes. The charming one |
| B | `engine-bullet-b` | The long duck-bill of today’s Japanese trains: a low flowing S-curve nose, a small flush canopy, a two-tone livery that follows the curve. The dramatic one |
| C | `engine-bullet-c` | The sleek European nose: a rounded shovel nose, one wide low windscreen flowing into a window band the length of the carriage. The elegant one |

`engine-bullet` (round 3) stays for comparison until he picks.

**Variant A, repair (30 November).** Shown A, he said: "The coupling and the headlights look bad on this one". Read as the round nose cap (the coupler cover), which stood proud of the nose as a flat-faced disc, and the lamps, which were short cylinders poking out of the skin. The repair makes the cap the tip of the nose itself, a flush dome marked only by a seam and a tone, and sets the lamps flush into the skin; the rear coupler is tidied too. Round 1’s stills move to `engine-eras/bullet-a/round-1/`.

**Pictures first (30 November).** Shown B, he said: "Yeah, this nose looks pretty bad as well". A’s repair landed (`4f08f50a4`) and fixes the two things he named, but all three variants share one fault: they are smooth lofted blobs designed in 3D with no agreed target, beside a diesel built from crisp chamfered planes with bold framed details. So the bullet’s look is now chosen from concept pictures before any more modelling ([previz before modelling](../agents/owner-calls.md#previz)): six designs drawn in the diesel’s style (needle, crease, wedge, facet, stubby toy, streamliner; drafts in the gitignored `.look/concepts/bullet/`, prompts in `dev/concepts/bullet.json`), each with flush slim lamps, a framed windscreen and nothing standing out of the nose tip. The one he picks gets front, side and back reference views, and the model is built to match them.

**His picks (30 November).** Shown the six concepts with the orchestrator’s read, and asked for his word on the diesel, the electric and the cargo engine: "sounds good I like the designs. i'll take your latest picks/opiniions. Let's keep our own engine for now." So, by the orchestrator’s stated picks: the **bullet is concept 2, the crease** (a long nose shaped by two crisp crease lines, a wraparound framed windscreen, slim flush lamps, a stripe that follows the nose), rebuilt as `engine-bullet`; the **electric is concept 3, the wedge** (a compact wedge nose, one big wraparound windscreen running into a dark window band, slim light bars), rebuilt as `engine-electric` with a pantograph in place of the concept’s roof vent; the **diesel and the cargo engine stand as built**. Variants A, B and C and round 3’s bullet are retired when the new bullet lands. Both rebuilds are made the way the diesel was, from crisp chamfered planes, to front, side and back views drawn from the picked concept.

## How round 1 runs

One job an engine, four side by side, each following the [asset-author skill](../../.claude/skills/asset-author/SKILL.md): a previz from a real game still and a front, side and back sheet first ([previz before modelling](../agents/owner-calls.md#previz)), then one parametric Blender recipe (`assets/src/<id>.py` with its JSON), the built GLB, the inspection sheet, and the model staged with Buddy in the cab and beside engine A at game distance. Each gets its entry in the asset viewer ([owner call](../agents/owner-calls.md#asset-viewer)). At most two repairs, then it stops with one question for him.

The orchestrator puts the four beside engine A on one sheet and shows him. He says what to change, and the next round goes back to the same threads.

## After he picks

**30 November, his word:** with the diesel, the cargo engine, the wedge electric (`e7f1a464b`) and the crease bullet (`dc1e5da90`) all on the local main and shown to him: "wire the new engines into the game". The wiring is planned in [engine-eras-wiring](engine-eras-wiring.md) and built as the first job after the sprint ships: the sprint’s verified tree ships first with the engines as models only, and the wiring takes its own world bump (v100 to v101) in the next ship. What follows is the list the wiring plan starts from.

Not started, and each is its own step: wiring an era’s body to its speed step in the engine kit and the garage’s install moment; what the garage calls the upgrade once it is not a boiler (his words); the cargo trains taking the cargo engine; sounds for a diesel, an electric and a bullet; whether the passenger car and wagons get era looks too.

## Design review (30 November 2026)

| # | Call | Kind |
| --- | --- | --- |
| 1 | New engines, not just boilers, up to modern cargo and bullet styles | Decided (owner, 30 November) |
| 2 | Four new engines for round 1: diesel, electric, bullet, modern cargo | Default (the orchestrator’s reading of “up to modern cargo and bullet train styles”) |
| 3 | Each era takes a speed step the ladder already has; no new step, price or rule | Default; nothing is wired until he picks |
| 4 | The cab, frame, origin and part names of engine A are kept in every era | Overruled (owner, 30 November, on the first diesel): each engine is its own body, and the riders’ place and the size may change |
| 5 | The body stays Boogle red in every era | Overruled the same day: engines can have different colours; each is built to be repainted and shown in four liveries |
| 6 | The diesel is a proper modern diesel, not a mid-century one | Decided (owner, 30 November) |
| 7 | Wiring an era is a rules job with a world bump, after he picks | Default; follows from 4 |
| 8 | The bullet is concept 2 (the crease); the electric is concept 3 (the wedge); the diesel and cargo engine stand | Decided (owner, 30 November: he took the orchestrator’s picks) |
| 9 | A look is picked from concept pictures before it is modelled | Default (the orchestrator’s, after three bullet variants failed); follows [previz before modelling](../agents/owner-calls.md#previz) |

## Open questions

1. **Are these the right four?** Recommended: **yes for round 1**; a late-steam express or a second diesel can be added when he has seen them.
2. **Does the train stay red through every era?** **Answered, 30 November: no.** Engines “could have different colors”; each is built to be repainted and shown in four liveries.
