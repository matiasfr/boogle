# 6.28 Prototype: a real place (`?proto=place`)

**Deleted (11 November 2026, [ecs-m12-m13](../archive/plans/ecs-m12-m13.md) M13e).** `src/proto/place/` and the
`?proto=place` entry are gone; `?proto=place` now opens the live game. The source is at the tag `archive/place`
(`a6fc476fb`; local until the owner pushes it). What follows is the prototype's record: its files, flags, rooms,
saves and evals are history, and the live game's parts are in `src/place/`, `src/entities/` and their own sections.

_A throwaway greybox, round 4 ([plan](../plans/round-4.md)): "Did you get hungry for a better way, and did finding one feel great?" The owner and Grant after round 3: "the only thing asked of me was to just chop 1 or 2 trees, so I wasn't feeling hungry for more efficiency yet"; "seeing a path between two areas open up which was previously tedious was satisfying"; the trains were "too much too soon". So: a good slog by hand, a path you can walk, a ladder of relief, and trains last. Chop, carry, stacking and laying keep their feel from round 2 ("it felt like my work became the track"), and the crates and little guys from round 3 stay. The decision log's rules bind it: nothing consumed and vanishing, construction that drops into place, what looks solid is solid, a small prompt is direction enough, first gifts are cosmetic.
Serves DESIGN.md 1 (Toys before chores), 7 (Telegraph everything) and 9 (Leave something for the next visitor). Layout:
Threefold Reach (`.look/previz/home-redesign/`, section 3). Research: [construction you can watch](../research/construction-you-can-watch.md),
[harvest feel](../research/harvest-feel.md), [big walk level design](../research/big-walk-level-design.md), [maximal rewards](../research/maximal-rewards.md) (Gift Freight), [growing towns](../research/growing-towns.md). The stations are
Death Stranding's auto-pavers; the look of the frame, feeder and cradle follows `.look/previz/visible-materials/`; the little guys take the stubby proportions of Castle Story's Bricktrons, as our own character._

**Historical entry (4 November):** the bare `https://boogle.club/` opens round 4 with the clean tester view and co-op enabled in the shared room `boogle`. Its pause title is **boogle**, and its invite is the bare URL. Alone, you still do the whole job; co-op snapshots are skipped until a partner is present. `?classic=1` opens the old island in `beach`, retaining its existing saved world; headless tools also default to `beach`. Explicit `?proto=` and `?play` links keep their behaviour, `?room=` always wins, and explicit `fresh` or `coop` values override the defaults. The protos page stays available. Explicit `?proto=place&coop=1` still uses `proto-place-coop`, and `?proto=place` alone still uses `proto-place` without the clean-view/co-op defaults. Old `?room=proto-place-coop` invites still open that room. `src/features/proto-place.ts` still imports `src/proto/place/`; retiring it and reviewing the architecture come later.

**Historical progress (owner follow-up, 4 November):** there is no progress migration into `boogle`; the owner starts a new railway there. The old `boogle-place-coop-v2:proto-place-coop` save is simply unused by `boogle`, not deleted. Saves and saved poses remain scoped to their own rooms; later visits to `boogle` restore only that room's progress, and co-op partners still share its railway normally. Identity is already global, and visit memories stay in their original rooms. Installed apps reopen their exact current bookmark; the old-default room rewrite was removed under the 5 November current-build-only call. Playdata and reports record/group the actual room, including `boogle`.

**First run and restart.** The Camp bill faces the landing and unloading approach. A second face beside the works shows the same paint when the arrival crane has passed the first one. The resident’s speech paper sits above the works, beside his hand-off on wide screens. At Camp the broken letters fall to either side of the station bill and the arrival act title sits high over the works. An orange pennant marks the resident offering the axe, then the nearest standing ordinary source to the hand-off while the first bill and your back are empty. A new guest falls through the title to the Camp ridge while line 1 is being built and lands facing the hall board after the bridge reaches Home. The dock, road and cove remain places to visit. A reload restores a safe personal spot or built halt before falling back to the room's landing. See [Arrival](first-run.md#landing-at-the-works) for the trolley, facing and return rules.

<details><summary>Historical Place prototype opening and restart behaviour</summary>

**First run and restart:** a new player gets the existing name/colour card on the sky trolley, falls through the timber BOOGLE lettering and lands on a simple timber dock on the west shore at local `(-199,10)`, facing inland. The village is reached along the existing 130 m dirt path: a broad ramp and cottage bend lead to the threshold worker's five-second invitation; `&greeting=off` removes the line. The dock post shows the current railway works, its bill, what it gives and the train to take. The station boards and the first page of Pause repeat those rows. A single interaction shows its verb and 0/1. Gates name the required item beside its accepted count and the action still to take. A gold pennant identifies the work site. Its skyline plume fades between 80 and 45 metres on approach, and the serving engines fly the same gold. At the nine sites behind the dock ridge and at Stack section 4 behind the Bell Rock board, the plume grows with viewing distance above the local fade range. At Q7 the pennant stands on the Pier deck. While gifts can ride, the same pennant marks Home's log bin. Logs fly onto the Village kit car and ride as a strapped bundle. At the works they fly into the frame and its bill counts them as they land. The low hop rock now stands on the shoulder, clear of the walk. The shore is the default on the bare URL and `?proto=place`, including Node level tools. `?proto=place&v=village&intro=1` retains the previous coast and village landing in its own `proto-place-village` room (`proto-place-village-coop` with `&coop=1`); room-only invites select that comparison too. Classic keeps its original arrival and terrain. The opening is shared with classic, with Place supplying its landing, facing and ground height. Returning players skip it and resume their safe saved position. Non-intro starts, joining players without a safe personal position, Start over and invalid/older saved positions all use the same landing. Saves reject moved ground, water and scenery obstructing the landing above terrain, including the dock's shallow-water portion and relocated yard props; Get unstuck shares that clearance check and retains its nearby-ground/path recovery. Automated tools skip the fall unless `intro=1` requests it; `intro=0` explicitly skips it. `fresh=1` remains the clean view, including on explicit `?proto=place` links. The pause menu's More page has confirmed **Start fresh**, which clears this device's solo and co-op saves, every personal slice and character identity before replaying the opening. Solo restarts the railway in this room. Co-op reloads the same room as a newcomer and receives an existing partner's railway through the normal snapshot; with no partner, the railway starts fresh too. No shared reset is sent, and the warning explains both cases. The tester controls in the pause view include solo **Start over**, which resets Place directly; **Start over (both)** keeps its existing separately confirmed shared reset message. Neither needs a tuning op, so both work in `boogle`; public rooms still reject tuning and `open.lay` ops. Rules, wire shapes and the world namespace are unchanged.

</details>

**Historical arrival and fork (5 November, approved [signposts brief](../brainstorms/signposts.md)):** both fork boards and their post/board colliders are removed outright. The timber and quarry paths, slab, lever and progression are unchanged; an early quarry visit is welcome. The dock reuses the existing solid plank geometry over the unchanged coast, with a seven-metre-wide deck and dry inland landing. No terrain or art-style pass. The washing line, fence and optional straw-hat gift originally sat behind the cottage at `(-123,19)`; the 14 November B1/B2 amendment below moves the entire yard behind the Round gate cottage, leaving the approach open; the gift keeps its identity, unlock and saved discovery. These are Local scenery and Owner collision changes, with no new shared state. Serves DESIGN.md 11 (Show, don't tell) and 8 (Designed for drop-in, drop-out). Phone-framed agent evidence cannot establish first-time discovery or real-time feel; those need the owner. Not tested on a device.

Playtest reports label the default visit as `place` and include its effective flags. Update notices keep reloading the current address, preserving either entry and any explicit flags.

## Feature records

- [Production T1 and supply](place/production-t1.md)
- [Production line 1](place/line-1.md)
- [Landscape and landmarks](place/landscape.md)
- [Meadow](place/meadow.md)
- <a id="the-run"></a>[The run](place/run.md#the-run)
- [Guidance and station guides](place/guidance.md)
- [Needle Bell hook climb](place/needle-bell.md)
- [Far Head and the sea gate](place/far-head.md)
- [Ancient technology and the glider](place/abilities.md)
- [Boiler, trains and the pier](place/trains.md)
- [Second track and Ring Island](place/line-2.md)
- [Garage and steel car](place/garage.md)
- [Stack line to High Gorge](place/high-gorge.md)
- [Bell Rock, the incline and the bay cut](place/bell-rock.md)
- [Canopy and Lantern Notch](place/canopy.md)
- [Port Quay and White Wall](place/port-quay.md)
- [Split-rock Works and the Roundhouse](place/works.md)
- [Carried-resource display](place/carried-resources.md)
- [Readable ink and rewards](place/rewards.md)
- [Town layout, interiors and economy](place/town.md)
- [Wardrobe, station boxes and finds](place/finds.md)
- [Measured runs and performance](place/measured.md)
- [Sound and axe presentation](place/sound.md)
- [Prototype architecture and departures from the brief](place/architecture.md)
- [West cove](place/west-cove.md)
