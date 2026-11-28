> **Status: proposed (2026-11-28).** Light brainstorm, one pass through three lenses (play designer, systems architect,
> creative director), with its design review, against `origin/main` `183a5d989` (world v91). Docs only: nothing here is
> built, no stills were taken, and nothing is tested on a device. Seed: third build for the P3 backlog row *"Friends
> drop in: arriving by train where your friends are, and a welcome-back board"* ([backlog](../backlog.md);
> [decision](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules)), following Build 1 (welcome-back board in
> Home's hall south bay, #2737) and Build 2 (returning player arriving at a friend's nearest standing halt, #2761) from
> [friends-drop-in](friends-drop-in.md) and [friends-drop-in proposal](../proposals/friends-drop-in.md).

# Friends drop in (Build 3): live friend line and voluntary "Catch train to friend" on Home's south-bay board

## Pitch

Builds 1 and 2 closed the cold return for an expired-window returner, but left a real drop-in gap right at Home's hall:
a **fresh guest** joining a room after Line 1 is built falls in front of Home's hall
([first fall at the works](../decisions-controls.md#d-2026-11-28-first-fall-lands-at-the-works)), and a **returning
player** who reloaded at Home (within 30 minutes) or rode back to check the Round still stands alone at the hub while
their friends are 1.5 km down the line at Ring Island, High Gorge, Canopy, or Port Quay. Upgrade the **existing
south-bay welcome-back board** in Home's hall (`src/entities/railway/home-station-view.ts`) with two view-only
additions: a live row showing where online friends are right now (`[placeholder: Out on the line · <Friend> at <Halt>]`),
and a one-press voluntary Interact prompt (`[placeholder: Catch train to <Friend> · <Halt>]`, or solo
`[placeholder: Catch train to works · <Halt>]`) for an **empty-handed** player once trains run. Pressing it plays a
short 250 ms veil and drops the player onto a standing train's passenger car deck at that halt—or onto its checked
platform with Build 2's receding whistle and steam puff—reusing `friend-arrival.ts`, `arrival.ts`, `arrival-deck.ts`,
and `return-halts.ts` with **zero** new boards, **zero** `src/sim` or wire changes, and **no `WORLD_NS` bump**.

**Serves** [DESIGN.md](../../DESIGN.md) **8** (Enjoyable alone and together: a guest landing at Home's hall can spot
where friends are and join them at the active works in seconds, directly serving the two-minute first-contribution
checkpoint), **7** (Telegraph everything: friends' active halt is readable right on the hall board), and **11** (Show,
don't tell: one world board, one press, no modal menu or voice-chat "where are you guys?"). Bends no principle.
Requiring an empty back keeps hauling and Lane B's Home gift bin intact.

## Gut question

When a newcomer lands at Home's hall—or a friend reloads or drops logs at Home—while everyone else is out on the line,
can they spot where their friends are and step off the train beside them in one press without asking "where are you
guys?"

## Why this build is next (and the rest ranked)

Judged against **"a guest helps in two minutes"** ([backlog](../backlog.md#the-checkpoint-we-work-toward)) and the
owner's goal for this row (coming back to a room where friends have been playing feels like dropping in on them):

- **Why "Live friend line + voluntary Catch train to friend" beats the others:**
  1. **Closes the two-minute checkpoint gap for fresh guests at Home.** Once Line 1 reaches Home, every fresh guest
     falls in front of Home's hall (`d-2026-11-28-first-fall-lands-at-the-works`), where Build 2 intentionally does not
     fire. Without a voluntary ride-to-friend prompt at Home's hall, a guest joining a mid-game room must wait for a
     train and ride 1–3 minutes to reach friends at Ring Island, High Gorge, Canopy, or Port Quay—missing the 120 s
     first-contribution target.
  2. **Completes Home's hall south-bay board as a true drop-in hub.** Build 1 told you what happened while away; Build 2
     reunited expired-return players on load; Build 3 reunites *anyone currently standing at Home* (fresh guests, recent
     reloads, and players who just dropped gifts at Home's rack or bought a town plot).
  3. **View-only and Local (zero `WORLD_NS` bump).** Ships in parallel with every rail-rule branch
     ([backlog beyond rail rules](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules)), wipes no live rooms,
     and reuses >80% of Builds 1 and 2.
  4. **Helps solo players too.** With no friends out on the line, the same board offers
     `[placeholder: Catch train to works · <Halt>]` (empty-handed, standing halts > 150 m from Home), saving solo
     players the dead wait after town visits.

### Remaining candidates ranked (one line each)

From `docs/brainstorms/friends-drop-in.md` ("Parked") and untried items in `docs/proposals/friends-drop-in.md`:

1. **Voluntary "Catch train to friend" + live friend-halt row on Home's south-bay board** *(Parked in brief — **recommended Build 3**)*: closes the two-minute guest gap at Home's hall, works solo and co-op, and ships view-only with no `WORLD_NS` bump.
2. **Server-saved milestone log (v2 welcome-back board naming who built what while away)** *(Parked in brief)*: strongest async drop-in follow-up once playtests miss historical names for already-known offline friends, but adds no two-minute guest help, gives solo players nothing new, and takes a `WORLD_NS` bump.
3. **Honks left on things friends built (station-board cheers)** *(Proposal #16; Parked in brief)*: warm async social loop (*Death Stranding* likes), but needs builder attribution (milestone log) plus a new server op and `WORLD_NS` bump, with no two-minute checkpoint help.
4. **Things to do while seated on the train (playable whistle in the honk chord's key, leaning out)** *(Proposal #18)*: fun Local/message-only ride toy (pairs with Lane C Part 8's town-hangout honk replies), but polishes the ride rather than drop-in reunion.
5. **Falling off a train is a show (big splash, auto "Look!" for friends, silly rescue)** *(Proposal #6)*: great slapstick co-op beat (DESIGN 10) and Local/message-only, but orthogonal to drop-in catch-up and the two-minute checkpoint.
6. **Cross-device last-seen snapshot** *(Parked in brief)*: helps only players switching devices via Account PIN; requires server/account persistence for a narrow case already covered gracefully by `[placeholder: Room log]`.
7. **A shared opening ritual (everyone present pulls the whistle when a line connects)** *(Proposal #21)*: strong co-op celebration on top of `cutscenes-for-everyone`, but rewards finishing a line rather than dropping in.
8. **See where a friend is looking (sync Buddy's head and gaze)** *(Proposal #8)*: cheap Owner-presence polish (`net.ts`) for standing-together comedy, but does not move drop-in or the two-minute checkpoint.
9. **Group photo at each new connection, hung in Home's hall** *(Proposal #20)*: memorable room keepsake, but heavy rendering/storage work and parked until after the Round and target-quality art pass.
10. **Postcards and gifts (note on a station board, or a hat in a crate for a named friend)** *(Proposal #17; Parked in brief)*: needs persistent accounts, server-saved notes/gifts (`WORLD_NS` bump), and Grant's P3 wardrobe batch.
11. **Already built, superseded, or blocked/low-fit:**
    - *Station bell beckon (Proposal #11):* already built as Ring Island's Signal Bellhouse (`docs/brainstorms/lane-c-next.md`, Lane C Part 5, #2691) with cross-town signal replies in Lane C Parts 7–8.
    - *A toy at every station (Proposal #19):* already being built across Lane C Parts 1–9 (Home, Ring Island, High Gorge, Canopy, Port Quay).
    - *A "what next" board at Home (Proposal #5):* superseded by the 27 November course change (`d-2026-11-27-course-change`: one guided rail line, no new rail forks, order picks, or garage trades).
    - *Two-person carries as comedy (Proposal #1):* blocked on the open beam-carry choice (`docs/research/beam-carry-godot-comparison.md`) and outside this row's drop-in board/arrival scope.
    - *Voluntary train crew jobs (Proposal #4):* waits on turnouts and the railhead traveller, both parked by the owner on 27 November.
    - *Throw things to each other (Proposal #2) / Throw your friend (Proposal #3):* contradicts carrying research (`carrying-and-logistics-play.md`) and the 28 November ball-and-disc-only throw rule (`d-2026-11-28-ball-and-disc-throw`); #3 is prototype-only and high-risk to sync.
    - *A job that needs no knowledge (Proposal #13) / The ride is the recap (Proposal #14):* rated low in the proposal and already covered by Lane B gifts, Acts, and Builds 1–2.

## Best suggestions

1. **Mount the ride prompt directly on Home's existing south-bay welcome-back board—no new board, no menu**
   *(creative director)*. Home's hall (`src/place/home-station.ts`) already has `HALL_BOARD` (north bay: what's next)
   and the south-bay welcome-back board (`axisPoint(HALL.a + HALL.d / 2 - 1, HALL.c + HALL.w / 2 - 2)`, facing `SPAWN`
   at ~10–12 m, 2 s walk). Adding a live friend-halt row and a single Interact target to that exact post keeps Home's
   hall symmetrical and obeys [World signs first](../agents/owner-calls.md#world-signs). *Tension:* if friends are
   spread across two halts, one prompt picks only one friend. Recommendation: reuse Build 2's tie-break (the friend
   nearest `roomWorks`) rather than opening a picker UI.
2. **Reuse Build 2's veiled standing-train-deck / platform arrival helper as a callable local action**
   *(systems architect)*. `src/entities/railway/arrival.ts` already implements `railway-return-veil`, `searchLandings`,
   `passengerSpot`, `ReturnHalts`, and the receding whistle + steam puff. Extracting a small `rideToHalt(platforms, friend)`
   path lets Home's south-bay board invoke the exact same scenery-checked placement without duplicating physics/scenery
   readiness or adding any server op or `WORLD_NS` bump. *Tension:* a player holding logs, rails, or a footing could use
   it to skip hauling. Recommendation: gate the prompt on an empty back and empty hands (`[placeholder: Empty your back
   to ride]`), reinforcing Lane B's Home gift bin just metres away.
3. **Give solo players a `[placeholder: Catch train to works · <Halt>]` fallback on the same board** *(play designer)*.
   When no online friend is > 150 m from Home (solo play, or everyone hanging out in the Round), once `Rail.trains >= 0`
   and `roomWorks(w).halt` is a standing halt > 150 m from Home, the south-bay board offers an empty-handed ride out to
   the works halt. *Tension:* the 1 November board playtest retired station-to-station fast travel in favour of hub-only
   travel so riding stays meaningful. Recommendation: keep this strictly **one-way from Home's hall** (the hub) and
   empty-handed, and ask the owner in Open Question 2 whether solo-to-works should stay or be friends-only.
4. **Update the south-bay board's fifth row live as friends move between halts** *(play designer)*. Today `welcome-back.ts`
   publishes rows once on arrival (`onArrival`). A lightweight 1 Hz local check in the view (reading `remotes` +
   `ReturnHalts`) keeps row 5 fresh (`[placeholder: Out on the line · <Friend> at <Halt>]`, falling back to
   `[placeholder: Helping now · ...]`) so a player returning to Home mid-session sees where friends are *now*, not where
   they were 20 minutes ago.
5. **Pair the press with a quick departure beat (departing whistle + brief steam puff at Home, then Build 2's arrival
   cue at the halt)** *(creative director)*. Like *Deep Rock Galactic*'s drop-in beat or *Animal Crossing*'s station
   departure, a soft whistle at the press into the 250 ms veil and the receding whistle/puff at the destination makes it
   feel like catching the train rather than a debug warp.

## How it sits with decided landings and existing boards

- **Decided landings (`docs/decisions-controls.md`) — untouched:**
  - **First-time visit (`d-2026-11-28-first-fall-lands-at-the-works`, `d-2026-11-02-the-first-visit-is-a-fall`):**
    Unchanged. Newcomers still get the trolley fall onto Camp ridge (while Line 1 builds) or in front of Home's hall
    board (after Line 1 reaches Home). Once grounded at Home's hall, they can *choose* to press Interact at the
    south-bay board to catch the train straight to their friends.
  - **Recent reload (`d-2026-11-14-a-recent-reload-returns-you-where`):** Unchanged. Reloading within 30 minutes still
    restores your saved spot (or your train's destination halt).
  - **Expired return (Build 2, #2761):** Unchanged. Still auto-arrives at a friend's standing halt on load when trains
    run.
- **No duplicate boards — clear division of responsibility:**
  - **North-bay `HALL_BOARD` & every station's `worksFace` (`src/entities/railway/island-boards.ts`,
    `src/entities/route-greybox/leg-view.ts`):** owns *the room's active work* (what it is, what it needs, what it gives,
    gifts on the way, which train goes there). Untouched.
  - **South-bay welcome-back board (`src/entities/railway/home-station-view.ts`):** owns *people and history* (what was
    connected/built while away, room roster, where online friends are right now, and the one-press voluntary ride from
    Home). No other station gets a second welcome-back or ride-to-friend board.
  - **Town plot boards (`src/entities/town/plots.ts`, `town.choice-board`):** own *plot purchases and hangout picks*.
    Untouched.

## What a solo player gets

1. **Live `[placeholder: Room log]` / `[placeholder: While you were away]`** on Home's south-bay board (from Build 1,
   preserved intact).
2. **One-press `[placeholder: Catch train to works · <Halt>]`** at Home's hall south-bay board once trains run and the
   active `roomWorks(w).halt` is a standing halt > 150 m from Home (empty-handed only): after visiting Home to buy a
   town plot, drop gifts at the Village bin, or use the Roundhouse, a solo player can step straight onto the works halt
   without waiting for the next train cycle. (If the owner prefers the ride prompt to be friends-only in Open Question 2,
   solo players still keep the clean south-bay board with zero extra clutter.)

## Shape

- **Sync kind (plain answer):** **View only and Local.** Zero `src/sim` changes, zero server ops, zero wire messages,
  zero saved-state changes, **no `WORLD_NS` bump**.
  - Player placement uses the existing **Owner** presence path (`me.body` teleported behind `railway-return-veil` after
    `searchLandings` / `passengerSpot` verifies scenery and colliders, publishing no intermediate pose—the exact pattern
    Build 2 proved in #2761).
  - Friend locations read already-replicated **Owner** presence (`remotes`) against already-replicated **Server**
    railway mirrors (`railwayMirror.confirmed()` via `ReturnHalts` and `roomWorks`).
  - Empty-back validation reads the player's own replicated `Account` row (`carry`, `stone`, `rails`, `foot`) and local
    hand/carry state (`me.holding`, beam/boiler holder).
- **Is a view-only first version worth building?** **Yes—it is the complete feature.** Nothing about voluntary
  hub-to-friend riding needs server authority or saved state, because player position is Owner-synced and open halts are
  already Server-replicated.
- **What a saved-state follow-up (Ranked #2 milestone log or #3 station-board cheers) would touch if ever built later**
  *(for comparison, matching how `worksThanks` and `HaltYard` were built)*:
  - **Schema & `WORLD_NS` bump:** new component(s) in `src/sim/railway-components.ts` (appended to `RAIL_COMPONENTS` and
    spawned in `createRailwayWorld`, like `HaltYard` at lines 408–452/500), plus bumping `WORLD_NS` in
    `src/world/namespace.ts` (currently `v91`).
  - **Catalogs & queries:** a catalog module if keyed by site (like `HALT_YARDS` in `src/sim/railway-yard-layout.ts`),
    and query helpers beside `src/sim/railway-queries-gift.ts` (`worksThanks`) or `src/sim/railway-queries-yard.ts`.
  - **Rules & ops:** new system(s) in `src/sim/railway-sys-*.ts` (like `haltPut`/`haltTake` in
    `src/sim/railway-sys-yard.ts`), wired into `OPS` in `src/sim/railway-systems.ts`, action fields on `RailAction` in
    `src/sim/railway.ts`, and server-side op registration + reach/rate validation in `RAIL_ACTIONS` and the `switch` in
    `src/world/railway-server.ts` (lines 102–150, 367–375).
  - **Review & cost:** triggers a room wipe (`WORLD_NS` bump), fixture regeneration, and an independent desync/save
    review (`d-2026-11-28-faster-reviews`). Build 3 avoids all of this.
- **Where it stands in the world:** Home station's hall, **south front bay**, on the existing welcome-back board post at
  `axisPoint(HALL.a + HALL.d / 2 - 1, HALL.c + HALL.w / 2 - 2)` on `HALL.floor` (18.34 m), facing `SPAWN` (`(-97, 14)`
  local, ~10–12 m / 2 s walk), mounted in `src/entities/railway/home-station-view.ts` lines 79–81.
- **Reuses:**
  - `src/place/friend-arrival.ts` (`friendDestination`),
  - `src/entities/railway/return-halts.ts` (`ReturnHalts`, `haltStands`),
  - `src/entities/railway/arrival-deck.ts` (`passengerSpot`),
  - `src/entities/railway/arrival.ts` (`railway-return-veil`, `searchLandings`, `taken`, `puff` + `whistle`),
  - `src/entities/railway/works-board.ts` (`worksFace`), `src/player/welcome-board.ts` (`publishWelcomeRows`,
    `watchWelcomeRows`), `src/features/welcome-back.ts`,
  - `src/sim/railway-queries-room.ts` (`roomWorks`), `src/sim/railway-lines.ts` (`RAIL_LINES` halt names),
  - `src/player/hands.ts` (`Interactable` target registration, ~3.0 m reach).
- **Smallest first build:**
  1. Export a small `rideToHalt(platforms, friend)` trigger from `src/entities/railway/arrival.ts` that runs the existing
     `railway-return-veil` + `searchLandings` + `passengerSpot` + receding whistle/puff flow on demand (with a 3 s local
     cooldown and cancellation if the player moves/aborts or scenery search times out, falling back safely to Home's
     hall).
  2. Add a pure helper (e.g. in `src/place/friend-arrival.ts`) that picks the board's current ride target: winning
     online friend (`friendDestination`) first, else solo `roomWorks(w).halt` if `Rail.trains >= 0`, `haltStands`, and
     > 150 m from Home.
  3. Update `src/features/welcome-back.ts` / `src/player/welcome-board.ts` so row 5 reflects the live friend halt at
     ~1 Hz (`[placeholder: Out on the line · <Friend> at <Halt>]` when an eligible friend is out, else
     `[placeholder: Helping now · ...]`), keeping 5 rows max.
  4. Register an `Interactable` on the south-bay `worksFace(..., welcome = true)` in
     `src/entities/railway/home-station-view.ts` (3.0 m reach): offers `[placeholder: Catch train to <Friend> · <Halt>]`
     (or `[placeholder: Catch train to works · <Halt>]` solo) when empty-handed, or `[placeholder: Empty your back to
     ride]` when carrying materials/items.
  5. Update `docs/game-design/first-run.md` (and `place.md` for Home's hall south-bay board prompt).
- **Risks:**
  - **Friend disconnects during the 250 ms veil / scenery warm-up:** Build 2 already handled this race in `arrival.ts`
    lines 409–420—if the chosen friend leaves mid-warm-up, fall back to another eligible friend, else cancel cleanly back
    to Home's hall.
  - **Carrying check drift:** check both replicated `Account` (`carry + stone + rails + foot > 0`) and local held item /
    beam / boiler (`me.holding`, `beam.holder === pid`, `boiler.holder === pid`) so nothing can be smuggled past hauling
    or left dangling.
  - **Prompt overlap in Home's hall:** south-bay board is ~9 m across the hall from `HALL_BOARD` (north bay) and clear
    of `TILL`, `goodsDoor`, and the finders' bay outside the south end (`(-89.19, 21.80)`), so a 3.0 m Interact reach
    overlaps nothing.

## Done means

Each is a `look` the builder opens and reads.

1. **Co-op — Home hall south bay with a friend at Ring Island:** `look --players 2` on `--rail-seed ring-joined`, peer 1
   standing on Ring Island's platform, peer 2 walking up to Home's hall south-bay board (desktop and `390 × 844`): row 5
   reads `[placeholder: Out on the line · <Peer 1> at Ring Island]` legibly, and the Interact prompt reads
   `[placeholder: Catch train to <Peer 1> · Ring Island]`.
2. **Co-op — Pressing Interact arrives at the friend's halt:** peer 2 presses Interact empty-handed at Home's south-bay
   board; after the brief veil, peer 2 stands dry on Ring Island's platform (or on a standing train's passenger deck if
   dwelling) with peer 1 in frame and zero errors.
3. **Empty-back guard:** peer 2 carrying logs approaches Home's south-bay board on `--rail-seed ring-joined`: the prompt
   shows `[placeholder: Empty your back to ride]` (or refuses locally without moving peer 2 or dropping logs).
4. **Solo fallback:** solo player on `--rail-seed gorge-open` (empty-handed) at Home's south-bay board sees
   `[placeholder: Catch train to works · <Halt>]` and pressing Interact lands dry at that standing works halt; before
   trains wake (`Rail.trains < 0`), no ride prompt appears.

## Open questions

Each proceeds on its recommendation unless marked as waiting on the owner.

1. **Build 3 pick: ship live friend-halt row + voluntary "Catch train to friend" on Home's hall south-bay board
   (View-only, Local, no `WORLD_NS` bump) ahead of the server-saved milestone log and station-board honks?**
   Recommended: **yes.** Directly closes the two-minute guest checkpoint for newcomers landing at Home's hall after
   Line 1, ships in parallel with rail-rule branches, and reuses Builds 1 and 2 cleanly.
   Answer: ___
2. **Solo fallback: when no friend is out on the line, should the south-bay board offer
   `[placeholder: Catch train to works · <Halt>]` (empty-handed, standing halts > 150 m from Home), or should the ride
   prompt appear only when an online friend is out on the line?**
   Recommended: **yes, include solo-to-works.** Gives solo players returning from town/Roundhouse visits the same
   one-press ride back out to the active works without weakening hauling or gates; trivial to toggle off if riding out
   from Home feels better solo.
   Answer: ___
3. **Empty-handed gate: require an empty back and empty hands to use the board's ride prompt, showing
   `[placeholder: Empty your back to ride]` when carrying anything?**
   Recommended: **yes.** Keeps hauling and Lane B's Home gift rack meaningful (drop logs/rails at Home's bin, then hop
   out empty-handed to join friends).
   Answer: ___
4. **Multi-friend tie-break: keep Build 2's single target (the online friend closest to `roomWorks`) on the one-press
   prompt, rather than adding a multi-friend picker menu?**
   Recommended: **yes.** One press, zero modal UI, and drops you where the active work is happening.
   Answer: ___
5. **Placeholder wording** (`[placeholder: Out on the line]`, `[placeholder: Catch train to <Friend> · <Halt>]`,
   `[placeholder: Catch train to works · <Halt>]`, `[placeholder: Empty your back to ride]`): proceed with marked
   placeholders until the owner sets the words?
   Recommended: **yes.**
   Answer: ___

## Design review (2026-11-28)

Run by the brief's author in the same context per [design-review](../../.claude/skills/design-review/SKILL.md), after
rereading this brief from the top. Read: [DESIGN.md](../../DESIGN.md), [owner-calls](../agents/owner-calls.md#index),
[decisions](../decisions.md#decided), Current rules of [core-loop](../decisions-core-loop.md#current-rules),
[controls](../decisions-controls.md#current-rules), [rail](../decisions-rail.md#current-rules),
[rewards](../decisions-rewards.md#current-rules) and [process](../decisions-process.md#current-rules),
[direction](../direction.md), [playtests](../playtests.md), [context](../agents/context.md#design-work-rules),
[town-layout](../plans/town-layout.md), [friends-drop-in](friends-drop-in.md),
[friends-drop-in proposal](../proposals/friends-drop-in.md), [first-run](../game-design/first-run.md),
[social](../game-design/social.md), and research top blocks ([friend-group-return](../research/friend-group-return.md),
[returning-player](../research/returning-player.md)). Checked live code in `src/features/welcome-back.ts`,
`src/player/welcome-board.ts`, `src/player/welcome-railway.ts`, `src/place/friend-arrival.ts`,
`src/entities/railway/arrival.ts`, `src/entities/railway/arrival-deck.ts`, `src/entities/railway/return-halts.ts`,
`src/entities/railway/home-station-view.ts`, `src/place/home-station.ts`, `src/entities/railway/works-board.ts`,
`src/entities/railway/works-board-state.ts`, `src/entities/railway/works-live.ts`, `src/entities/railway/island-boards.ts`,
`src/place/town-plan.ts`, `src/sim/railway-components.ts`, `src/sim/railway-queries-gift.ts`,
`src/sim/railway-yard-layout.ts`, `src/sim/railway-sys-yard.ts`, `src/sim/railway.ts`, `src/world/railway-server.ts`,
and `src/world/namespace.ts`. Nothing is ported from Place. No stills were taken (docs-only pass).

| # | Call | Kind | Source or recommendation |
| --- | --- | --- | --- |
| 1 | First-time visit keeps the trolley fall to Camp (Line 1) or Home's hall board (after Line 1) | Decided | [28 November](../decisions-controls.md#d-2026-11-28-first-fall-lands-at-the-works), [2 November](../decisions-controls.md#d-2026-11-02-the-first-visit-is-a-fall) |
| 2 | Recent reload (< 30 min) resumes saved spot; long absence without friends starts at Home | Decided | [14 November](../decisions-controls.md#d-2026-11-14-a-recent-reload-returns-you-where), [16 November](../decisions-controls.md#d-2026-11-16-batch2-controls-confirmed) |
| 3 | Friends can ride what others built, while hauling stays intact (no skipping cargo transit) | Decided | [2 November skipping the rail](../decisions-core-loop.md#d-2026-11-02-skipping-the-rail), [2 November hauling](../decisions-core-loop.md#d-2026-11-02-hauling) |
| 4 | Credits and friend names on the board are unranked, with no counts or tiers | Decided | [Thanks](../decisions-core-loop.md#d-2026-11-02-thanks), [no tier labels](../decisions-controls.md#d-2026-11-01-no-contribution-tier-labels-on-the) |
| 5 | In-world board before HUD text; copy stays marked `[placeholder: ...]` and The Boogler's copy is untouched | Decided | [World signs first](../agents/owner-calls.md#world-signs), [Keep Boogler copy](../agents/owner-calls.md#boogler-copy), [course change](../decisions-core-loop.md#d-2026-11-27-course-change) |
| 6 | Reuse Home's existing south-bay welcome-back board (`axisPoint(HALL.a + HALL.d / 2 - 1, HALL.c + HALL.w / 2 - 2)`) with a 3.0 m Interact reach, adding no new board or mesh | Default | Matches `TOWN_BOARD.reach`, keeps Home's hall symmetrical, and avoids duplicating `HALL_BOARD`, station `worksFace` boards, or town plot boards |
| 7 | Keep the south-bay board at 5 rows max, refreshing row 5 at ~1 Hz (`[placeholder: Out on the line · <Friend> at <Halt>]` when an eligible friend is out, else `[placeholder: Helping now · ...]`) | Default | Preserves 390 px legibility while keeping live friend locations current during long sessions |
| 8 | Reuse Build 2's arrival choreography (250 ms `railway-return-veil`, `searchLandings`, `passengerSpot` on a standing train deck else checked platform + receding whistle/puff) with a 3 s local cooldown | Default | Sells "catching the train" without adding server state or risking accidental double-presses |
| 9 | Gate the board's ride prompt on an empty back (`carry`, `stone`, `rails`, `foot` = 0) and empty hands (no held toy, beam, or boiler), showing `[placeholder: Empty your back to ride]` when carrying | Default | Protects hauling and Lane B's Home gift bin without silently dropping carried items |
| 10 | Voluntary one-press `[placeholder: Catch train to <Friend> · <Halt>]` from Home's hall south-bay board once trains run (`Rail.trains >= 0`), taking an empty-handed player to their friend's nearest standing halt (Build 2's `roomWorks` tie-break) | New | Recommended: directly closes the two-minute guest checkpoint for newcomers landing at Home's hall after Line 1 while staying hub-only (1 Nov fast-travel rule) and View-only/Local |
| 11 | Solo / all-friends-at-Home fallback on the same south-bay board: offer `[placeholder: Catch train to works · <Halt>]` (empty-handed, standing halts > 150 m from Home only) | New | Recommended: gives solo players returning from town/Roundhouse visits the same hub-to-works convenience without breaking hauling or gates; Open Question 2 lets the owner restrict it to friends-only |

**Tally:** **5 Decided, 4 Default, 2 New** (none contradicts or reopens a recorded decision; none requires a `WORLD_NS`
bump). Note: because this docs-only brief does not edit `docs/agent-calls.md`, the orchestrator or builder logs the
4 Default and 2 New calls in `docs/agent-calls.md` when Build 3 starts.

### Findings

1. **First-time guests at Home's hall were the exact gap left by Builds 1 and 2.** Under the 28 November landing rule,
   a fresh guest joining after Line 1 falls in front of Home's hall, while Build 2 fires only for expired returns. This
   build bridges that exact gap in one press without touching the decided trolley fall.
2. **Empty-handed guard is mandatory for the route contract.** Allowing a player carrying logs, stone, rails, or a
   footing to ride from Home's board would let movement skip hauling work (breaking firm rule 2 of
   [progression-flow-layout](../research/progression-flow-layout.md#the-rules-as-lenses) and
   [route-contract](../research/route-contract.md)). Gating on empty back + empty hands turns the board into a natural
   partner to Lane B's Village gift bin right beside the hall.
3. **Level design (Home's hall south bay & open halts).** Checked against `src/place/home-station.ts` and
   `docs/plans/town-layout.md`: no new geometry, prop, or collider is added. The south-bay board stands ~10–12 m (2 s
   walk) from `SPAWN`, ~9 m across the hall from `HALL_BOARD`, and clear of `TILL`, `goodsDoor`, and the finders' bay
   at `(-89.19, 21.80)`. The three firm flow rules hold: (1) next goal stays findable (`HALL_BOARD` unchanged); (2) no
   gate loses its meaning (only **standing** open halts via `haltStands`, and empty-handed only); (3) nobody is
   stranded (every standing halt has live train service back to Home). *Not seen:* no browser stills were taken for this
   docs-only pass; the builder verifies desktop and `390 × 844` legibility and the two-player arrival with `look`.
4. **Research alignment.** [friend-group-return](../research/friend-group-return.md) warns that spread-out players turn
   multiplayer into "a solo mode with a chat box"; [returning-player](../research/returning-player.md) notes that new
   arrivals land at the hub and reach friends by hub fast travel (owner, 2 November). Putting one-press hub-to-friend
   travel on Home's south-bay board fulfills both without adding a station-to-station teleport menu.
5. **Copy.** Zero Boogler copy, story, character, or name changes. Every new board label and prompt is marked
   `[placeholder: ...]`.

## Suspect or placeholder lines

None of The Boogler's copy, story, characters, or names are touched. New placeholder words for the owner:

- `[placeholder: Out on the line]` (row 5 label on Home's south-bay board when online friends are out on the line)
- `[placeholder: Catch train to <Friend> · <Halt>]` (Interact prompt on Home's south-bay board when a friend is at a standing halt > 150 m from Home)
- `[placeholder: Catch train to works · <Halt>]` (solo / all-friends-at-Home Interact prompt on Home's south-bay board)
- `[placeholder: Empty your back to ride]` (refusal/hint when approaching Home's south-bay board while carrying materials or a held item)

## Parked

- **v2 server-saved milestone log (`WORLD_NS` bump):** compact saved ring buffer of completed room milestones and town
  buys with unranked builder `pids`, so the south-bay board can name already-known friends who built and logged off
  before you returned.
- **Honks left on things friends built (Proposal #16):** tapping a station board to leave a free cheer heard by the
  builders on return; waits on milestone attribution.
- **Playable train whistle while seated (Proposal #18)** and **falling-off-train show (Proposal #6):** fun Local/message
  polish for later co-op passes once drop-in reunion is in play.
- **Cross-device last-seen snapshot, shared opening ritual (#21), gaze sync (#8), group photos (#20), postcards & gifts
  (#17):** deferred; none blocks the two-minute guest checkpoint.
