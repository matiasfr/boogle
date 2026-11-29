# 8. Multiplayer and persistence

## 8.1 Topology

The default URL opens round 4 in the shared `boogle` room, with co-op enabled, a **boogle** pause title and a bare invite link. A `?room=` in the address overrides it, including old `?room=proto-place-coop` invites. `?classic=1` opens the old island in `beach` (or the explicit room), retaining its saved world; classic invites keep `classic=1`. Headless tools retain the `beach` fallback. A retired `?proto=place` link opens the live game (M13e), and other `?proto=` links retain their own mode. No progress is migrated into `boogle`: the old room's save is simply unused there, not deleted. Installed-app recall still reopens the former room-only default in `boogle`. See [place.md](place.md) for entry flags, per-room progress and installed-app reopening.

A deployed room admits pages built for its server revision and world. Friends can keep playing through a Pages-first rollout while the old room is live. During the handover they see a short notice and return automatically once the site and host agree. A same-world update keeps the save. A world bump shows the new-island notice and starts a fresh visit.

Our server hosts every room ([src/net/ws-room.ts](../../src/net/ws-room.ts), [src/net/README.md](../../src/net/README.md),
[server/README.md](../../server/README.md)). Each tab opens one WebSocket to it at `/room/<world room>`, where the
world room is `rail-v44-<room>` for the production railway or `v44-<room>` for ordinary rooms (the world namespace,
[src/world/namespace.ts](../../src/world/namespace.ts); the `?room=` URL and the pause title show the plain name).
The server owns the shared rules and clock, relays presence (latest
wins per player, 20 ms apart) and messages, and saves the world to its own disk. Ids in messages are each tab's stable
`selfId`. Heartbeats every second; a tab silent for 20 s (120 s when hidden) is closed, and announced as left
1.5 s later unless it is back.
Messages are capped at 16,000 characters. The game reads the server from `VITE_BOOGLE_SERVER` (set by the Pages
deploy); `npm run dev` runs its own in-process server. When the server can't be reached the tab says "connecting",
plays alone, and keeps reconnecting (250 ms to 3 s apart); there is no peer-to-peer fallback.

A room holds at most 8 players (`MAX_PLAYERS`; the server isn't one). A ninth is turned away (`room_full`): they play
solo, the HUD says "island full · waiting for a spot", and the retry gets them in once someone leaves. A player back
within the 1.5 s grace always gets in. A room loads (from its save) on its first join and keeps ticking while it is
empty; 10 minutes after the last player left it is saved and unloaded. Measured with 8 pages at 20 Hz presence: the
server uses about 8% of one core and delivers every update.

## 8.2 No special tab

Every tab is a client. The server owns seats, The Boogler's decisions and reactions, the roster, rail tuning and
the railway. No tab is elected; hiding or closing the first tab transfers no shared authority. A restarting server
says goodbye, saves and closes every socket; tabs reconnect and follow its restored state. Non-durable actions
can roll back to the latest safe checkpoint (normally up to 2 s old). A queued command is never acceptance.

Seats are transient Server rows. Sit and stand predict locally on the press; the replicated seat row
corrects a contested sit to the nearest free alternate, or steps the loser off when every offered chair is taken.
A rate refusal holds the prediction and retries once a second. Riders keep their seat through their own reconnect,
a server restart, and another player's tab hiding or leaving. Rows are freed after the
departing player's 1.5 s grace and cleared on room pause; reconnect/restart reclaims include alternate chairs.
The body and `placeSeatPose` stay Owner. A server row keeps a friend drawn seated when presence goes quiet; a fresh
Owner seated pose can bridge a predicted re-sit only while no competing claim holds the chair. Standing clears the
Owner pose at once, and clearing the row ends the confirmed seated pose.
The seated draw runs after the feel spring, so anchored riders keep the seat's position and lean in both dev and production.

Effective prototype pages keep Local unarbitrated seats and a Boogler per tab. The retired `?proto=place` alias
still opens the production game with Server authority. Prototypes do not gain a production command session
for those features. An offline tab without a session also uses Local behavior; an established production session
retains its reconnect and seat-reclaim behavior.

## 8.3 Sync kind per feature

| Feature                                                           | Kind                                                  | Channel / API                                                                                    |
| ----------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Your avatar's position, yaw and pose                              | Owner                                                 | presence `p`, `r`, `s`                                                                           |
| Your player id (pid)                                              | Local identity, bound by the server                    | `pid` in the `/room` URL and presence; commands use the socket's authenticated identity           |
| Who each pid is (name, colour)                                    | Server                                                | durable `who.set`; replicated `player` rows and checkpoint state `roster`                         |
| Beach ball                                                        | Owner (epoch rule)                                    | presence `b`                                                                                     |
| Your held-item pose                                                | Owner                                                 | presence `hd`                                                                                    |
| Flops, knockdowns                                                 | Owner                                                 | presence `fl`, `kd`                                                                              |
| Your build id                                                     | Owner                                                 | presence `bv`                                                                                    |
| How you treat the Boogler                                         | Owner                                                 | presence `bg`                                                                                    |
| The Boogler's movement and mode                                   | Server                                                | replicated `booglerLeg`; continuous pose from the leg and room clock; saved position/facing        |
| The Boogler's present and puff reactions                          | Server with immediate Local prediction                | `boogler.gift`, `boogler.puff`; accepted `boogler.react` events excluding the actor                  |
| Seat occupancy                                                   | Server with immediate Local prediction                | transient `seat` rows; `seat.sit`, `seat.stand`; Owner `placeSeatPose` draws the rider               |
| Rail tuning                                                      | Server                                                | `tune.set`, durable `tune.commit`; replicated `tuneValue` and `tuneRev` rows                         |
| The railway (trees, rocks, log piles, carries, stations, line two) | Server, your own actions predicted                   | replication packets; `r:edit` actions (docs/plans/replication.md, R1a/R1b)                        |
| Mushrooms                                                         | Local, from a one-off message                         | message `mush` (6.4)                                                                             |
| Sky, sails, lighthouse beam                                       | Local presentation using the shared clock             | function of `world.tick`                                                                         |
| Honk, ping                                                        | Messages (not state)                                  | `room.send` `{ t: 'honk' }`, `{ t: 'ping' }`                                                     |
| The guest's pose                                                  | Owner                                                 | presence `mr`                                                                                    |
| What you hold                                                     | Local                                                 | none                                                                                             |
| The Boogler's memory of you                                       | Local                                                 | localStorage                                                                                     |
| Critters, splashes, impact juice, blob shadows, pause view, guide | Local                                                 | none                                                                                             |

Presence goes out every 50 ms (20 Hz, `SEND_MS`); remote poses are drawn 120 ms behind (`INTERP_MS`).

Remote riders use the existing Owner `riding` platform ID and local pose. A rider seated on one of a deck's stools
sends it too, at chair height (owner, 9 November: seated riders count as aboard). While that advertisement is fresh and
the platform exists here, the avatar follows our drawn deck regardless of the world-space gap between train
copies. Leaving, an unknown platform, or a riding sample older than 1 second blends back to world presence.
New boarding blends current world presence onto the deck over 0.2 seconds, so a completed approach does not
replay an obsolete avatar offset. Later attachment changes ease from the last displayed pose, including switching platforms. This is
Local presentation only: collision proxies retain their prior distance guard, and wire fields, authority,
server authority and Place train reconciliation are unchanged. Serves DESIGN.md 4, Cooperation is automatic, not negotiated.

## 8.4 Server commands, replicas and checkpoints

[src/world/README.md](../../src/world/README.md), [src/world/rules/README.md](../../src/world/rules/README.md).

The server advances the room clock at 60 steps per second and registered rules at 10 ticks per second. Clients send authenticated `r:*` commands. The server validates and applies them in order, then publishes complete component packets, receipts and accepted events. Clients estimate time from server-only `w:c`, render complete mirrors and may predict declared actions; no classic edit replay or cross-client hash consensus remains. A queued command is not acceptance, and a client predicting nothing remains conformant.

Saved Server states register JSON serialization, strict load and deterministic hash handlers. Recovery verifies the envelope checksum, exact registered state keys, every load and the loaded state hash before readiness. A failed-load fallback or fatal rule/command result must never replace the last good checkpoint. Clients never persist room state. Checkpoints normally run every two seconds and on close; durable roster and tune commits wait for storage, while non-durable actions may roll back within that checkpoint window.

The checkpoint envelope is capped at 128,000 UTF-8 bytes. Shape/catalog/wire breaks reset WORLD_NS with a dated history entry, without migrations. Seats and reaction events are transient; The Boogler saves only his position/facing. Effective prototypes retain Local seats and a per-tab Boogler. The room and rules READMEs own the exact current registration, clock and persistence contracts.

## 8.5 What persists and where

The production T1 request pipeline keeps up to eight material requests outstanding. If a durable write blocks
admission, later tokens within that same session window receive `busy` and retry their original identities in
order. This backpressure does not require a snapshot or spend carried logs; only accepted application changes
balances. Tokens outside the window and invalid sessions still require reconciliation.

| What                                          | Where                                                                          | Key or route                                                  | Scope                       |
| --------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------- | --------------------------- |
| World snapshot (every state in `RULES`, tick) | The server's disk, every 2 s if changed, every 30 s and on shutdown regardless | `DATA_DIR/v02-<room>.json` (`GET /rooms/v02-<room>/snapshot`) | per room                    |
| Name, colour                                  | localStorage                                                                   | `boogle.name`, `boogle.color`                                 | global                      |
| Player id (pid)                               | localStorage                                                                   | `boogle.pid` (10 random `[a-z0-9]`)                           | global, per browser         |
| The browser's key behind the pid              | localStorage                                                                   | `boogle.key` (24 random `[a-z0-9]`, never shown or relayed)   | global, per browser         |
| The Boogler's memory of you                   | localStorage                                                                   | `boogle.boogler`                                              | global, not per room        |
| Guest engine, the pieces cut from the ROM     | IndexedDB                                                                      | `boogle-decomp` / `files`: `guest-engine`, `guest-rom`        | per browser, never uploaded |
| Update reload guard                           | sessionStorage                                                                 | `boogle-update-reloaded-for`                                  | per tab session             |

Saves from before 0.1 (`boogle.world.<room>`, the server's `<room>`) are never loaded: the namespace bump of
2026-10-31 started every room's world fresh, and each tab deletes its old local key on connect. Not persisted: the ball, the Boogler's position.

The server ([server/README.md](../../server/README.md)) is one Node service: the rooms (`/room/:id`), their saves,
`/report` and `/reports`, and `/healthz`. It runs on Fly (`boogle-server`); the game is served from boogle.club.

## 8.6 Who you are (player id)

[src/player/identity.ts](../../src/player/identity.ts), [src/features/identity.ts](../../src/features/identity.ts).
No sign-up. Each browser gets a random player id (pid) on its first visit, kept in `boogle.pid`, plus the name and
colour you pick on your first visit's card (and change on the pause view's Room page). A reload, a new room or a new day is the same player; clearing site data, another browser
or another device is a new one (old plaque lines stay under the old name). The tab sends its pid when it connects
(`/room/:id?self=&pid=&key=`); the server binds it to that socket and stamps it on each of the tab's edits, ignoring
any pid an edit claims, and refuses a pid that is in the room under another browser's key (`taken`), so copying a pid
from presence doesn't let anyone play as someone who is there. The session id `p` is unchanged. The roster (`who.set`, sent on Jump in and after a rename)
remembers each pid's name and colour, so credit can name players who have gone home; it holds 256 players per room.
One player is in a room once: a second tab of the same browser (or a reload's new session) takes over at once, and
the older tab stops, leaves the room for the others with no grace period, and shows "You're playing in another tab"
with Play here, which reloads it and takes the player back. That tab is not reloaded by a deploy while it shows
the card, and a session the server replaced is turned away if its socket comes back. Not yet: transfer codes, accounts and "forget me" (docs/plans/0.1-groundwork.md, "Identity: now and later").

## 8.7 Known gaps

- **Only helper huts work while a room is unloaded.** A loaded room ticks with nobody in it; one unloaded (10 minutes
  after its last player left) doesn't. `world.epochMs` (the wall time of tick 0) is read by the helper bank alone: the
  server submits `bank.wake` when it loads a save, for the time it was unloaded (6.19). The day
  count ticks.
- The ball's lag for non-owners is reported (`rttMs`, the round trip to the server; 6.15).
- The sim is not in a Web Worker (tech plan C4 decided: no worker). Hidden tabs keep
  ticking through a worker heartbeat ([src/world/background.ts](../../src/world/background.ts)). Visible frames and
  that heartbeat share one real elapsed-time clock, catching up at most 5 s in small slices. Physics keeps its
  separate frame clamp; a slow draw must not stretch world snapshot retries or count time twice on a tab switch.
- Mixed builds: presence guards for `fl` and `kd` stay until every tab runs b0a3a7b or later (comments in `feel.ts`,
  `knockdown.ts`).
- Trust: the server's validation checks ranges, rates and state, but not the player's reach (PLAN's "Key decision" mentions
  reach). Fine among friends, per PLAN.

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.
