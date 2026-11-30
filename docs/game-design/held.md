# 6.6 What you hold

- **What and how it plays.** One thing in your hands, or nothing; it is drawn in your hand and everyone sees it. New
  visits start empty-handed: what you hold isn't saved. Picking something up replaces what you hold. A displaced seed bag disappears. The ball and disc use their own release paths. The ball is in your
  hand while you own it and leaves when ownership does. Using what you hold: a bag of seeds sprouts mushrooms, anything
  else winds up a throw. Winding up a throw, you pick up nothing: an item already on its way goes back on the ground.
  In the live room the held ball can be thrown. Seeds use Sprout.
- **Controls.** E / pad X picks up; use (click / pad RT); Toss on touch. No keys or buttons to change what you hold: no
  1-5, LB or RB (the owner cut the hotbar, 2 November: [decisions.md](../decisions.md)).
- **Sync kind.** Local for what you hold; Owner for what others see (presence `hd`, a catalog index or −1). Ball and disc use their own Owner state. The classic `gift.take` and `gift.toss` operations are retired.
- **On screen.** No slots. The held thing's name and what its button does fade in for 2.4 s when it changes, at the
  bottom centre; on touch, name only, at the top (top right in portrait). Toss appears only when the main button would
  do something other than throw.
- **Files.** [src/player/inventory.ts](../../src/player/inventory.ts), [src/player/hands.ts](../../src/player/hands.ts), [src/features/held.ts](../../src/features/held.ts),
  [src/player/item-models.ts](../../src/player/item-models.ts), [src/player/item-icons.ts](../../src/player/item-icons.ts) (The Boogler's gift answer), [src/features/prompt.ts](../../src/features/prompt.ts),
  [src/sim/interact-pick.ts](../../src/sim/interact-pick.ts).
- **Feedback.** Something new in your hand ticks (one soft tone) and the tag bounces; a note ("Can't grow here") goes to
  the shared notification lane where the tag is; the prompt pops in, squashes on a press and shakes on a refusal:
  [hud.md](hud.md).
- **The interact pick.** Every provider (such as the ball, seed stall and Boogler) lists targets in reach each frame;
  something that would act beats something blocked, then the nearest wins with a nudge toward where you look.
- **Known issues and limits.** The queued classic gift toss and its lost-item limit are historical. Every item is listed in 7.1.

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.
