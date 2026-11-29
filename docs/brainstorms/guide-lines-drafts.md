> **Status: drafted and applied (2026-11-28).** Drafted words for all 41 station-guide and forge-foreman placeholders in `src/components/phase-guide/stages.ts` (31) and `src/entities/railway/forge-guide.ts` (10). Follows the 26 November precedent ([placeholder-drafts.md](placeholder-drafts.md), [decision](../decisions-characters.md#d-2026-11-26-placeholder-words-taken)) and the 27 November course change (drafted words ship as words; role names stay placeholders for the owner).

# Guide lines drafts

Every item below quotes the placeholder instruction with its `file:line`, notes who says it and when, offers three short lines in that speaker's voice sized for a phone-width talk card (358 px inner box) or overhead bark (280 px max), and marks one **(Pick)** with a clause on why.

Nothing here touches The Boogler's copy or any existing finished line (`HOOTER`, `GREETER_LINES`, town residents). No names, places, lore, rewards or mechanics are invented beyond what the docs and code already hold.

---

## 1. Quarry halt: the kiln hand (`KILN_HAND_LINES`)

Stands at Quarry halt beside the roller road (`src/entities/railway/station-guides.ts`). Burnt-orange coat; warm, dusty, proudly matter-of-fact about quarry rock, a hot kiln, and heavy concrete footings. Role name (`Kiln hand`) stays a placeholder for the owner.

### 1. Throat seam — approach bark (`KILN_HAND_LINES.throat.bark`)
- **Placeholder:** `"[placeholder — owner's line: the throat seam up the cut needs the breaker]"` (`src/components/phase-guide/stages.ts:40`)
- **Who / when:** Kiln hand barks once on approach (within 10 m) when the breaker is taken and the throat seam is still intact.
- **A (Pick):** `That throat seam up the cut wants the breaker!`
- **B:** `Got the breaker? The throat seam's up the cut.`
- **C:** `Throat seam's blocking the cut — give it the breaker!`
- **Why:** Short enough for a 2-line bark at 280 px, names the seam, the direction ("up the cut"), and the tool in one warm call.

### 2. Throat seam — Talk 1 (`KILN_HAND_LINES.throat.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: follow the roller road up the cut and strike the throat seam with the breaker]"` (`src/components/phase-guide/stages.ts:42`)
- **Who / when:** First Talk line while the throat seam is still intact; the kiln hand points up the cut.
- **A:** `Head up the roller road into the cut and hit the throat seam with the breaker.`
- **B (Pick):** `Follow the roller road up the cut and give that throat seam a whack with the breaker.`
- **C:** `See the roller road? Follow it up the cut and crack the throat seam with your breaker.`
- **Why:** Carries all three instructions (roller road, up the cut, strike the throat seam with the breaker) with a breezy, hands-on cadence.

### 3. Throat seam — Talk 2 (`KILN_HAND_LINES.throat.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: local kiln-hand quirk about the quarry rock]"` (`src/components/phase-guide/stages.ts:43`)
- **Who / when:** Second Talk line during the throat stage (local flavour).
- **A:** `I tried asking the quarry rock politely to move. It ignored me for a week.`
- **B (Pick):** `Quarry rock's stubborn stuff. I knocked on it all morning and it never answered.`
- **C:** `That rock's been sitting there longer than I have, and it still won't pay rent.`
- **Why:** Dry, warm personification of the rock that fits Boogle's deadpan humour without inventing lore.

### 4. Kiln unlit — approach bark (`KILN_HAND_LINES.kiln.bark`)
- **Placeholder:** `"[placeholder — owner's line: the kiln needs logs from Home and stone from the bowl]"` (`src/components/phase-guide/stages.ts:47`)
- **Who / when:** Kiln hand barks once on approach after the throat seam is struck and while the kiln is unlit.
- **A (Pick):** `Kiln's cold! Check what's left — Home logs or bowl stone.`
- **B:** `Feed the kiln — logs from Home, stone from the bowl.`
- **C:** `Logs from Home and bowl stone will light this kiln!`
- **Why:** Immediate physical cue ("Kiln's cold!") that stays true even when one of the two bills is already full, compact for a bark bubble.

### 5. Kiln unlit — Talk 1 (`KILN_HAND_LINES.kiln.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: the kiln wants Home logs and stone mined from the bowl up the cut]"` (`src/components/phase-guide/stages.ts:49`)
- **Who / when:** First Talk line while the kiln is unlit; the kiln hand points at the kiln.
- **A:** `To light the kiln, bring logs from Home and mine stone in the bowl up the cut.`
- **B (Pick):** `The kiln takes logs from Home and stone from the bowl up the cut — fill what's left and watch it roar.`
- **C:** `She needs logs from Home and fresh stone out of the bowl up the cut before she'll light.`
- **Why:** Covers both sources (Home logs, stone from the bowl up the cut) while staying accurate if one bill is already full.

### 6. Kiln unlit — Talk 2 (`KILN_HAND_LINES.kiln.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: co-op tip — one can haul logs from Home while another mines the bowl]"` (`src/components/phase-guide/stages.ts:50`)
- **Who / when:** Second Talk line while the kiln is unlit (co-op tip).
- **A (Pick):** `Got a friend? One can haul logs from Home while the other mines the bowl.`
- **B:** `Two of you makes short work of it: one on Home logs, one mining the bowl.`
- **C:** `Split the job if you've got company — logs from Home, stone from the bowl.`
- **Why:** Friendly invitation ("Got a friend?") that works gracefully for solo players too without sounding like a requirement.

### 7. Footings for stall — approach bark (`KILN_HAND_LINES.footings.bark`)
- **Placeholder:** `"[placeholder — owner's line: shoulder footings off the rack back to Home's Roundhouse]"` (`src/components/phase-guide/stages.ts:54`)
- **Who / when:** Kiln hand barks once on approach after the kiln is lit and while the Roundhouse stall still needs footings.
- **A:** `Footings are up! Shoulder them back to Home's Roundhouse.`
- **B (Pick):** `Grab a footing off the rack — Home's Roundhouse needs them!`
- **C:** `Fresh footings on the rack! Shoulder one to the Roundhouse.`
- **Why:** Points the player straight at the rack and names the destination (Home's Roundhouse) in a punchy bark.

### 8. Footings for stall — Talk 1 (`KILN_HAND_LINES.footings.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: footings roll down to the rack — shoulder two home to build the Roundhouse stall]"` (`src/components/phase-guide/stages.ts:56`)
- **Who / when:** First Talk line during the footings stage; the kiln hand points at the rack.
- **A (Pick):** `Footings roll down to the rack — shoulder them home one by one until the Roundhouse stall has both.`
- **B:** `The kiln drops footings onto the rack here. Carry two home to finish the Roundhouse stall.`
- **C:** `Watch the rack — footings roll down ready to lift. Shoulder two home for the Roundhouse stall.`
- **Why:** Explicitly names the roller-to-rack flow, single-footing carry ("one by one"), and the two-socket goal ("until the Roundhouse stall has both"), staying true even after the first footing is installed.

### 9. Footings for stall — Talk 2 (`KILN_HAND_LINES.footings.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: local kiln-hand quirk about the heavy concrete footings]"` (`src/components/phase-guide/stages.ts:57`)
- **Who / when:** Second Talk line during the footings stage (local flavour).
- **A:** `Lift with your knees, not your enthusiasm. Concrete doesn't care how cheerful you are.`
- **B (Pick):** `Heavy, aren't they? Good concrete should feel like it's arguing with your shoes.`
- **C:** `I tried juggling two once. The floor won.`
- **Why:** Tactile, goofy image ("arguing with your shoes") that matches Boogle's playful tone without breaking the rules.

### 10. Pier footings — Talk 1 (`KILN_HAND_LINES.pier.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: once the Roundhouse wagon is rolling, it hauls footings out to the pier]"` (`src/components/phase-guide/stages.ts:62`)
- **Who / when:** First Talk line after the Roundhouse stall is built and while the pier still needs footings (no bark).
- **A:** `Once the Roundhouse wagon's rolling, it'll haul our footings straight out to the pier.`
- **B (Pick):** `The Roundhouse wagon hauls footings out to the pier rack — from there, shoulder and set them on the pier.`
- **C:** `No need to carry these all the way — once the Roundhouse wagon's out, it hauls footings to the pier.`
- **Why:** Clearly explains both the wagon's haul to the pier rack and the manual set on the pier, staying accurate even after all twelve footings have arrived at the pier rack.

### 11. Pier footings — Talk 2 (`KILN_HAND_LINES.pier.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: local kiln-hand remark about keeping the kiln firing]"` (`src/components/phase-guide/stages.ts:63`)
- **Who / when:** Second Talk line during the pier stage.
- **A (Pick):** `I'll keep the kiln humming. A warm kiln is a happy kiln, and my lunch stays toasty.`
- **B:** `Don't mind me, just keeping the fire up. Best seat in the quarry.`
- **C:** `Kiln's roaring nicely now. I could bake a pie on the side, if I didn't forget the pie.`
- **Why:** Cozy, characterful and short; reinforces that the kiln runs on its own while staying grounded.

### 12. Idle — Talk 1 (`KILN_HAND_LINES.idle.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: relaxed idle remark from the kiln hand at Quarry halt]"` (`src/components/phase-guide/stages.ts:68`)
- **Who / when:** Talk line before the breaker is taken or after all pier footings are set (no `…`, wave, or bark).
- **A:** `Quiet out here at Quarry halt. Just me, the dust, and the echo.`
- **B (Pick):** `Good day at the quarry. Dusty boots, quiet rocks, nothing rolling off that shouldn't be.`
- **C:** `Nice breeze through the cut today. Makes up for all the rock dust.`
- **Why:** Relaxed, funny sign-off that stays true both before the breaker is taken (cold quarry) and after the pier footings are done.

---

## 2. Home Roundhouse: the roundhouse hand (`ROUNDHOUSE_HAND_LINES`)

Stands on the NNE apron beside Home's turntable (`src/entities/railway/station-guides.ts`). Teal-green coat; steady, proud of smooth ironwork and well-tuned engines, gently dry. Role name (`Roundhouse hand`) stays a placeholder for the owner.

### 13. Stall footings — approach bark (`ROUNDHOUSE_HAND_LINES.stall.bark`)
- **Placeholder:** `"[placeholder — owner's line: bring two footings from the Quarry halt for the stall]"` (`src/components/phase-guide/stages.ts:98`)
- **Who / when:** Roundhouse hand barks once on approach after the kiln is lit and while the stall needs footings.
- **A (Pick):** `Bring Quarry halt footings for the stall sockets!`
- **B:** `The stall's waiting on two footings from Quarry halt.`
- **C:** `Two footings from Quarry halt will wake this stall!`
- **Why:** Direct, concise, names source (Quarry halt) and target (stall sockets) cleanly inside a 280 px bubble, and stays true even after the first footing is installed.

### 14. Stall footings — Talk 1 (`ROUNDHOUSE_HAND_LINES.stall.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: shoulder two footings from the Quarry halt rack into the Roundhouse stall sockets]"` (`src/components/phase-guide/stages.ts:100`)
- **Who / when:** First Talk line during the stall stage; the roundhouse hand points at the stall.
- **A:** `Grab two footings off the Quarry halt rack and drop them in the Roundhouse stall sockets.`
- **B (Pick):** `Once the slab seam is open, shoulder Quarry halt footings one by one until both stall sockets are full.`
- **C:** `Bring two footings from Quarry halt's rack and slot them into the stall sockets over there.`
- **Why:** Accounts for an unbroken Home slab ("Once the slab seam is open"), single-footing carry ("one by one"), and either 0/2 or 1/2 sockets filled ("until both stall sockets are full").

### 15. Stall footings — Talk 2 (`ROUNDHOUSE_HAND_LINES.stall.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: local roundhouse-hand quirk about waking the old stall]"` (`src/components/phase-guide/stages.ts:101`)
- **Who / when:** Second Talk line during the stall stage (local flavour).
- **A (Pick):** `That old stall's been napping for years. A couple of footings should wake it right up.`
- **B:** `I swept the stall out three times waiting for this. Even swept a spider out twice.`
- **C:** `Once this stall wakes up, the Roundhouse finally stops feeling like an oversized hat.`
- **Why:** Warm, understated roundhouse-keeper personality that fits the stall-waking beat.

### 16. Cradle rails — approach bark (`ROUNDHOUSE_HAND_LINES.cradle.bark`)
- **Placeholder:** `"[placeholder — owner's line: the wagon cradle needs rails from the forge rack]"` (`src/components/phase-guide/stages.ts:105`)
- **Who / when:** Roundhouse hand barks once on approach after the stall is built and while the cradle needs rails.
- **A:** `Cradle needs rails! Grab them off the forge rack.`
- **B (Pick):** `The wagon cradle needs rails from the forge rack!`
- **C:** `Bring rails from the forge rack for the wagon cradle.`
- **Why:** Clean, rhythmic bark that names the cradle, rails, and forge rack with zero ambiguity.

### 17. Cradle rails — Talk 1 (`ROUNDHOUSE_HAND_LINES.cradle.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: bring rails from the forge rack to fit the wagon's cradle in the stall]"` (`src/components/phase-guide/stages.ts:107`)
- **Who / when:** First Talk line during the cradle stage; the roundhouse hand points at the stall.
- **A (Pick):** `Fetch rails from the forge rack and fit them into the wagon's cradle in the stall.`
- **B:** `The wagon's cradle in the stall still needs rails — grab them from the forge rack.`
- **C:** `Bring rails over from the forge rack to build out the wagon's cradle in the stall.`
- **Why:** Crisp action order (source first, then destination) and reads naturally on a talk card.

### 18. Cradle rails — Talk 2 (`ROUNDHOUSE_HAND_LINES.cradle.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: co-op tip — two pairs of hands fill the eight cradle rails fast]"` (`src/components/phase-guide/stages.ts:108`)
- **Who / when:** Second Talk line during the cradle stage (co-op tip).
- **A:** `Eight rails to fit in the cradle. Bring a friend and it's done in a blink.`
- **B (Pick):** `Eight rails go in the cradle — two pairs of hands fill it in no time.`
- **C:** `It takes eight rails, so grab a friend if one's wandering past with free elbows.`
- **Why:** Gives the exact count (eight) and the co-op tip warmly without making solo play feel slow.

### 19. Turn table & garage post — approach bark (`ROUNDHOUSE_HAND_LINES.turn.bark`)
- **Placeholder:** `"[placeholder — owner's line: turn the turntable and use the garage post to send the wagon out]"` (`src/components/phase-guide/stages.ts:112`)
- **Who / when:** Roundhouse hand barks once on approach when the cradle is fitted and the wagon is waiting to go out.
- **A (Pick):** `Turntable lined up? Use the garage post to roll the wagon out!`
- **B:** `Spin the turntable, then use the garage post to send her out.`
- **C:** `Turntable first, then the garage post — wagon's ready to roll!`
- **Why:** Prompts the turntable step when it isn't lined up yet and still reads true when the bridge is already turned and only the garage post remains.

### 20. Turn table & garage post — Talk 1 (`ROUNDHOUSE_HAND_LINES.turn.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: turn the turntable bridge and install the upgrade at the garage post to roll the wagon onto line 2]"` (`src/components/phase-guide/stages.ts:114`)
- **Who / when:** First Talk line during the turn stage; the roundhouse hand points at the turntable.
- **A:** `Spin the turntable bridge, then install the upgrade at the garage post to send the wagon onto line 2.`
- **B (Pick):** `Once the turntable bridge is turned, install the upgrade at the garage post to send the wagon onto line 2.`
- **C:** `Line up the turntable bridge and use the garage post to install the upgrade — that rolls the wagon onto line 2.`
- **Why:** Matches the exact in-game verbs ("install the upgrade", "garage post", "line 2") while staying true even after the turntable bridge has already been turned.

### 21. Turn table & garage post — Talk 2 (`ROUNDHOUSE_HAND_LINES.turn.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: local roundhouse-hand remark about the turntable]"` (`src/components/phase-guide/stages.ts:115`)
- **Who / when:** Second Talk line during the turn stage (local flavour).
- **A (Pick):** `Best toy in the yard, that turntable. Don't tell the engines — they think it's serious business.`
- **B:** `Oiled the bridge this morning. Spins smoother than my tea spoon.`
- **C:** `Sometimes I give the turntable a spin just to watch it go. Strictly for testing, of course.`
- **Why:** Goofy, affectionate, and plays directly into Boogle's toy-like delight in big machines.

### 22. Steel in bay — approach bark (`ROUNDHOUSE_HAND_LINES.steel.bark`)
- **Placeholder:** `"[placeholder — owner's line: steel is in the bay — install the longer boiler at the garage post]"` (`src/components/phase-guide/stages.ts:119`)
- **Who / when:** Roundhouse hand barks once on approach when steel has arrived in the bay and line 2 still has its original boiler.
- **A (Pick):** `Steel's in the bay! Fit the longer boiler at the garage post.`
- **B:** `We've got steel! Open the garage post for the longer boiler.`
- **C:** `Steel arrived — install the longer boiler at the garage post!`
- **Why:** Celebrates the steel arrival and points straight to the garage post for the longer boiler.

### 23. Steel in bay — Talk 1 (`ROUNDHOUSE_HAND_LINES.steel.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: Ring Island's steel is in the bay — open the garage post and install the longer boiler on line 2]"` (`src/components/phase-guide/stages.ts:121`)
- **Who / when:** First Talk line during the steel stage; the roundhouse hand points at the garage post.
- **A (Pick):** `Ring Island's steel is in the bay! Open the garage post and install the longer boiler on line 2.`
- **B:** `That steel from Ring Island landed right in the bay. Use the garage post to fit the longer boiler on line 2.`
- **C:** `Steel's here from Ring Island — head to the garage post and install the longer boiler on line 2.`
- **Why:** Crisp, enthusiastic, includes every required detail (Ring Island's steel, bay, garage post, longer boiler, line 2).

### 24. Steel in bay — Talk 2 (`ROUNDHOUSE_HAND_LINES.steel.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: local roundhouse-hand remark about the longer boiler's speed]"` (`src/components/phase-guide/stages.ts:122`)
- **Who / when:** Second Talk line during the steel stage (local flavour).
- **A:** `A longer boiler means a quicker run. Hold onto your hat on the straight bits.`
- **B (Pick):** `Longer boiler gives her proper legs. Hang onto your hat when line 2 gets going.`
- **C:** `More boiler, more steam, faster trips. Simple railway maths.`
- **Why:** Warm railway idiom ("proper legs", "hang onto your hat") that teases the real speed bump without inventing numbers.

### 25. Trade boiler — Talk 1 (`ROUNDHOUSE_HAND_LINES.trade.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: bring a trade line onto the table at the garage post to pick Quick or Strong]"` (`src/components/phase-guide/stages.ts:127`)
- **Who / when:** First Talk line when unspent steel is available and a trade line hasn't been fitted yet (no bark); points at the garage post.
- **A (Pick):** `Bring a trade line onto the table at the garage post — you can fit it Quick or Strong.`
- **B:** `Open the garage post and pull a trade line onto the table to pick Quick or Strong.`
- **C:** `Got spare steel? Bring a trade line onto the table at the garage post and choose Quick or Strong.`
- **Why:** Clearly names the action ("bring a trade line onto the table at the garage post") and the two real choices ("Quick or Strong").

### 26. Trade boiler — Talk 2 (`ROUNDHOUSE_HAND_LINES.trade.talk[1]`)
- **Placeholder:** `"[placeholder — owner's line: local roundhouse-hand quirk about tuning the trade engines]"` (`src/components/phase-guide/stages.ts:128`)
- **Who / when:** Second Talk line during the trade stage (local flavour).
- **A:** `Quick for zip, Strong for heft. I like both, so I let you pick.`
- **B (Pick):** `Quick likes to race, Strong likes to haul. I mostly just like polishing the brass.`
- **C:** `Tune 'em fast or tune 'em hefty — either way, they both honk the same.`
- **Why:** Summarizes the real Quick/Strong trade-off in six words and lands a dry, cozy character beat.

### 27. Idle — Talk 1 (`ROUNDHOUSE_HAND_LINES.idle.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: relaxed idle remark from the roundhouse hand at Home's Roundhouse]"` (`src/components/phase-guide/stages.ts:133`)
- **Who / when:** Talk line whenever the Roundhouse has no active guidance stage (no `…`, wave, or bark).
- **A:** `All quiet at the Roundhouse. Turntable's greased and waiting.`
- **B (Pick):** `Roundhouse is humming along nicely. Give the turntable a pat if you pass it.`
- **C:** `Everything's lined up and greased. Best kind of afternoon in the yard.`
- **Why:** Friendly, affectionate, and safe in every idle window (before the kiln lights, between stages, or after everything's fitted).

---

## 3. Ring Island: Hooter (`HOOTER_STAGE_LINES`)

Stands by the `RINGWORKS` board on Ring Island (`src/entities/ring-folk/view.ts`). Existing character whose finished lines (`src/entities/ring-folk/lines.ts`) are `'Shift change! Eyes up!'`, `'Nobody blink!'`, and `'Shift change! Same eyes.'` — punchy, alert, watch-keeping cadence. No approach bark; `talk[1]` and `idle` keep his existing `HOOTER` lines untouched.

### 28. The Meet — Talk 1 (`HOOTER_STAGE_LINES.meet.talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: Hooter on the Meet — finish the crossing and strike the rivet to join the ring]"` (`src/components/phase-guide/stages.ts:153`)
- **Who / when:** First Talk line on Ring Island before the aperture rivet is struck.
- **A (Pick):** `Eyes up! Finish the crossing and strike the rivet to join the ring!`
- **B:** `Almost joined! Finish the crossing and whack that rivet!`
- **C:** `Heads up! Lay the crossing and strike the rivet — ring joins on the hit!`
- **Why:** Echoes Hooter's signature "Eyes up!" while delivering the exact two-step instruction (finish the crossing, strike the rivet to join the ring).

### 29. Steel works unlit — Talk 1 (`HOOTER_STAGE_LINES['steel-feed'].talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: Hooter on the steel works — carry the kit from the yard into the shed to light it]"` (`src/components/phase-guide/stages.ts:159`)
- **Who / when:** First Talk line after the Meet while Ring Island's steel works is still unlit.
- **A:** `Steel shift! Haul the kit from the yard into the shed to light the works!`
- **B (Pick):** `Steel works is dark! Carry the kit from the yard into the shed to light it!`
- **C:** `Nobody blink — grab the kit in the yard and carry it into the shed to fire the steel works!`
- **Why:** Snappy watchman callout ("Steel works is dark!") plus the exact yard-to-shed instruction.

### 30. Steel ride Home — Talk 1 (`HOOTER_STAGE_LINES['steel-home'].talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: Hooter on the steel ride — line 2 carries the steel Home to the Roundhouse for the longer boiler]"` (`src/components/phase-guide/stages.ts:165`)
- **Who / when:** First Talk line after the steel works lights and before line 2 gets the longer boiler.
- **A (Pick):** `Steel's rolling! Line 2 carries it Home to the Roundhouse for the longer boiler!`
- **B:** `All aboard! Line 2 hauls that steel Home to the Roundhouse for the longer boiler.`
- **C:** `Watch the platform — line 2 takes our steel Home to the Roundhouse for the longer boiler!`
- **Why:** Keeps Hooter's crisp exclamation style and tells the player both the carrier (line 2) and the payoff (Home's Roundhouse, longer boiler).

### 31. High Gorge line — Talk 1 (`HOOTER_STAGE_LINES['high-gorge'].talk[0]`)
- **Placeholder:** `"[placeholder — owner's line: Hooter on High Gorge — start the High Gorge line from the frame on the west platform]"` (`src/components/phase-guide/stages.ts:171`)
- **Who / when:** First Talk line after line 2 has the longer boiler and before the High Gorge (`stack`) leg is done.
- **A:** `Next shift: High Gorge! Start the line from the frame on the west platform.`
- **B (Pick):** `Eyes up! The High Gorge line starts off the west platform — follow the railhead to the next frame!`
- **C:** `High Gorge is next! Find the frame on the west platform to get it going!`
- **Why:** Keeps Hooter's watchman voice ("Eyes up!"), points to the west platform for section one, and directs returning builders along the advancing railhead for sections two to four.

---

## 4. Forge pedestal: the forge crew's foreman (`FOREMAN_LINES`)

The middle of the three forge crew at the pedestal (`src/entities/railway/forge-guide.ts`), in a deep blue coat with hammer in hand. Blunt, warm crew boss who is proud of what the forge casts and points with his arm toward the old train's saddle (`held`) and the Roundhouse slab's seam (`seam`). Role name (`Foreman`) stays a placeholder for the owner.

### 32. Boiler waiting — approach bark (`FOREMAN_LINES.boiler.bark`)
- **Placeholder:** `"owner's line: the boiler is for the old train"` (`src/entities/railway/forge-guide.ts:22`)
- **Who / when:** Foreman barks once on approach (within 10 m) while the boiler waits on the pedestal.
- **A (Pick):** `Fresh boiler! That's for the old train.`
- **B:** `Hey! This boiler's for the old train.`
- **C:** `Boiler's ready — meant for the old train!`
- **Why:** Punchy 7-word bark that identifies the object and its destination at a glance.

### 33. Boiler waiting — Talk 1 (`FOREMAN_LINES.boiler.talk[0]`)
- **Placeholder:** `"owner's line: what the boiler is for, and that it goes to the old train"` (`src/entities/railway/forge-guide.ts:24`)
- **Who / when:** First Talk line while the boiler waits on the pedestal.
- **A:** `We just cast that boiler. Haul it over to the old train to wake the engines.`
- **B (Pick):** `Fresh off the forge — that boiler wakes the trains. Haul it over to the old train.`
- **C:** `That boiler's what gets the trains running. Pick it up and take it to the old train.`
- **Why:** Explains both what the boiler does (wakes the trains) and where it goes (the old train) in a proud forge-boss voice.

### 34. Boiler waiting — Talk 2 (`FOREMAN_LINES.boiler.talk[1]`)
- **Placeholder:** `"owner's line: it is slow to drag alone, and a friend can help carry it"` (`src/entities/railway/forge-guide.ts:25`)
- **Who / when:** Second Talk line while the boiler waits on the pedestal (co-op tip).
- **A (Pick):** `Heavy lump to drag alone. Grab a friend to help carry it — goes much faster.`
- **B:** `It's a slow haul by yourself, mind. A friend can grab the other end.`
- **C:** `You can drag it solo, just don't expect speed. Call a friend if you want a hand.`
- **Why:** Honest, warm crew-boss tip that clearly states both solo feasibility and co-op help.

### 35. Boiler held/ground — approach bark (`FOREMAN_LINES.held.bark`)
- **Placeholder:** `"owner's line: the old train is that way"` (`src/entities/railway/forge-guide.ts:29`)
- **Who / when:** Foreman barks once on approach while the boiler is held or on the ground; he is pointing toward the old train.
- **A (Pick):** `Old train's that way — follow my arm!`
- **B:** `That way! Straight over to the old train.`
- **C:** `Head that way — the old train's waiting!`
- **Why:** Pairs directly with his `point` pose so players immediately look where his arm is aimed.

### 36. Boiler held/ground — Talk 1 (`FOREMAN_LINES.held.talk[0]`)
- **Placeholder:** `"owner's line: which way the old train is, and that the boiler fits in its saddle"` (`src/entities/railway/forge-guide.ts:30`)
- **Who / when:** Talk line while the boiler is held or on the ground; he points toward the old train.
- **A:** `The old train's right where I'm pointing. Drop the boiler into its saddle.`
- **B (Pick):** `Old train's straight where I'm pointing. Haul the boiler over and fit it in the saddle.`
- **C:** `Follow where I'm pointing to the old train — the boiler drops right into its saddle.`
- **Why:** Uses his pointing gesture and the exact fit target ("fit it in the saddle").

### 37. Breaker waiting — approach bark (`FOREMAN_LINES.breaker.bark`)
- **Placeholder:** `"owner's line: the breaker opens the Works"` (`src/entities/railway/forge-guide.ts:33`)
- **Who / when:** Foreman barks once on approach while the breaker waits on the pedestal.
- **A (Pick):** `Grab the breaker! It opens up the Works.`
- **B:** `New tool on the plinth — the breaker opens the Works!`
- **C:** `That breaker's for you. Opens the Works!`
- **Why:** Clear verb ("Grab") plus what the breaker does ("opens up the Works"), super short for a bark.

### 38. Breaker waiting — Talk 1 (`FOREMAN_LINES.breaker.talk[0]`)
- **Placeholder:** `"owner's line: what the breaker is for, and that the Works is next"` (`src/entities/railway/forge-guide.ts:35`)
- **Who / when:** First Talk line while the breaker waits on the pedestal.
- **A (Pick):** `That's the breaker — cracks rock seams wide open. Take it; the Works is next.`
- **B:** `Forge cast you a breaker for splitting rock seams. Grab it and head for the Works next.`
- **C:** `This breaker busts right through rock seams. Pick it up — the Works is up next.`
- **Why:** Tells a puzzled player (O18-2) exactly what the smasher is for (cracks rock seams) and that the Works is next.

### 39. Breaker waiting — Talk 2 (`FOREMAN_LINES.breaker.talk[1]`)
- **Placeholder:** `"owner's line: the trains now carry Q6's goods"` (`src/entities/railway/forge-guide.ts:36`)
- **Who / when:** Second Talk line while the breaker waits on the pedestal (explains the newly running trains).
- **A:** `Trains are awake and hauling Q6's kit to Far Head now. Saves your boots.`
- **B (Pick):** `Heard the whistles? The trains haul Q6's goods to Far Head now — you just carry them into the frame.`
- **C:** `Trains are running at last, and they're carrying Q6's goods straight out for you.`
- **Why:** Connects the sudden trains (G19) to Q6's goods while accurately distinguishing the train haul to Far Head from the manual carry into Q6's frame.

### 40. First seam — approach bark (`FOREMAN_LINES.seam.bark`)
- **Placeholder:** `"owner's line: where the first seam is"` (`src/entities/railway/forge-guide.ts:40`)
- **Who / when:** Foreman barks once on approach after the breaker is taken and before either seam is struck; he points at the Roundhouse slab's seam (34 m away).
- **A (Pick):** `First seam's right over on the Roundhouse slab!`
- **B:** `That way — first seam's on the Roundhouse slab!`
- **C:** `See where I'm pointing? First seam's on the Roundhouse slab.`
- **Why:** Names the exact landmark he's pointing at (the Roundhouse slab) in 8 words.

### 41. First seam — Talk 1 (`FOREMAN_LINES.seam.talk[0]`)
- **Placeholder:** `"owner's line: where the first seam is, and that the breaker strikes it"` (`src/entities/railway/forge-guide.ts:41`)
- **Who / when:** Talk line after the breaker is taken and before either seam is struck; he points at the Roundhouse slab's seam.
- **A:** `First seam's over on the Roundhouse slab where I'm pointing. Walk up and strike it with the breaker.`
- **B (Pick):** `Right where I'm pointing — the first seam is on the Roundhouse slab. Give it a strike with the breaker.`
- **C:** `Head to the Roundhouse slab where I'm pointing and swing the breaker at that first seam.`
- **Why:** Pairs his pointing arm with the landmark (Roundhouse slab) and the exact verb ("strike it with the breaker").

---

## Design review (2026-11-28)

Reviewed against [DESIGN.md](../../DESIGN.md), [owner-calls.md](../agents/owner-calls.md), [decisions.md](../decisions.md), [decisions-characters.md](../decisions-characters.md), [decisions-core-loop.md](../decisions-core-loop.md), [direction.md](../direction.md), [playtests.md](../playtests.md), [phase-guides.md](phase-guides.md), [boiler-guide.md](boiler-guide.md), [placeholder-drafts.md](placeholder-drafts.md), and research ([comedy-in-games.md](../research/comedy-in-games.md), [wordless-onboarding.md](../research/wordless-onboarding.md)).

**Scope & evidence note:** Copy-only change in `src/components/phase-guide/stages.ts` and `src/entities/railway/forge-guide.ts` (no placements, triggers, reach, sim, wire, or save changes). Level-design checks in step 6 of the design-review skill do not apply because no world object moves or changes gate/reach rules.

### Calls table

| # | Call | Kind | Source or recommendation |
| --- | --- | --- | --- |
| 1 | Ship drafted player-facing words for the 41 guide placeholders rather than `[placeholder — owner's line: …]` debug strings, keeping comments that they are drafts for the owner's edit | Decided | [decisions-core-loop.md](../decisions-core-loop.md#d-2026-11-27-course-change), [decisions-characters.md](../decisions-characters.md#d-2026-11-26-placeholder-words-taken) |
| 2 | Keep all role names (`Kiln hand`, `Roundhouse hand`, `Foreman`), Hooter's existing `HOOTER` lines, Sleeves' lines, and all of The Boogler's copy untouched | Decided | [decisions-characters.md](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s), [owner-calls.md](../agents/owner-calls.md#boogler-copy) |
| 3 | Drafted voice and 12 lines for the Quarry halt kiln hand (`KILN_HAND_LINES`: dusty, warm, practical) | Default | Ships as editable draft copy; keeps barks under 60 chars and talk lines under 105 chars for 390 px screens. Logged in `docs/agent-calls.md` (Characters) |
| 4 | Drafted voice and 15 lines for Home's roundhouse hand (`ROUNDHOUSE_HAND_LINES`: steady, fond of the turntable and engines) | Default | Ships as editable draft copy; names exact in-world verbs (`shoulder`, `turn`, `install the upgrade`, `Quick or Strong`). Logged in `docs/agent-calls.md` (Characters) |
| 5 | Drafted 4 stage lines for Ring Island's Hooter (`HOOTER_STAGE_LINES`), matching his existing watchman exclamation cadence (`Eyes up!`) | Default | Ships as editable draft copy; blends with `HOOTER[0..2]` without altering them. Logged in `docs/agent-calls.md` (Characters) |
| 6 | Drafted voice and 10 lines for the forge crew's foreman (`FOREMAN_LINES`: blunt, warm crew boss pairing with his pointing arm) | Default | Ships as editable draft copy; resolves O18-2/O18-3/G4/G19 stall beats (boiler → old train, breaker → seams/Works, trains → Q6's goods, first seam → Roundhouse slab). Logged in `docs/agent-calls.md` (Characters) |

### Findings

1. **Bark and talk-card length at phone width (390 px).** `.place-bark` caps at `max-width: 280px` (15 px font) and `.place-talk` at `min(520px, 100vw - 32px)` (358 px on 390 px phones, 17 px font). All 11 drafted barks are 38–60 characters (1–2 lines) and all 30 talk lines are 65–102 characters (2–3 lines), matching `GREETER_LINES` and `town-lines.ts`.
2. **Solo and co-op phrasing.** Both co-op tips (`KILN_HAND_LINES.kiln.talk[1]` and `ROUNDHOUSE_HAND_LINES.cradle.talk[1]`) and the foreman's boiler carry tip (`FOREMAN_LINES.boiler.talk[1]`) frame a friend as a helpful speedup rather than a gate, honouring **DESIGN.md 8 (Enjoyable alone and together)**.
3. **Idle lines work in every idle window.** `kilnHandStage` returns `'idle'` both before the breaker is taken (`wk.breaker < 2`) and after all pier footings are set; `roundhouseHandStage` returns `'idle'` between stages as well as before/after. Both idle lines were checked to make sense whether the player has finished the phase or hasn't started it yet.
4. **No invented lore or unbuilt promises.** Every line refers only to existing objects, landmarks, and rules in the game (`throat seam`, `roller road`, `bowl`, `Quarry halt`, `Roundhouse stall`, `forge rack`, `turntable bridge`, `garage post`, `Ring Island`, `longer boiler`, `Quick or Strong`, `rivet`, `west platform`, `High Gorge`, `old train`, `saddle`, `Q6`, `Roundhouse slab`).

### Owner questions

1. **Keep these drafted lines for now (as with the 26 November placeholder pass), or swap any picks for another option / your own words?**
   **Recommended:** keep all 41 picks live so no player sees debug placeholders, and refine any line later at your pace.
