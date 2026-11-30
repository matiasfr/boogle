# Place ? Carried-resource display

[Place overview](../place.md)

## Carried-resource display

**Separate capacities (owner, 17 November 2026; on main in #2152, world v60).** Each kind has its own row on your
back: **logs 8, 16 once the pack chest is open; stone 8, 16 once the breaker is taken; rails 8**, rising to 16 when the room takes the Rail yoke, made beside the forge rack when Q1's bill is in. Every step is the room's, so late joiners inherit it. A full kind
refuses only that kind: with logs full a back still takes stone and rails, and a chop gives nothing and spends
nothing ("Chop" stays offered, so the press still swings and rebounds). There is no heavy load: no overfill, no hold
to take more, no slowdown, and jump, hook and glide work with any load. Big things (the great beam, the boiler, a
footing) still need a back empty of every kind; shouldering one sets ordinary cargo down beside you, or leaves it in the yard if you're within reach of an open one. Refused prompts
name the kind: "Logs full", "Stone full", "Rails full", and "Empty your back first" for a blocked big pickup (draft UI copy, not The
Boogler's). Server counts remain authoritative; presentation is Local.
[Decision](../../decisions-core-loop.md#d-2026-11-17-separate-capacities),
[the three answers](../../decisions-core-loop.md#d-2026-11-17-separate-capacities-answers),
[plan](../../plans/separate-capacities.md). This supersedes the 15 November heavy load
([archived plan](../../archive/plans/heavy-load.md#review-follow-up-15-november)). DESIGN.md **10. Slapstick over
precision** and **11. Show, don't tell**.

**A hit's yield.** A chop or a strike gives **1** until Station 3 is funded (its 32 logs and the great beam in), then
**2**: the keener edge, shared by the room. The proper axe gives **5** a hit on trees and hardwoods; rocks stay at 2.
A tree's notch and a rock's crack track the pieces taken, so the felling or breaking hit finishes it at either yield.

**The notch (G20, 18 November, [plan](../../plans/grant-c8-batch.md#g20-chop-progress-on-the-tree-with-a-wood-chop-effect-instead-of-the-bar);
[decision](../../decisions-look.md#d-2026-11-18-chop-v-notch)).** An ordinary tree shows its own chop progress: from the
first accepted hit a V notch is cut into the trunk on the side of the last stroke, between 0.84 m and 1.4 m up, its
two faces pale fresh wood with bark at the rim. It deepens as pieces are taken, from about 8 cm at the first hit to
past the trunk's axis at the felling one, so from the side only a thin hinge is left. The notch is one trunk shape
with a per-tree depth (a morph target read per instance), so there is no extra batch for it. The felled trunk tips
and lies with its notch, over the pale stump. Each accepted chop throws more chips as the notch deepens, pale like
its faces with one bark flake in four: 9 at the first hit, 14 at the felling one (hardwoods by the same work). Three
of each chop's chips fly short and low out of the cut, land by the trunk, lie flat for a few seconds and fade (the
pool's `settle` particles). The tree's chips draw at the readable intensity so the pale wood reads pale. Hardwoods and the great tree keep the old dark notch, and a refused stroke still leaves only its
shallow scuff. View only (`src/render/place-tree-view.ts`, `src/render/particle-effects.ts`, `src/render/particle-pool.ts`,
`src/entities/railway/sources.ts`); the rule, the yield and the timing are unchanged. Depth, colours and chip counts
are defaults, cheap to retune.

**Drop and piles.** Drop (right click / R3 / touch **Drop**) puts one piece down, logs first, then stone, then rails;
held, it puts the whole back down. It is how a back empties before shouldering a big thing and how friends hand cargo
over. A tap drops into a pile at the validated local point. Setting down the whole back within reach of an open halt yard leaves it in the yard. A pile holds 8 pieces (a footing 1) and there are at most 128 piles; at that ceiling a
new pile is refused without spending, while an exact-position top-up still lands. The heavy load's drop-slot
reservations are gone: nobody can be over capacity, so there is nothing to reserve for. Ordinary timed abandonment
remains separate and leaves aged rails in place if the forge's validated 4,096 limit would be exceeded. Q2's log rack
stands 6 m back and 8 m outward from its frame (a 10 m haul), clear of the cart's curved connecting track; Q5's log
rack stays 10 m back, its rail shelf 4 m to the side (10.77 m from the frame), leaving 1.5 m between their footprints
and separate pickup prompts (15 November).

**Pack steel (8 November) and the Rail yoke (19 November, step 3).** With the pack alone, carried rails stand in two banks on its shelf beside the log bundle, leaving both materials readable from behind and the side; without the pack or yoke, the existing crosswise hold stays. Once the room has the Rail yoke (`Rail.yoke`), every avatar wears a darker iron shoulder bar with leather pads, rising into two back arms and hung stirrups (`yokeMesh`, over the pack frame when worn or on bare shoulders when not), and carried rails hang in two upright banks of up to 8 a side (16 total) inside the stirrups, clear of the head, the log bundle, the stone heap and the folded glider.
**The stone heap (18 November; owner: "Seat the heap lower on the frame").** Stone sits four across a row, in two rows
on the shelf; with logs on the back each stone settles into the lowest spot on the shelf or on the logs under it, so a
full heap steps down the bundle's back instead of standing on its top, and its top stays under Buddy's head from
behind. With one or two logs the heap sits on the shelf, not lifted over the thin bundle.
The same seating and independent steel count apply to the player and friends as they take and deposit;
capacity, accepted inventory and deposit rules are unchanged. DESIGN.md **11. Show, don't tell**.

**Approach feedback (5 November, solo design pass topic 10, prototype history).** Tower secret chests stand 1 m higher on plinths, with the nook chest shifted toward the preceding platform and clear of its central landing. The shop highlights the selected hanger; both wardrobe interactions preview the next owned item's existing name or “Take it off”. Draft composite wording for owner review: `Swap [slot]: [existing item name / Take it off]`. No Boogler lines are changed. The earlier per-cell pulse was retired by the 15 November counts ruling; no avatar or collider scales, and no axe placement changes.

**The squares (owner, 17 November 2026: "i liked the little squares for inventory").** This replaces 15 November's
counts on the carry tag ([counts everywhere](../../agents/owner-calls.md#counts-everywhere), partly superseded); piles,
bills, racks and boards keep their counts (below). The temporary carry tag
([haul-stack.ts](../../../src/features/haul-stack.ts)) shows one row of squares a kind, logs, then stone, then rails,
each as long as that kind's capacity (8 or 16; rails 8, or 16 with the Rail yoke). No numbers, fraction, total or icons. Filled squares count
from the left in the kind's colour (logs `#c98a4b`, stone `#a49bad`, rails `#579fbc`, the 4 November slot palette);
empty squares are the same colour at 30%, so an empty row still says its kind. Squares are 16 px with 2 px gaps and
4 px more after every fourth: a row of 16 is 298 px. A row shows while you carry that kind, and for the tag's 2 s hold
after its kind is refused or its capacity grows, even empty; a kind you are not carrying shows no row, so the tag is
one row through Station 1. A full row's squares take the cream outline (`#fff3e0`). A swing refused by a full row
shakes that row (180 ms, transform only; reduced motion: an opacity flash instead); a blocked pile or rack shows its
prompt and no shake. Each newly filled square pops (200 ms, transform only) as its piece lands; none under reduced
motion. Beam, boiler and footing show their name only: "Great beam", "Boiler", "Footing", no squares. Pause's
"Carrying" section shows the same rows, static, with no counts; the tag's accessible label keeps the exact text ("5 of
8 logs, 3 of 8 stone", or "Empty").

Pickup, Drop, deposit, restored contents and capacity changes refresh the same tag for **2 seconds**, followed by a
**200 ms opacity fade**; a refused swing refreshes it too. Quiet walking lets it fade. A full-screen moment hides the temporary tag while Pause's carrying rows stay current.

Squares wait for the readout's landed materials: flying logs do not fill their squares until they land. Accepted logs
already belong to the player during their cosmetic flight. Cancelled flights resolve through the existing readout.
Deposits remove pieces as they leave, while the frame's bill changes as they land.

Projection still runs after the camera/avatar update, beside the stable load envelope with 16 px clearance. Behind-camera and edge cases dock instead of clipping. Narrow portrait uses the safe-area upper-left lane, below the roster, clear of Drop and Ping. The tag is read-only.

**Other amount surfaces.** Depot and forge stock boards already use icons and numbers; construction bills already use material have/need counts, cart shipment boards use numeric shipment/owed counts, and the footing racks/wagon use numeric stock readouts. Those stay. Loose resource piles and recovery racks now add their numeric stock to the existing pickup prompt, including blocked prompts; a loose footing shows 1. The garage's "Cars it pulls" uses a number in place of car pips. Physical bundles, crates and rack cargo remain world models; they are not a substitute for the numeric readouts. Wardrobe selection markers and map location squares are not quantities and stay.

**Draft UI copy for the owner (separate capacities, 17 November):** "Logs full", "Stone full", "Rails full" and
Pause's "Carrying"; the tag's names "Great beam", "Boiler", "Footing" and the pile notes (`N logs`, `N stone`,
`N rails`, `1 footing`) stay. Existing names and warnings are reused; The Boogler's copy is untouched.

**What's new:** Your back shows each kind as its own row of squares, and a full row refuses only that kind.
**Playtest question:** Can you tell at a glance what you hold and which kind is full, without counting?
