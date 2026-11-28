# Ring Island’s second plot

Base: #2802, world v93. [Shape and reviewed calls](../brainstorms/lane-c-part11.md#shape). The four recommendations stand. Slot 17 gives a returning visitor a reason to walk farther along the west terrace. A friend at the Quarry can help before visiting.

## Steps and proof

1. Extend the trade catalog, train manifest, rows and checks. Identify cargo by origin yard through turns, mid-trip saves and the joined lap. Add the outward Quarry yard after the ring joins. Deliver at Ring Island, including when the line extends beyond it. For both loading and added stops, give footing and build work priority. Exercise empty, full and occupied decks. Verify the Village still receives homeward freight.
2. Extend the existing halt put/take and donor queries for Quarry stone. Carry account marks with the donated units and credit Thanks on arrival. Bound outstanding promises by the remaining stake. In checkTrade deduct delivered giftStone from the yard-produced total, and include those same gifts in railwayCheck’s mined-stone balance. Reject impossible accounts, manifests and town totals. Exercise the stock pairs below beside existing trade/gift tests.
3. Register slot 17 in the plot and reach catalogs. Require the join, first purchase and 16 delivered stone. Buy with rail.buy, reject the first building’s kind and a second simultaneous purchase. Check 300 at default tune, the construction timer and one extra rider per minute at the far end. Take v94 once with rule-rebase, compare stage ticks and op results individually and check a host checkpoint mid-trip.
4. Build the outward stack and the terrace plot from accepted state. Reuse the two-board cues, construction shell, lookout and bell interactions including slot 17’s signal relay. Add the local pavilion, porch peg and three bollards. Check board reach, shell corners and the whole approach ramp against Offer 1’s exterior stair, summit path and station reserve. Face the approach toward the terrace if needed. Update the trade and Ring Island design sections. Run the layout test and level-check. Inspect Quarry/Thanks, the twin boards at desktop and phone width, and a built pavilion ringer within the three-look budget.
5. Simplify once, rebase, then run the bounded tip check, server suite and net suite serially. Record fixture changes, added case runtimes, stills and review stamp.

## What changed under the brainstorm

#2802 added Camp reservations in railway-queries-gift, account marking/release in railway-sys-yard, and cartLoadGifts, cartUnload and cartArriveHome in railway-sys-line2. railway-sys-away shares the cart arrival path. Its saved donor sequence and destination are a precedent for train freight. The Camp cart and the Line 2 train are different carriers. The latter’s live arrival runs in railway-sys-trains. Its current freight count alone cannot identify which of two yards supplied a load.

**Owner question about elapsed away time.** [RC-393](../decisions-rail.md#d-2026-11-16-batch2-b5-b8-without-call-rules) keeps the train freeze. [Town economy R2](slice5-town-economy.md) credits yard production during sleep and explicitly freezes loading and delivery. The brainstorm contains no exception. With that rule, save/load preserves the queued and aboard manifests, the first eligible *awake* trip lands each exactly once, and identical operation streams replay to identical hashes. An uninterrupted train can unload while the sleeping room is still empty. Matching its deliveries at the instant of wake would change RC-393. Resolve that acceptance condition before implementing an away rule.

## Quarry stone stock audit

Each row is a test case. Use cloned states from one suite fixture. Assert exact source, destination, donor prefix and town totals after the real transfer. Include a full carrier refusal.

| Pair | Expected balances |
| --- | --- |
| Outward yard / gift | Separate generated and mined units. Preserve the gift reservation and enforce deck capacity before pickup. |
| Outward yard / hand | Taking from HaltYard leaves Yard.stock intact. |
| Outward yard / recovery | Recovery adds unmarked mined stone only to the bin. |
| Outward yard / kiln | Kiln consumes held stone, leaving generated yard stock intact. |
| Outward yard / homeward yard | Distinct Yard rows and manifest origins. Unload once at the recorded destination even after a turn. |
| Gift / hand | Spend unmarked stock first, then release the trailing donor marks. Only landed donors get Thanks. |
| Gift / recovery | Recovered units carry no mark and cannot inherit a giver. |
| Gift / kiln | A player can withdraw and feed the kiln. Withdrawn marks cannot also travel. |
| Gift / homeward yard | A homeward pickup leaves the outward gift queued and credits only Home. |
| Hand / recovery | Recovery moves the pile into the bin once. A take moves exactly its quantity out, bounded by carrying room. |
| Hand / kiln | The kiln debits the holder once, bounded by the bill. |
| Hand / homeward yard | Hand pickup touches the bin, leaving Village-bound Yard stock alone. |
| Recovery / kiln | Recovered stone reaches the kiln through a player withdrawal. |
| Recovery / homeward yard | Homeward collection cannot consume the recovered pile or bin. |
| Kiln / homeward yard | Loading the train cannot fund the kiln; feeding the kiln cannot fill the train. |

## Design review

The [twelve numbered calls and their sources](../brainstorms/lane-c-part11.md#calls-table) apply. **6 Decided** cover room choice, delivery staking and the strongbox, walk-in buildings and station reserve, riders and price progression, optional toys and unranked Thanks, and owner copy. **3 Default** cover the 12 m site, grey crate pile and progress board, and local three-pitch ringers. **3 New** cover the outward 16-stone stake, voluntary Quarry gifts and named Thanks, and the 300-Boogle spare-or-pavilion choice. All building names, board words and prompts are owner placeholders. No new wire operation.
