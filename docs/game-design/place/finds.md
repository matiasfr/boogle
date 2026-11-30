# Place ? Wardrobe, station boxes and finds

[Place overview](../place.md)

### The wardrobe in the live game (9 November 2026, place-retirement T4)

One personal wardrobe holds every wearable in the live game: the T1 conductor's hat and T2 scarf now, and later the
shop's stock (T5), station boxes (C1) and secrets (F2). The catalog (names, lines, shapes, tiers, odds and fits) moved
verbatim to `src/render/cosmetic-parts.ts`; Place's `gifts.ts` reads the same one.

- **What you own** is yours alone and saved in this browser for this world (`boogle.railway-wardrobe.v0:<rail
  room>:<pid>`). A world bump clears it, as it clears your claims. A malformed save starts empty.
- **What you wear** is one thing per slot (hat, accessory, outfit), drawn on you and on every partner who can see you,
  including what you're trying on. Each item sits where Place put it: the conductor's hat on the Head bone, other hats
  on the head's centre, scarves at the neck, outfits on the chest. A partner who leaves takes their clothes with them.
- **The T1 hat and T2 scarf** are worn as they arrive, when their reveal card is put away. A claim from an earlier
  visit is put on the first time the wardrobe hears of it; after that, what you wear is the wardrobe's.
- **Try on, keep, wear, take off and swap** behave as in Place (`src/entities/wardrobe/state.ts`). Fine Prices (T5)
  uses them; the curio shelf (C1) brings the rest.

**Dressing from Pause (10 November).** Pause's You page (`src/entities/wardrobe/menu.ts`, [pause.md](../pause.md)) steps each slot with `cycleSlot(slot, dir)`: what you own in catalog order with Nothing at the left end, wrapping both ways, applied at once. The curio shelf's and the finders' bay's Swap prompts are gone; they are display only.

Sync: ownership is Personal Local; what you wear is Owner presence `wardrobe` (`{ hat?, accessory?, outfit? }`, catalog
ids only, null when nothing is on). It replaced `railwayCosmetic` and `railwayScarf`. No `WORLD_NS` change.

### The first line's shared pickups (27 November 2026)

Station 1's board counts its 24 logs. When the last log goes in, the track layer starts. Once Station 3's stretch is laid, its deck leads to the drum on the first pillar. Taking the drum gives everyone the second jump. At the forge, the first 24 logs make the pack frame. Opening it raises every player's log capacity from eight to sixteen for the next bill. Online friends receive the shared pickup when free, and a later arrival inherits it.

### Station boxes and the curio shelf in the live game (9 November 2026, place-retirement C1)

- **Station boxes.** Every stretch whose catalog row hands a crate down leaves one personal box once it's laid: Q2, Q3,
  Q4, Q5 and Q6, as in Place (T1 and T2 are the hat and scarf claims; T3 and Q1 never had one). Their tiers are Place's
  order: Rare, Common, Rare, Common, Wonder. Each stands on solid ground by the next stretch's frame, by Place's
  `handCrate` search, but across the track from it: the frame's own side has its depot rack, and a box beside the
  rack took its "Take" press. Q6's, whose stretch ends on the pier, stands across from its own frame, out of the sea.
  Laid while you watch, it flies down from the machine's flatbed.
- **Your own roll** (owner question 3; design review finding 6). Each player opens their own box from the same shared
  stretch and rolls their own gift, so friends get different things. The rules are Place's: a Wonder by the third box
  (the Q2 box, if you have no Wonder yet), an outfit fourth if you've none, never more than five without a Wonder; no
  repeats, no finds, and never the hat or scarf.
- **Opening.** Walk into it (1.25 m) or press "Open the crate". The box is recorded as opened, with what's in it and
  the run without a Wonder, before the lid rattles, so a reload mid-reveal keeps it and can't roll again. The card
  goes through the railway's one reveal queue; when you put it away, it goes on you if its slot's empty, and on the
  shelf. Mark `crate opened`.
- **Late joiners and reloads** find an unopened box for every stretch already laid; an opened one is gone for you and
  still there for a partner who hasn't opened theirs.
- **The curio shelf** stands in the hall's front, facing the square: what you own of the boxes' gifts stands on
  it, the rest under dust sheets (and the two shapes that never come out of this run's boxes). A sheet comes off with a
  puff of cloth when a box's card is put away within 40 m. It is the display only: it has no prompts. You dress from Pause's
  You page (owner, 10 November; its four "Swap" prompts went). The stowaway's slot came with C2 (below); the finders' bay comes with F2.
  The shelf and bay furnishing now load prefab records; ownership, reveal effects, gift order, and crystal/find pegs stay the same (prefab step 9 follow-up).

Sync: Personal Local in the wardrobe store (`opened`, `dry`, `got`); eligibility is the server's accepted completion.
No new presence key, op or `WORLD_NS` change. Measured at the bench's town pose: 233 draw calls against 231 before.

### The stowaway in the live game (9 November 2026, place-retirement C2)

The stowaway (the pet slot's only gift, a Rare from a station box) is Place's follower. When its box's card is put
away it comes out beside you if the pet slot is empty, and hops along behind you and a little to the side, squashing as
it goes; on a moving deck (a train, the track layer), standing or seated on one of its stools, it sits on the deck
0.62 m to your right, hopping after you as you walk about the deck and beside your stool when you sit. It moves in
your frame, so the train carries it. It used to perch on your shoulder, but Buddy's head is wider than his shoulders
and it read as sitting on his head (owner, 10 November: "maybe on shoulder or just next to it on the
platform/surface"). Pause's You page, on its Pet row, puts it away and brings it back (it was "Swap pet" at the
curio shelf until 10 November); the shop's rail swaps only clothes. A reload keeps it out, or away. Partners see it follow you and sit beside you on a deck, and it goes
when you leave.

Sync: owning it is Personal Local in the wardrobe store, saved with what you wear (`worn.pet`). That it's out is Owner
presence `stowaway`, `{ riding: boolean }` (true on a moving deck or in one of its chairs), or null when it's away; the `wardrobe` presence
still carries only the clothes. Each tab animates its own copy of a partner's from that flag and their interpolated
avatar, so where it hops differs a little between tabs. No op or `WORLD_NS` change.
### Crystals in the live game (9 November 2026, place-retirement K1)

- **Seven crystals**, at Place's seven spots (a lookout, an arch, a river bank, the top of the ridge, behind the old
  kiln, by the old cart, the far table), the same blue as the far shard, turning and bobbing, with a sparkle now and
  then once you're within 40 m. Walk within 4.2 m (and 4 m of its height) and it comes to you, slowly then all at once
  in 0.34 s, and lands with a three-note chime and a burst. A dull stub on the curio shelf's bottom row lights up, in
  the order you found them. They do nothing yet, award nothing and gate nothing. Mark `crystal found`.
- **Yours** (owner question 2, 9 November: personal). Each player finds their own seven; a partner still sees theirs
  where you took yours. A crystal is saved the moment it starts to fly, so a reload mid-flight keeps it.
- **When pillars come** (open question 19's shared building crystals), these get a distinct name or look, or fold into
  them (place-retirement designer finding 4). Not now.
- **The curio shelf** (9 November): each gift stands on its board, and the top board is 16 cm higher than Place's, so
  the sheeted outfits no longer hang over the crystals' row.
- **Gold finds are cut** (owner, 9 November). F1 ported them with a finds board beside the shelf; both are gone. The
  crystals stay.

Sync: Personal Local, `boogle.railway-finds.v0:<railwayRoomId>:<pid>` (`crystals`; F2's `secrets` and `hubbed` share
the store; the cut gold finds' `finds` field is still parsed, unused), pruned by a world bump. No presence key, op or
`WORLD_NS` change.

### Secrets in the live game (9 November 2026, place-retirement F2)

**Helmet water escape (15 November, Grant G15):** a brass inclined ladder runs from below the sea
to the south lip of the 15 m helmet stack. Walk forward from swimming onto its 1.8 m wide,
45-degree surface; no jump, hook, glider or new button is required. Its two rails and 49 rungs
use the existing prefab box component with one continuous walkable collider. The existing
stack-return hook still leads from the dry stack back to the railway. No new words.

As the designer fit check (9 November, [agent calls](../../agent-calls.md)) set it:

- **Nine of Place's ten secrets** stand where Place had them (`tech-layout.ts`'s `SECRETS`), each a crate with a
  cosmetic only it gives, beside something that makes you look twice: laundry and a fence behind the cottage (yard),
  a scarf on a dead branch over the lookout shelf, a bell under a bracket you hear from the footbridge, the catwalk
  under the trestle (alcove, its ring facing the bridge), the tower's first slab (its east edge, out of the way back down) and its side nook (on plinths), a
  yellow block on the quarry's low rock (loft, its ring facing the camp), a weather vane on the village column
  (balcony) and an orange flag on Far Head's sea stack. Walk into a crate (1.25 m) or Open it (3.4 m across; at the
  bay, Open only), only up at its level: your feet no more than 2.2 m over its base, and under it no more than 0.6 m
  plus 0.3 m for each metre across for a crate on the ground, so a crate on a ledge isn't offered from the ground
  beside the ledge (owner, 10 November: the mossy scarf from the ground; `src/player/reach.ts`, Place's crates too).
  A raised crate (one with a `SECRETS` height) is offered only with your feet at most 0.3 m under the ledge it is
  opened from, at any distance: its own base, or for the tower's two the slab their plinth stands on. So Open is
  offered standing right against a tower plinth, and walking against a plinth's long side opens its crate. The top
  of one jump beside the lookout's block no longer reaches the scarf (G27: Grant opened it so before the double jump
  in his 14 November playtest; fixed 18 November, [plan](../../plans/grant-c8-batch.md)). The station boxes'
  show and card play (one reveal queue, `src/render/crate-show.ts`), the gift is yours at once, and on you when you
  put the card away if its slot is empty. Cards are name-only: these gifts have no line. Mark `secret found`.
- **Not ported:** the jump course and its lamplighter's cap ("block") move to job E with the double jump; Place's Far
  Head glide pad and ramp are cut (glider B's device is on Needle Bell).
- **Abilities are production's:** the alcove, nook, loft and the way back up from the sea stack are hook rings after
  the climb's (`hook-path.ts` `HOOK_SIDE`); the lookout needs the double jump (its shelf raised to 20.0 m: a stone
  block you see from the first path and can't quite reach); the balcony needs the glider and its crate appears once
  the room has it (glider B, Needle Bell's summit). Two early ways in are accepted sequence breaks (designer,
  9 November): a drop from the plateau east of the alcove, and a double jump down from the stack-return slab onto the
  sea stack, whose crate therefore stands without the glider.
- **The finders' bay** stands beside the curio shelf, drawn with it (no draws of its own): beside the hall's south end
  at (−87.86, 21.31), facing the square, the shelf on its far side from the hall (owner, 14 November: "next to each
  other"; "The place", Home's one station). Its 10 November "for now" spot across the square at (−106.76, 18.88) is
  superseded ([curio placement](../../plans/curio-shelves-placement.md)). The secrets'
  gifts under sheets until they're yours. A secret you went on past without turns up there as a second crate, in the
  order the abilities come: yard and bell with the hook; alcove and firstpull with the glider; nook and loft with the
  trains; the lookout once the double jump is yours and line 2 is complete; the balcony and the stack at the end of
  the run (line 2 complete). Open either crate and the other goes. Mark `secret at the hub`. The crates wait three by
  three in the bay's own frame, 1.5 to 3.7 m out and within ±1.1 m across, middle first; the jump trophy's plinth
  stands outermost, 5.3 m out on the bay's centreline at the street's edge. `test/curio-layout.test.ts` keeps the
  shelf, bay and plinth 2.5 m and the box block 3 m off every path centreline in both layouts.
- **Reach** (`npm run level-check`, Place's model): each secret is out of reach before its ability, except the two
  accepted sequence breaks above (the alcove from the plateau, the stack from stack-return), printed as facts.

Sync: Personal Local, the finds store's `secrets` and `hubbed`, each written the moment it changes. No presence key,
op or `WORLD_NS` change; a partner sees their own crates. Cost at the bench's `town` view: +7 draw calls (233 → 240).
