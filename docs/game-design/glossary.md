# 11. Glossary

| Term | Meaning |
|---|---|
| Adapter | The client side of a system, connecting its input or presentation to its rules or replicated state. |
| Cell | One 1.25 m square of the world grid, `(i, j)` at x = i × 1.25 − 255, z = 255 − j × 1.25. |
| Edit | Historically, a replayed lockstep op. The live railway submits authenticated commands such as `r:edit` and receives receipts and replicas. |
| Epoch | The ball ownership counter; the highest claim wins. |
| Host | The server that runs the room clock and shared rules, accepts commands, publishes replicas and saves checkpoints. |
| Host field | Historical term for state published in the lead tab's presence. |
| Lead | Historical term for a tab the server picked to publish Host fields. Lead election retired at v44. |
| Key item | A catalog item the Boogler refuses (ball). |
| Local / Owner / Host / Lockstep | Local and Owner are current sync kinds. Host and Lockstep were earlier kinds. Server is the current kind for shared authoritative outcomes (DESIGN.md). |
| Perch | A spot that always gets its item back (the frisbee on the lighthouse deck). |
| POI | Point of interest: a folder in `src/pois/` with a site and content. |
| Presence | Each player's small JSON state, sent 20 times a second, latest wins. |
| Room transport | `src/net/ws-room.ts`: joins a server-hosted room over WebSocket; reconnects after disconnection. Game presence and peer lifecycle live in `src/netplay/net.ts`. |
| Rules module | A module for world rules or saved state in `src/world/rules/`. |
| Snapshot | The serialized server world at a tick, with its registered saved states. Joiners receive replicas. |
| Stamp | A terrain shape a POI applies to the ground. |
| Tick | 100 ms of lockstep time. |
| Wary | The Boogler's state after 3 unforgiven launches: he runs from you. |

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.
