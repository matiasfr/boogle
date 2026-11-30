> **30 November 2026.** Written by the orchestrator with the owner in the conversation, against main `6f3f99ef8` (world v98, with v99 in review). He said: "I want you to develop a plan and cue it at the top of the backlog after the current running tasks. And this task that I'm going to give you is, I want you to develop a plan to wrap up the development of this game to a polished alpha. Uh, in the near term, essentially cutting or postponing things, which aren't in the game. Uh, so that I can wind down development and provide a polished end to end game. leveraging as much of the work that we've already done as possible." The decision is recorded ([entry](../decisions-process.md#d-2026-11-30-alpha-wrap-up)). Jobs that were running when he said it finish; this plan takes every slot after them. He answered its [questions](#open-questions) the same day ([entry](../decisions-process.md#d-2026-11-30-alpha-wrap-up-answers)).

# Alpha wrap-up: finish what is in the game, then wind down

## In short

Boogle already plays from the first fall to a thanks card: nine areas, about two hours for one to three players ([route-minutes](../reports/route-minutes.md)), with towns, a garage, gifts that reach the works and a ring that closes. What it lacks is finish. So the work changes from adding to closing:

1. **Nothing new enters the game.** No new mechanic, area, building, ability, trade or rule. Work that was approved but has not started is postponed, with its plan kept.
2. **Everything a player meets between the fall and the ending is made to work, read and sound finished**, or is hidden until it can be.
3. **The whole run is proven end to end** on the live site, for one player and for friends who come and go.
4. **Development winds down** with the repo left so that anyone, he included, can pick it up again.

**Serves** DESIGN.md’s core loop and principles 7 (Telegraph everything), 8 (Enjoyable alone and together) and 11 (Show, don’t tell). It bends none. It builds on the [campaign outline](campaign-outline.md#1-what-alpha-means-for-boogle)’s definition of Alpha and the [course change](course-change.md); where it narrows either, the [design review](#design-review-30-november-2026) says so.

**Level findings.** None: this plan places nothing in the world.

## What “in the game” means

A thing is in the game when it is on main and a player on the default URL can reach it, as of the last job that was running on 30 November landing. Everything else is outside, however far its plan has got. The test for any job from here on:

| A job qualifies when it | Examples |
| --- | --- |
| fixes something a player meets on the route from the first fall to the ending | a prompt that misses, a card over a button, a walk that stops short, a stall |
| finishes something already in the game that reads unfinished | bracketed placeholder words, a silent verb, a bare grey box where a player stands at a station |
| proves the run end to end | the bot from wake to ending, a rejoin through a restart, a device reading |
| winds development down | as-built docs, the backlog reconciled, automation switched off |

A job that fails all four does not start, whatever its rank was. An unfinished thing on the route has three outcomes, picked in this order: **finish** it if that is a fix-sized job, **hide** it behind a switch if it is not (nothing is deleted, so it can come back), or **leave** it and write it in the after-alpha list if a player would not notice.

## Done means: the polished alpha

1. **The run.** A fresh room on the live site, default URL, no flags or jump-ins: the bot goes from waking to the thanks card with no skips, and `npm run loop -- run` completes for one to four players.
2. **The room keeps.** A room left empty, a deploy and a server restart each leave progress, carried goods and personal things as they were. The world version is frozen for this ([question 2](#open-questions)).
3. **Friends.** Two or three players: one joins after Ring Island, one leaves while carrying and returns after a restart, all reach the ending.
4. **The first two minutes.** The measure still reads, and the opening has no known stop: a fresh player’s first accepted contribution within a median of 120 seconds stays the target a guest adjusts, not a gate.
5. **Words.** No player reads a bracketed placeholder or a line that is false at their stage. Every string is a drafted word he can edit. The Boogler’s copy is untouched.
6. **Sound.** Every verb on the route makes its sound, each area has an ambience bed, and the arrival and the ending have music. He listens once with a sheet; agents can only prove that sounds fire.
7. **Look.** Where a player stands on the main path (the landing, Home, each halt and its town plot, the ending), nothing clips, flickers or covers a control at desktop and at 390 px, and the place has had its one look pass. Places off the path may stay plain greybox if they are clean.
8. **Devices.** A frame-time reading per area on HOTBOX and on his iPad, and a phone as best effort. The numbers are reported and guide; they do not gate ([owner call](../agents/owner-calls.md#performance-guides-not-gates)).
9. **The list is closed.** The punch list has no open P1 and no open P2 on the main path. Everything else is written in the after-alpha list.
10. **He plays it, or watches a guest.** Nothing waits for that. His verdict is what makes it the alpha.

May still be placeholder at this alpha: massing past the main path, interiors as empty rooms, names and lines as drafts for his edit, prices as tuned stand-ins, one or two music states.

## The work, in order

Each step is one job or a small batch. Steps 2 to 7 run side by side once step 1 has a list.

| Step | What | Kind | Done when |
| --- | --- | --- | --- |
| **0. Land what is running** | The eight jobs in flight on 30 November finish and ship as usual. The two that are plans (Garage G-f, the cargo trains reconcile) ship as docs and their builds do not start. No job outside this plan starts in a freed slot | Bookkeeping | The table of jobs in flight holds only this plan’s jobs; the backlog rows carry the dispositions below |
| **1. The walk** | One audit of the route as a player meets it, area by area from the fall to the card: the bot’s full run and the loop’s run on main, then every open item that touches the route gathered from the [leftovers](../agents/orchestrator-leftovers.md), [agent-calls](../agent-calls.md), the [round 4 tracker](round-4-notes.md) and the backlog rows’ owed lists. Each item gets a place, a rank, and finish, hide or leave | One measuring job, Astra high; no game change | `docs/plans/alpha-punch-list.md`: one table in route order, P1 and main-path P2 first, with a count per area |
| **2. The room keeps** | Freeze `WORLD_NS` at the version on main when step 0 ends. Prove a room through an empty spell, a deploy and a restart. A fix that would need a world bump is batched into one final bump before step 8, or done without one | A proof job; a rule job only if the proof fails | Done means 2, with the host test and one live check named |
| **3. The punch list** | Fixes from step 1 in route order. View-only fixes run in parallel; rule fixes run one at a time and avoid a bump. Two passes at most: a second walk after the first batch, then only P1s | Fix-sized jobs, each with its one look, reviewed only where the [30 November rule](../decisions-process.md#d-2026-11-30-fewer-reviews-wind-down) asks | Done means 9 |
| **4. Words** | One pass over every player-visible string: bracketed placeholders become drafted words (38 bracketed strings in 17 files today), each checked true at its stage. One page lists every drafted line beside its place for his edit in a sitting. Names of buildings, critters and characters stay his; drafts stand until he changes them | Neon medium for the drafts, a fresh review against the code | Done means 5; the page is on main |
| **5. Sound** | An audit that every verb, card, train and toy on the route fires a sound on the right bus, an ambience bed per area and two music states. Missing ones are filled with the procedural kit already in the game. A listening sheet for him: what to do, what he should hear, a box per line | One audit job, then fix-sized jobs | Done means 6, less his listening |
| **6. Look** | The look lane already running is kept and bounded: the spawn’s Option B slices, then the [route surface pass](route-surface-pass.md)’s Wave A on main-path places only, one pass each, no new cards. Wave B and anything off the path wait for his walk | The planned view-only slices | Done means 7 |
| **7. Devices and speed** | A frame-time reading per area on HOTBOX, the phone-speed work his own session is doing, and his iPad taps (the remote device plan’s R2). A fix only where an area reads as broken | Readings run alone; fixes are fix-sized | Done means 8 |
| **8. The acceptance runs** | The four runs of the [campaign outline](campaign-outline.md#1-what-alpha-means-for-boogle), cut to what this alpha claims: the bot and the loop (Done means 1), the room through a deploy (2), friends through a restart (3), devices (8). Then P1 fixes only | Proof jobs; the long run on command | A dated report, `docs/reports/alpha-acceptance.md`, with each run’s verdict |
| **9. Wind down** | The game-design chapters brought to the game as built; the backlog reconciled (finished rows leave, postponed rows keep their words under one heading); open agent-calls sorted so he can confirm the defaults in bulk; the state file cut to what a returning session needs; merged worktrees and branches cleared; [a page on how to pick the project up again and what keeps costing money while it rests](../picking-up-again.md). The hourly heartbeat and the daily tidy keep going until then and are wound down once he accepts the alpha’s quality | Docs and tidy jobs | He says it is the alpha; a tag marks the commit |

**Batched at the checkpoint** (owner, 30 November, evening, [decision](../decisions-process.md#d-2026-11-30-batch-at-the-checkpoint)). Full fresh-room runs, the big local suites and the independent review all belong to step 8, once: step 3’s second walk takes its browser run from step 8’s fresh-room run (one run for both), a fault a full run finds in the bot is fixed on its seeded segment and not by another full attempt, step 8 adds one fresh reviewer over everything changed in the review paths since the last reviewed commit, and one ship per hourly run carries the hour’s finished work. The batch starts when the agents’ side has landed and does not wait for his walk unless he says to hold it.

**How it is run.** The [flow decision](../decisions-process.md#d-2026-11-27-flow-one-pass-then-refine) stands: one pass, one look, and an independent review only where a change can lose a save or put players out of sync, batched with any other branch waiting (owner, 30 November, [fewer reviews](../decisions-process.md#d-2026-11-30-fewer-reviews-wind-down)); everything else ships on the orchestrator’s read. The heartbeat keeps running through steps 0 to 8 and fills slots only from this plan. As the punch list empties it starts fewer jobs; it does not invent work to fill eight slots, which replaces the 28 November “empty queue is refilled” rule for as long as this plan is the checkpoint.

## What happens to each committed effort

His words on each row stay in the backlog. “Postponed” means no new job until he asks for it back; nothing already on main is removed.

| Effort | Disposition | What is left inside this plan |
| --- | --- | --- |
| The measure | Finish | It becomes Done means 4; read every fresh session until the acceptance report |
| Any work anywhere counts | Finish, fixes only | Punch-list items at the Camp and the halts. Other halts’ yards stay postponed; the Camp question stays his |
| The starting flow | Finish, fixes only | Punch-list items in the first two minutes |
| The greybox route | Finish, fixes only | Port Quay’s salt lands (running). Then route fixes and proofs from the punch list |
| Home’s town as the Round | Close on his walk | Punch-list fixes; his walk and the driver’s lines are his |
| The forge’s rewards; cutscenes for everyone | Close | Their sounds go to step 5; nothing else is built |
| Terrain clean-up; the world leaves greybox; the start | Finish, bounded | Step 6. The West landing’s formation rule and station (S5, S6) wait for the walk to ask for them |
| A living world | Close | Day-tinted fog lands (running); no further effect |
| Critters | Close | Their sounds go to step 5; his names stay his |
| Phase guides | Close | Their lines go to step 4 |
| Friends hear and signal each other | Close | The iPhone session is his; replies’ sounds go to step 5 |
| Persistent player accounts | Close | His read of three notes; step 5 of its plan closes then |
| Chunk, cull and stream the world; device tests | Finish what the readings ask | Step 7 |
| Grant’s P3 batch | Close | What is left moves to the punch list or the after-alpha list |
| Friends drop in: the seat hold | **Suspended** (owner, 30 November) | Its [plan](friends-seat-hold.md) is on main, nothing built |
| Shared pool, step 4 | **Suspended** (owner, 30 November) | Steps 1 to 3 are in the game and stay |
| Garage choices: G-f | **Suspended** (owner, 30 November) | Its plan lands as docs |
| Cargo trains of their own | **Suspended** (owner, 30 November) | Its reconciled plan lands as docs |
| One live game: removing the Jump in rows | Postponed | The Jump in rows are hidden from players for the alpha if the walk finds a guest can reach them |
| Small choices; the railhead traveller; turnouts; the ECS adoption | Postponed, as they were | Nothing |

Also outside, as before: new town buildings and Lane C parts, more gift halts, the “Catch train” prompt, a fork on the first line, the six-hour target, save migration beyond the freeze, and everything the [campaign outline](campaign-outline.md#proposed-cuts) cut for Alpha.

## His part

Nothing here blocks the agents. In the order it helps most: answer the questions below; play the route once, or watch a guest play it; edit the words page (step 4); listen with the sheet (step 5); tap through on the iPad (step 7); say when it is the alpha.

## Design review (30 November 2026)

| # | Call | Kind |
| --- | --- | --- |
| 1 | Wrap up to a polished alpha: stop adding, finish what is in the game, wind down | Decided (owner, 30 November) |
| 2 | “In the game” is what is on main and reachable when the running jobs land | Default (the orchestrator’s reading of his words) |
| 3 | The co-op builds he approved the same morning that had not started are postponed | Decided (owner, 30 November, question 1): suspended |
| 4 | The world version is frozen in place of a migration path | Decided (owner, 30 November, question 2) |
| 5 | The alpha’s bar is the ten points above; off-path greybox may stay | Decided for the look (owner, 30 November, question 3); the ten points are a Default |
| 6 | An unfinished thing on the route is finished, hidden or left, in that order; nothing is deleted | Default |
| 7 | The heartbeat fills slots only from this plan and stops refilling an empty queue | Default; it replaces the [28 November rule](../decisions-process.md#d-2026-11-28-empty-queue-is-refilled) while this plan is the checkpoint |
| 8 | The Alpha ending is what is built: the ride, The Boogler’s hut and the card, with no new Boogler line | Decided (owner, 30 November, question 4) |

Calls 2, 6 and 7 are logged in [agent-calls](../agent-calls.md) and proceed; calls 3, 4, 5 and 8 are answered.

## Open questions

All five are answered (owner, 30 November, [entry](../decisions-process.md#d-2026-11-30-alpha-wrap-up-answers)); his answer follows each.

1. **Are the co-op builds from this morning postponed?** The seat hold at Home, the shared pool’s step 4, cargo trains and Garage G-f were approved hours before this plan and none had started building. Recommended: **yes, all four wait until after the alpha**; each is new rules with a world bump and a review, which is the opposite of winding down. Port Quay’s automatic salt was already built and in review, so it lands. Say which, if any, he wants in the alpha. **Answered: suspended.** “let’s suspend the co-op builds that had not started”.
2. **Is the world version frozen?** Recommended: **yes, at the version on main when the running jobs land.** A room then survives every deploy with no migration code, and one last bump stays possible if a P1 fix needs it. The cost: a fix that changes a rule waits for that bump or is done another way. **Answered: yes.**
3. **How far does the look go?** Recommended: **the main path gets its one pass (the spawn’s Option B and Wave A of the surface pass); places off the path stay clean greybox**, and his walk decides on Wave B. The alternative, every area surfaced, is roughly twice the look work before the alpha. **Answered: yes, the main path.**
4. **What does the meeting at the ending say?** The ending today is the ride, The Boogler’s hut and a card, “You made it all the way back. Thanks for playing!”. The decided Alpha ending also has the meeting and one shared moment, and those are The Boogler’s, so the words are his. Recommended: **the alpha ships the ending as built, and a line from him goes in whenever he writes one.** This one waits on him only for the line itself. **Answered: the ending ships as built.**
5. **When do the schedules stop?** Recommended: **the hourly heartbeat and daily tidy keep running until the acceptance report, then stop on his word**; he can stop them sooner at any time. **Answered: they keep going for now, and wind down once he accepts the alpha’s quality**, which replaces “until the acceptance report”.

## Suspect or placeholder lines

None of The Boogler’s copy is touched by this plan. Step 4 lists every drafted line for his edit; until that page exists, the bracketed strings are found with `git grep -i "\[placeholder" -- src`.
