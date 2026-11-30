---
name: build
description: Build a Boogle change from a brief or an approved plan. The builder writes its own short plan first, revises it as results arrive, runs each step's check, looks at what a player would see and hands back commits with a report. Use when you are given a brief or plan to implement, or start a change of more than a couple of files yourself.
---

# Build

You build the change and you own its plan (owner, 16 November 2026, owner call "Fold roles into the builder": the model
that writes the plan carries it out, so it can change the plan when a step turns out wrong). Follow AGENTS.md.

1. **Read.** The brief, or the plan file it names. Start with `npm run map -- <folder>`, then focused searches and line
   ranges; follow the owning code and its dependencies, and read what the task and AGENTS.md's table require.
2. **Plan, briefly.** Before the first edit, write the steps you will take: for each, the files, what changes and how
   you will check it. Keep it in your working notes and put the final version in your report; write a plan file only
   when the brief names one. A brief that names an approved plan in `docs/plans/` (high-risk work in `src/sim`,
   `src/net`, `src/world`, `server/` or the wire format, or one the owner asked for) is followed as written: tick its
   checkboxes, and take a wrong step back to whoever sent you instead of redesigning it. A slip is not a wrong step:
   a figure the plan got slightly off, two of its lines that contradict each other, a check that rejects a valid
   state. Fix it yourself, correct the plan's lines in your branch and list each fix in your report; stop only when
   the fix changes what a player sees or does, or a recorded decision (25 November: two builders stopped on such
   slips in one hour, a ramp pitch of 8.84° against 8.89° and a rack bound that rejected a valid save).
   - **View-only scope widening:** a view-only builder that meets a file its brief did not list widens its scope within view files (`src/entities`, `src/content`, `src/render`, plug-in records) and lists every widening in its report instead of stopping.
   - **Failing `Default` numbers:** when a plan's `Default` number fails the plan's own stated proof, change the number to meet the proof, log the changed `Default` in `docs/agent-calls.md`, and keep building.
   - **Tests forced by an approved rule:** when a planned rule change necessarily breaks an existing test, update only what the rule forces and list it for review.
   - **Brief answers are not decisions:** a brief's, brainstorm's or plan's recommended answer, and a site, seed or framing it names, is not a recorded decision. Only the owner's words in `docs/decisions*.md` or owner-calls are. When building on it fails (a site overlaps something decided, a seed can't show a named still), take the nearest option that keeps every recorded decision, log it as a `New` call in `docs/agent-calls.md` and keep building (28 November: two builders stopped in one hour on a hangout site and a proof seed).
   - **A question a recorded decision answers is not an owner question:** when your plan raises a question and your recommended answer applies a recorded decision as it stands (no exception, no widening), apply it, log it as a `Default` call in `docs/agent-calls.md`, name it in your report and keep building (28 November: a plan-and-build job stopped after its plan to ask whether freight lands while a room sleeps, when RC-393 already keeps the train freeze).
   - **Still stop** at `src/sim`, `src/world`, `src/net`, `server/`, a `WORLD_NS`-pinned fixture, a `Decided` call, or a proof that cannot be met.
3. **Design calls.** If your plan sets numbers, rules, rewards, pacing, placement or what a character says, and the
   brief carries no design review covering them, run the [design-review skill](../design-review/SKILL.md) on your plan
   before building.
4. **Build in order.** Before writing a shot, script or workaround, check the tool table in docs/agents/tools.md,
   "Tools and skills". After each step run its check and `node dev/ship-check.ts` (changed lint, typecheck, the touched
   files' tests; the full `npm run check` belongs to the ship and checkpoints, owner-calls.md, "Build more, test
   less"), and fix what fails. Once a branch's tip is under independent review, run no second full suite (`ship-queue`
   and CI run it; rerun a single timed-out test alone rather than repeating the whole suite). A new `server/` host
   test that builds a late seed or steps a room through thousands of ticks runs about ten times slower in CI's server
   job than alone on HOTBOX, where the limit is 120 s a test: time it alone, and over 10 s here give it
   `{ timeout: 300000 }` as the pool host test has, or share an existing case's fixture (28 November, #2775, and
   30 November, #3118: each lost a ship to one such test, 14 s here and over 120 s in CI). When a result shows the
   plan is wrong, revise the plan and say what changed and why in the report. Stop and report instead when the fix
   would break a rule in AGENTS.md or docs/agents/ (sync kind, the "Don't" list, lint boundaries, hotspot files), cross
   step 2's stop walls, or contradict a recorded decision.
5. **See it.** For anything a player can see or feel, follow docs/agents/verification.md, "See it before you ship":
   look at your own `/look` stills and motion sheets, gut-check them, and iterate before you finish. One proof look per
   change by default; phone-width, second-player, far-distance or before/after shots only when the change is about them
   or your brief or a reviewer asks.
   Before you report, open the proof and check that it shows the change: its subject is in frame in every row and every
   tab (a two-tab proof frames the shared object in both tabs, from a fixed side camera if need be), and a before and
   after starts at the moment the fault shows, not after it. A sheet without its subject is not a proof: retake it once,
   or say plainly what it does not show (29 November: two sheets in one evening came back without theirs, a shared ring
   out of the second tab’s frame and two stacked players already apart in the first frame).
   The look harness starting and stopping its own Vite and local game server is allowed under every brief: a brief's ban
   on background processes means ones you start or kill yourself (`Start-Process`, `taskkill`), not `node dev/look/shots.ts`
   or the capture commands. Skip a still only when the harness itself prompts or refuses, and quote its message.
6. **Edit, don't rewrite:** `Edit`, or `npm run patch` for many edits at once. No throwaway patch scripts and no
   whole-file `Write` of a file that exists, unless most of it really changes.
7. **Simplify.** When your code changes (not docs) are over ~3 files or ~150 lines, run a single in-context `/simplify`
   self-check on the diff before the last check and commit — no subagents (docs/agents/shipping.md; daily Tidy handles
   cross-branch cleanup); it changes no behaviour, so re-run the touched checks.
8. **Commit** in small commits (docs/agents/shipping.md). Ship with `npm run ship` only if your brief says to; otherwise
   leave the commits for the caller. A session working directly with the owner ships finished work and reports it; it
   does not ask "want me to ship it?" (owner, 19 November, docs/decisions-process.md, "finished work ships"). The
   usual gates stay: the checks, a look, and an independent review where `npm run review-stamp` asks for one.
9. **Solids near players: lift or wait, never push.** When your change switches a solid on where a player can be (a lay,
   a mount, a kit, a door, an engine or copy appearing), lift the player onto it when their feet are within a small step
   of its top and the whole body fits there (headroom), otherwise leave every solid holding them off and undrawn, as one
   set, until they are clear. Never push sideways, never move a player to a spot with no ground, never switch a solid
   off on contact. An area that mounts far from players is an ordinary static: placing a returning or teleported player
   is `src/place/pose.ts`'s job. Use the shared helper: `liftOrWait` from `src/prefab/instantiate.ts` (`src/place/clearance.ts`). This one class cost
   three branches 2 to 5 review rounds each on 24 November (rule 67 in docs/agents/orchestrator-state.md). The reverse
   holds too: a solid that goes away on a schedule or a rule (a temporary head closing, a ramp retired, a deck moved on)
   stays solid and drawn while any player stands within a small step of it, and goes once they are clear. Search for
   every solid your change removes as well as every one it adds (greybox leg 5 step 5, 25 November: a closing Wall
   head dropped a player into the sea, a fix round). A visitor (another player's replicated body) holds a new solid off
   like a player, but never takes the local player's footing: test a visitor alone in the new solid, and the local player
   standing on it while a visitor overlaps it; `liftOrWait` covers both (Port Quay step 3, 27 November: three fix rounds,
   about two hours from built to its final check).
10. **Owed proofs are yours.** A rebase, bot run, still or tick mark your branch still owes comes back to this same
   thread; you have the context a fresh agent would lack.
    Use `npm run rule-rebase -- <worktree>` for a railway pin or world-version collision.
    Rebase onto `origin/main` once, when the work is done, and run your final checks on that tip. Main moves several
    times an hour: if it moves again while those checks run, rebase and rerun only when the new commits touch your
    files or what they import (`git diff --name-only HEAD...origin/main`); otherwise report the tip you verified and
    the commit it stands on. The ship queue rebases and CI checks the exact head (29 November: a finished High Gorge
    step rebased again and reran its bot run and ship check for two unrelated merges).
11. **A test must be able to fail.** See a regression or proof test fail once on the code without your change (or with
   its subject broken) before you trust its pass. Assert exact values and compare with the source of truth (the server,
   the sim), not "more than zero" or "same as before", and run the real step in between. In golden and lifecycle tests,
   assert intermediate transition states (e.g. hidden/unmounted state before remount, frame-separated state changes) and
   exact identities rather than counts or final state alone; whenever a new unit test uses `sourceModule`/`sourceFunction`,
   register its reach in `dev/ci/unit-select.ts` (`UNFOLLOWED`) before running `ship-check` (29 November: two golden
   branches took review fix rounds on count/final-state-only checks and a wake-card test missed `UNFOLLOWED`). In a fix
   round, make the least change that turns the reviewer's tests green; when the defect is one writer of a value several
   paths write, check every writer in that pass (24 November: a reconnect proof passed with the inventory stuck at zero,
   and one rider snap took three review rounds, a narrower case each time; rule 70 in docs/agents/orchestrator-state.md).
12. **Jump landings load first.** A jump-in `land` (`src/world/railway-jump.ts`) in a greybox area that mounts by
   distance (the AREAS list in `src/entities/route-greybox/index.ts`) keeps the spawn: arrival probes the surface before
   the area is resident. Leave such a stage unlanded, as `canopy-reached` is, unless your step makes arrival wait for
   the area (leg 3 and twice in leg 6’s reviews, 25 November).
13. **Moving code out of a file: search `server/` too.** `git grep` the old file's path and the moved name across the
   repo, `server/test` included, and update every hit: some server tests read client source by path (`readFileSync` of
   `src/proto/playdata/record.ts`), and `ship-check` does not run `server/` for a client-only diff, so only CI finds
   them (the measure's first ship, #2697, 28 November).
14. **One check at a time, and a ship's check goes first.** `node dev/ship-check.ts` queues across worktrees.
   Docs-only checks bypass the queue, and ships set `BOOGLE_CHECK_PRIORITY=1` to pass waiting builders.
   Before a full unit suite, `npm run test:server`, `npm run test:net`, a look or a build, wait for active checks
   (check processes once a minute, up to ten minutes). Run one command at a time and bound it with `timeout`.
   Run look, capture and playthrough commands sequentially within each job to avoid piling up idle Vite servers
   and duplicate bot-queue tickets. If a test times out under load and passes alone, report both results.
15. **A new taker of a shared stock: test it against every other taker.** Before a rule change draws from a stock that
   other bills, carriers or works already draw from or reserve (the Village rack's queued gifts, a yard, the forge rack,
   a depot), list every existing taker and reservation (`git grep` the stock's field and its helpers, such as
   `takeGivers`, `workQueued`, `giftPourRoom` and `castBatch` for the rack). For each pair that can want the same units
   in one tick, write a test that says which gets them, that the other's reservation survives, and who is thanked; and
   one where the taker's carrier is already full. Put the list in your report (28 November: this class cost Lane B a
   fix round on three branches running, conversions, pre-leg steps 1 and 2, and pre-leg steps 3 and 4: each new taker
   drew timber another bill had reserved or credited the wrong giver).
16. **A motion trigger is per second, and a train list covers the joined fleet.** A reaction that compares one
   frame's movement to a fixed distance (`last - now > 0.02`) fires at 60 FPS and misses at 120: divide by `dt`
   (guarding 0) and compare speeds in metres per second, or use the shared helper where one exists
   (`src/place/wildlife.ts` for critters). A physics body is the exception: it steps at 60 Hz, so its position
   differenced across render frames and divided by one frame's `dt` reads zero on half the frames at 120 FPS and
   double speed on the rest (28 November: Port Quay's alley kick and Bell Rock's plunge trigger, a P2 each). Read
   the body's own `velocity`, or for a pose with none (a remote avatar) divide by the time since the pose last
   changed, and write the test so the body moves at the physics rate while frames render at 30, 60 and 120. A list of the trains that pass a place comes from `lapSlots(line, true)`
   (`src/sim/railway-lap.ts`), not from `RAIL_TRAINS` filtered by line: once the lap joins the lines, other slots
   serve the same track. Prove either with one test: the same motion at 60 and 120 FPS, or a joined-fleet slot
   (28 November: the two defects were live across four critter features that shipped on a read, and were found by
   the review of the fifth).
17. **Place a moving thing by its whole motion, not its resting centre.** Something that orbits, grows or retreats (a
   critter, a mote, a prop on a path) is checked against the solids round it at its largest size through its full
   path, not at the point it rests (28 November: a minnow idling inside a shore rock at Bell Rock and a fully awake
   mote 0.115 m into the sea cave's roof, a P2 each; both placement tests sampled the resting centre). Two more from
   the same reviews: a thing that moved away from a player stays away while the player stands on its home (gate the
   return on the spot being free, not on the player's speed), and a proximity trigger does not reach through a roof,
   a wall or a deck (test the player on the far side of the solid).
18. **A crossing trigger survives a jump, a hitch and a train going the other way.** A reaction that fires when a
   tracked position crosses something (a hoop, a waterline, a pin, a landing) compares this frame with the last, so
   it must not read a relocation as a crossing: when the position moves further than the thing could travel in that
   time (a teleport, a remount, a reconnect, a stale previous sample), reset the previous sample and fire nothing.
   A remote avatar is blended between presence snapshots, so its drawn position passes through everything between
   two far points; guard on the snapshot jump, not on the blended pose. An episode (a glide, a roll, a chain) ends
   on state, not on catching the frame it ended in: a landing inside a frame hitch still ends it. An approach
   trigger measures a train against where that engine parks, and is tested arriving, leaving and coming back the
   other way. One test each (28 November: a friend’s teleport played Canopy’s hoop chord, a hitched landing kept
   the old glide, a train backing out of Lantern Notch lifted the swifts and a train coming back to Canopy lifted
   nothing: four findings in three branches, a fix round each; a relocated ball lifting the classic gulls is still
   in the leftovers). Keep one previous sample per visitor and take every visitor's sample once per update, before
   any query reads them: a query that samples as it goes lets one runner hide another friend's jump, and a friend
   streaming back in has no previous sample, so it fires nothing (28 November, the critters' friends build: two
   P2s after its brief had named the jump guard).
19. **A yield rule is tested from both sides.** When one flow waits for another in a shared rule (outward freight
   behind build kit, a train behind a lay, a prompt behind a nearer one), write two tests before the rule: the
   flow it protects is no slower (the stage ticks or timings it had before, unchanged), and the flow that yields
   still gets through when what it yields to cannot move (a shut gate, a paused route, an empty yard, a sleeping
   room). Yield to work that can actually happen now, not to work that is merely owed (28 November, Lane C Part
   11: outward stone first made the Causeway kit wait 61.7 s longer, then its fix gave a room with the Gorge gate
   shut 0 of 16 stone in 12,000 ticks: two reviews and two fix rounds on one rule, with the next part's build
   waiting behind them).
20. **Respect the test diet (`docs/agents/tests.md`).** Before writing a new unit test, check whether the code is on a
   lockstep/sync path (`src/sim/`, `src/world/rules/`, `server/`, `src/net/`, or the two named entity-core files).
   Cosmetic views, UI widgets, particle callers, Three.js mesh/colour checks and dev/CLI tooling get no new standalone
   unit tests — verify them with stills, `npm run level-check`, or existing suites instead (29 November: 5 of 6
   reviews in one hour flagged test-diet violations, including one P2 fix round on cosmetic critter tests).
21. **A view is also drawn with no renderer.** The level tools (`dev/level/*-geometry.ts`, behind `npm run level-check`
   and the level tests in `ship-check`) rebuild route, yard and station views from source with stand-in batches and
   materials: a batch there can have no `instanceMatrix`, and no shader ever compiles. A surface change that adds a
   per-instance attribute or a TSL node returns early when the instance data is missing and builds its nodes when the
   material first compiles, not while the boxes are drawn. Run `node dev/ship-check.ts` on the rebased tip before you
   report (30 November: the surface pass's span grain and tread wear each failed the level tests in the ship queue
   after a clean report, a fix round each).

Report: the plan as built and where it changed, files changed, check results, the paths of the stills you looked at
with your one-line gut check, what is unverified, and "not tested on a device" where it applies.
