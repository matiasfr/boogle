# Place ? Production line 1

[Place overview](../place.md)

## Production line 1 continuation (5 November 2026, slice 3 branch)

**First five minutes.** The Camp resident holds out the axe and approaches the visitor nearest the parked machine, staying on the strip between the flatbed and the frame. Friends see the offered axe fade from his hand when someone takes it.
His bubble asks for logs for the first frame. While the arrival crane offers its highlighted skip, the resident keeps holding out the axe. **Take axe** becomes available when Interact can take it on one press. The room receives the starter multi-axe through the existing
31-tick rule window; acceptance immediately starts the recipient's reveal, with the axe visible in the resident's
outstretched hand for the anticipation beat before rising to the player. Its gathering glints start at that hand;
partners keep their existing flourish. The offer is available inside the existing server wake reach. The engine stays cold until Station 1's
last log is accepted. Its existing 3.1-second fire, lamps and whistle reward funding the first frame, with a larger,
slower body rock and upward kick readable from the frame (suppressed for reduced motion), while the frame feeds the
machine. The two station hands walk and climb aboard over 2.6 seconds, easing their facing into the seated heading
during the final climb and respecting player-occupied chairs. Station bills, tool yields, carry limits and player
movement are unchanged.

Unread speech bubbles mark Sleeves' remaining lines in the current stage and the camp's unclaimed axe. Town
residents get the same cue inside their room for a first meeting or a new town-progress line. Cues are Local,
hidden during conversation; the camp cue remains available after declining or a refused handoff. Existing town
conversation memory is reused. Sleeves also has an axe-owned/engine-cold stage pointing at the first frame.

**Unread/Talk swap (owner, 15 November; clarified 16 November).** Each NPC has one bubble element at the
existing Talk anchor (1.5 m above its feet). It shows `…` while unread and out of reach; when selected by
Interact, that same element immediately switches to the actual keyboard, pad or touch Talk markup. Leaving
reach restores the dots while unread. There is no separate high unread bubble. Both states share the paper
chip, arrow and fixed CSS size scale, projected after the camera update; the Talk anchor itself is unchanged.
The bubble hides behind the camera or outside the viewport, and unread dots keep their 24 m camera range.
Sleeves, the camp resident and all five room residents share this rule. The Boogler's separate marker/nameplate
and spoken barks keep their existing behavior.

Saved `Rail.awake` still grants the tool; Station 1's saved `Job.start` determines engine ignition. No saved
shape, namespace, bill or command changes, and no migration: old awake saves keep their axe and progress;
funded saves restore the engine silently. The retained wire name `rail.wake` now comes from the camp interaction.
All new opening copy and the removed “Wake it up” prompt are drafts for the owner, listed in
[first-five-minutes](../../archive/plans/first-five-minutes.md). The Boogler's copy is untouched.
Serves DESIGN.md 7 (Telegraph everything) and 11 (Show, don't tell).

**Current branch, unshipped:** the integrated slice-2 base is `f0be49a3`. The [slice-3 plan](../../research/slice3-plan-2.md) now continues the same accepted material authority through T1's 24 logs, T2's 32 logs + 8 stone, and T3's 40 logs + one unique great beam. Stations accept only their own outstanding bill in order; a funded station pins its feed and departure/lay schedule. Local swings, flights, piles, stock displays and the one machine display accepted state. Rejoining reconstructs that state without replaying historical sounds or rewards. This entry supersedes the T1-only scope above for this branch; the earlier records remain historical evidence.

**Materials and recovery:** each material has its own back capacity. Each of three rocks supplies eight stone, two per accepted hit with either axe. Spent rocks re-form on the same slow `railway.regrowMinutes` control as trees, adding exactly eight counted stone production units per rock; departed players retain their carried units. The three-departed-carrier witness in `test/railway-line-authority.test.ts` exhausts all 24 initial stone into absent players' backs, renews the rocks and finishes T2 with another player. Abandoned logs and stone recover to the nearest open halt yard after 21 minutes with nobody nearby. Rails return to the forge and footings to the Works. **Halt yards:** once a halt's stretch is laid (Camp at T3, the Quarry at Q3, Far Head at Q5), a low timber bay stands beside the foot of its back ramp, open toward the platform, with a log cradle, a rails shelf and a stone bin; it drops in if you are near when it opens and is solid. Each bin offers Pick up when it holds something, you carry none of its kind and have room, otherwise it offers a deposit only for the material carried for that bin. The prompt shows the quantity and material that will leave the back. A wordless timber arm at the workshop corner points toward the forge. The Village recovery rack serves as the always-open yard, with a rails shelf beside it. The bins show each of the first 24 pieces, then strapped bundles of eight with the remainder loose on top. The prompt returns when the transfer lands. A set-down within 4.2 m of an open yard leaves logs, stone and rails there. Ordinary tree renewal remains counted and leaves completed track clear.

**Earned tool and beam:** neither T2 nor T3 grants the proper axe: since the 7 November great beam pass it waits by the forge once the forge is lit (since 17 November on the forge's pedestal, [forge-made rewards](../../plans/forge-made-rewards.md)), and opening it grants the shared tool. Proper hits supply up to five logs and five work, bounded by free carry and source stock. The first proper hit counts an ordinary tree's five extra units once; subsequent mature renewal supplies fifteen. The two authored hardwood reserves are available only to the proper axe. The great tree needs twelve accepted hits of any axe once Station 3 is open, and creates exactly one beam; beam and logs fund T3 in either order. An empty back is required to claim it. Its holder identity, session epoch and revision fence competing takes, drops, departures and stale releases; accepted T3 delivery wins over later recovery. Unsafe or orphaned cargo returns to the same source anchor, never a second beam. Solo carry defaults to 2.2 m/s; a nearby empty-backed helper can bring it to 5 m/s without claiming another item. These speeds, construction pacing and the optional jump's movement values use the tunables interface.

**Chop restoration (5 November iPhone playtest):** production calls the exact floating curve from morning commit
`1b19093f` through `applyFloatingChopPose`, also used by legacy Place and the asset stage. It retains the 120 ms
linear wind-up/contact, 35 ms bite hold, pull-back ending at 300 ms, 240 ms restart and 900 ms visible tail.
The production-only +0.28/-0.5 rad body pitches and full-back body lean are removed; the socket no longer adds
those motions to the axe. Proper-axe refusals use the original recoil. Current production axe geometry, tool
unlock rules, accepted yields and beam behaviour stay unchanged. The same floating summon/vanish sparkle now
also follows production visibility edges, with reduced-motion suppression and no extra sparkle on repeat strokes.
All motion and sparkle are Local; accepted contacts still own harvest sounds, chips and material flights.

**Rewards and the walk:** T1 retains the conductor hat with claims scoped to the current world; T2 adds an independent scarf claim through the same atomic personal-profile lock. Shared tools and path completion are separate from personal cosmetics. T3 finishes the solid line to the existing village stub, derives the lamps and additional locals/commuters once, and leaves the machine at its safe village waiting point. Two solid timber approaches at line positions 14 m and 30 m connect the grass bypass beside the parked machine to the raised track bed; each reaches deck height before crossing the bed’s side, so the walking route needs no jump. The first jump device is optional: reaching it permits shared acquisition without requiring path completion, and walking home requires no jump upgrade. No forge, depot, boiler, hook, glider, pack or trains are promoted. The hook remains a zip-line pull in the later-slice contract.

**World identity and integration (updated 5 November):** the current-build cleanup starts fresh at `WORLD_NS = v10`, with production rooms under `rail-v10`, disjoint from classic `v10-<room>` names. Saves and personal claim keys use the current world; no old-build admission, migration or historical claim-key mapping remains. The isolated `t1v01` development spine remains. The Slice 3 evidence below records its earlier `v09` build and is not proof of this cleanup. Production uses the shared flanged-wheel machine, magazine and rigid trolley/hoist/clamp choreography from “Commit track and stock in whole panels”. Accepted integer panel contacts commit visible track and supporting colliders together and decrement the single twelve-panel allowance, partitioned 3/3/6. The continuous head retains its captured departure integral; the cars initially wait behind the committed frontier, then roll forward after closure. Quiet snapshots reconstruct the accepted cursor and body setback without contact effects. The final village waiting point and timber approaches remain. Fresh broker evidence below covers the integrated panels.

**Proof boundary:** fresh solo/co-op runs on the integrated main build pass T2/T3, the earned axe, unique beam and both path walks; both co-op players ride all three panel stretches and exercise helped beam carrying. The [production acceptance ledger](../../plans/production-core.md) links the inspected T2, T3, helped-beam and walk-home stills, every failure/repair, and measured segment wall times. The panels and village approach are readable; one beam spans both players, though their hands remain down and grip feel is unverified. Static checks pass with 396 unit tests and ten grounded placements without problems; server tests pass 104/104 and queued network assertions pass 196/196. The trusted `world-inputs` run passes classic only; production parity and the listed T1 acceptance gaps remain open. Timing under load does not establish responsiveness, smoothness or feel. Not tested on a device. Stop for the owner's first-path verdict: “Did finishing this line make the walk home feel worth the work?” The Boogler's copy remains untouched. New prompt lines for owner review: “Empty your back first”, “A proper axe first”, “Help carry” and “Let go”.

Village log gifts can also ride Line 2 to the open kiln, Q6, Q7 or the Ring Island steel works. The station board names contributors to the displayed bill and shows how much timber is queued or aboard. At Q6, Q7 and the Ring Island steel works, donated logs fill the log bill on arrival. Players feed ordinary kit and the unlit kiln by hand. At the lit kiln, four gifted logs or four gifted stone can make one early footing. Players carry, haul and set it as usual.

A guest working at Quarry can also send logs from its existing yard to Q7 at the Pier. The shared station boards acknowledge the giver from deposit through delivery.

When Q2 through Q5 need timber, the Camp log bin flies the works pennant. A player can give there or retrieve timber before pickup. The depot cart takes offered logs on its next trip and pours what the frame still needs. Excess rides back to Camp. The station boards name the giver and show how many logs are waiting or aboard.

While promised logs wait for the cart, the back of the Camp rack carries a small board reading “On the way” and the number of logs queued. In portrait the face shrinks and lifts above a friend standing behind the rack. The board clears when the last waiting logs leave the queue. Guests can read it before the passenger platform opens.

Village rail gifts ride the kit train to an open leg frame. The board thanks donors whose rails have a place on the load. Taking those rails back before dispatch releases their Thanks. Once its log bill is full, the lit Home forge casts one rail per pair of gifted logs for the remaining rail seats. The train loads donated rails first. On arrival it feeds only the missing rails and takes spare gifts home to the Village rail bin. Logs waiting for the connecting train at High Gorge count as queued on the board.
