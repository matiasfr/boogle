# Upgrade economy: one material, many things worth improving

> **Verdict:** Shallow tree, shared material spine, several kinds of improvement per stop.
> **Top recommendations:** 1. Use the reconciled cement → steel → crystal → copper route as the comparison baseline, not an accepted map. 2. Make each upgrade repay a visible inconvenience and preserve the saving. 3. Keep starter abilities; let small places teach one new action or combinations without a resource tier.
> **Status:** partly adopted. See [economy-principles-audit](economy-principles-audit.md).

_Note added 6 November 2026: the owner moved the main-game target to roughly six hours, a rough target rather than a rule, with solo and groups of two or three close together ([decision log](../decisions.md#the-shape-of-the-game)). Read eight-hour figures below as the earlier target._

_Note added 6 November 2026: the owner approved a shared wallet, fully shared progression and a world paused while empty, with a capped away credit on the next join ([economy principles amended](../decisions.md#progress-and-rewards)). Its recommendations against a spendable shared wallet are superseded. The rest stands as written._

_Research report, 5 November 2026; revised after the owner's upgrade-kind additions. Initial repository baseline `e941b9b0`; revision starts from `a5c98abe` and reconciles newer main research with the supplied places panel. Primary-source research and offline-model arithmetic only: a finite material-based upgrade tree, kinds, eight-hour rhythm, sinks, co-op access and simulation requirements. No gameplay, economy-model or owner-decision changes; no reference games played and no new Boogle playtest._

**Evidence:** **[V]** = inspected repository or fetched primary text; **[R]** = historical report or recorded playtest, not independently reproduced; **[P]** = proposed design, arithmetic or tunable target. Developer interviews establish intent and reported experience, not universal psychological laws. GDC evidence below is a slide deck or session abstract, not a watched talk. Numbers in the proposed tree are starting hypotheses, never measured reference-game pacing.

## Answer first

**[P] Build a shallow tree with a shared material spine and several different kinds of improvement at each stop.** Use the newer route as the paper baseline: **chalk coast/cement → steel harbour/fittings → suspended coast/crystal → port/copper → original island/The Boogler**. Classify the 22 named installation candidates by flat gain, chore removal, system unlock or permanent access; personal abilities and expression have their own places in the rhythm. Each component improves several systems and spans several kinds, without an eight-purchases-per-area checklist. Smaller places provide a new action or practice, puzzles and discovery without another resource economy. Preserve starter abilities and finish using the accumulated railway, without a final exponential invoice.

The next upgrade should answer a complaint the player has begun to feel: too many trips, an awkward crossing, a distant supply rack, a cramped station or a journey worth making faster. Then it should visibly remove that complaint. **A material unlock reveals possibilities; installing something makes the improvement real.** The island never changes era, and old construction remains useful.

This serves **Toys before chores**, **Cooperation is automatic, not negotiated**, **Communal world, personal rewards**, **Telegraph everything**, **Designed for drop-in, drop-out** and **Show, don't tell** in [DESIGN](../../DESIGN.md). Disposition: **research now; bounded design proof after the existing production and owner-playtest gates**. This is not permission to expand the production-core conversion.

## Authority and the current baseline

- **[V]** The [current-decision index](../decisions.md#current-decision-index) routes this question to the Design Table and after-round-3 decisions. Materials replace eras; building, exploration and incremental growth matter equally; the efficiency ladder is tool → carry → closer supply → faster travel. The opening path precedes trains. The latest 5 November call keeps the hook a pull to its target; this proposal does not restore swinging.
- **[V]** The owner's brief requires **each big area's resource to serve several systems**, with resource-free smaller areas between. The follow-up adds a starting frame of **flat gains, chore removal, personal abilities/movement and larger system unlocks**, explicitly inviting better splits with reasons. The taxonomy below adds permanent access and expression; these refinements, the exact materials, area count, recipes and budgets are proposals, not already accepted decisions.
- **[V]** [Owner calls](../agents/owner-calls.md#owners-standing-calls) require physically legible machines and programmatically tunable playtest values. Visible piles, fitted parts, moving feeders and loaded wagons must correspond to counted work. A menu purchase followed by a sparkle is insufficient.
- **[V]** [Production core](../plans/production-core.md#reviewable-promotion-slices) owns the migration and its proofs. Preserve accepted construction, per-player material balances, personal cosmetic claims and already-funded offline completion. Its introductory slice-1 record is not proof that later playable slices have shipped. No new economy is smuggled into the conversion.
- **[V]** [Money](../brainstorms/money.md) is **proposed**: shared comic railway value, free personal clothes and no spendable shared wallet. This report needs material sinks, not a monetary sink. It does not approve the proposed label, pulse, receipt or Boogler dialogue changes.
- **[R]** The [4 November iPhone playtest](../playtests.md#2026-11-04-owner-solo-on-iphone-the-default-url) records a finished run, a great-trunk soft-lock and affection for the forge, town and museum. Its 41:27 session clock includes background time. The [tracker](../plans/round-4-notes.md#solo-play-4-november-owner-on-iphone-not-yet-triaged) separates implementation from owner approval. It is not a novice economy benchmark or the missing co-op replay.

### What earlier research contributes, and what is historical

| Existing report                                             | Retain                                                                                                      | Do not inherit as current authority                                                                  |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [Rail economy model](rail-economy-model.md)                 | Integer load thresholds, separate supply/travel waits, explicit content debt and sensitivity analysis       | Six-era campaign, capacity-12 prototype and fitted distances as today's rules                        |
| [Compounding infrastructure](compounding-infrastructure.md) | A connection returns a service; avoid circular bootstrap dependencies; towns repay supply with capabilities | Earlier no-haul alternatives, era changes, broad offline supply and unresolved duration alternatives |
| [Next-load motivation](next-load-motivation.md)             | Anticipate a concrete consequence; retire solved commutes; compare supply and capacity separately           | Its dated station bills, Local-only description and proposed objective text as the current build     |

**[V] Fresh arithmetic, not fresh player evidence.** [model.ts](../../dev/economy/model.ts) still exports `prototype`, `chapter`, `eras`, `round4` and `round4Cart`. Its `prototype` deliberately fits a historical 437-second trace. Its `round4` has capacity 8 then 16 and later trains; it is also a historical scenario, not an import of today's gameplay constants.

| Existing scenario  | Solo minutes | Two players | Four players | What this establishes                                                     |
| ------------------ | -----------: | ----------: | -----------: | ------------------------------------------------------------------------- |
| `prototype`        |         7.28 |        6.29 |         6.23 | Historical fit reproduces                                                 |
| `round4`           |        24.50 |       17.50 |        14.39 | Idealized carrier scheduling under this table                             |
| `round4-cart`      |        24.27 |       18.88 |        16.86 | Conservative cold-start freight can erase relief, especially with friends |
| `eras`             |       484.40 |      481.08 |       480.81 | Includes **397 minutes of unspecified content**                           |
| `eras --content=0` |        99.97 |       96.65 |        96.38 | Removing content also exposes previously hidden supply waits              |

The era table's longest named novelty gap is **29.33 minutes solo**. Its near-eight-hour result is not validation of eight hours of play. The cart comparison does not prove the real cart is worse: its comment explicitly charges shipments before carrying and omits stock already prepared and streaming overlap. These are precisely the limitations a new model must remove.

## Findings from the reference games

### Satisfactory: separate big milestones from conveniences that protect building time

**[V]** Coffee Stain's [1.0 launch account](https://coffeestain.com/news/satisfactory-1-0-launch/) describes Project Assembly growing visibly through phases, Tier 9 equipment, and a separate MAM-researched Dimensional Depot using Mercer Spheres and SAM to make stored materials accessible remotely. Progress can therefore mean a larger objective, a new production capability, or removal of a supply commute. It is not all one numerical upgrade track. This source establishes those systems, not exact early milestone recipes or typical completion hours.

**[P] Boogle:** give the railway both a destination and a convenience dividend. A component should unlock a bridge kit **and** a more useful supply service. Keep the recognizable trip from freight rack to work frame; let freight retire the solved long-distance leg. Project Assembly is also a useful warning: a huge terminal demand can occupy a factory, but Boogle's ending should demonstrate the network rather than test how long friends tolerate feeding it.

### Factorio: physical discovery prevents an abstract research tree from outrunning comprehension

**[V]** Wube's [tutorial retrospective, FFF #327](https://www.factorio.com/blog/post/fff-327), explains why forcing assemblers too early broke the sequence from manual mining through automated mining, transport and production. Each replacement becomes understandable through prior use. [FFF #376](https://www.factorio.com/blog/post/fff-376) describes discovery/crafting triggers replacing temporary research scaffolding on new planets; it also explains why researching far ahead of actual oil access could overwhelm players. The same essay warns that an unpleasant optimal strategy cannot be excused merely by calling it optional.

**[P] Boogle:** reveal steel's branches after handling steel and seeing it worked. Let an initial fitting immediately demonstrate one benefit; avoid a second research-point currency between discovery and use. Keep the chain broad but shallow: one raw input, one recognizable component, several installations. Do not import infinite science, quality rerolls or hundreds of interchangeable intermediate recipes. Boogle has neither Factorio's automated scale nor its intended duration to absorb them.

### Dredge: use upgrades to change the next expedition, and abilities across the whole map

**[V]** Black Salt's [official game description](https://www.blacksaltgames.com/) separates selling catches, researching equipment, improving the boat and finding abilities through quests. Equipment expands reachable fishing opportunities and destinations. In the [developer postmortem interview](https://www.gamedeveloper.com/design/trawling-in-the-deep-how-black-salt-games-made-spooky-fishing-rpg-i-dredge-i-), Joel Mason says abilities should remain useful across zones; dynamite reopens routes and secrets throughout the map. The team rejected fuel because cheap manual refuelling was empty interaction and automatic refuelling mattered mainly when it punished forgetting. Maximum upgraded speed also influenced island spacing.

**[P] Boogle:** every major improvement needs an immediate outing where it matters and an older place it improves. Small islands can grant enduring traversal abilities without adding a commodity. Avoid fuel, tool durability and maintenance as sinks. Source limitation: no complete primary research-part cost table was verified here, so Dredge's individual prices and research rates are not used as numeric precedent.

### Ratchet & Clank: one upgrade material can feed many expressive branches

**[V]** PlayStation's [Rift Apart guide](https://www.playstation.com/en-us/games/ratchet-and-clank-rift-apart/) identifies raritanium as a resource for unique upgrades across weapons, alongside distinct movement capabilities such as Phantom Dash and hoverboots. Its [Challenge Mode guide](https://www.playstation.com/en-ie/editorial/what-to-do-after-youve-finished-ratchet-and-clank-rift-apart/) documents retained upgrades, expanded weapon levels/slots and a bolt multiplier for a subsequent run. This is publisher documentation; it does not establish an optimum upgrade cadence or the entire base-game grid.

**[P] Boogle:** a steel fitting should suggest several exciting uses, with different visible outcomes, instead of being a disguised ticket for one next station. Preview the actual part at its destination. Borrow the anticipation of transforming a familiar tool; keep new base abilities separate from small material improvements. A short main game needs time to enjoy its best equipment before the ending, not a mandatory replay to make the tree satisfying.

### Sid Meier's Railroads!: station services and engines offer different kinds of leverage

**[V]** The [original publisher manual, printed pp. 50–51](https://cdn.akamai.steamstatic.com/steam/apps/7600/manuals/manual_en.pdf?t=1447351027#page=1) distinguishes depot, station and terminal. Added services improve passenger/mail revenue and handling; an Exchange Siding gives 25% faster loading/unloading and 50% faster car switching. It also describes different engine suitability for fast light loads versus heavy freight, and cargo-driven city/industry growth. Patents temporarily grant advantages before becoming public. These are rules for this edition, not recommendations for Boogle's rates.

**[P] Boogle:** an engine, rack and loading crane should solve different bottlenecks. Adding a faster engine should not be the answer when freight waits at a tiny platform. Keep station upgrades physically readable. Exclude competitive patents, monopoly ownership and declining neglected towns: friends are improving the same railway, and a returning player should find gains preserved.

### Transport Fever 2: material reuse gives a network reasons to connect several destinations

**[V]** Urban Games' [industry manual](https://www.wiki.transportfever2.com/doku.php?id=gamemanual:industriescargos) places steel in both goods and machine chains, planks in machines and tools, and construction materials at towns. Its [town manual](https://www.wiki.transportfever2.com/doku.php?id=gamemanual:towns) distinguishes cargo supply from reachable destinations as growth factors. Its [operating tips](https://www.wiki.transportfever2.com/gamemanual/tipstricks.html) warn that full output storage stops production and describe industry upgrades/downgrades under sustained production conditions.

**[P] Boogle:** build genuine demand for an old material into several later useful objects. Let an additional town connection matter even without a unique resource. Use bounded storage as a harmless reason for machines to pause; surplus need not be destroyed or assigned an infinite sink. Do not copy service decay, catchment accounting or a sustained-delivery quota for every town stage.

### Mini Metro: scarce improvements matter because the bottleneck can be seen

**[V]** Dinosaur Polo Club's [shipped-game description](https://store.steampowered.com/app/287980/Mini_Metro/) describes a growing set of stations, increasing demand and new assets each game week. Players redistribute finite resources as the network changes; Normal eventually fails, while other modes change the pressure. The [developer-written postmortem](https://www.gamedeveloper.com/audio/postmortem-dinosaur-polo-club-s-i-mini-metro-i-) reports balance and visual redesign taking much longer than the small prototype suggested.

**[P] Boogle:** present an upgrade choice alongside the real crane, wagon or span it affects. A finite component allocation can make order interesting without a giant menu. Borrow legible congestion as information—a pile waiting for the cart—not eventual failure or demand that always rises to cancel the improvement. Do not assume a simple-looking economy will be cheap to balance.

### Islanders: remove currencies and pacing layers that duplicate the desired action

**[V]** GrizzlyGames co-founder Friedemann Allmenröder's [design interview](https://gameworldobserver.com/2019/06/14/islanders) describes cutting an intermediate day cycle: points directly awarded more buildings instead of permission to reach another day. Combining and removing systems was a deliberate production and accessibility strategy.

**[P] Boogle:** material discovery → visible installation → useful service is enough. A parallel research level, town XP bar and spendable cash requirement would obscure the same event three times. Placement and visible growth can carry a reward without maintaining a population simulation. Boogle's persistent world should retain its towns; it does not need Islanders' fresh-island reset structure.

### Timberborn: a new material can improve infrastructure, industry and delight together

**[V]** Mechanistry's [January 2021 development notes](https://store.steampowered.com/news/posts/?appids=1062090&enddate=1612197194&feed=steam_community_announcements) introduce finite metal from ruins and use it across platforms, a printing press, carousel and monument, explicitly flagging scarcity for balance monitoring. This is a historical design iteration, not a statement of today's recipes. The [2026 automation notes](https://store.steampowered.com/news/posts/?appids=1062090&enddate=1772811684&feed=steam_community_announcements) reuse gears, planks and metal across sensors, relays and other devices.

**[P] Boogle:** this is the clearest material-to-many-systems pattern. Steel should touch a bridge, a cart, a workshop and a delightful civic object, with usefulness and pleasure in the same tier. Keep the readable physical processes; omit hunger, drought, labour assignment and power upkeep. The finite-metal example reinforces the need to prove that optional building and absent players cannot consume the only route forward.

### Zelda: durable verbs make a small place valuable without another ore

**[V]** Nintendo's [Tears of the Kingdom ability guide](https://play.nintendo.com/news-tips/tips-tricks/tears-of-the-kingdom-tips-tricks/) places permanent abilities in the opening shrines and describes several uses for each: Ultrahand builds different vehicles and structures; Fuse changes durability, damage or effects; Ascend and Recall create many traversal solutions. The guide establishes reusable abilities and combinations, not a full material-economy or battery-cost analysis.

**[P] Boogle:** give the smaller areas a new way of acting or a new application of an existing ability. Base hook/glider/other main-route powers are guaranteed discoveries, never a rare-material roll or repeat purchase. Material upgrades can extend their opportunities through new anchors, launch structures and shortcuts. Keep few mandatory ability gates; optional rooms can combine verbs without denying friends access to the railway.

### Death Stranding: infrastructure pays back in the journey itself

**[V]** Kojima Productions' [Eastern Region guide](https://www.kojimaproductions.jp/en/DSTips) describes route planning, equipment, online structures after network connection, paths formed through travel and restoring the trike using a generator. These are successive ways to change traversal. This guide does not provide a verified auto-paver bill or online contribution percentage.

**[P] Boogle:** show a bad first route and then let a bridge, station or train make that same place easier. Count saved travel, not only output rate. Share the benefit with later visitors. The retained final carry must still feel like building; cargo balance, damage and threatening journeys are not required to justify it here.

### Animal Crossing: everyday materials become personal intentions, but shared worlds can lock people out

**[V]** In [Kyogoku and Nogami's interview](https://www.theverge.com/2020/3/20/21188006/animal-crossing-new-horizons-design-interview-aya-kyogoku-hisashi-nogami), Nook Miles encourage discovering activities and give ordinary catches another value; crafting and customization strengthen relationships with the place and other players. The [GDC 2014 session abstract](https://gdcvault.com/play/1032224/How-to-Turn-a-New) frames Animal Crossing around communication. Nintendo's [support documentation](https://www.nintendo.com/en-gb/Support/Purchases-Subscriptions/Games/Can-I-Change-Which-Island-Resident-is-the-Resident-Representative-Animal-Crossing-New-Horizons--1956294.html) also states that only the first resident can complete some milestone tasks and that this role cannot be reassigned.

**[P] Boogle:** useful town additions and personal decoration give surplus a purpose. Avoid resident-representative privileges entirely. Nobody owns the right to commission the next essential installation; nobody needs the first player online. Do not turn discoveries into daily obligations or use real-time waits to fill an eight-hour game.

### Co-op precedents and their limits

**[V]** Obsidian's [Grounded description](https://grounded.obsidian.net/game) explicitly permits continuing a shared world while its original host is absent, with progress saved. That supports continuity as a product promise; it does not by itself prove equal personal rewards. Death Stranding's shared structures demonstrate benefit without simultaneous contribution, while Animal Crossing supplies the contrary example of first-player privilege.

**[P] Boogle:** fairness has three separate requirements: anyone can continue construction, everyone can use shared capabilities, and each person can still claim their personal rewards. Merely sharing a save solves only the first. No consulted source establishes the correct catch-up policy for Boogle; the contract below follows DESIGN and the production-core plan. Sea of Thieves sources were searched, but the detailed guide failed to load; no exact equal-payout or absent-player rule is inferred from it.

### Pacing mathematics: keep the gain instead of pricing it away

**[V]** Anthony Pecorella's [GDC Europe 2016 slides, Quest for Progress, pp. 23–27](https://media.gdcvault.com/gdceurope2016/presentations/Pecorella_Anthony_Quest%20for%20Progress.pdf) contrast exponential costs with linear production and multiplier milestones; they also discuss whether optimal purchasing is meant to be interesting. This is design mathematics, not retention evidence.

**[P] Boogle:** use bounded, authored bills rather than `baseCost * growth^tier`. If supply doubles and every bill doubles immediately, the player bought a larger numeral. Let old work become cheaper in time. Spend the released attention on new places and choices. There is no prestige reset, inflation treadmill or terminal grind in the proposal.

## Reconciliation with the newer route and places panel

**[V] Inputs refreshed for this revision:** fetched main at `4fca69baf3ce5b81d2d139733218f7dd3157a233`; read [next-destinations.md at its introducing commit](https://github.com/matiasfr/boogle/blob/84b41dbc/docs/research/next-destinations.md), especially Arc A and the destination/export table. That file is on main, not this branch's base; the pinned link avoids a broken local reference. Read the supplied round-2 [design report](/Users/matiasfranco/Developer/boogle-daily/.look/codex/places-design/report.md), [systems report](/Users/matiasfranco/Developer/boogle-daily/.look/codex/places-systems/report.md) and [creative report](/Users/matiasfranco/Developer/boogle-daily/.look/codex/places-creative/report.md). These local panel artifacts are proposals, not owner decisions; their substantive differences are preserved below so this document remains useful outside that checkout. The owner's follow-up supplies the upgrade-kind frame, not approval of a particular geography.

| Question                   | Main's next-destinations proposal                                                                               | Places panel, round 2                                                                                                                            | Resolution in this research revision [P]                                                                                                                                                                                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route and component order  | Starter → Chalksound/cement → Kiln Harbour/steel → Suspended Coast/crystal → High Port/copper → original island | Design and systems: Glasshouse/fibre → Split Shell/cement → Exhibition/steel. Creative: Ringworks/steel → Glasshouse/fibre → Folded Coast/cement | Use main's Arc A as the common comparison route. Replace this report's earlier steel → cement → copper → crystal order. The three-component panel route remains a smaller alternative, not extra islands appended to eight hours                                                                                                    |
| Industrial destination     | A working inhabited harbour; overhead hoist and span kit                                                        | Design/systems fold Ringworks into Exhibition; creative folds Exhibition into Ringworks                                                          | Borrow the oversized engine and one linked-machinery puzzle for the steel harbour. Do not pretend the panel agreed which destination name or layout survives                                                                                                                                                                        |
| Extraordinary construction | Preserve the horizon's suspended ring; one seed makes one support                                               | Systems defers growing supports; creative prefers pouring/assembling cement and cuts crystal foundations                                         | Keep the suspended-coast hypothesis because it pays off an existing horizon promise, but flag its unproved cost. First compare one collared support with a rigid steel/cement solution. If rejected, replace this whole 90-minute area with a panel destination and rebudget dependencies; do not quietly add another resource tier |
| Fibre and Glasshouse       | Canopy Reach is an optional/substitute laminated-timber coast                                                   | All panelists favour fibre's sling, crane and glider uses                                                                                        | Strong alternative for a future route comparison, but no mandatory fibre source in Arc A. Glasshouse machinery can inform a location without smuggling fibre into every recipe. Fibre fittings remain classified below, outside the cost total                                                                                      |
| Movement discoveries       | Starter already grants double jump, hook and glider; later areas reuse them, with one possible sledge           | Panel proposes moving glider and double jump into intervening stops                                                                              | Keep the [documented starter abilities](../game-design/place/run.md#the-run). Small places teach combinations or a genuinely new sledge/breach verb. Relocating existing awards is a separate owner choice requiring an opening replay, not part of this proposal                                                                       |
| Port and ending            | Port supplies a bounded electric corridor, then original island/Boogler                                         | Three major areas lead directly to the old island, with different final-approach allowances                                                      | Retain the port before the ending; never treat it as a second finale. Its additional system must justify its 75 minutes. No compulsory new material or move at the old island                                                                                                                                                       |
| First payoff               | Export improves a familiar home corner                                                                          | All three favour permanent solutions; design asks for a local demonstration before export                                                        | Combine them: demonstrate a fitting locally, connect its source, then use its return cargo on familiar work. One substantial gate puzzle is enough; do not repeat gates/locking bars as every area's ritual                                                                                                                         |

No source above establishes the fun, cost or acceptance of its route. This revision chooses a comparable paper baseline; the disagreement over crystal versus a fibre/rigid-construction destination remains an explicit future design comparison.

## Upgrade kinds: classify the change the player receives

**[P] Keep the owner's four starting kinds, split access from system unlocks, and track expression separately.** This is a design vocabulary, not six currencies, six menus or six required rewards per area. Each fitting below gets **one primary kind** and may name a secondary effect. Count the installation once, even when several systems benefit.

| Kind                                                        | Test and Boogle example                                                                                                        | Why keep it distinct?                                                                                                                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **F — flat gain**                                           | Same action or service, improved quantity/speed: a 24→32-unit wagon, fewer axe strokes                                         | Measure the actual trip, journey or work saved. A number crossing a route threshold can also enable access, but numbers alone do not establish a new verb                                              |
| **C — chore removal**                                       | A repeated step disappears: a crane unloads, or a supplied ramp removes a transfer detour                                      | Faster unloading is F; no longer doing the unloading is C. Record which interaction/errand disappears, not just seconds saved                                                                          |
| **A — personal ability**                                    | The avatar can perform a new action: double jump, hook pull, glide, candidate wall breach                                      | Separate **new entitlement** from **practice/mastery** of an earned move. A new hook platform is not a newly earned hook. Shared eligibility still gives each person their own equipment/reveal        |
| **M — system unlock**                                       | A new recurring kind of decision or service exists: freight network, frontier resource hubs, roundhouse, bounded spur building | Use sublabels **supply**, **network** and **town-service** to name its scope, without creating separate progression ladders. A larger rack alone is F; the first supplied satellite-depot service is M |
| **R — permanent route/access** _(proposed split)_           | A span, pier, lift or latched gate creates a usable path or construction surface                                               | A bridge changes the world without teaching a new avatar move or adding a management system. This captures next-destinations' “reach” and the panel's lasting solutions without inflating M counts     |
| **E — expression/recognition** _(proposed additional kind)_ | A town awning, display, outfit or optional ceremonial fitting marks progress without economic power                            | Keep delight and personal intentions, but do not use them to claim efficiency, ability cadence or mandatory throughput. Useful town services are M/C/R, not automatically E                            |

**Research rationale [V → P]:** Coffee Stain distinguishes the Dimensional Depot's removal of storage trips from Project Assembly milestones ([official 1.0 account](https://coffeestain.com/news/satisfactory-1-0-launch/)); that supports separating C from M. Wube reports simplifying Space Age recipes and allowing planetary producers to be exported, making expansion more rewarding ([FFF #417](https://www.factorio.com/blog/post/fff-417)); that supports an M unlock whose value is exercised elsewhere, not another numerical ladder. Dredge's reusable abilities, Death Stranding's changed routes and Animal Crossing's customization, discussed above, motivate A, R and E respectively. These are this report's classifications, not categories those developers endorsed. The creative panel's [Nintendo/Kirby interview](https://www.nintendo.com/au/news-and-articles/ask-the-developer-vol-4-kirby-and-the-forgotten-land/) distinguishes evolving abilities from new actions and describes quieter exploration space; it supports variety and breathing room, not an exact hourly upgrade ratio.

## Proposed tree and dependencies

**Everything from here through the recommendations is [P] unless marked otherwise. All quantities, speeds, durations, distances, capacities and area timings are tunable.** Area names describe functions, not approved world names.

```text
Starter: useful walking path → forge + closer supply → first useful train
  → Chalksound / chalk coast: cement (C)
  → Kiln Harbour / steel harbour: steel fittings (S)
  → Suspended Coast: crystal seeds (X)
  → High Port: copper coils + insulating fittings (U)
  → final connection from known stock → original island / The Boogler

Short places within these budgets: ability discovery or practice, puzzle, view, return route
Each resource → local fitting demonstration → connected source → several installable benefits
```

The original opening and its abilities stay intact while production conversion finishes. Timber, stone and basic rails remain the starting vocabulary. Cement first makes useful floors and supports; steel then improves heavy freight and long spans; a few crystal fittings address exceptional geometry; copper improves selected powered services at the existing port. **No region requires the material it will introduce merely to reach its first source.** The source works' bootstrap bills use earlier stock. The port keeps functioning without its optional electric upgrade; steam lines do not stop working.

### Dependency rules

1. **Reach → demonstrate → connect → export.** A guaranteed first component is included in the source account, used in the local installation and never conjured again for the export. A small hand-operated first batch can precede railway connection; continuous familiar supply follows it.
2. **Require the relevant object, not a complete earlier tier.** Steel engine work needs an existing engine; a crystal collar needs a suitable authored socket. Copper does not require buying every steel or crystal option. Every upgrade names its site and effect rather than a global level.
3. **Source access, common route kits and useful shared service are the spine.** “Core” below means the proposed demonstration route's bill, not a demand to complete every row before departure. Optional installs can happen later, independently and in either order.
4. **Ordinary recipes use one new component and at most two familiar inputs.** Crystal remains seed-scale. Source works use only earlier inputs. The final four-component kit is an explicit exception, not the start of another recipe chain.
5. **Keep capabilities available to every friend.** No exclusive specialization, per-person material toll or personal XP requirement. Optional kits are recoverable; essential route material gets a visible reserve. A stock bay upgrade alone never authorizes more unattended harvesting.
6. **Do not revoke or re-award starter movement.** Ability-support paths are R; learning to combine old moves is practice, not A acquisition. One candidate sledge at a small route-side shelter may add A. Optional mini-games cannot hold required abilities or resources.

### Opening classification [V baseline; P classification]

These name existing/proposed opening roles, not new bills or reordered rewards. Preserve the accepted axe/pack order and proper axe at Station 3. Cart-first remains separately proposed.

| Opening upgrade/payoff                      | Kind             | Systems and felt change                                                              |
| ------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------ |
| Axe effectiveness and carry pack            | F                | Tools/personal hauling: fewer strokes and whole return trips                         |
| Double jump, hook, glider                   | A                | Personal movement: distinct permanent verbs, taught in the existing opening          |
| Walking track and first trestle             | R                | Track/bridges: a route becomes solid and passable                                    |
| Nearby supplied rack/cart service           | C                | Stations/carts: the solved source commute goes away; final carry remains             |
| Forge with usable workshop                  | M — town-service | Town/tools/track: town cargo enables component production                            |
| First useful train and connected freight    | M — network      | Engine/track/stations: the first shared transport network, with R as its consequence |
| Practice platforms and landing decks        | R                | Ability-support geometry; no extra ability entitlement                               |
| Personal cosmetic claims and town souvenirs | E                | Personal identity and visible shared history; no required power                      |

### Component catalogue: different benefits, not eight identical purchases

Each row is **one priced installation kit**. Its multiple system uses do not create extra invoices. **Core** marks the paper main route; **option** is optional. The 22 candidate kits contain **5 F, 7 C, 3 M and 7 R** primary outcomes. Base A discoveries and E rewards sit outside the material bill; no material must fill every category. A first proof needs only one local kit and its exported use, not this whole catalogue.

**Cement — Chalksound.** Mix: F/C/M/R. It changes foundations, handling and service location; it does not directly improve engine combustion or grant an avatar move.

| ID / installation                 | Kind       | Systems, hunger → felt payoff                                                                                                                 | Bill / role       |
| --------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| C1 Precast feet and outbound deck | R          | Track + bridge: broken ground forces a detour → permanent higher crossing on known supports                                                   | 12 C + 8 W; core  |
| C2 Larger stock bays              | F          | Station: kit will not fit → rack capacity 16→24, with the extra stock physically visible                                                      | 8 C + 4 W; option |
| C3 Dry apron and loading ramps    | C          | Cart + station + engine service: awkward carry around the platform → direct transfer at its working edge                                      | 8 C + 4 W; core   |
| C4 Satellite resource depot       | M — supply | Town + station + resource hub: each new job returns to the old rack → the first connected depot distributes familiar supplies near a frontier | 12 C + 8 W; core  |
| C5 Workshop cutting bench         | C          | Tools + town: familiar bulk requires repeated preparation → a visible bench prepares supplied kits                                            | 6 C + 4 W; option |
| C6 High landing ledges            | R          | Bridge/access + ability support: known glide route ends below the destination → a usable landing and walking return                           | 4 C + 4 W; option |

C4 introduces hub placement, not transport routing, production quotas or a universal inventory. Existing freight supplies it automatically. C3 can improve an engine's stop without a separate “cement engine” recipe.

**Steel — Kiln Harbour.** Mix: F/C/M/R. Steel strengthens several familiar objects and opens the roundhouse's bounded choices.

| ID / installation                    | Kind        | Systems, hunger → felt payoff                                                                                              | Bill / role       |
| ------------------------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| S1 Cylinder and freight chassis kit  | F           | Engine + cart/wagon: a known load needs another journey → reinforced coupling and deck carry 24→32 units                   | 8 S + 4 C; option |
| S2 Truss span kit                    | R           | Track + bridge: bay edge takes the long way round → a 12→24 m clear span makes a direct crossing                           | 12 S + 8 W; core  |
| S3 Overhead loading crane            | C           | Station + town + carts: people unload the same old freight → the crane performs that transfer while they build             | 8 S + 4 C; core   |
| S4 Roundhouse and junction assembly  | M — network | Town + engine + track: only one through service → fit/select an additional service and open a useful preset cross-link     | 12 S + 8 C; core  |
| S5 Tool heads                        | F           | Tools: ordinary harvest still needs three strokes → two on the same target, with immediate hit response                    | 4 S + 4 W; option |
| S6 Permanent hook return and catwalk | R           | Station/access + ability support: upper receiving ledge is awkward to leave → existing hook and a walkable return solve it | 4 S + 4 W; option |

S4 uses one bounded choice, as in the roundhouse direction; it does not introduce timetabling chores or arbitrary rail drawing. Stage it after S3's local payoff instead of teaching two new systems at the arrival dock.

**Crystal — Suspended Coast.** Mix: R/C/F; deliberately **no new management system, engine-speed tier or personal move**. A material can span several kinds without filling all six. Keep the ring intact and count individual seeds rather than the volume of a grown support.

| ID / installation            | Kind | Systems, hunger → felt payoff                                                                                                            | Bill / role       |
| ---------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| X1 Collared downward support | R    | Track + bridge: conventional supports cannot reach this authored deep gap → one seed grows one permanent support from its socket         | 1 X + 4 S; core   |
| X2 Home work deck            | C    | Town + station + cart: an awkward edge forces repeated transfers → a small supported deck lets the known loading operation work directly | 1 X + 4 C; core   |
| X3 Fixed crane collar        | F    | Station + construction tool: known hoist's single lift is too small → one fitted collar raises its working load 16→24                    | 1 X + 4 S; option |
| X4 High return landing       | R    | Town/access + ability support: a familiar glide has no useful landing → a supported perch and existing hook return join the routes       | 1 X + 4 W; option |

X3's load property is a candidate extension beyond the seed-support demonstration, not established crystal lore. Cut it if it makes the property incoherent; record the smaller catalogue instead of inventing a mandatory replacement. There is no crystal cart motor, bulk mining drill or booster in this revision.

**Copper — High Port.** Mix: F/C/M/R. Its new-system moment is a limited choice of spur from established anchors, not a power-grid simulator. The inhabited port is already there; only selected fittings and one usable district change.

| ID / installation                      | Kind        | Systems, hunger → felt payoff                                                                                                                                  | Bill / role       |
| -------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| U1 Motor and equipped-corridor kit     | F           | Engine + track: familiar ride can now be shorter → matched motor, wire and insulation give an illustrative 20→30 m/s cruise on that corridor                   | 8 U + 4 S; option |
| U2 Powered rack feed                   | C           | Station + carts + construction tools: repeated local reloading interrupts work → visible feeder replenishes the active magazine                                | 8 U + 4 S; core   |
| U3 Spur control and service bay        | M — network | Track + town + engine services: preset line cannot reach the chosen port approach → select between two authored spur corridors using known bridge/support kits | 12 U + 8 S; core  |
| U4 Workshop lift                       | R           | Town + ability support: upper workshop separates visitors from the line → powered access complements earned movement and gives everyone an easy return         | 8 U + 4 C; option |
| U5 Two-bay transfer equipment          | C           | Station + carts: passenger activity interrupts repeated freight transfer → separate working bays remove that conflict                                          | 8 U + 4 W; option |
| U6 Powered bulk-preparation attachment | C           | Tools + town: repetitive kit preparation remains → the existing bench performs the operation while friends explore                                             | 4 U + 4 W; option |

U6 requires the installed C5 bench; otherwise omit it. U1 needs an engine and its actually equipped corridor, not merely copper discovery. U3 upgrades S4's preset-network choice to a bounded construction choice and uses existing supports; it does not require X3, U1 or any optional ability course.

### Other rewards and alternatives: complete classification

| Upgrade or reward outside the 22 kits                                                   | Kind                                                                     | Disposition                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local source works / connection                                                         | M — supply at first introduction; C for later familiar supply extensions | Four bootstrap bills below. Repeated source hookups are not four new system reveals; count the first service once                                                                                              |
| Sledge/breach device at a small chalk departure shelter                                 | A                                                                        | Guaranteed shared entitlement, optional local practice, then a permanent cut (R consequence). No ore fee; base material source remains reachable around it. One candidate new action, not an extra bomb system |
| Bell-step/observatory combination course                                                | A practice, **no acquisition**                                           | Resource-free interlude using earned jump/hook/glide; personal prize E. Does not reset the new-ability clock                                                                                                   |
| Optional observatory lens/lamp and museum demonstration                                 | E                                                                        | One found lens; no new required resource or production chain. Fits inside the suspended area's budget, by day if needed                                                                                        |
| Final return connection                                                                 | R                                                                        | One capstone bill below. Reuses existing services and preserves all older routes                                                                                                                               |
| Original-island hangout, celebration and optional heritage-engine outing                | E, with use of existing R/M                                              | No new capability bill or compulsory technology after arrival; absent friends can experience their own ending                                                                                                  |
| Optional extra platforms, branch links, town access                                     | R                                                                        | Bounded copies of relevant route kits; absent from main-route total                                                                                                                                            |
| Cosmetic town additions, display structures, rolling-stock appearance variants, clothes | E                                                                        | Fixed optional construction costs where applicable; personal clothes remain free/personal as proposed in money. No throughput claims                                                                           |
| Panel alternative: fibre carrying harness                                               | F                                                                        | Larger load, not a new movement verb; replaces a capacity choice if a fibre route is selected                                                                                                                  |
| Panel alternative: fibre loading straps                                                 | C                                                                        | Removes manual unloading; use instead of an equivalent crane chore-removal reward, not a duplicate invoice                                                                                                     |
| Panel alternative: first fibre resource-hub service                                     | M — supply                                                               | Alternative timing/material for C4's system introduction; subsequent hubs are expansion of that system                                                                                                         |
| Panel alternative: fibre glider cloth                                                   | F if range changes; E if appearance only                                 | Starter already grants glide. Only an explicitly approved relocation would make this A; no second glide unlock                                                                                                 |
| Panel alternative: fibre awnings                                                        | E                                                                        | Town recognition, unless a specific useful access/service is designed and reclassified                                                                                                                         |
| Panel alternative: cement piers/loading ramps; steel boilers/wagons/feeders/roundhouse  | R/C; F/F/C/M respectively                                                | Already represented by C1/C3 and S1/U2/S4 roles; material ownership can differ on the alternative route                                                                                                        |
| Next-destinations substitute: laminated timber spans and crane jib                      | R / F respectively                                                       | Canopy Reach substitutes for a selected area or stays optional; covered market arcade is E unless it opens a defined service. No silent fifth main resource                                                    |

**Retired from the first draft:** crystal cruise boost, crystal 32→48 cart capacity, one-hit crystal splitter, copper anchor reels and a permanent crystal updraft. Their proposed kinds were F/F/F/R/R; they overlapped better-defined benefits, diluted the support property or implied unproved movement changes. The reduced catalogue preserves breadth without promising a fitting for every system at every tier. The former uniform 72-components-per-tier template is superseded by the distinct bills below.

## Costs, supply and the eight-hour rhythm

### Auditable bills and dependencies

Use **W** = log, **C** = cement sack, **S** = steel fitting, **X** = crystal seed, **U** = copper/insulating fitting unit. These are counted physical goods, not exchange rates. For the first offline experiment use **1 raw → 1 component**, with separate accounts and no by-products; this is a simplification, not material science. All fitted inputs are charged once. The existing opening's stone and basic rails keep their identities and bills.

| Area             | All listed kits         | Core kits only               | Source-works bootstrap, additional |
| ---------------- | ----------------------- | ---------------------------- | ---------------------------------- |
| Chalksound       | 50 C + 32 W             | 32 C + 20 W (C1/C3/C4)       | 16 W                               |
| Kiln Harbour     | 48 S + 16 C + 16 W      | 32 S + 12 C + 8 W (S2/S3/S4) | 8 C + 8 W                          |
| Suspended Coast  | 4 X + 8 S + 4 C + 4 W   | 2 X + 4 S + 4 C (X1/X2)      | 8 S + 8 W                          |
| High Port        | 48 U + 16 S + 4 C + 8 W | 20 U + 12 S (U2/U3)          | 8 S + 8 W                          |
| Final connection | 4 U + 4 S + 4 C + 1 X   | Same                         | No new source                      |

**Full listed catalogue plus four source works and final connection: 100 W + 86 C + 92 S + 5 X + 52 U. Core-only: 68 W + 60 C + 68 S + 3 X + 24 U.** These totals are additional to the accepted opening; cosmetic duplicates and alternative-route fibre/laminated timber are excluded. Demonstration kits are included, not extra gifts to count twice. The bootstrap uses only reachable earlier stock; copper works deliberately need steel rather than a crystal toll. The majority of familiar material arrives through connected services, not renewed hand harvesting.

Every priced optional kit has a useful omission test. U6 only appears if C5 exists; all other core progress must remain possible with every option skipped. If a scenario omits a kit, remove its inputs as well as its effect. A source supplies until bounded stock or funded demand is met; no infinite order may monopolize a shared service. Reserve the next essential kit physically, and let extras use surplus. Uninstalled optional kits return their full contents; installed optional fittings can be relocated or dismantled once into their original components, without duplication. Core routes stay permanent.

### The kind mix over eight hours

Follow **next-destinations Arc A's 60 + 90 + 90 + 90 + 75 + 75 = 480 minutes**. Candidate resource introductions are about **1:00 C, 2:30 S, 4:00 X and 5:30 U**, with final approach starting **6:45**. These are allowances including travel and first use, not clock gates. Reference: a curious first-time solo player; 7–9 hours is the unverified target, and friends may finish sooner.

| Hour | Kinds that land, and why this rhythm                                                                                                                                                                                       | New-tier kit allocation (full catalogue envelope)                                                | Repeated handling/hauling | Other authored activity |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------- | ----------------------- |
| 0–1  | **F → C → M**, with the existing **A** discoveries separated by construction: feel the small problem, earn relief, then make the first railway useful. Opening **R** gives solid progress and **E** belongs to each player | Preserve opening; historical `round4` has 280 logs + 8 stone + 102 rails, plus its separate beam | 12–18 min                 | 42–48 min               |
| 1–2  | Cement **R** feet demonstrate the new coast; **C** apron makes a remembered task easier. Offer **F** stock bays only if capacity matters. The change in geometry precedes another system tutorial                          | 34 C                                                                                             | 8–12 min                  | 48–52 min               |
| 2–3  | Cement **M** depot exports the benefit; a 10–15-minute departure shelter around 2:15–2:30 may grant **A** sledge with immediate practice. Steel arrives at 2:30 with an **R** span/local **C** crane demonstration         | 16 C + 20 S                                                                                      | 8–12 min                  | 48–52 min               |
| 3–4  | Steel **F** freight/tool choice, then **M** roundhouse once the crane is understood. Last 10–15 minutes may use bell steps for **A practice**, a view and **E** souvenir; no second movement unlock                        | 28 S                                                                                             | 6–10 min                  | 50–54 min               |
| 4–5  | Crystal **R** changes one exceptional crossing; **C** home deck returns a benefit. Deliberately no new M or A: explore with the toolkit already learned                                                                    | 3 X                                                                                              | 6–10 min                  | 50–54 min               |
| 5–6  | Enjoy remaining crystal **F/R** choices and a short optional **E** lens visit inside 5:15–5:30. Port begins at 5:30 with **C** feeding and a preview of **F** equipped travel; no new currency tutorial                    | 1 X + 16 U                                                                                       | 5–9 min                   | 51–55 min               |
| 6–7  | Port **M** bounded spur choice recombines earlier supports; optional **F** corridor ride and **R** lift make it tangible. Around 6:45 begin the final approach using those gains                                           | 32 U                                                                                             | 5–9 min                   | 51–55 min               |
| 7–8  | Final **R** return link, then **E** recognition and the Boogler meeting. Use earlier F/C/A/M rewards instead of introducing a late compulsory system whose benefit cannot repay                                            | 4 U + 4 S + 4 C + 1 X                                                                            | 3–6 min                   | 54–57 min               |

The installation allocation sums to 50 C / 48 S / 4 X / 48 U plus the capstone. **Add the older-material and source-works inputs from the ledger**, within the same labour allowance. The table is a full shopping envelope; it does not force all 22 purchases or reserve equal time for each kind. The quoted opening bill is a historical model input, not an instruction to revert current gameplay.

The rhythm is **notice a limitation → see a local transformation → export it → explore with it → choose a larger service**. Aim for the first relevant fitting's benefit within **2–5 minutes of handling a new material**: often F/C, but a cement deck or crystal support is R. Let its next use occur before another system introduction. A system reveal needs useful work afterwards; none is scheduled at the final meeting. **No quota of A per hour:** the starter already teaches three moves; later small places can add understanding instead of buttons. Sledge is one candidate extra verb, not permission to move the glider. A/M gaps are recorded separately from F/C improvements and E rewards.

Small stops **replace time within an area's allowance**. The chalk shelter is a route-side discovery, not a sixth material source; bell steps use existing moves; the optional observatory uses a found lens and is accessible by day. Do not add the panel's quarter-hour interludes on top of Arc A. A main-route movement teaching beat has a solo solution; optional mastery courses yield personal cosmetics and never a required supply kit.

The other-activity column still requires **394–427 minutes of authored activity**, including travel, exploration and construction spectacle. The new named beats make that debt reviewable; they do not prove it exists. Run the direct route with zero optional detours. If the interesting actions fill only three hours, forecast three hours and identify missing experiences instead of increasing bills. The panel's systems budget also arithmetically totals eight hours, but its different destinations and ability placements are not interchangeable minutes of validated play.

### Hunger, supply and payback checks

| Unlock / kind | Hunger before                                                                    | Payoff to verify after                                                           | Failure signal                                                  |
| ------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Opening F/C/M | Too many trips, then a long known journey                                        | Fewer trips, nearby stock, first useful ride                                     | Faster production hidden behind freight waiting                 |
| Cement R/C/M  | Awkward ground and a source commute that is now familiar                         | Direct deck/apron; first depot improves the next job                             | “Resource hub” is only a larger inventory label                 |
| Steel F/C/M   | Same kit needs another journey; repeated hand unloading; only one service choice | Real extra load; crane removes unloading; roundhouse enables a useful cross-link | Engine speed changes while a tiny rack remains the bottleneck   |
| Sledge A      | A marked brittle cut suggests a missing action                                   | One satisfying breach, then older optional shortcuts                             | New verb exists only to open one mandatory coloured door        |
| Crystal R/C   | The promised shard's geometry defeats ordinary support placement                 | One seed makes one support; return deck simplifies a familiar transfer           | Mining pillar volume, or another management tutorial            |
| Copper C/F/M  | Local feeding interrupts work; familiar ride and port approach can improve       | Feeder works; equipped corridor is faster; two meaningful spur choices           | Electricity becomes refuelling, switches or a grid chore        |
| Ending R/E    | Old island is visible and stocked services can complete its approach             | Short final contribution, arrival and personal meeting                           | A new invoice, ore or ability appears after the promised ending |

- Compare delivered output at **4 C / 6 S / 0.25 X / 8 U per minute**, while active and demand exists. The own-material kit totals need **12.5 / 8 / 16 / 6 minutes** respectively; old ingredients and the capstone are additional conserved demand, already in the ledger. Crystal's first guaranteed seed is immediate demonstration stock; later funded seed preparation overlaps play, never a mandatory four-minute idle wait.
- Keep **one next essential kit** reserved, not the entire campaign. Final carry is usually **one or two loads**, with an improved rack roughly **15–30 m** away. Inspect an uninterrupted **>90 s** fetch chore, **>10 s** exposed rack wait or **>60 s/hour** with no useful action. These are review flags, not quotas.
- Aim for a useful choice, use or place change about every **10–15 minutes** and an area closure every **60–90 minutes**. Record kinds; a new outfit cannot hide a long gap without functional change, and an optional course is not a new ability award.
- Optional F/C purchases should repay roughly **5–15 minutes of remaining useful work**. Judge A/R by changed reachable actions/places and M by useful new choices/services, not a fabricated seconds-per-ability price. E has no economic payback requirement and never funds a gate.

**Load breakpoint:** for a 24-piece job, capacity 16 means two trips; 24 means one. At 30 m one way, 5.6 m/s, 1.2 s pickup overhead and 0.09 s unload/piece (historical model assumptions), work falls **25.99→14.07 s**, saving **11.91 s** before harvest/build. Capacity 16→20 saves no trip. A 60 s marginal purchase repays after about **six comparable jobs**, not two. **Ride breakpoint:** an equipped 1.2 km route at 20→30 m/s changes cruise from **60→40 s**, before acceleration/dwell. These are comparison hypotheses; do not increase the next bill or sea distance to erase them.

Delivered throughput is bounded by `min(source rate, processing rate, vehicle capacity / round-trip time, station handling rate)`. Include actual acceleration, dwell and routes in simulation. Faster trains do not fix a waiting crane; a removed interaction must really disappear. Never manufacture hunger by revoking earned conveniences.

## Sinks without grind or lockout

The primary sinks are **finite permanent construction and upgrades**. Old inputs stay relevant through the shallow mixed recipes; connected production handles familiar bulk. New material should feel scarce enough to choose an order, not scarce enough to require searching an exhausted island for one missed spawn.

Optional sinks: branch connections, scenic platforms, town additions, spare rolling-stock variants and shared display structures. Let each have a recognizable fixed bill. Personal clothes and boxes remain personal rewards; the comic score buys nothing. Do not require optional construction to maintain normal throughput or reach the ending.

Safety for abundance is **bounded stock and automatic pause**, not obligatory waste. A full rack stops new production; existing counted material remains. There is no requirement to consume every unit forever. At the end, a quiet, finished railway is a success. Further construction can remain optional without an inflation spiral, prestige or recurring repair bill.

No-lockout requires more than generous totals. For each material, prove that **reachable uncommitted supply + recoverable communal stock + guaranteed future production covers the next essential recipe**, after accounting for raw inputs and processing prerequisites. Check the case where departed players keep their personal raw cargo, as the production plan requires. Unique communal samples, seeds assigned to essential supports and the boiler need recoverable claims, not permanent ownership by the first carrier. Dropped stock transfers to a safe rack; it is not silently deleted or duplicated. Slow counted tree regrowth follows the latest owner call; this report does not invent a stone or metal renewal policy for production code.

For the future campaign, propose renewable connected sources for each new commodity, with a finite visible working batch and counted replenishment while players are active. The initial reachable reserve must cover bootstrap and the next essential kit without waiting for replenishment. **This new-source policy needs an explicit design decision before implementation.** Test hoarding, all-optional-first purchases, a missed sample and a player leaving with a full pack. If a source can be exhausted into a dead end, stop and revise the supply policy; do not silently confiscate personal materials.

Offline work stays bounded to already-funded jobs. No new harvesting, repeat income or chain of unseen frontier unlocks while the room is empty. Returning should reveal something finished and still leave the next expedition to the players.

## Co-op sharing contract

Reuse [production core's authority and personal-reward contracts](../plans/production-core.md#state-and-authority); do not design a second progression service here.

| Situation                                       | Proposed outcome                                                                                                                   |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| A discovers a resource while B builds elsewhere | Shared recipe knowledge and source fact; both can use it. Each has an unconsumed personal discovery/reveal opportunity             |
| A installs a better tool or capacity service    | All present and future players can use the world capability; no per-person material fee for required power                         |
| Friends choose different optional improvements  | Both can fund visible fixed-bill sites. Essential reserve remains protected; supply order is automatic and legible                 |
| Two players deliver the last unit               | One accepted transfer/completion; surplus remains owned by its carrier; no last-hit bonus                                          |
| A joins hours late                              | Immediate current traversal/building access and their own eligible milestone rewards; no XP debt or old construction grind         |
| A missed the original ability puzzle            | Ability usable now; optional replay/practice remains available without resetting the world or charging materials                   |
| An explorer contributes no logs                 | Same shared capabilities and personal milestone eligibility. Discovery and companionship are not measured by a hauling leaderboard |
| Several friends leave                           | Bills do not change. One player can continue every required job; no carried-key dependency on an absent friend                     |
| Everyone leaves                                 | Funded work can finish; no new route choices or production chain advances automatically                                            |
| A joins after the ending                        | Old island remains reachable, meeting/celebration can be experienced personally, and unclaimed rewards remain recoverable          |

Materials are shared **through contribution and world services**, not a spendable common money wallet. Raw personal cargo remains in its approved per-player account; deposits become a specific project's stock. Cosmetics stay personal. Within the room, shared power does not mean another player can spend or equip someone's personal reward. Cross-world power imports, cloud cosmetic accounts and cross-device recovery remain outside this proposal.

A small crew should save labour, but **do not divide eight hours by headcount**. Discovery, travel and first-use sequences do not parallelize perfectly. Model 1–4 active workers first because the existing simulator supports them; add 5–6 before asserting the DESIGN target. Include idle friends, split roles and departures. Extra players may choose to ride or explore; do not add compulsory jobs merely to keep every avatar occupied.

## What `dev/economy/model.ts` needs to simulate

**[V] Current limits:** `Link.era` is a label; `links.map` and nested `stations.map` impose one sequence. `Ingredient.supplied` selects a single pooled kit rate. The model has no persistent per-good stock, processing recipes, purchase decisions, resource depletion, returning players or competing sinks. It balances loads among identical carriers, then sums work, waits and construction. `newThing` measures intervals between supplied labels, not whether an upgrade was noticed. `finds++` per station and `finds += 3` per link are assumed cosmetic counts, not personal entitlements.

Extend this **offline design tool**, retaining historical fixtures. Do not import rendering or reimplement production lockstep. The following is a data/simulation proposal, not new gameplay code:

Add the catalogue IDs (C1–C6, S1–S6, X1–X4, U1–U6) with **primary kind, affected systems, prerequisites, component bill, site, core/optional status, acquisition time and first useful use**. Keep a separate field for an already-earned ability's practice beat. Record C5 → U6 explicitly. Route variants carry their own component order and existing ability entitlements: Arc A, the panel's fibre-first route and its steel-first route cannot share a silently reordered table. A late join receives current access, but retains personal reveal/claim opportunities.

Report **kind cadence** alongside elapsed time: F measures the actual changed quantity/trips; C names removed interactions; A records new reachable actions and whether the move was already owned; M records the first usable recurring service/choice; R records changed paths; E records personal/visible recognition without inflating functional novelty. A single fitting affects multiple systems but counts as one acquisition; M's C consequence is not a second award. Compare the route with and without each option, count the time left to use it, and flag simultaneous M introductions, repeated chore-removal claims for the same task, or a final-hour purchase with no subsequent use. These are offline design records, not new runtime state architecture.

| Existing seam                     | Needed extension                                                                                                 | Question it answers                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `Table`, `Link.era`, linear links | Stable area/component/upgrade IDs; prerequisite graph; required vs optional branches; terminal old-island node   | Can every main-route node be reached without optional activity or its own output?       |
| Flat `recipes`, `Ingredient`      | Integer raw inputs, outputs, processing duration, stock capacity and component provenance                        | Are supply and spending conserved across manufacturing?                                 |
| `Station.supply`                  | Per-source stocks and jobs, freight routes, finite vehicle/rack capacity, arrival events and demand reservations | Is the next kit actually there, rather than hidden behind a long content lead?          |
| Fixed `Link.carry`/speed          | Installed upgrade effects with dependencies, effective tune profile and route-specific speed constraints         | Does this purchase remove a trip or merely change a number?                             |
| Identical-carrier scheduler       | Player availability timeline and roles; paths; exploration concurrent with production; shared machine contention | Do friends help, and can the final remaining player finish?                             |
| Fixed station order               | Purchase policies: route-first, tool-first, cart-first, town-first and all-optional-first                        | Is there a dominant choice, a trap purchase or a starvation path?                       |
| `Beat.content`                    | Named authored encounters, first-use opportunities and direct-route/curious-player durations                     | How much of eight hours is actual authored play, and what disappears with zero detours? |
| Aggregate `finds`                 | Shared completions separate from each player's eligible/unclaimed cosmetic and discovery beats                   | What does a late joiner still get to experience?                                        |
| Simple elapsed clock              | Funded-work-only offline completion and player return/rejoin events                                              | Can absence duplicate stock, skip a frontier or remove access?                          |
| Scalar sensitivity flags          | Per-upgrade marginal cost, saved labour, payback before ending, starvation/softlock and novelty-gap reports      | Which values or content need a human comparison next?                                   |

Use an **event schedule** for concurrent jobs rather than subtracting a generic exploration allowance from every shipment. Record resource arrival, reservation, production completion, boarding, dispatch, first use and player leave/return. The model may remain deterministic for reproduction without claiming to be a multiplayer correctness test. Its future data should align with the production catalogue once that owner exists; a second hand-copied set of current recipes would drift again.

Simulation invariants and outputs:

- Ledger per material: initial/raw production minus recipe inputs plus recipe outputs equals remaining source, loose, carried, rack, reserved and installed/used stock. Raw-to-component conversion is explicit; cosmetic copies never add material.
- A bootstrap check finds missing sources, circular prerequisites and inaccessible critical ingredients. A completed optional sink cannot make the main route unreachable.
- Report **hands-on labour**, **elapsed time**, **empty travel**, **loaded travel**, **uncovered wait**, **first useful upgrade time**, **time enjoying each upgrade before ending**, and **longest interval without an authored new experience** separately.
- Compare purchases against the same route with that purchase omitted. Savings include opportunity cost and changed bottlenecks; an upgrade that helps only optional play can still be worthwhile, but label that value.
- Sweep costs ±25%, source/handling rates 0.5–2×, actual load breakpoints, route lengths 0.75–1.5×, 0/25/50% nonparticipating time, zero optional play and missing/late freight. These are scenario ranges, not probability distributions or confidence intervals.
- Run solo, 1→2→1, four split roles, a late player at hours 3 and 7, all-optional-first, full-pack departure, funded/unfunded absence and final-island arrival. Report deadlocks as failures, never fill them with fictional income.

**Tunability:** cite [tunables](tunables.md), especially its separation of defaults, effective values and safe application boundaries. Give quantities units, bounds and an owner: recipe costs/yields/capacities as integers; movement and timing profiles separately; area targets and content labels as design data. Record the complete input profile and source revision with every report. Shared runtime rules must agree across the room; new data does not authorize a local client to alter public-room costs. Conservation, exactly-once acceptance and no-lockout are invariants, not knobs.

## Numbered recommendations for Boogle

1. **Use the reconciled cement → steel → crystal → copper route as the comparison baseline, not an accepted map.** Follow [next-destinations Arc A](https://github.com/matiasfr/boogle/blob/84b41dbc/docs/research/next-destinations.md#three-ways-to-fit-an-eight-hour-arc), retaining the panel's fibre alternative and crystal disagreement. Touches future campaign work after [production-core promotion](../plans/production-core.md#reviewable-promotion-slices) and `Table`/`Link` in [model.ts](../../dev/economy/model.ts). First paper proof: C1/C3/C4 improve access, handling and supply without circular recipes.

2. **Make each upgrade repay a visible inconvenience and preserve the saving.** Touches `round4`/`round4Cart`, [next-load motivation](next-load-motivation.md) and production-core slices 4–5. First comparison: identical bill and route, capacity alone versus frontier supply alone. Accept when the player notices the improvement and wants the next use; faster elapsed time alone is insufficient.

3. **Keep starter abilities; let small places teach one new action or combinations without a resource tier.** Touches [Place's run](../game-design/place/run.md#the-run), the [ability decision](../decisions.md#the-shape-of-the-game), [find-the-fun exploration](../archive/plans/find-the-fun.md#8-having-found-a-place-on-foot-do-you-want-to-connect-it) and future `Beat` records. First comparison: a genuinely new sledge versus an earned-move practice route. Neither re-awards the glider; optional co-op courses remain optional.

4. **Pace different upgrade kinds across eight hours, with named activity and distinct finite bills.** Touches `eraRows`, `recipes` and `newThing` in [model.ts](../../dev/economy/model.ts), plus [rail economy research](rail-economy-model.md). Compare F/C relief, A discoveries, M service introductions, R access and E recognition separately. Replace one placeholder hour with named beats and zero optional detours; do not add the panel's interludes on top of 480 minutes or use E to hide missing functional novelty.

5. **Use permanent installations and optional builds as sinks; keep money comic.** Touches the proposed [money brief](../brainstorms/money.md) and production-core's [material transaction contract](../plans/production-core.md#transaction-contract-every-unit-has-one-home). First proof: full racks pause safely, optional purchases preserve an essential kit, and old resources arrive without renewed source errands. No fuel, repair, daily tax or required surplus disposal.

6. **Share world capabilities automatically and preserve each person's reward opportunity.** Touches production-core's [personal rewards](../plans/production-core.md#personal-rewards-and-accepted-play) and [shared construction research](shared-construction.md). First proof: one builder, one explorer, an absent carrier and a late newcomer all reach the next area; each gets their own eligible reward without contribution thresholds, duplicate stock or replayed historical earnings.

7. **Extend the offline model to typed upgrade effects, purchases, conserved stock and concurrent delivery.** Touches `Table`, `Ingredient`, `Station.supply`, `Options` and `model()` in [model.ts](../../dev/economy/model.ts). First output: the cement subtree under four purchase orders, solo and 1→2→1, including kind cadence, starvation and marginal payback. Keep the historical fit as a regression, not proof of current tuning.

8. **Make parameters inspectable, then prove two material cycles with different kinds of payoff.** Touches [tunables](tunables.md), the [round-4 tracker](../plans/round-4-notes.md) and production-core's existing gates. After technical prerequisites, show cement improving access, handling and frontier supply; then let steel use those gains. Compare the crystal support separately before multiplying its uses. Agent checks cover supply, leaving and recovery; the owner answers: **“Did finding this material make you want to improve your railway?”** Stop at that verdict before multiplying areas.

## Evidence limits and verification

Primary text was checked for all twelve requested games, using developer interviews/posts, publisher manuals/guides and official descriptions. Coverage is strongest for Factorio's sequencing, Dredge's reusable abilities and rejected fuel loop, Railroads!' station benefits, Transport Fever's production chains, Timberborn's multi-use materials and Animal Crossing's first-player restriction. Exact Dredge research prices, complete Ratchet upgrade grids, Zelda's battery economy and commercial-game completion curves were not independently established; none supplies this report's numbers.

No talk video was watched, no retention claim tested, and no proposed eight-hour route simulated or played. The model extension is unimplemented. Source access failures for Sea of Thieves' detailed guide and Grounded's Home Stretch announcement were not treated as verified rules; Grounded's fetched official game description supplies the narrower continuity claim.

Initial repository research covered the research index and three requested economy reports, production-core, money, owner decisions, relevant agent guidance, current playtest/notes and the entire mapped offline model. This revision refreshed `npm run map`, `npm run inflight`, main's next-destinations report and relevant decisions, the starter's documented abilities, and all three supplied round-2 panel reports. Satisfactory's launch account, Factorio FFF #417 and the panel's Nintendo/Kirby interview were fetched for the classification rationale; the other source summaries retain the first pass's verification date. No nested `AGENTS.md` exists under `docs/` or `dev/economy/`; no high-risk source folder was edited or reviewed. Older branches also touch the research index; this revision changes only its own entry and preserves theirs. Main was read, not merged or rebased into this branch.

Reproduce the verified baseline with the repository's Node 26 runtime:

```sh
node dev/economy/model.ts prototype
node dev/economy/model.ts round4 --json
node dev/economy/model.ts round4-cart --json
node dev/economy/model.ts eras --json
node dev/economy/model.ts eras --content=0 --json
```

Revision verification on Node 26.13.0: Prettier on both changed files (with `--ignore-path /dev/null` because the repository normally ignores research Markdown), targeted lint, all 32 local file/anchor links, 22 unique classified kit IDs, full/core recipe-ledger arithmetic, the 480-minute area sum, the five baseline model runs above, `git diff --check`, and `npm run check` (lint, typecheck, unit tests, registry, level, asset checks and build). These checks pass on the revised branch; they do not simulate the proposed catalogue or establish its eight-hour pace. No game code changed, no push or deployment is part of this task, and no device or human-feel validation is claimed.

## Addendum, 6 November: ring-and-hub worlds and shared stock

_Added for the owner's 6 November ring-and-economy direction; the brief is [ring-and-economy.md](../brainstorms/ring-and-economy.md) and the model is [economy-model.xlsx](../economy/economy-model.xlsx). Same evidence markers as above. Sources were found through live web search on 6 November; where only a search summary or secondary page was available it says so. Nothing above is changed._

### Worlds: a ring, a hub, shortcuts and a choice

- **Dark Souls: the hub dissolves into the world, and shortcuts are the reward.** Firelink Shrine is where paths start and, much later, where an elevator from an area you reached the long way drops you back ([Mark Brown, "The World Design of Dark Souls", Boss Keys transcript](https://amara.org/subtitles/4zZSGmv4Qxsz/en/1/download/The%20World%20Design%20of%20Dark%20Souls%20%20Boss%20Keys.en.txt), via search summary; [TechRaptor on Firelink](https://techraptor.net/gaming/features/dark-souls-firelink-shrine-core)). **[H] Transfer:** reach each place the long way first, then build its spoke home. The spoke's value is felt against a remembered ride, which is exactly the owner's 2 November "roundabout way, then the shortcut with the train".
- **Hollow Knight: fast travel is found, then bought once, per station.** Stag stations charge a one-time Geo toll; Dirtmouth's opens free once another station exists, and the last one appears only after all the others are open ([Fextralife, Stag Station](https://hollowknight.wiki.fextralife.com/Stag+Station); [Hollow Knight wiki, Fast Travel](https://hollowknight.wiki/w/Fast_Travel_(Hollow_Knight)), via search summary). **[H] Transfer:** a spoke is a one-time shared build after discovery, never a ticket per ride.
- **A Link Between Worlds: order freedom needs places built around their own tool.** Aonuma says item rental exists so dungeons can be done in any order, and each dungeon is built around its own item, so no order makes one easier ([Iwata Asks](https://iwataasks.nintendo.com/interviews/3ds/a-link-between-worlds/0/5); [Shacknews](https://www.shacknews.com/article/81633/zelda-a-link-between-worlds-producer-on-why-dungeon-order-doesnt-matter)). **[H] Transfer:** the two branches after Ring Island must each be solvable with what the player already has, and each gives a different ability pair rather than a better or worse one.
- **A Short Hike: one visible goal, a resource that widens movement.** Hawk Peak is the destination and golden feathers set how far you can climb and glide; a trail sign says seven are enough ([Wikipedia](https://en.wikipedia.org/wiki/A_Short_Hike); [GDC Vault, Robinson-Yu postmortem](https://gdcvault.com/play/1026613/Independent-Games-Summit-Crafting-A)). He also says a longer game is hard to design when the player can fly anywhere ([Game Pilgrim interview](https://gamepilgrim.com/2020/02/26/developer-interview-adam-robinson-yu/)). **[H] Transfer:** keep the shard on Ring Island visible from Home; movement upgrades open old footpaths, while construction keeps gating freight (route contract).
- **Outer Wilds: progression can be knowledge.** The team wanted players to collect only knowledge, not abilities ([Game Developer](https://www.gamedeveloper.com/design/live-die-repeat-how-i-outer-wilds-i-piques-curiosity-in-an-ambivalent-solar-system)). **[H] Transfer:** the small stops on the spokes can pay in understanding (a view, a telescope glimpse) instead of another resource.

### Shared stock, storage and producers in co-op builders

- **Satisfactory's Dimensional Depot is server-wide stock done literally.** Uploaded items become shared "cloud" storage that every player's build gun draws from directly; uploads start at 15 items/min and double per upgrade to 240, and storage starts at one stack per item and grows to five ([Satisfactory wiki](https://satisfactory.wiki.gg/wiki/Dimensional_Depot), fetched). **[H] Transfer:** the idea of one pool everyone builds from fits; the invisible cloud does not. Boogle's pool is the Home Yard, with bays you can see, and goods reach it on trains.
- **Factorio's chests make capacity a visible upgrade:** wooden 16 stacks, iron 32, steel 48 ([Factorio wiki, Chests](https://wiki.factorio.com/Chests), via search summary). **[H] Transfer:** yard levels double capacity in steps the player can count.
- **Valheim upgrades a station by building things beside it.** The workbench rises to level 5 by placing four extensions within reach, each needing a later material (wood and flint, then leather, then bronze, then iron and obsidian) ([PC Gamer](https://www.pcgamer.com/valheim-workbench-upgrade-level); [GameSpot](https://gamespot.com/articles/valheim-workbench-upgrades-how-to-enhance-your-crafting-station-to-level-5/1100-6488182/)). **[H] Transfer:** each producer level is a physical addition beside the works, and its bill reaches for the newest material, which is how old places keep needing new ones.
- **Stardew Valley shows the wallet problem directly.** Since 1.4 the host picks shared or separate money; in shared mode the host's pool is open to every farmhand, and the community advice is to agree spending rules ([PC Gamer co-op guide](https://pcgamer.com/stardew-valley-co-op-multiplayer-guide); [Co-Optimus](https://co-optimus.com/article/16038/next-stardew-valley-update-will-allow-separate-cash-in-co-op.html)). **[H] Transfer:** this is why Boogle's shared stock can only build shared things, has a protected next essential bill, and never buys anything personal.
- **Dinkum** let visitors help but, at launch, only the host advanced the main quests ([PC Gamer](https://www.pcgamer.com/dinkum-multiplayer-co-op)). **[H] Transfer:** the opposite of Boogle's contract: anyone's work advances the shared world.
- **Railroads Online** builds its loop on freight between industries (timber, ore, coal) for up to about 15 players ([Steam](https://store.steampowered.com/app/1696810)); no industry rates were verified. **[H] Transfer:** freight capacity, not production, is the ceiling to watch once several producers share one train.
- **Islanders and Mini Metro** are covered above: remove currencies that duplicate the action, and make the bottleneck visible. **Townscaper** sits at the far end, "no goal, no real gameplay" by its developer's description ([PC Gamer interview](https://pcgamer.com/townscapers-developer-on-how-its-radically-casual-design-is-inspiring-a-new-wave-of-low-stress-builders-to-adapt-the-blueprint)). **[H] Transfer:** after the ending, optional sinks should feel like composition (town districts, awnings), not targets.

### What this adds to the recommendations above

1. Ring progression with return spokes built after each place is first reached the long way (Dark Souls, Hollow Knight).
2. One branch point with two equal, differently useful directions (A Link Between Worlds).
3. A visible, room-wide Home Yard with counted bays instead of a cloud pool or a wallet (Satisfactory, Factorio, Stardew).
4. Producer levels as physical additions whose bills reach for the newest material (Valheim).

Not verified: Lordvessel warping and Dark Souls' bell order, Railroads Online's industry numbers, and Dinkum's current co-op rules. No game was played for this addendum.
