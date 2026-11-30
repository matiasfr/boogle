# 7.1 Items (gift catalog)

From [src/sim/gift-catalog.ts](../../src/sim/gift-catalog.ts), in catalog order. The index is on the wire in presence
`hd` and the `boogler.gift` command. The classic `gifts` state and `gift.toss` operation are retired. His taste determines
his reaction; presents have no progression score.

| # | Id | Name | Source | Weight (chance) | Boogler taste |
|---|---|---|---|---|---|
| 0 | seeds | bag of mushroom seeds (catalog name: mushroom seed) | stand | | like |
| 1 | frisbee | frisbee | Boathouse disc rack | | like |
| 2 | ball | beach ball | ball (key: refused) | | meh |

Every item has a line he says when you hand it over (or why he refuses it).

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.
