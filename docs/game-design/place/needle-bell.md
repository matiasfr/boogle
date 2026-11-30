# Place ? Needle Bell hook climb

[Place overview](../place.md)

### Production Needle Bell hook climb (8 November 2026)

The five leaning drums show the gorge's sandstone beds, with shallow bevels between courses and paler sunlit edges toward the summit. The shore hop boulder shares their stone.

The production bot now marks `hook taken` after the demo lands on t0, requires the six remaining upward pulls and a dry `needle bell summit` landing, then takes the glider and flies to the forge on that first climb (15 November, fly first). The descending rings remain available. Each pull uses the registered action and requires a clear path and landing; climb and descent spend no air jump.

**Falling and returning:** the gorge has an existing exit. From its low floor, follow the low quarry footbridge and graded quarry path up the east bank. Round the north side of Q3's frame and the parked track layer, then use a normal jump over the raised timber track edge at s=112 and walk back to s=84. A summit fall can land on the upper bank and join this route directly. Both drop returns have passed without relocation recovery; no new stair, ramp, ladder or other exit geometry was added. Surface swimming is allowed in the bot's return mode, while the successful t3 route needed walking and a ground jump. The p2 ring is outside its 24 m range at the observed drop landings (about 62 m from t3's floor landing, 44 m from the summit's bank landing).

Recent railway reloads now validate the remembered standing surface after its scenery mounts, including slabs.
The hook implementation is unchanged. The placement is hidden behind the loading screen
([first-run](../first-run.md), "Returning visit"); the hook reload fixture checks the return to t2 and the downward pull to t1.

Only the finder gets a demonstration: 0.3 s after dismissing the hook card, standing on p2 with a clear body path automatically pulls them to t0. A friend online gets the hook card with no demo (or, if they were away, the shared-ability flourish) and chooses their own pulls. The demo never runs from a late join or a reconstructed unlock.

A friend's nullable `railwayHook` presence names a known ring, with every other value treated as off. The Local view draws a cable from their interpolated avatar's right hand and poses that arm toward the ring. Missing presence winds the cable back; leaving removes the mesh, and a railway rebuild clears the view. The existing position presence remains the only body travel state.

The room's existing hook fact grants everyone a zip-line pull to the ring nearest the middle of the view: 24 m range, 25° cone, 16 m/s cruise with 60 m/s² acceleration and 70 m/s² braking. Picking uses chest ray clearance, both body-sphere sweeps and 20%/150 ms hysteresis. Jump, Back or a second press lets go with horizontal speed capped at 9.5 m/s and upward speed at 3 m/s; cancelling never refills the air jump. A pull skips the second-jump step. Reveal input holding blocks new pulls but lets a current pull finish. Ownership survives disconnect/resync and clears only after two ready seconds without the shared fact.

The press immediately starts its sound, 70 ms reaching cable and arm pose; arrival/let-go sounds and winds the cable back over 110 ms. A denied press gives a quiet pop, 1.5 m cable flick and 200 ms blink on nearby rings without moving the body. The picked ring keeps its F/RB glyph whenever available, including after three pulls. Interact (E/X/the main touch button, labelled Hook) also fires it through the ordinary target picker; the dedicated F/RB/touch Hook remains available. Targeting and cosmetics are Local; the pull is Owner physics carried by ordinary position presence, with an additive nullable `railwayHook` pad id. No new shared operation or state is added.

The production railway shows eight rings from the start: p2, t0–t5 and the summit. Rings are brass before ownership, teal when owned or in range, and bright when picked or pulling. Six 0.9 m floating stone slabs have teal undersides; the 0.4 m wooden summit deck is at 102.4 m. Positions and ring placement read Place's `tech-layout.ts` directly. Thin 1.5 m collider tiles preserve the camera's view beneath the next slab. The summit deck is the exception, one solid box: nothing stands above it, and with tiles a camera pitched up at the last ring came to rest under the deck, showing its underside behind the glider's prompt (15 November). The existing p2 slab is reused. The t0 secret box, t3 side slab and all other Place rings stay out of production. The summit ring and its post retain Place's off-deck east-edge placement for the orchestrator's review.
