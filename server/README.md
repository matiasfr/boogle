# Boogle server

One small Node 26 service (Express + `ws`): Boogle's game server. It hosts every room and runs its world.

| Endpoint                            | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /rooms/:roomId/snapshot`       | The room's world as the server last saved it, `{ tick, writerId: 'server', data, updatedAt }` (200 JSON), or 404.                                                                                                                                                                                                                                                                                                                                              |
| `GET /rooms/:roomId/host`           | `{ mode: 'server', boot, tick, players, max, noSave }` for a room this server hosts (404 otherwise). `noSave`: loading the saved world failed; the server must not publish or save the fresh fallback as verified state.                                                                                                                                                                                                                                               |
| `/room/:roomId?self=<id>&b=<build>` | WebSocket (subprotocol `boogle.1`) into a hosted room; wire in `src/net/ws-wire.ts`. Refusals: `peer` 4000 (not hosted here), `bad` 4400, `full` 4008; a second socket for the same `self` replaces the first (4009). 20 upgrades/min/IP.                                                                                                                                                                                                                      |
| `POST /report` | Problem reports from players' browsers (`src/features/telemetry.ts`): one `{ room, kind, detail, tick?, build?, ua? }` or an array of up to 10. `kind` is `error`, `desync`, `snapshot` or `connect`. Detail is a string (cut to 500 chars) or a flat object of strings/numbers/booleans (12 keys, strings cut to 200). Other fields are dropped; no IP or headers are kept. Accepts `text/plain` or JSON. 204 stored, 400 invalid, 413 over 8 KB, 429 over `REPORT_RATE_PER_MIN`, 507 when today's file is full. |
| `GET /reports?day=YYYY-MM-DD`       | That UTC day's reports as JSON lines (default today; empty if none). Only exists when `REPORT_TOKEN` is set (404 otherwise) and needs `Authorization: Bearer <REPORT_TOKEN>` (401).                                                                                                                                                                                                                                                                            |
| `POST /playdata`                    | Playtest data from `?proto=` pages (`src/proto/playdata/record.ts`, `server/src/playdata.ts`): `{ s: session, card, n, now, ev: [{ t, k, ...flat primitives }] }`, up to 500 events. Accepts `text/plain` or JSON. `card` is any short id (`[a-z0-9-]`, 40 chars). Control characters in strings are stripped. 204 stored, 400 invalid, 413 over 64 KB, 429 over `PLAY_RATE_PER_MIN` or `PLAY_NEW_SESSIONS_PER_HOUR`, 507 session full. No IP or headers kept. |
| `GET /playdata?limit=N`             | Newest sessions first, `{ id, card, bytes, first, last, meta }` (default 50, at most 200). Same token rule as `GET /reports`. Read with `npm run playtest`.                                                                                                                                                                                                                                                                                                    |
| `GET /playdata/:session`            | One session as JSON lines, a line per batch. Same token rule.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `POST /device/runs` | Registers a device run (`server/src/device.ts`, docs/plans/remote-device-tests.md step 3): Bearer `REPORT_TOKEN` (404 without one), JSON `{ id: "dv-" + 26 of [a-z0-9], suite, label }`. 201 made, 200 known, 400 invalid, 401 token, 429 over 120 a minute (the token routes' bucket), 507 a cap. `npm run device -- new` sends it; only a registered run takes stills. |
| `POST /device/runs/:id/still/:scene` | One still of a device run; the run id is the credential. Raw `image/jpeg` body checked only for the JPEG start and end markers, never decoded. Only for a run `POST /device/runs` made: a self-minted `?device=new` run's stills are 404 (deferred: a flood of them would fill the caps for 30 days). 204 stored (a scene sent again replaces its still), 400 bad id, scene (`[a-z0-9-]`, 24) or body, 404 an unknown run, one past its 7 days, or no `REPORT_TOKEN`, 408 a body slower than 30 s, 413 a declared length over 400 kB (before a byte is read) or a body that passes it while it streams (the connection is closed), 429 over `DEVICE_RATE_PER_MIN`, 507 the thirteenth still or a cap. |
| `GET /device/runs/:id/stills` | `{ suite, label, self, made, expires, stills: [{ scene, bytes, at }] }`. Bearer `REPORT_TOKEN`. |
| `GET /device/runs/:id/still/:scene` | One still's bytes as `application/octet-stream`, `no-store`, `nosniff`. Bearer `REPORT_TOKEN`. `npm run device -- pull` saves them as `<scene>.jpg`. |
| `POST /jump` | A playtest jump-in (`server/src/jump.ts`, docs/plans/playtest-jump-in.md): `{ stage, ns }` (`text/plain` or JSON, 1 KB) makes a fresh private room seeded at that stage (`src/world/railway-jump.ts`; `start` is an unseeded one) and answers `{ room, stage }` with the room's plain name, e.g. `hook-earned-k3x9qa`. The server names the room; a body with any other field gets 400, an unknown stage 400, `ns` not this server's `RAILWAY_PLAY_NS` 409 `{ error: 'world changed', ns }`, over `JUMP_RATE_PER_MIN`, `JUMP_MAX_PER_DAY` or `JUMP_MAX_PER_ADDRESS_DAY` 429, a stage with no prebuilt seed under `JUMP_BUILD=prebuilt` 503, past `JUMP_MAX_ROOMS` 507. The seed is written as the room's first save, never over one: a loaded room, one with a save, or a name that isn't a jump room's (such as `boogle`) is refused. `GET /rooms/:roomId/host` then carries `seed: { stage, at }`. |
| `GET /healthz`                      | `ok`                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

**Hosting rooms** (`SERVER_ROOMS`, `src/host/`; current contracts: `src/world/README.md`, `src/net/README.md`). Production hosts every room (`SERVER_ROOMS=*` in `fly.toml`); `npm run dev` runs the same service in-process (`vite.config.ts`, saves in `.boogle-data/`). The server runs shared rules and the room clock, accepts authenticated railway commands and publishes complete replicas. It checkpoints saved Server state every `SERVER_SAVE_MS` when needed and on shutdown as `writerId: 'server'`; empty railway rooms pause. Tabs join over `/room/:id`, with no client election. The server relays Owner presence and validated cosmetic messages; railway commands use `r:*`, and `w:c` is the server-only clock. Legacy client `w:*` messages never enter simulation. The `pid` and `key` in the upgrade URL bind the player to the socket; a newer session with the same pid and key closes the older with 4010, and another key while that pid is in the room is refused with 4011. `SIGTERM` says `bye`, saves and closes sockets with 1012.

Snapshots are one JSON file per room in `DATA_DIR`, written atomically (temp file + rename). Reports are appended, one JSON line each with a server timestamp `at`, to `DATA_DIR/reports/YYYY-MM-DD.jsonl`; the first report of each UTC day deletes files older than 30 days. A jump room's stage is a sidecar, `DATA_DIR/jumps/<roomId>.json` (`{ stage, at, build }`), outside the world; the image prebuilds the offered seeds into `server/seeds/` (`server/src/seeds/prebuild.ts`, a `RUN` line in the Dockerfile). Playtest data is one JSON-lines file per session in `DATA_DIR/playdata/`; past the caps below the sessions written to longest ago are deleted, sessions that look played (a name, over a minute, not an automated browser) only after all the others. Device stills live in `DATA_DIR/device/<sha256 of the run id>/` (`run.json` and `<slot>.jpg`: neither the id nor a scene name is ever a path); past a cap the endpoint answers 507 and never evicts, and the first write of a UTC day deletes runs made over 30 days ago. Accounts alone use SQLite, described below; room storage stays JSON. CORS applies to every endpoint.

## Accounts (step 1)

`src/account-store.ts` persists principals, accounts and device sessions in `DATA_DIR/accounts.sqlite` using
Node's built-in SQLite. It is independent of room JSON, room namespaces, cleanup and room reset/restore.
Only SHA-256 digests of PINs and device tokens are stored. Transactions commit before a success response;
startup refuses an unreadable, incomplete or unsupported account database instead of initializing over it.
Back up this database separately from room saves, with the service stopped. Do not delete it to reset a room.
The image already copies `server/src`; no shared imports or image manifest additions are needed.

The [account plan](../docs/plans/accounts.md) recommends a unique, server-generated **eight-digit PIN used alone**,
pending owner confirmation. Leading zeroes count; spaces/hyphens are accepted when signing in. A lost PIN means
a new account; a remaining authenticated device can explicitly replace it. This first slice stores identity only.

Every request uses `Authorization: Bearer <device token>`, with a random 256-bit token encoded as 64 lowercase
hex characters. The client saves a fresh token **before** guest registration/sign-in, so retries use the same
credential. POST bodies are JSON, at most 1 KiB; all responses are `Cache-Control: no-store`. Use HTTPS at the
configured server origin (loopback HTTP for development; TLS terminates at the existing hosting proxy).
Unapproved browser origins, including preflights, get 403. Missing Origin remains valid for native/dev callers.
Existing per-address token buckets allow 60 account requests/minute and 10 sign-in attempts/minute (successes
included); 429 includes `Retry-After`. No account lockouts or recovery service.

| Route                      | Request body                       | Result                                                                                                                                   |
| -------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /account/guest`      | `{}` and a fresh bearer            | `{pid, expiresAt}`; retry returns the existing principal, including its account if promoted. No caller-chosen pid.                       |
| `GET /account/session`     | None                               | `{pid, expiresAt, accountId?}` for a verified session.                                                                                   |
| `POST /account/create`     | `{}` and a verified guest bearer   | `{pid, expiresAt, accountId, pin}`; preserves the guest pid. A repeat returns `409 already_account` without the PIN.                     |
| `POST /account/sign-in`    | `{pin}` and a fresh bearer         | `{pid, expiresAt, accountId}`; retry with the same PIN/token is idempotent. A token bound to another principal gets `409 session_bound`. |
| `POST /account/rotate-pin` | `{}` and a verified account bearer | `{pid, expiresAt, accountId, pin}`; replaces the unique PIN and revokes other sessions atomically, retaining the caller.                 |
| `POST /account/sign-out`   | `{}`                               | 204, idempotent; revokes the bearer.                                                                                                     |

Sessions last 90 days, sliding on successful authenticated use. Revoked/expired token rows are retained and
never reused for a new guest or another account: sign in with a fresh token. Invalid, expired or revoked
credentials get `401 unauthenticated`; invalid input gets `400 invalid_request`, oversized JSON 413, and
storage/unsupported-format failures `503 unavailable`. Credentials and underlying storage errors are not logged.
A lost create/rotate response does not reveal the PIN again: resolve the session, then explicitly replace the PIN.

**Step 1 only:** these HTTP operations do not authenticate game sockets yet. Existing pid/key room admission
is unchanged; there is no namespace bump, account UI, browser credential preparation or cross-device gameplay
claim. Step 2 must bind sockets to these sessions, close revoked sockets, retain newer-connection takeover and
keep tuning/operator authority separate. The account API grants no room reset, restore or operator capability.

Focused tests: `node --test server/test/accounts.test.ts`. They cover SQLite reopening, HTTP service restart,
duplicates, token bindings, PIN replacement, expiry, rollback, failed storage, malformed input and request limits.

## Internal review cards

`/protos/?review=<uuid>` opens one retained comparison; no player navigation links to it. The link is a capability: anyone who has it can read that card and submit a verdict. It contains no report-reader token. Production uses the page's configured `VITE_BOOGLE_SERVER`; a `reviewServer` loopback HTTP override exists only in development for broker verification.

- `POST /reviews` requires the existing report token, a 6/minute/IP limit and a single global upload slot **before** its 4.1 MiB JSON parser. An absolute 15-second upload deadline prevents a trickling client holding the slot. Fields are `question`, `change`, `topic`, `build`, `launcher`, optional `context`, and base64 `before`/`after`. The immutable version-1 card carries SHA-256 hashes. Uploads accept only non-interlaced 8-bit PNG captures, 1.5 MiB each, at most 2048 pixels per side and 2,097,152 pixels total. CRC/chunks, exact inflated data size and pixels must decode in a worker (5-second timeout, 64 MiB JS heap), outside the room-host thread. This uses pngjs 7, already used by capture tooling, added as a server runtime dependency so Docker can decode without root dev dependencies. JPEG/WebP upload is deliberately excluded; existing retained files remain readable.
- `GET /reviews/:id` and `GET /reviews/:id/before|after` use the card capability. These reads and authenticated listing share 60/minute/IP and four concurrent responses (30-second deadline), returning 429 when busy. Images stream with backpressure and a 32 KiB stream buffer, fixed content types, `nosniff` and immutable private caching. Metadata is uncached.
- `POST /report` additionally accepts `{ kind: 'review-v1', reviewId, submissionId, verdict: 'accept'|'changes'|'cant', pin?: { image: 'before'|'after', x, y, text } }`. IDs are UUIDv4; coordinates are normalized 0–1; pin text is 1–2000 characters. Existing report body/rate limits apply. Response: `{ status: 'received', reviewId, submissionId, at, duplicate }`. Same ID/content returns the original receipt even at capacity; changed content at that ID returns 409. There are 19 link-holder receipts plus one reserved authenticated owner receipt (20 total); the owner submits through the CLI below, never a token in the page. New receipts store only submission/status/time, joined to their immutable card when retrieved. Legacy copied-card receipts remain readable. File/directory sync precedes acknowledgement.
- `GET /reviews?limit=10&after=<cursor>&review=<optional-id>` requires the report token and returns `{ receipts, next }`, with authoritative card/build/topic/evidence attached to at most 20 receipts. Pass the returned `next` cursor for another page; null means done. Pagination follows immutable IDs, not date order. It is distinct from `/reports`.
- `DELETE /reviews/:id` requires the report token and removes the complete card/media/receipt directory. Optional `?receipts=N` rejects with 409 if feedback arrived since archival; the archive CLI always uses this condition. This is intentional deletion, never automatic eviction.

Cards, media and receipts are under `DATA_DIR/reviews/`, on the existing `/data` volume, independent of deploys and report-log pruning. New writes stop with 507 at 30 cards, 100 MiB total review files (including legacy records and abandoned temporary directories), or when they would leave less than 128 MiB free for rooms and other service data. The reserve is headroom, not a separate filesystem quota; other writers can still consume it. One process owns the volume. Existing records above the new caps are preserved; archive/delete them to make room. Disk/volume loss is outside the durability guarantee. Abandoned `.upload-*` temporary directories need operator cleanup after a crash; they count against the byte budget.

Create a card from captures already produced by `dev/look`:

```sh
npm run --silent review-card -- --before .look/before-still.png --after .look/after-still.png --question "Is the change clear?" --change "One sentence of change." --topic review-inbox --build <source-revision> --launcher <launching-checkout> --site https://boogle.club/ --server https://boogle-server.fly.dev --context .look/comparison-context.json
npm run --silent review-card -- --submit downloaded-note.json --server https://boogle-server.fly.dev
npm run --silent review-card -- --archive <review-id> --out <new-local-directory> --server https://boogle-server.fly.dev
# Add --delete only to archive and then remove the server copy after hash verification.
npm run --silent review-card -- --archive <review-id> --out <another-new-directory> --delete --server https://boogle-server.fly.dev
```

Read retained receipts through authenticated `GET /reviews` above, or archive a card with its receipts using `review-card --archive`.

`--context` is optional JSON for route, camera, checks and broker manifests; do not imply exact-build reproduction without evidence. Credentials come only from `REPORT_TOKEN` or the existing local token-file lookup, never the link. The create command checks returned hashes against input bytes. The browser persists its pending submission before sending; only a matching server receipt changes Pending to Received. An unchanged retry keeps the ID across reloads; editing creates a new ID. Download note is the fallback when storage or connectivity is unavailable.

A director reads the JSON, preserves the owner's words and evidence, then uses `node dev/codex/run.ts resume <topic> "<feedback>"` from the recorded launcher once that named job is idle. If its checkout/build is gone or changed, start a new explicitly based job. Neither acceptance nor the page executes an agent or deploys anything. Production deploy/restart, CORS and physical-phone access need live verification; local proof does not establish them.

## Environment variables

| Var                          | Default     | Meaning                                                                                                                                                                |
| ---------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                       | `9000`      | Listen port.                                                                                                                                                           |
| `DATA_DIR`                   | `./data`    | Where room snapshot files live (use a persistent volume in production).                                                                                                |
| `ALLOWED_ORIGINS`            | `*`         | Comma-separated allowed browser origins. Set this in production.                                                                                                       |
| `MAX_ROOMS`                  | `1000`      | Max distinct rooms stored. New rooms beyond this get 507; existing rooms keep updating.                                                                                |
| `REPORT_RATE_PER_MIN`        | `12`        | Per-IP token bucket for `POST /report` (the client batches, so one POST carries several reports).                                                                      |
| `REPORT_MAX_BYTES_PER_DAY`   | `5242880`   | Cap on each day's report file (5 MB); further reports that day get 507.                                                                                                |
| `REPORT_TOKEN`               | unset       | Enables `GET /reports` for whoever sends this bearer token. Unset: reports are write-only (read them on the volume).                                                   |
| `ADVANCE_KEY` | unset | Randomly generated bearer, at least 32 characters, for room replacement only. A shorter nonempty key disables replacement with a warning; the game server keeps running. `REPORT_TOKEN` cannot authorize it. |
| `ADVANCE_SHARED` | off | `1` permits replacing the shared `boogle` island behind `ADVANCE_KEY`. |
| `REPLACE_RATE_PER_MIN` | `30` | Per-IP replacement requests, before authentication. Failed authentication and authenticated operators have separate fixed server-wide 24/minute token buckets. |
| `REPLACE_FLY_PROXY` | off | `1` trusts Fly's edge-set `Fly-Client-IP` for every HTTP limiter, session/day quota and WebSocket admission. The historical flag name is retained. Set in `server/fly.toml`; never enable on a directly exposed listener or a proxy that preserves client-supplied values. |
| `PLAY_RATE_PER_MIN`          | `240`       | Per-IP token bucket for `POST /playdata` (a tab sends a batch every 5 s; friends may share an IP).                                                                     |
| `PLAY_NEW_SESSIONS_PER_HOUR` | `40`        | New sessions per IP per hour on `POST /playdata`; each page load is one.                                                                                               |
| `PLAY_MAX_SESSION_BYTES`     | `4194304`   | Cap on one session's file (4 MB); further batches get 507.                                                                                                             |
| `PLAY_MAX_TOTAL_BYTES`       | `209715200` | Cap on all sessions (200 MB; the volume is 1 GB); the oldest go first.                                                                                                 |
| `PLAY_MAX_SESSIONS`          | `2000`      | Cap on the number of sessions; the oldest go first.                                                                                                                    |
| `DEVICE_RATE_PER_MIN` | `30` | Per-IP token bucket for still uploads; the device endpoint's token routes (register and the reads) have their own 120 a minute. |
| `DEVICE_MAX_RUNS` | `50` | Device runs on disk at once; a new one past it gets 507. |
| `DEVICE_MAX_BYTES` | `20971520` | All device stills and run files (20 MB); a still past it gets 507. |
| `DEVICE_FREE_RESERVE` | `134217728` | Free volume the device endpoint never writes into (128 MiB, as reviews keep). |
| `JUMP_RATE_PER_MIN`          | `6`         | Per-IP token bucket for `POST /jump`.                                                                                                                                  |
| `JUMP_MAX_PER_DAY`           | `500`       | Jump-ins per UTC day, all addresses together; only one that succeeds counts; further ones get 429.                                                                     |
| `JUMP_MAX_PER_ADDRESS_DAY`   | `30`        | Jump-ins per UTC day from one address (IPv4, or an IPv6 /64); further ones get 429.                                                                                    |
| `JUMP_BUILD`                 | `any`       | Where seeds come from: `any` builds a missing one in a worker thread (local, tests), `prebuilt` serves only the image's `server/seeds/` (the image sets it; 503 otherwise).    |
| `JUMP_IDLE_DAYS`             | `3`         | A jump room nobody has touched this long is deleted, with its sidecar (at boot and before each jump).                                                                  |
| `JUMP_MAX_ROOMS`             | `200`       | Jump rooms at once; past it `POST /jump` gets 507, so jump-ins can't fill `MAX_ROOMS`.                                                                                 |
| `TRUST_PROXY`                | `1`         | Express proxy metadata only; never selects an admission or quota key. All address-based limits use `REPLACE_FLY_PROXY` instead. |
| `SERVER_ROOMS`               | `*`         | Rooms this server hosts (above): `*` for every valid room id (production, `npm run dev` and the test harnesses), or a comma-separated list (loaded at start and kept). |
| `ROOM_IDLE_MS`               | `600000`    | With `*`: a room nobody has been in this long is saved and unloaded (it loads again on the next join).                                                                 |
| `MAX_HOSTED_ROOMS`           | `20`        | With `*`: rooms loaded at once; a join past it gets `full` with `rooms: true`.                                                                                         |
| `UPGRADES_PER_MIN`           | `20`        | Room sockets opened per IP per minute; past it a 429.                                                                                                                  |
| `MAX_PLAYERS`                | `8`         | Players per hosted room (the server is not one). A reconnecting player is always let back in.                                                                          |
| `SERVER_SAVE_MS`             | `2000`      | How often a hosted room saves its world (when it changed).                                                                                                             |

## Save inventory and automatic cleanup

Each boot logs one `save inventory <digest>` line before any room is loaded. `GET /admin/saves` returns a fresh
inventory with the same `Authorization: Bearer <REPORT_TOKEN>` guard as reports (404 if the token is unset, 401
for missing or wrong credentials). It reports current room counts/bytes and idle counts, old classic and railway
namespaces with their newest modification times, old temporary files, directory sizes and unknown
names. It uses directory entries and file metadata only, never save contents, and does not follow symlinks.

`files` lists obsolete-namespace saves and their temp files older than an hour. Bare room IDs are **current**, because
the generic room host still writes them. `currentRooms` reports explicit `SERVER_ROOMS` entries, which are also
protected even when their names resemble an older namespace. `legacyFiles` and legacy counts now remain empty/zero;
a bare filename alone cannot prove a save is unused.
`digest` is the first 16 hex characters of SHA-256 over sorted `files` joined by newlines; `digestWithLegacy` includes
both sorted lists. Current rooms, including idle ones, are never candidates. `reports/`, `playdata/`, `reviews/`, `device/` and
`.trash/` are only measured by the inventory. Current-namespace temp files are also protected, regardless of age.
Unknown entries are reported. Inventory failure is logged without stopping boot or running cleanup.

Cleanup is **enabled by default**, following the owner's 8 November approval. After inventory and before loading any
rooms, obsolete classic and railway namespace saves and their stale temp files move to
`DATA_DIR/.trash/<UTC ISO stamp with - for :>-<unique suffix>/files/` (`2026-10-31T00-00-00.000Z-a1B2c3`, a name
Windows accepts; older colon-form folders are still recognised and expire the same way). There is no digest gate or
legacy opt-in. Each run logs one
`save cleanup:` line with moved counts/bytes by reason, purged folder count, skipped count, unknown names and errors.
Unknown root entries, symlinks, `reports/`, `playdata/`, `reviews/` and `device/` stay in place.

Every move rechecks the filename, file type, temp age and live-room ownership under the store's per-room writer lock.
Current namespace files, bare room files, explicitly configured room files and their temp writes never move, even
when idle or stale. This protection also applies inside trash during purging. Admission, Store writes and inventory
share `server/src/room-ids.ts`: the wildcard host refuses an obsolete namespace and Store refuses writing it;
an explicit `SERVER_ROOMS` entry is retained by all three. A moved room is forgotten by the store so obsolete saves
no longer occupy `MAX_ROOMS`. Each trash run has an atomic `manifest.json` recording
`{ at, ns, rail, files: [{ name, bytes, reason }] }`, where reason is `old-ns`, `legacy` or `tmp`. The next entry is
recorded before its rename; payloads live under `files/`, separate from audit metadata. After an interrupted run,
compare source and destination to resolve any pending entry.

At boot, UTC-stamped trash run folders **strictly older than seven days** are permanently purged. Newer folders stay.
Folders with current/live files or unexpected entries, non-stamped folders and symlinks are kept and reported.
`SAVE_CLEANUP=off` is an emergency kill switch for both moving and purging; unset (or any other value) enables both.
`GET /admin/saves` remains read-only and includes `lastCleanup`: the current process's latest boot result
(`at`, `enabled`, `trash`, `moved`, `purged`, `skipped`, `unknown`, `errors`), or null if inventory failed.
Per-file cleanup failures are recorded and do not stop boot. A second boot with no new eligible files moves nothing
and creates no new trash folder. See [the plan](../docs/archive/plans/world-version-and-save-reset.md).

## Operator tools

Room saves are managed on the running server, with no deploy (`server/src/admin.ts`). Listing, backups, resets,
restores and pin releases use `Authorization: Bearer <REPORT_TOKEN>`, 404 while the token is unset. Replacement
uses its own `ADVANCE_KEY` and never accepts `REPORT_TOKEN` in its place.

```sh
npm run server -- rooms                    # saved rooms, who is in them, and the backups kept
npm run server -- reset <room> | --all     # back the save up, then start the room fresh
npm run server -- backup <room> | --all    # keep a copy of the save as it is now
npm run server -- restore <room> [backup]  # put a backup back (default: that room's newest)
npm run server -- replace <room> <stage> [--override] # print losses/count, then type the room name
npm run server -- release <backup>        # release a pin into ordinary backup retention
```

`<room>` is the name in the URL (`?room=`), matching its classic and its railway room, or a full id from `rooms`.
`BOOGLE_SERVER` picks the server (default production); the token comes from `REPORT_TOKEN` or `.env.local`.
`replace` reads `ADVANCE_KEY` from the environment and needs no report token. It uses the current railway
namespace, reads the public host status for the player count, and requires the exact plain room name at its
prompt. `--override` explicitly permits replacing an occupied room; `--force` belongs to reset/restore only.

Each room's save carries `born`, the id of its world, sent to every joiner in `welcome`. A reset gives the room a new
one and a restore brings the backup's back; a client that last joined a different world there starts the player over
(the fall and the card, that room's local progress and The Boogler's memory forgotten: `src/features/room-reset.ts`). Saves from before `born`
read as `0`.

| Endpoint | Does |
| --- | --- |
| `GET /admin/rooms` | `{ ns, rail, rooms: [{ id, bytes, savedAt, loaded, players, tick? }], backups: [{ name, room, bytes, pinned? }] }`: current-namespace saves and the backups, newest first. |
| `POST /admin/rooms/:id/backup` | Copies the room's last checkpoint (up to `SERVER_SAVE_MS` old) to `DATA_DIR/.backups/<id>@<UTC stamp>.json`. 404 without a save. |
| `POST /admin/rooms/:id/reset` | Closes the room without saving, moves its save into `.backups/`, and lets the next join start a fresh world. |
| `POST /admin/rooms/:id/restore?backup=<name>` | Saves the room's last verified checkpoint before closing, backs it up, then restores the chosen backup, including a pin, with its original birth id. 404 no such backup, 422 not a room save; a failed/fatal close aborts. |
| `POST /admin/backups/:name/release` | Releases a pinned backup into the ordinary newest-30 retention pool. |
| `POST /admin/rooms/:id/replace` | Bearer `ADVANCE_KEY`; JSON `{ stage, confirm, override? }`. Replaces a current railway room with an existing `SEED_STAGES` recipe after validation, countdown, verified close and pinned backup. |

Reset and restore answer 409 while players are in the room unless `?force=1`; with it everyone gets `bye`, the socket
closes with 1012 and their tab reconnects into the new world. Joins are refused until the files have changed, so a
reconnect never loads the old save. Only current room ids are accepted (400 otherwise). The newest 30 backups are
kept, across all rooms; boot cleanup measures `.backups/` and never moves it. A backup restores only into its own room
id, so a `WORLD_NS` bump leaves older backups unusable.

Replacement is a whole new world birth. It resets carried/account state and everything personal to that room,
including wardrobe finds; a server backup restores the old world, not browser state already cleared. The CLI
prints all four loss categories from [the plan](../docs/plans/room-fast-forward.md#what-a-replacement-loses-shown-in-the-control-and-printed-by-the-cli-before-it-runs).
The last recorded stage sets the forward-only check; it does not measure played progress.
Every occupied room requires `override: true`: the authenticated HTTP key does not prove which socket, if any,
belongs to the caller. A never-visited empty room is initialized and checkpointed before replacement so its first
world has a pinned recovery point too. Shutdown aborts a pending countdown before any replacement begins.

The replacement endpoint returns 404 with no configured key; 401 for missing/wrong bearer; 400 for invalid room,
stage or body; 403 for the shared island unless `ADVANCE_SHARED=1`; 409 for missing/wrong typed confirmation,
an earlier recorded stage, a busy room or players present without `override: true`; 429 for the rate or capacity limits;
503 for an unavailable seed; 422 if the target fails validation; and 500 for a failed close or write.
Connected clients receive `{ t: 'replacing', label, seconds }` before a 10-second countdown, including clients
joining during it. Empty rooms skip the countdown. The notification renderer and Dev dock control are separate
client work; the room interface supplies the event and exact plan text hook.
The server admits at most two replacement jobs at once, including preparation and countdown. Checkpoint
validation also has a process-wide two-worker cap shared with restore; excess work gets 429 without a queue.
Worker capacity is released only after the worker terminates, including failures and timeouts.
Admission order is per-IP bucket, fixed-size constant-time credential comparison, then either the failed-auth
bucket (401/429) or the operator bucket (429 when exhausted), before body parsing or checkpoint work. An IP
refusal spends neither global budget. Failed guesses cannot drain operator capacity. The IP default is 30/minute
so one operator can use the full 24/minute operator budget; an exhausted shared IP still throttles all its callers.
Each IP limiter tracks at most 1,024 addresses, evicting the least recently seen. Credentials are never logged or
echoed; wrong credentials share generic responses without length/prefix hints.
On Fly, all address-based admission uses the edge-set `Fly-Client-IP`, not any `X-Forwarded-For` entry. Missing or
invalid Fly headers fall back to the socket address. With `REPLACE_FLY_PROXY` off (local/dev), all forwarding
headers are ignored. This relies on Fly's edge replacing the header on every public request; live deployment
behavior has not been verified by the local tests. `src/client-address.ts` is the sole address reader for HTTP and
WebSockets. `test/client-address.test.ts` checks each limiter against the header chain and rejects direct address
or forwarding-header reads elsewhere in server source.

Address state is memory-only; no server-derived addresses are added to reports, playdata, review receipts,
replacement journals or logs. HTTP buckets (reports, review reads/uploads, playdata, jump, replacement) each
remain capped at 1,024, with oldest-seen eviction; replacement's two global buckets each retain only one key.
New-session tracking previously grew with all distinct callers in an hour; it now evicts oldest-seen at 1,024.
Socket upgrade tracking previously grew with all distinct callers between minute sweeps; it now also caps at 1,024.
Jump success tracking previously grew up to the configured daily successes (default 500); it now also caps at 1,024
and evicts oldest-seen. Pending jump addresses were bounded by concurrent reservations (the configured daily and
room caps, defaults 500 and 200); they now also cap at 1,024. Active reservations cannot safely be evicted: at
capacity a new address is refused until one completes, then that entry is removed. Existing global budgets and
IPv6 /64 daily grouping are unchanged. As with the existing token buckets, an evicted address loses its history.
Generate `ADVANCE_KEY` with `openssl rand -base64 32` and store it as a secret. Length alone cannot establish
randomness: use random output, never a memorable phrase. Fewer than 32 characters disables replacement at
startup with a warning that contains no credential; health checks and gameplay remain available.

On success the response identifies the pinned backup and restore command. Pins live under
`DATA_DIR/.backups/pinned/` and survive normal pruning until released. The `replacements/` journal is reconciled
at boot and before replacement: an unchanged birth means the save rename did not land; a changed birth completes
the record. An interrupted countdown is cancelled on shutdown/restart; it never resumes a delayed replacement.
`GET /rooms/:id/host` reports `replaced: { stage, at, born }` for the recorded replacement.
Releasing a pin immediately applies the newest-30 ordinary-backup retention, ordered by timestamp across rooms.
Ordinary backup creation uses the same pruning rule; other pins are never candidates for deletion.

Replacement and restore abort when the current loaded host cannot produce a verified checkpoint (including fatal
command status). An operator repairing such a room must first take it through the existing reset workflow, then
restore the selected valid pin; the failed world's fallback is never saved as its recovery point.

Local invocation (the server must have the same key; choose a disposable room):

```sh
export BOOGLE_SERVER=http://127.0.0.1:9000
export ADVANCE_KEY="$(openssl rand -base64 32)"
npm run server -- replace test-room awake --override
curl -X POST "$BOOGLE_SERVER/admin/rooms/rail-v41-test-room/replace" \
  -H "Authorization: Bearer $ADVANCE_KEY" -H 'Content-Type: application/json' \
  --data '{"stage":"awake","confirm":"test-room","override":true}'
# Use the exact restore command printed in the response, with REPORT_TOKEN set.
```

The sample room id uses v40; use the running build's current railway namespace if it changes.

## Run locally

```sh
cd server
npm ci
npm run dev        # node --watch, http://localhost:9000
npm test
```

## Deploy to Fly.io

The image is built from the repo root (`server/Dockerfile` copies `src/world`, `src/sim` and the shared net modules beside `server/`; check it with `docker build -f server/Dockerfile .`).

```sh
cd server
fly launch --no-deploy --copy-config --name <your-unique-app-name>   # edit app name in fly.toml
fly volumes create boogle_data --size 1 --region iad
fly secrets set ALLOWED_ORIGINS=https://<your-site-origin>
# optional, to read reports over HTTP:
fly secrets set REPORT_TOKEN=$(openssl rand -hex 16)
cd .. && fly deploy . --config server/fly.toml --dockerfile server/Dockerfile
curl https://<app>.fly.dev/healthz
```

Keep it on a single machine: the volume is per-machine and the hosted rooms live in memory. `fly.toml` sets `min_machines_running = 1` and disables auto-stop so WebSockets stay up. Render/Railway work too (Dockerfile, mount a disk at `/data`, set `DATA_DIR=/data`).

## Continuous deploy

Pushes to main and merged PRs trigger the production deploy when they change an image input or production deploy configuration. Under `server/`, those paths are `src/`, `package.json`, `package-lock.json`, `Dockerfile`, `fly.toml` and the optional `Dockerfile.dockerignore`. The complete list, including shared sources, the Node version, the boot check and the deploy selector, lives in `dev/server-build.ts`. The deploy filter excludes Markdown. You can also dispatch the workflow manually from main.

An identical green CI tree lets the deploy workflow skip the server npm install and tests. The workflow builds and boots the release image with its expected server build on every run. Publication requires main and a Fly token. Fly deploys the verified platform digest after checking its app, checkout and build identity. Unavailable publication, a failed or timed-out digest deploy, or the repository variable `DISABLE_IMAGE_PROMOTION=true` selects the remote builder. A failed boot or contradictory provenance stops rollout. After rollout the workflow checks the promoted digest and polls `https://<app>.fly.dev/healthz` for up to two minutes, including when digest verification fails. A missing token or a manual run outside main skips deployment.

**A new shared file the server imports** (anything outside `server/` not already under a copied folder) goes in three places: a COPY line in `server/Dockerfile`, the path list in `dev/server-build.ts` (the build identity) and the `paths:` filter above. `test/server-image.test.ts` (in `npm run check`) walks the imports from `server/src/index.ts` and the seed prebuild and fails until all three list it; a missing one crash-looped the deployed server on 10 November.

Human checklist, once:

1. [ ] `cd server && fly launch --no-deploy --copy-config --name <your-unique-app-name>`, then put that name in `fly.toml` (or set a `FLY_APP` repo variable to it).
2. [ ] `fly volumes create boogle_data --size 1 --region iad` (one volume, same region as `primary_region`).
3. [ ] `fly secrets set ALLOWED_ORIGINS=https://<you>.github.io` and `REPORT_TOKEN` if you want to read reports over HTTP.
4. [ ] `fly tokens create deploy` and save it as the `FLY_API_TOKEN` repo secret: `gh secret set FLY_API_TOKEN`.
5. [ ] Run the workflow once (`gh workflow run deploy-server.yml`) and check `curl https://<app>.fly.dev/healthz` says `ok`.
6. [ ] Point the game at it: `gh variable set VITE_BOOGLE_SERVER --body https://<app>.fly.dev` (read by `deploy.yml`), then re-run the Pages deploy.

Reading reports:

```sh
curl -H "Authorization: Bearer $REPORT_TOKEN" "https://<app>.fly.dev/reports?day=2026-10-29" | jq -c 'select(.kind=="connect")'
```
