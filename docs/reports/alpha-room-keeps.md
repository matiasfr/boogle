# The room keeps (v99), 30 November 2026

| Done-means 2 case | Verdict | Evidence and remaining observation |
| --- | --- | --- |
| Empty spell | Proven in part | Two friends leave a played Port room. The last departure pauses the authority, an hour on its clock adds no ticks, and the carrier's account, load, town bills and progress survive. Separate tests measure the intended away earnings. Browser-owned things and the friend's landing still need observation. |
| Deploy | Proven in part | The recorded two-browser v77 same-world cutover preserved the birth and exactly one accepted log through disk and both mirrors. The next real v99 host cutover with a returning player and their personal items is outstanding. |
| Server restart | Proven in part | Two separate v99 Node processes open the same volume in succession. The returning socket authenticates with the existing credential and sees an open railway session. The replacement authority restores the same account ID, pid, inventory and town progress. Browser storage and the returning player's position are outside this test. |

## Host proof

Run from the repo root with Node 26:

```sh
node --import ./test/helpers/rail-no-audit.ts --test --test-name-pattern='an empty railway keeps' server/test/railway-buy-host.test.ts
```

**an empty railway keeps town progress and same-account cargo across a process restart** shares the existing `port-reached` seed with the Quay cases. The first process admits two sockets, accepts a chop from the named account, then observes the carrier leaving while the other player remains. It checks the protected fields again after the room empties and pauses. After saving shutdown, the second process reconnects through normal admission, reads the account session from SQLite and compares the restored facts. Only the first process installs the seed or creates identities.

The comparison covers every leg's laid count, both lines' job completion and delivered counts, every plot's kind, paid price and start tick, each town's wood, stone, salt, copper and steel, strongbox balance and spending, and the carrier's entire railway account except the request and epoch counters. The latter identify the connection's command stream. Account cargo must contain logs. The separate empty-room tests below cover the stock and sack changes that the game deliberately awards on return.

For the negative control, the first process replaced the shutdown save with its own valid pre-chop checkpoint. The returning process failed at `returning carrier has logs`. The normal saving path passed after removing that substitution. No gameplay defect reproduced. No P1-P3 defect assigned.

## Evidence inventory

| Boundary | Existing evidence | Assertions and limits |
| --- | --- | --- |
| Last departure, grace, away credit | `server/test/railway-away.test.ts`, especially "a hosted room keeps simulating through the reload grace" and "K3: a hosted room away for 8 hours fills the till sack once" | Real socket leave/wake, frozen tick, single resume marker, capped sack, exactly one pour to the strongbox. Companion cases check funded completion, crate yards, steel rack and cart/forge conservation. K3 recreates the service on the same volume. It does not compare the carrier or wardrobe. |
| Queued freight | "Quarry stone keeps its giver through queued, aboard and landed host restarts" in `server/test/railway-buy-host.test.ts`; `test/railway-camp-gift.test.ts` | Host restarts preserve the queued contribution, aboard manifest, landed town pool and giver-specific thanks. Pure camp rules check queue ordering, withdrawal and full-cart behavior. Neither takes a person's browser through a deploy. |
| Disk reload and evicted rooms | `server/test/loader-save.test.ts`, `railway-eviction.test.ts`, `railway-supply-durability.test.ts`, Quay's idle-room and competing-purchase cases in `railway-buy-host.test.ts` | World hash and loaded train rows survive a fresh store; delivery conserves footings. Rejoin retains accepted material, rack and regrowth. Quay retains the paid plot, spent balance, later stakes and deliveries. These restart a host or store in-process. |
| Process death, authentication | `server/test/railway-crash.test.ts` (three SIGKILL boundaries); "Checkpoint A" in `server/test/account-admission.test.ts`; `dev/peer-test/ws-account-browser.ts` | Actual process death restores the last whole checkpoint, total stock, two carried logs or the funded job as appropriate, and request outcome. Account tests separately prove principal/session continuity and durable revocation across service replacement. The crash tests do not reconnect a browser account to that late-game state. |
| Friends through a restart | `npm run test:net`, especially `railwayJumpIn`, `railwayLegRejoin`, `railwayCarrierLeaves` and `railwayLeaf` in `dev/peer-test/ws-railway.ts`; `server/test/railway-line-host.test.ts`, `railway-steel-host.test.ts`, `railway-beam-absence.test.ts` | The net harness closes and recreates a service. Seed and chop, exact leg rack/back counts, returning pid, late mirrors, joined leaf and arrival without a replay each have cases. Host tests distinguish ordinary cargo, grace-limited leg kits and the unique beam grounding at the last stood point. The beam's point does not establish the player's return landing. |
| Deploy with players on | [Local handover proof](../plans/live-deploy.md#local-handover-proof) | Two production bundles, independent Chromium profiles, one disk volume. Pages-first v77 preserved birth, accepted request, both mirrors and the log on disk. The v78 wipe exercised a different contract. No physical Fly deploy or wardrobe assertion in that run. |
| Personal things and pose | `test/wardrobe.test.ts`, `test/railway-finds.test.ts`, `test/world-reset.test.ts`, `test/return-spot.test.ts` | Local tests exercise ownership/equip, finds, same-world storage retention and recent/safe landing policy. Wardrobe and finds live in browser storage keyed by room and pid. The temporary hand in `src/player/inventory.ts` starts empty on a new visit. A server snapshot alone cannot establish what the player wears, owns or sees when they return. |

## Step 8 live check for the same player across a real v99 host deploy

1. Before the next ordinary Fly deploy, select an already-playing v99 room with a player carrying ordinary goods and a nonempty wardrobe or finds collection. From their existing tab record the room, pid, current safe standing position, goods, finds, owned/equipped items and visible bills. In Git Bash run the block below with that full room ID and `side=before`. Keep the captures private.
2. After the real host build changes, repeat with `side=after` once Pages names the new host and the same profile has automatically returned. Pass on the same birth, v99, pid, personal things, expected recent-return position and exact carried counts; verify laid sections, town plots and pool/bill balances against the first checkpoint, accounting for observed accepted play and intended away production. Require a post-deploy active room and a fresh verified checkpoint. An unexplained delta, missing recording, empty inventory on both sides, or unchanged host build cannot establish a pass.

```sh
room=rail-v99-boogle  # replace with the participating room
side=before           # after on the second reading
base=https://boogle-server.fly.dev
mkdir -p .look/keeps
for route in version rooms/$room/host rooms/$room/snapshot; do
  curl -fsS --max-time 15 "$base/$route" -o ".look/keeps/$side-${route##*/}.json" || exit 1
done
curl -fsS --max-time 15 https://boogle.club/version.json -o ".look/keeps/$side-pages.json"
```

For each snapshot compare `born`, `tick`, `data.namespace` and the rows in `data.checkpoint.data.railway` using the v99 component schema. The saved hash and checksum identify a particular checkpoint. Ticks and hashes can advance during play. Use `npm run loop -- trace <session-id>` to reconcile observed play when needed. Record the returning player's own view of both friends continuing together during acceptance.

**Read-only baseline, 10:30 UTC.** Pages build `77b7c3f09a83` paired with Fly `1aa11d56f211`, both v99. The shared `rail-v99-boogle` host reported zero players and tick zero; its snapshot GET returned 404. The only current railway save in the room list was `rail-v99-smoke-boot-1`. Its sampled checkpoint had birth `f565517e45c2`, tick 1683, checksum 2245832520, zero laid leg sections, zero plot spending, zero strongbox, and zero cargo on all three account rows. It supplies release context only. A populated before-reading is due ahead of the next qualifying deploy, and its paired after-reading is due following reconnection. The step 8 live check is open. Not tested on a device.
