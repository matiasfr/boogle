> **30 November 2026.** Written by the orchestrator with the owner in the conversation, against main `57e90eb5f` (world v99). The decision is recorded ([entry](../decisions-process.md#d-2026-11-30-sprint-on-local-main)). It replaces the [alpha wrap-up](alpha-wrap-up.md) as the checkpoint; that plan’s unfinished proofs fold into [the end](#the-end-one-verification-one-ship).

# The sprint: the closed work, built fast on a local main

## In short

The efforts the alpha wrap-up suspended or postponed are built now, all together, as fast as the machine allows. Nothing waits for CI, a test run, a look or an independent review while it is being built. Every job commits on HOTBOX and lands on a local `main` that is not pushed. When the efforts are built, everything is verified once, together, and ships to GitHub in one go.

## What is in

His words: “Let’s take the postponed parts as well and bundle them in together.”

| # | Effort | Plan | What is left to build |
| --- | --- | --- | --- |
| 1 | Friends drop in: the seat hold at Home | [friends-seat-hold](friends-seat-hold.md) | All of it; nothing is built |
| 2 | Shared pool, step 4: Ring Island’s cast steel joins the pool | [shared-pool](shared-pool.md) | Step 4 |
| 3 | Garage choices: G-f, the cave boiler as one guided upgrade with no pick ([decision](../decisions-core-loop.md#d-2026-11-30-cave-fit-no-pick)), and the sixth Home bay | [garage-gf](garage-gf.md), [garage-choices](garage-choices.md) | The G-f build |
| 4 | Small choices: the cave-line Quick or Strong trade | [order-picks](order-picks.md) | Not built: the cave line gets no pick (the same decision); nothing else is left |
| 5 | Cargo trains of their own | [cargo-trains](cargo-trains.md) | Build 1 onward |
| 6 | Turnouts: real points wherever tracks merge or cross | [turnouts](turnouts.md) | Nothing: all seven steps were already on main, J11 included. Its [owed file](sprint-owed/turnouts.md) lists the looks for the end |
| 7 | The railhead traveller | [railhead-traveller](railhead-traveller.md) | Nothing: all five steps were already on main. Its [owed file](sprint-owed/railhead-traveller.md) says what to watch and hear at the end |
| 8 | One live game: the Jump in rows go | [room-fast-forward](room-fast-forward.md) | Step 7. His replacing a room on production with `ADVANCE_KEY` stays his, at the end |
| 9 | The engine foundation: an established ECS | [owner call](../agents/owner-calls.md#engine-first), [ecs-alternatives-live](../research/ecs-alternatives-live.md) | A migration plan first, then the migration. See [the ECS](#the-ecs-goes-last-and-keeps-its-goldens). *Out of the sprint, 30 November: the pilot failed its turn-boundary gate and he kept the in-house engine* |

The alpha wrap-up’s three jobs that were running when the sprint began (the acceptance batch, its review, the backlog reconcile) land on the local main when they report.

## How it runs

1. **Local main.** HOTBOX’s local `main` started at GitHub’s `57e90eb5f` and runs ahead of it. No checkout holds it. A job starts with `git checkout -b <its branch> main`.
2. **Landing.** `npm run land -- <worktree>` rebases the job’s commits onto `main`, runs typecheck and lints the changed files when code changed, and advances `main`. There is no pull request, CI, review gate or deploy. A builder lands its own steps, one step at a time, so other jobs build on them and conflicts stay small. A conflict goes back to the job that hit it: rebase, keep both sides, land again.
3. **Nothing else runs while building.** No unit, server or net tests, no looks, bots or suites, no frame readings. A builder does not regenerate the railway golden fixture or any other fixture and does not bump `WORLD_NS`: tests on the local main are expected to be red until the end. The one exception is [the ECS migration](#the-ecs-goes-last-and-keeps-its-goldens).
4. **What a job owes.** Each job keeps one file, `docs/plans/sprint-owed/<topic>.md`, and lands it with its work: what a player should see and where (the looks the end takes), which fixtures and tests its rule changes will move, what it could not check, and any call it made that the plan did not. This is what the end verifies from.
5. **Nothing is pushed.** No ship, no `ship-queue`, no push to `main`. The local `main` was copied once to `backup/sprint-main` on GitHub, on his word ("do a backup push once", 30 November, at `3eb2a5677`); no CI runs there and nothing merges from it. Another copy is pushed only when he asks.
6. **The schedules are paused.** The hourly heartbeat and the daily tidy were disabled on 30 November at 21:51 UTC and stay off while the sprint makes progress ([automations](../agents/automations.md)). The orchestrator session runs the sprint: a job’s report wakes it, it reads the report, starts the next job in the freed slot and lands the bookkeeping.
7. **Bookkeeping is local too.** The state file’s “Jobs in flight” table and the backlog are edited by the orchestrator only and land with `npm run land -- <worktree> --no-check`. The eight-job limit stands.
8. **The live site is left alone.** boogle.club stays on `57e90eb5f` until the end. He has no playtest scheduled and does not mind what happens to it.

Design calls still follow the plans. A builder that meets a gameplay call its plan did not make picks the recommendation, writes it in its owed file, and carries on; only a change of direction stops for him.

## Order and lanes

Efforts 1, 2, 3 (with 4) and 5 start at once, each in its own worktree, with the ECS migration’s plan beside them. Efforts 6, 7 and 8 start as slots free. Efforts 2, 3 and 5 all touch the shared-pool and garage rule files; each lands its steps as it finishes them and rebases over the others.

### The ECS goes last, and keeps its goldens

The orchestrator’s call, his to overrule:

- **Checked Becsy in TypeScript is the working choice**, as he leaned on 13 November ([owner call](../agents/owner-calls.md#engine-first)); no choice was recorded then. The plan job says so if the code as it stands argues for something else.
- **The plan is written during the sprint; the migration is built after efforts 1 to 8 have landed.** Built first, it would hold every rule job behind one long migration. Built last, it ports the finished rules once.
- **It runs the railway goldens as it goes.** A migration is done when the recorded results have not changed, so this one job regenerates the goldens once on the landed tip of efforts 1 to 8 and then keeps them identical. No other job runs them.

## The end: one verification, one ship

Starts when efforts 1 to 9 have landed, or on his word.

**Started 30 November on his word** ("sounds good I like the designs. i'll take your latest picks/opiniions. Let's keep our own engine for now."), on efforts 1 to 8. Effort 9 leaves the sprint: the in-house engine is kept ([owner call](../agents/owner-calls.md#engine-first)), so the Becsy package, runtime and probes are taken out of the tree first, and the frozen predecessor fixtures and its three test fixes stay. GitHub’s main had not moved (step 1 is a no-op). Steps 2 and 4 run as one job, with step 3’s four reviewers beside it; steps 5 and 6 follow once the suites are green, the bot run alone on the machine.

**The ship’s gate, his word later the same day:** "ship the sprint when the checkpoint is green". The checkpoint is the suites job’s final run of the full check, the server suite, `test:net` and the 33 scenarios on one pinned commit (the seven scenarios that also fail on GitHub’s `57e90eb5f` are recorded as older faults, not gates). Orchestrator’s reading: step 8 follows the green checkpoint directly, and steps 5 and 6 (the acceptance bot run and the looks) no longer hold the ship; they are taken after it on the shipped commit, and anything they find ships as a fix.

**The checkpoint, 1 December 2026** ([report](../reports/sprint-end-verification.md)): on `489e8e274` the full check passed (3,130 unit tests, 30 level reports, 18 assets, 396 prefab records, the production build) and so did the ship check; on `89e5182c5`, which differs from it by two asset manifest hashes, the asset tool’s newline guard and docs, the server suite passed 475, `test:net` 446 of 446, and the scenarios 30 of 33 with the game booting. The three failing scenarios (`look-lab`, `pause-wardrobe`, `caves`) fail the same way on GitHub’s `57e90eb5f`. The four reviews found one P1, eight P2s and two P3s, all fixed; the scenarios found two boot faults in the seat hold, both fixed. The sprint ships from this tree.

1. Merge GitHub’s main into the local main if anything landed there.
2. Regenerate the fixtures once and take one world bump (v99 to v100).
3. Independent reviews of everything `npm run review-stamp` marks `review` across the whole range, split by effort and run side by side, one round each.
4. The full check, the server suite, `test:net` and the scenarios.
5. The alpha’s acceptance proofs on the final state: the fresh-room bot run from waking to the thanks card, the loop for one to four players, a room and friends through a restart.
6. One look per player-visible change, taken from the owed files.
7. One fix round for what 3 to 6 find. Expect a real one: a sync or save fault in an early effort sits under the later ones.
8. One ship to GitHub, the backlog and game-design chapters brought up to date in it, and the schedules turned back on or left off on his word.

## Design review (30 November 2026)

| # | Call | Kind |
| --- | --- | --- |
| 1 | Build the suspended and postponed efforts now, together, with reviews and tests only at the end | Decided (owner, 30 November) |
| 2 | Work lands on a local main; nothing is pushed until everything is verified | Decided (owner, 30 November) |
| 3 | The heartbeat and tidy are paused while the sprint makes progress | Decided (owner, 30 November) for the heartbeat; the tidy is the orchestrator’s reading of “any scheduled tasks” |
| 4 | The live site stays where it is until the end | Default (the orchestrator’s reading of “I don’t mind anything happening to the main site”) |
| 5 | Builders land their own steps | Default |
| 6 | No fixture is regenerated and no world bump is taken until the end | Default |
| 7 | The ECS is checked Becsy, built last, and keeps its goldens | Default; his to overrule |
| 8 | The alpha’s acceptance proofs are taken once, at the sprint’s end, on the final state | Default |

No gameplay call is made here: each effort keeps its own plan’s design review.

## Open questions

1. **Stop the alpha’s acceptance batch?** **Answered: "yes stop it."** It was stopped on 30 November at 22:01 UTC; its two commits (the first run’s record and one driver fix, unproven) are on the local main.
2. **Is the ECS checked Becsy?** Recommended: **yes**. The [migration plan](ecs-adoption.md) is written on it (14 milestones, 25 to 35 commits, 70 to 110 files) and asks the same question; it proceeds on yes unless he says otherwise. *30 November, later: the pilot’s turn-boundary gate failed ([report](sprint-owed/sprint-ecs.md#turn-boundary-result)), so the migration is held at milestone 3 and the question is back with him: harden E, or a second pilot with every command waiting its turn.*
