# Boogle: game design document (as built)

_It describes what exists on `main` today, not what is planned, and is kept current by the rule in
[AGENTS.md](../AGENTS.md) (player-facing changes update their file in [game-design/](game-design/) in the same commit). Every number is read from the code or the docs it links. Where the code does not say,
the doc says "unclear from code". Current design lives in [DESIGN.md](../DESIGN.md) and the
[decision log](decisions.md); prototype work is in [find-the-fun.md](archive/plans/find-the-fun.md), engineering work
in [tech-plan.md](tech-plan.md). Undecided ideas live in [proposals/](proposals/README.md) and are only linked as "related ideas"._

This page is the index: sections 1 and 2 are here, everything else has one file per section or system, so changes to
different systems don't touch the same file. A new system adds its file and one line below.

---

## 1. Overview

Boogle is a drop-in co-op browser game about building a railway across Threefold Reach. The bare address opens the
live railway in the shared room `boogle` ([Multiplayer](game-design/multiplayer.md)). You [fall](game-design/first-run.md)
into Camp, chop and haul logs to open the path to Home, then build track, earn tools and abilities, and get trains
running through the Quarry to Far Head ([first line](game-design/place/line-1.md), [second line](game-design/place/line-2.md)).
From [Split-rock Works](game-design/place/works.md) the route crosses to Ring Island and closes the rail ring. It climbs
[High Gorge](game-design/place/high-gorge.md), reaches [Bell Rock](game-design/place/bell-rock.md) and opens the bay
shortcut to Home's West landing. Next come [Canopy Town](game-design/place/canopy.md), the sea cave, Saltpan and
[Port Quay, then the White Wall line](game-design/place/port-quay.md). Take the lantern at Lantern Notch, build the
causeway and ring in at the Original Island after a train arrives to see the thanks card
([the ending](game-design/place/canopy.md)). The nine areas take about two hours in the
[route model](reports/route-minutes.md) for one to three players. Live play time is unclear from code.

Friends share the track, works, trains, town progress, wallet and abilities. Secret finds and what you wear are
personal ([multiplayer](game-design/multiplayer.md), [finds](game-design/place/finds.md)).
[Towns](game-design/trade.md) receive freight by train and use the shared wallet to buy buildings.
[Town garages](game-design/place/garage.md) spend shared steel from Home's bay and Ring Island's cast stock on train upgrades and the Line 2 work train. Home fits the cave boiler.
[Railway gifts](game-design/place/line-1.md) are materials you donate at stations for trains to take to the works.

[The Original Island](game-design/island.md) sits at the world's origin and is the last stop of the railway. Its
beach court has a shared ball. [The Boogler](game-design/boogler.md) wanders the island, talks with you and
launches you if you ride him. The island has no separate `?classic=1` entry. The old `?proto=place` link opens the
live railway. The [long crossing](game-design/crossing.md) still has its own prototype selector.

Browser [controls](game-design/controls.md) include keyboard and mouse, a touch stick and buttons, and a
standard-mapped gamepad. At **https://boogle.club/**, `?room=<name>` picks a room. The WebSocket server hosts each
room with a default cap of eight players. It runs the shared rules, accepts commands, publishes replicas and relays
player poses. It saves checkpoints to disk per room under world version `v100`, and an empty railway pauses
([multiplayer and persistence](game-design/multiplayer.md)).

## 2. Pillars

The principles are in [DESIGN.md](../DESIGN.md); read it there. In one line each:

| #   | Principle                                | What it means in practice today                                                                       |
| --- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 2   | Physics toys are optional fun            | The beach ball and mushroom bounces are there to play with along the way.                              |
| 3   | Side activities are never required       | Ball play and secret cosmetic finds never gate the railway.                                           |
| 6   | Communal world, personal things         | The room shares track, abilities and its wallet. Secret finds and outfits belong to each player.       |
| 7   | Telegraph everything                     | Station boards show the current work and its bill. A pennant marks the works.                         |
| 8   | Enjoyable alone and together             | You can build the route alone. Friends land near the work and can help with the same bills.            |
| 9   | Leave something for the next visitor     | Server checkpoints keep the room's builds, accounts and delivered materials between visits.           |
| 10  | Slapstick over precision                 | You can flop, bounce off mushrooms and get launched by The Boogler.                                   |

Technical principles (sync kinds, determinism, commands and replicas, clear authority, server hosts every room,
understandable at a glance, small and readable, code first, images by approval) are in the same file, and
[section 8](game-design/multiplayer.md) maps features to their sync kinds.

## 3. [The island](game-design/island.md)

## 4. [Player](game-design/player.md)

## 5. [Controls](game-design/controls.md)

## 6. Systems

Sync kinds are defined in [DESIGN.md](../DESIGN.md), "Pick how each feature shares state". "Tick" means a lockstep
tick of 100 ms (10 per second).

- [6.1 Beach ball](game-design/ball.md)
- [Dev-only Sickle Isles review rides](game-design/sickle-greybox.md)
- [6.4 Mushrooms and the seed stand](game-design/mushrooms.md)
- [6.5 Gifts](game-design/gifts.md)
- [6.6 What you hold](game-design/held.md)
- [6.7 Throwing and flight](game-design/throwing.md)
- [6.8 The Boogler](game-design/boogler.md)
- [6.9 Social: honk and ping](game-design/social.md)
- [6.10 Critters](game-design/critters.md)
- [6.11 Sky and time of day](game-design/day-night.md)
- [6.12 Caves](game-design/caves.md)
- [6.13 Pause view and controls guide](game-design/pause.md)
- [6.14 Arrival](game-design/first-run.md)
- [6.15 Telemetry and updates](game-design/telemetry-and-updates.md)
- [6.16 Talking to NPCs](game-design/npcs.md)
- [6.17 The dino and the guest](game-design/dino-and-guest.md)
- [6.18 Graphics and devices](game-design/graphics.md)
- [6.19 Haul: piles, the stack, sources and work sites](game-design/haul.md)
- [6.20 Prototype: soapbox (`?proto=soapbox`)](game-design/soapbox.md)
- [6.21 Prototype: mini-game toys (`?proto=minis`)](game-design/minis.md)
- 6.22 Prototype: departures board (archived, tag `archive/board`)
- 6.23 Prototype: the groove (archived, tag `archive/groove`)
- [6.24 Identity: name and colour](game-design/identity.md)
- [6.25 HUD feedback: sounds, motion, notices](game-design/hud.md)
- [6.26 Prototype: the long crossing (`?proto=crossing`)](game-design/crossing.md)
- [6.26b Water](game-design/water.md)
- [6.27 Retired prototype: the line feeds the town (`?proto=net`)](game-design/net.md)
- [6.28 Retired prototype: a real place](game-design/place.md)
- [6.29 Prototype: procedural sky (`?proto=sky`)](game-design/sky-proto.md)
- [6.30 Dev menu (`?dev=1`)](game-design/dev-menu.md)

## 7. Content inventory

- [7.1 Items (gift catalog)](game-design/items.md)
- [7.2 The Boogler's lore and chapters](game-design/boogler-lore.md)
- [7.3 POIs](game-design/pois.md)

## 8. [Multiplayer and persistence](game-design/multiplayer.md)

## 9. [Tech and tooling](game-design/tech.md)

- [Asset and animation stage](game-design/asset-stage.md)

## 10. [Status](game-design/status.md)

## 11. [Glossary](game-design/glossary.md)

## 12. [Doc and code mismatches found while writing this](game-design/mismatches.md)

- [Trade: freight, plots, riders, the strongbox and the waiting sack](game-design/trade.md)
