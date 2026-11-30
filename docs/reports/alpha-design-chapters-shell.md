# Alpha design chapters: shell

Chapters checked: 16 chapters and the game-design index, against main `275d6baed` (world v99).
Total corrections: 76, counting separately edited statements.
Largest: room authentication and saves; Start fresh and Pause navigation; coordinated release recovery.

Source inspection only. Not tested on a device. The Boogler’s copy and the shore resident’s quoted line were left intact.

## graphics.md

Read `src/render/scene.ts`, `src/proto/flags.ts`, `src/render/water/frozen-sky.ts`, `src/features/pause.ts`.

- WebGL 2 required a fallback flag → automatic fallback is enabled; `forceWebGL=1` still forces it. `src/render/scene.ts:17`.
- Classic kept a separate sea/sky → the original island shares the live world's sea and sky. `src/proto/flags.ts:7`, `src/render/water/frozen-sky.ts:349`.
- Pause → Graphics → Pause → Options → Graphics. `src/features/pause.ts:286`.

- Not verified: Hardware fallback behavior, device cadence, benchmark figures, material and weather look on a physical screen.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## dev-menu.md

Read `src/debug/dev-menu.ts`, `src/debug/dev/room.ts`, `docs/plans/alpha-wrap-up.md`, `src/debug/dev/room-replace.ts`.

- Malformed Play label → displayed Play label includes the grave accent and spacing. `src/debug/dev-menu.ts:343`.
- Jump-ins were the only named player setup → room replacement also exists; removal of Jump in rows was postponed. `src/debug/dev/room.ts:136`, `docs/plans/alpha-wrap-up.md`.
- Jump in menu rows → replacement lists all catalog stages except Start. `src/debug/dev/room-replace.ts:13`.

- Not verified: Tool-by-tool availability across prototypes, all dock input paths and copied diagnostics.
- Cross-references: The jump-in feature header still points to a Jump in section in this chapter. The main index overview says wagon is still flagged.
- Possible game defects: Six stage hints show `(placeholder)` in the replacement dropdown. The dropdown uses the full catalog except Start and prints each hint (`src/debug/dev/room-replace.ts:13`, `src/debug/dev/room.ts:100–103`). Affected strings are at `src/world/railway-jump.ts:104`, `:372`, `:385`, `:392`, `:399` and `:402`. Some rows can also appear as jump-in notes on direct stage URLs.

## asset-stage.md

Read `src/entities/railway/supply-view.ts`, `src/entities/railway/halt-yard-view.ts`, `character/descriptors.ts`.

- Unshipped rack placement → live recovery racks use the authored GLB. `src/entities/railway/supply-view.ts:9`, `src/entities/railway/halt-yard-view.ts:357`.
- Comparison deferred → two-version comparison is planned, not built, not in the alpha. `character/descriptors.ts:101`.

- Not verified: Exact capture measurements, per-preview node counts and older look proof.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## controls.md

Read `src/player/conversation.ts`, `src/player/pad-diagram.ts`, `src/entities/railway/glide.ts`, `src/entities/railway/hook-shot.ts`, `src/player/input.ts`, `src/features/updates.ts`, `src/boot/release.ts`.

- Vertical arrows in talk table → all arrow keys. `src/player/conversation.ts:259`.
- Fixed free-pad list → slots depend on current actions. `src/player/pad-diagram.ts:172`, `src/entities/railway/glide.ts:149`, `src/entities/railway/hook-shot.ts:283`.
- A or X confirms a reply → A confirms or skips typing. `src/player/conversation.ts:143`.
- Empty hands do nothing on RT/click → they can harvest on the live railway. `src/player/input.ts:320`.
- 1–9 and vertical arrows in talk notes → 1–8 and all arrows. `src/player/conversation.ts:259`.
- Vertical pad directions in talk notes → all four directions. `src/player/conversation.ts:143`.
- Update Reload action → historical row. `src/features/updates.ts:6`.
- D-pad up reserved for updates in cargo note → free during play. `src/features/updates.ts:6`.
- D-pad up reserved for updates in ping note → free during play. `src/features/updates.ts:6`.
- D-pad up reserved for updates in Flag note → free during play. `src/features/updates.ts:6`.
- D-pad borrowed for updates → current release dialog has no borrowed slot. `src/boot/release.ts:24`.

- Not verified: Touch sizing and controller brand behavior on hardware. Free pad slots beyond the bindings inspected depend on the active actions.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## first-run.md

Read `src/entities/railway/arrival.ts`, `src/features/pause.ts`, `src/features/return-spot.ts`, `src/features/welcome-back.ts`.

- Current shore fall → dated shore trial. `src/entities/railway/arrival.ts`.
- Current shore greeting → dated shore trial, with the resident's line preserved. `src/entities/railway/arrival.ts`.
- Possible lobby picker → recorded intention outside the alpha. `src/features/pause.ts:258`.
- Classic return path named in returning visit → older path for prototype entries. `src/features/return-spot.ts`.
- Classic terrain-only returns → terrain-only prototype returns. `src/features/return-spot.ts`.
- Welcome back reads lockstep → reads replicated roster and railway. `src/features/welcome-back.ts:62`.
- Plaques and opening day in welcome copy → historical; current card can report connected stops and built plots. `src/features/welcome-back.ts:55–127`.

- Not verified: Exact placement/fade and camera timings across the late-return paths, every Act edge and the first-contribution timing on a device.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## player.md

Read `src/features/pause.ts`.

- HUD roster → Pause roster. `src/features/pause.ts:61`.

- Not verified: Per-pose motion metrics, clip timing and exact physical fall/camera behavior.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## pause.md

Read `src/player/you-editor.ts`, `src/player/fresh-button.ts`, `src/player/account.ts`, `src/player/pause-pages.ts`, `src/features/pause.ts`.

- Room edits both on every entry → Room edits name, and colour when there is no wardrobe. `src/player/you-editor.ts:70`.
- Start fresh can reset the room → signs in as a new guest and keeps room progress. `src/player/fresh-button.ts:18`, `src/player/account.ts:338`.
- Place and non-wardrobe builds keep old list → prototypes without wardrobe open Options. `src/player/pause-pages.ts:64`, `src/features/pause.ts:621`.
- Get unstuck on main page → More. `src/features/pause.ts:284`.
- Start fresh on main page → More. `src/features/pause.ts:284`.
- Dev shares modal → Options links Graphics, Account and More; Dev opens its dock from More. `src/features/pause.ts:284`.

- Not verified: iPad fullscreen and controller restrictions and focus behavior on physical devices.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## hud.md

Read `src/ui/ui-sound.ts`, `src/world/namespace.ts`, `src/features/updates.ts`, `src/boot/release.ts`.

- Live plaque flap → historical classic plaque sound. `src/ui/ui-sound.ts:13`, `src/world/namespace.ts:87`.
- Sticky update sticker → historical; release dialog described in Telemetry and updates. `src/features/updates.ts:6`, `src/boot/release.ts:24`.

- Not verified: Physical-device layout and exact synth and motion timing.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## identity.md

Read `src/player/you-editor.ts`, `src/features/pause.ts`, `src/world/namespace.ts (v39)`.

- Name and colour in Room with plaque updates → name in Room, live colour in You, current roster and avatar updates. `src/player/you-editor.ts:70`, `src/features/pause.ts:61`.
- Start fresh on main page → Pause → Options → More. `src/features/pause.ts:328`.
- Classic contribution rank data presented as current → data belonged to the retired classic system. `src/world/namespace.ts (v39)`.

- Not verified: Blocked-storage fallbacks and every cross-device sign-in path in a browser.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## multiplayer.md

Read `src/proto/flags.ts`, `src/player/hud.ts`, `server/src/server.ts`, `src/sim/railway-away.ts`, `server/src/host/hosted-room.ts`, `src/net/ws-room.ts`, `src/world/namespace.ts`, `docs/plans/alpha-wrap-up.md`, `src/player/account.ts`, `src/boot/release.ts`, `src/world/rules/boogler.ts`, `src/world/namespace.ts (v11)`, `server/src/host/rooms.ts`, `src/features/identity.ts`, `server/src/host/world-host.ts`, `server/src/host/host-away.ts`, `src/netplay/net.ts`, `src/world/railway-namespace.ts`, `server/src/store.ts`.

- Standalone classic URL and headless beach default → historical, headless defaults to boogle. `src/proto/flags.ts:7–17`.
- Room full status abbreviated → exact player-visible status. `src/player/hud.ts:93`.
- Room ticks until unload → railway pauses first and later unloads. `server/src/server.ts:86`, `src/sim/railway-away.ts:15`, `server/src/host/hosted-room.ts:135`.
- Pid in WebSocket URL → authenticated device session after socket opens. `src/net/ws-room.ts:113–124`.
- Namespace bumps described as current → world v99 frozen for alpha. `src/world/namespace.ts:178`, `docs/plans/alpha-wrap-up.md`.
- Legacy pid/key keys → `boogle.account` with tab-only fallback. `src/player/account.ts:6–75`.
- Legacy update guard → release retry storage keyed by target build. `src/boot/release.ts:44`.
- Boogler position transient → position and facing saved. `src/world/rules/boogler.ts:78`, `src/world/namespace.ts (v11)`.
- Browser-generated pid in URL → server-issued session with `auth` message. `src/player/account.ts:6,215,261`, `src/net/ws-room.ts:120`, `server/src/host/rooms.ts:269`.
- Another-tab wording → exact another-tab-or-device wording. `src/features/identity.ts:63`.
- Accounts not built → optional PIN accounts are built; old transfer and deletion proposals remain recorded. `src/player/account.ts:268–318`.
- Helper bank works while unloaded → railway grants one away credit on wake. `server/src/host/world-host.ts:49–53`, `server/src/host/host-away.ts:11–19`.
- v44 room paths → `rail-v99-` for railway and `v99-` for ordinary rooms. `src/netplay/net.ts:367`, `src/world/railway-namespace.ts:5–13`.
- v02 file and snapshot paths → `rail-v99-` paths for live railway. `src/world/railway-namespace.ts:5`, `server/src/store.ts:33`.

- Not verified: The quoted 8% historical CPU measurement, live reconnect or rollback timing, and the legacy v02 cleanup path. No live room or saved checkpoint was exercised.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## tech.md

Read `src/render/scene.ts`, `package.json`, `dev/check.ts`, `protos/protos.ts`, `.github/workflows/smoke.yml`.

- WebGPU only → WebGL 2 fallback also available. `src/render/scene.ts:17`.
- Unversioned TypeScript and Vite → package-pinned versions. `package.json:152`.
- Check list omitted level, asset and prefab checks → lists them. `dev/check.ts:12`.
- Ride points to playable wagon → retired wagon catalog entry. `protos/protos.ts:80`.
- Nightly two-tab Smoke → daily and post-deploy asset, identity, room and headless boot checks. `.github/workflows/smoke.yml:3`.

- Not verified: Live deployment and dashboard output, current availability of every look fixture, and any time taken by CI. Workflow declarations were read.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## telemetry-and-updates.md

Read `src/features/telemetry.ts`, `src/features/playdata.ts`, `src/debug/netdebug.ts`, `src/boot/release.ts`, `src/features/updates.ts`.

- Lead or client connection role → client on server transport. `src/features/telemetry.ts:81`.
- Default called an effective Place prototype → live railway and active prototype pages. `src/features/playdata.ts`.
- Debug room shows lead → transport, clock, RTT and build diagnostics. `src/debug/netdebug.ts:25`.
- Five-minute check and delayed reload → matched Pages and host release recovery. `src/boot/release.ts:24–87`.
- Current Reload button and borrowed glyph → historical. `src/features/updates.ts:6`, `src/boot/release.ts:24`.

- Not verified: Delivery on a live server, receipt of keepalive or beacon batches, long-session caps and end-to-end convergence on a device.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## net.md

Read `src/proto/flags.ts`, `protos/protos.ts`.

- Current policy phrasing in retired chapter → applies only to prototypes that still run. `src/proto/flags.ts:22`, `protos/protos.ts:66`.
- Retirement only implied for raw URL → `?proto=net` no longer loads the experiment. `src/proto/flags.ts:22`, `protos/protos.ts:66`.

- Not verified: Historical numbers, retired paths and links were preserved as an archive.
- Cross-references: The main index overview still names net and wagon as flagged prototypes.
- Possible game defects: None identified in this pass.

## glossary.md

Read `src/README.md`, `src/world/railway-predict.ts`, `server/src/host/railway-requests.ts`, `server/src/host/world-host.ts`, `src/world/namespace.ts (v44)`, `DESIGN.md`, `src/world/rules/types.ts`, `server/src/host/host-checkpoint.ts`, `src/world/sync.ts`.

- Adapter defined as lockstep view → client inputs and presentation for rules or replicas. `src/README.md`, `src/world/railway-predict.ts`.
- Edit defined as replayed op → historical; live commands return receipts and replicas. `server/src/host/railway-requests.ts:297`.
- Host stamps edits → server accepts commands and checkpoints state. `server/src/host/world-host.ts`.
- Host field current → historical presence field. `src/world/namespace.ts (v44)`.
- Lead current → retired at v44. `src/world/namespace.ts (v44)`.
- Four older sync kinds → Local, Owner and Server are current. `DESIGN.md:54–60`.
- Rules modules described solely as lockstep half → rules or saved state. `src/world/rules/types.ts:12`.
- Joiners receive saved snapshot → joiners receive replicas. `server/src/host/host-checkpoint.ts:73`, `src/world/sync.ts:26`.

- Not verified: Historical grid dimensions, Perch behavior and Wary threshold were left as glossary records.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## mismatches.md

Read `src/world/namespace.ts`, `src/net/ws-room.ts`, `.github/workflows/smoke.yml`.

- Earlier audit dated 3 November → appended v99 recheck on 30 November, preserving earlier notes. `src/world/namespace.ts:178`, `src/net/ws-room.ts:120`, `.github/workflows/smoke.yml:3`.

- Not verified: The historical recheck was left intact, including its paths and older CI references.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## status.md

Read `src/world/namespace.ts`, `docs/plans/alpha-wrap-up.md`.

- Roadmap only → alpha checkpoint, v99 freeze and four named suspensions. `src/world/namespace.ts:178`, `docs/plans/alpha-wrap-up.md:117`.

- Not verified: Future alpha acceptance and wind-down completion are outside this pass.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.

## game-design.md

Read `protos/protos.ts`, `src/proto/flags.ts`.

- Net prototype listing → explicitly retired. `protos/protos.ts:69`.
- Place prototype listing → Threefold Reach and live alias. `src/proto/flags.ts:7`.

- Not verified: The overview and pillars were outside the assigned index edit. The overview still names retired net and wagon flags and describes every room as running a lockstep world.
- Cross-references: None identified in this pass.
- Possible game defects: None identified in this pass.
