> **Status: proposed (2026-11-28).** Light one-pass brainstorm (one agent, three lenses: Play Designer, Systems Architect, Creative Director) and author design review for Lane C Part 13, following Parts 1–4 on Home ([lane-c](../plans/lane-c.md)), Part 5 on Ring Island ([lane-c-next](lane-c-next.md), #2691, v85), Part 6 on High Gorge ([lane-c-part6](lane-c-part6.md), #2710, v87), Part 7 on Canopy Town ([lane-c-part7](lane-c-part7.md), #2741, v90), Part 8 "Towns come alive" ([lane-c-part8](lane-c-part8.md), #2752, zero bump), Part 9 on Port Quay ([lane-c-part9](lane-c-part9.md), #2783, v92), Part 10 "Readable Staked Plots" ([lane-c-part10](lane-c-part10.md), #2790, zero bump), Part 11 Ring Island's freight-staked Plot 2 ([lane-c-part11](lane-c-part11.md), building on `codex/lane-c-part11` as world v94), and Part 12 High Gorge's freight-staked Plot 2 ([lane-c-part12](lane-c-part12.md), queued as world v95) for [course-change](../plans/course-change.md#lane-c-towns-are-the-hangout). Baseline: `origin/main` `abd44ac29` (includes #2814). All building names, board words and prompts remain `[placeholder]` for the owner ([d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s)); none of The Boogler's copy is touched.

# Lane C Part 13: Second-Visit & Shared Toys

## Pitch

Parts 5 through 9 gave all four outer hub towns their first room-picked hangouts, and Parts 8 and 10 brought Home's Round alive and made every unbuilt choice plot readable. Yet on a second visit to the outer hubs — or when a returning friend drops in at the halt where friends are working — four verified toy gaps still make those built outer-town hangouts feel strangely quiet or out of sync: Canopy Town's three Bounce Net hoops are silent props with no pass-through detection; Ring Island's seven folk stand motionless when the Signal Bellhouse rings or a hangout finishes; High Gorge's three Canyon Hook-Perch rings play only the generic mechanical latch; and Port Quay's Quay Buoy-Alley runs a separate local ball and pin simulation on every browser tab, so two friends bowling together see different rolls and different pins fall.

**Part 13 closes all four gaps with ZERO railway rule changes, ZERO server edits, and ZERO `WORLD_NS` bump, split into two small builds that stay 100% off Part 11 and Part 12's files:**

1. **Build 1 — View-Only Outer-Hub Toy Polish (Local only, starts today beside Part 11 & Part 12, ships on one proof look each with no independent review):**
   - **Canopy Bounce Net hoops** (`src/entities/route-greybox/canopy-town-toys.ts`): swept pass-through detection on all 3 hanging hoops (for local Buddy and visible `remotes`), ascending `windChime` notes, hoop sway + pennant flare, leaf-glints, and a local 3-hoop glide chord + burst (zero HUD score).
   - **Ring Island folk hangout cheers** (`src/entities/ring-folk/view.ts`): idle crew and Hooter turn toward the hangout and hop-cheer (`folk.ts`'s existing `cheer` pose) when Signal Bellhouse (`slot 16` or Part 11's spare `slot 17`) rings or a Ring Island hangout finishes construction, wired via existing `localTownPulls` and `room.onMessage` without touching `src/entities/ring-island/*`.
   - **High Gorge hook-ring chain chimes** (`src/entities/railway/hook-shot.ts`): ascending `windChime` notes + glint burst when hooking `gorge-0`, `gorge-1`, or `gorge-2`, plus a celebratory chord on chaining all 3 distinct rings within 10 s, wired in `hook-shot.ts` without touching `gorge-town-plots.ts`.
2. **Build 2 — Shared Quay Buoy-Alley (Owner-synced over client presence key `quayBall`, zero server edits, zero `WORLD_NS` bump, independent review + two-tab proof):**
   - Promotes Port Quay's `Quay Buoy-Alley` ball and 6-pin bitmask to **Owner that changes hands** (`createOwnerSync`, matching `src/entities/frisbee/state.ts`) so both friends see the same roll, the same scattered pins, and the same lever/strike reset.

**Checkpoint lens ("a guest helps in two minutes", [backlog](../backlog.md#the-checkpoint-we-work-toward)):** None of these four items sits at the Camp ridge or Home's Round where a first-time guest lands on minute 1 (Parts 8 and 10 already covered Home). Instead, they pay off for a **returning friend or mid-route drop-in** arriving at Ring Island, High Gorge, Canopy Town, or Port Quay in their first minutes at an outer hub — and Build 1 fills a free view-only slot on the Mac (`Music Man`) right beside Part 11 (v94) and Part 12 (v95) ([d-2026-11-28-backlog-beyond-rail-rules](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules)). Hangout toys stay optional fun and never count as a `first contribution` (DESIGN 2 & 3).

**Principles served:** Core loop ("choice and hanging out live in the towns, where every building adds something to do"), **2. Physics toys are optional fun**, **3. Side activities are never required**, **7. Telegraph everything**, **8. Enjoyable alone and together**, **10. Slapstick over precision**, **11. Show, don't tell**, and **Pick how each feature shares state** (Local for views/flourishes, Owner for shared physics toys). **Principles bent:** None.

## Gut question

When a returning friend steps off a train at Canopy Town, Ring Island, High Gorge, or Port Quay and messes with the town's built hangout — gliding through hoops, ringing the bell, chaining canyon hooks, or bowling a buoy ball beside a partner — does the outer hub answer back with the same playful life and shared slapstick as Home's Round?

---

## Verified code gaps

Checked directly against `origin/main` (`abd44ac29`):

| Claimed gap (from Part 12) | Verified? | Exact file & lines | What the code does today |
| --- | --- | --- | --- |
| Canopy Bounce Net's 3 hoops have no pass-through detection | **Yes** | `src/entities/route-greybox/canopy-town-toys.ts:59-80, 123-160` | Lines 59–80 build 3 hoops (`TorusGeometry(1.55, 0.09)` + 12 teal/orange pennants each) at `rings`-local `(6, 8, 3)`, `(12, 6, 3)`, `(18, 4, 3)` rotated `Math.PI / 2` around Y. `update()` (123–160) only checks the porch bounce pad (`body.velocity.y = 20`) and Wind Chime; zero hoop pass-through, audio, or sway exists. |
| Port Quay's `buoy-alley.ts` is local to each page | **Yes** | `src/entities/route-greybox/buoy-alley.ts:2-94`, `src/entities/route-greybox/quay-town-toys.ts:47, 118-134`, `src/entities/route-greybox/quay-town-plots.ts:39-44` | Each tab creates its own `createBuoyAlley()` instance and feeds `me.body.position` + lagged `remotes` into `model.update(dt, poses)`. Rolls, pin scatters, and `Reset buoy pins` (`toys.reset`) are 100% local; two tabs diverge immediately on any kick or reset. |
| `ring-folk` does not cheer | **Yes** | `src/entities/ring-folk/view.ts:106-111, 126, 231-248`, `src/place/folk.ts:844, 1125-1129` | Ring Island's 6 crew + Hooter are created via `addLooker` (`job === 'looker'`). `folk.ts:1127`'s `cheerAround` only matches `g.job === 'stroll'`, `folk.ts:844` skips `looker` in the brain loop, and `ring-folk/view.ts:243` sets `g.mood = 'idle'` every frame when not walking. |
| High Gorge's hook rings do not chime | **Yes** | `src/entities/route-greybox/gorge-town-plots.ts:115-128`, `src/entities/railway/hook-shot.ts:176-192, 244-245`, `src/entities/railway/hook-view.ts:235-246` | `gorge-town-plots.ts` registers `gorge-0`, `gorge-1`, `gorge-2` in `gorgeHookRings`. `hook-shot.ts` and `hook-view.ts` play only the generic `hookFire` / `hookLatch` sounds on every ring, with no musical chime or 3-ring chain payoff. |

---

## Best suggestions (ranked)

1. **`[Systems]` Split Part 13 into Build 1 (view-only local pass: Canopy hoops, Ring folk cheers, Gorge hook chimes) and Build 2 (Owner-synced `Quay Buoy-Alley` on presence key `quayBall`).** *Why:* Build 1 is 100% Local, touches zero Part 11/12 files, needs no independent review ([d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews)), and can start today on the Mac beside Part 11 (v94) and Part 12 (v95). Build 2 adds a shared presence field that can desync two players, so keeping it as its own small build gives it a clean independent review and two-tab proof without holding up Build 1.
2. **`[Play]` + `[Creative]` Give Canopy Bounce Net's 3 hoops swept pass-through chimes, hoop sway, pennant flare, and a wordless 3-hoop glide flourish (watching friends trigger them too).** *Why:* Right now the three colourful hoops hanging over the clearing promise a *Super Mario Odyssey* / *Pilotwings* glide line and deliver silence. Swept segment detection with a generous `1.75 m` radius (DESIGN 10) plus ascending `windChime` notes and a 3-hoop `chordSound` + leaf-glint burst completes the loop without adding a HUD score or touching Canopy's plot logic.
3. **`[Systems]` + `[Creative]` Wire `ring-folk/view.ts` directly to `localTownPulls`, `{ t: 'bell', id: 16 | 17 }`, and live `Plot` `16`/`17` completion, driving `folk.ts`'s existing `cheer` pose without touching `src/entities/ring-island/*` or `src/place/folk.ts`.** *Why:* Keeps Build 1 100% disjoint from Part 11 (`codex/lane-c-part11` edits `ring-island/town-plots.ts`, `index.ts`, `view.ts`), automatically covers Part 11's spare Bellhouse on slot `17`, and turns Ring Island's seven crew into an in-world audience (`comedy-in-games.md` #8) across the 37 m yard.
4. **`[Systems]` + `[Play]` Put High Gorge's `gorge-*` hook-ring chain chimes in `src/entities/railway/hook-shot.ts` rather than `gorge-town-plots.ts`.** *Why:* Keeps Build 1 100% disjoint from Part 12 (which edits `gorge-town-plots.ts`), fires on the instant of hook press (owner call "Instant feedback"), and naturally pairs with Part 6's cowbell raft and Part 12's upcoming splash-rings.
5. **`[Systems]` + `[Play]` Sync `Quay Buoy-Alley` in Build 2 via `createOwnerSync` on presence key `quayBall` (`e, p, v, q, pins` 6-bit mask) with zero server edits and zero `WORLD_NS` bump.** *Why:* `server/src/host/hosted-room.ts:249-261` relays client presence objects verbatim (overwriting only `pid`), so `quayBall` needs no server change or world wipe. Reusing `createOwnerSync` (just like `src/entities/frisbee/state.ts`) gives two friends identical rolls, pin topples, and lever resets at Port Quay.

### Real tensions resolved

- **Part 11 & Part 12 file overlap on Ring Island and High Gorge:** `[Systems]` verified from `git diff --name-only origin/main...codex/lane-c-part11` and [lane-c-part12.md](lane-c-part12.md#shape) that Part 11 edits `src/entities/ring-island/{town-plots,index,view,second-plot,hangout-building}.ts`, `src/render/machine-sfx.ts`, and `test/quay-hangout.test.ts`, while Part 12 edits `src/entities/route-greybox/gorge-town-plots.ts`. **Resolved:** Route Ring Island folk cheers strictly inside `src/entities/ring-folk/view.ts` (consuming existing `localTownPulls` and `room.onMessage`), route High Gorge hook chimes strictly inside `src/entities/railway/hook-shot.ts` (reusing existing `windChime` and `chordSound` with zero edits to `machine-sfx.ts`), and put Build 2's tests in a new `test/quay-alley-sync.test.ts`. Zero code or test file overlaps Part 11 or Part 12.
- **One build vs. two builds for the shared Quay buoy ball:** `[Play]` asked whether all four items could ship in one branch; `[Systems]` flagged that under [d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews), pure view-only items ship on one proof look each without an independent review, whereas Owner-synced `quayBall` can desync two players and requires an independent review + two-tab proof. **Resolved:** Split into **Build 1** (view-only, starts today) and **Build 2** (shared Quay Buoy-Alley, follows right after or runs in its own slot).
- **Presence field lifecycle when Port Quay streams out:** `[Systems]` noted `addPresenceField` and `createOwnerSync` (`src/netplay/owner-sync.ts:28-29`) have module lifetime (no unregister). **Resolved:** Mirror `src/entities/frisbee/state.ts` — keep a module-level `quay-alley-sync.ts` singleton whose getter returns `null` whenever Port Quay's Buoy-Alley is unmounted, inactive, or not owned by this tab ([room-safety.md](../agents/room-safety.md): "Leave a presence field set. The getter returns `null` when the thing stops").

---

## Shape

### 1. Split into builds & Part 11/12 disjointness

- **Recommended first build (starts today beside Part 11 & Part 12):** **Build 1 — View-Only Outer-Hub Toy Polish** (Canopy Bounce Net hoops + Ring Island folk hangout cheers + High Gorge hook-ring chimes). 100% **Local**, zero wire/presence/server/rule changes, zero `WORLD_NS` bump, ships on one proof look per item with **no independent review**.
- **Recommended second build (its own small build):** **Build 2 — Shared Quay Buoy-Alley**. **Owner that changes hands** (`createOwnerSync`, presence key `quayBall`), zero server edits, zero `WORLD_NS` bump, requires **one independent review** + **two-tab proof** because it synchronizes shared toy state across tabs.

**Disjointness check against Part 11 (`codex/lane-c-part11`, v94) and Part 12 (`lane-c-part12`, v95):**
- **Part 11 edits:** `src/sim/railway-*.ts`, `src/world/{namespace,railway-server}.ts`, `server/src/host/hosted-room.ts`, `src/entities/railway/{freight-view,halt-yard-view}.ts`, `src/entities/ring-island/{hangout-building,index,second-plot,town-plots,view}.ts`, `src/entities/town/choice-plot-cues.ts`, `src/prefab/builders/town-court.ts`, `src/render/machine-sfx.ts`, `dev/level/ring.ts`, `docs/game-design/{place,trade}.md`, `test/quay-hangout.test.ts` (and rail/ring tests & fixtures).
- **Part 12 edits:** `src/sim/railway-*.ts`, `src/world/{namespace,railway-server}.ts`, `server/src/host/hosted-room.ts`, `src/content/levels/gorge.ts`, `src/prefab/builders/town-court.ts`, `src/entities/railway/freight-view.ts`, `src/entities/route-greybox/gorge-town-plots.ts` (and optional `gorge-town-toys.ts`), `dev/level/route-leg2.ts`, `docs/game-design/trade.md`.
- **Part 13 Build 1 edits (0 code/test overlap):**
  - `src/entities/route-greybox/canopy-town-toys.ts`, new `src/entities/route-greybox/canopy-hoops.ts`, new `test/canopy-hoops.test.ts`
  - `src/entities/ring-folk/view.ts`, `src/entities/ring-folk/shape.ts`, new `test/ring-folk-cheer.test.ts`
  - `src/entities/railway/hook-shot.ts`, new `src/entities/railway/gorge-hook-chime.ts`, new `test/gorge-hook-chimes.test.ts`
  - *(Note: `docs/game-design/trade.md` is also touched by Part 11/12; update it in a clean 3-line additive note on rebase, or fold into `docs/game-design/trade.md` once Part 11 lands.)*
- **Part 13 Build 2 edits (0 code/test overlap):**
  - `src/entities/route-greybox/buoy-alley.ts`
  - new `src/entities/route-greybox/quay-alley-sync.ts`
  - `src/entities/route-greybox/quay-town-toys.ts`
  - `src/entities/route-greybox/quay-town-plots.ts`
  - new `test/quay-alley-sync.test.ts`

### 2. Sync kind summary

| State | Build | Kind | Authority | Saved |
| --- | --- | --- | --- | --- |
| Canopy hoop pass-through chimes, hoop sway, pennant flare & 3-hoop glide `Set<number>` | Build 1 | **Local** (derived from `me.body.position` + existing Owner `remotes` avatars) | Each tab | No |
| Ring Island folk hangout cheers (`g.mood = 'cheer'`, `g.cheer`) | Build 1 | **Local** (triggered by existing `localTownPulls`, `{ t: 'bell', id: 16 \| 17 }`, and replicated `Plot` completion) | Each tab | No |
| High Gorge `gorge-*` hook-ring chimes & 10 s 3-ring chain `Set<string>` | Build 1 | **Local** (triggered on local hook press in `hook-shot.ts`) | Each tab | No |
| Port Quay `Quay Buoy-Alley` ball pose `(x, z, vx, vz)` & 6-pin bitmask `pins` (`0..63`) | Build 2 | **Owner that changes hands** (`createOwnerSync` on new presence key `quayBall`) | Current owner tab | No |
| Port Quay pin scatter tumble animation & `thump` / `bell` audio | Build 2 | **Local** (edge-triggered on `0 -> 1` bit changes in `pins`) | Each tab | No |

### 3. Shared Quay Buoy-Alley sync contract (Build 2)

Per [sync.md](../agents/sync.md), [room-safety.md](../agents/room-safety.md), and [mixed-builds.md](../agents/mixed-builds.md):

- **Sync kind & wire shape:** **Owner that changes hands** using `createOwnerSync` (`src/netplay/owner-sync.ts`), mirroring `src/entities/frisbee/state.ts`. Registers one untaken presence key `quayBall` via `addPresenceField('quayBall', ...)` and `onRemotePresence((r, pr, time) => ...)` in `src/entities/route-greybox/quay-alley-sync.ts`.
  - Payload: `{ e: number, p: [x, 0, z], v: [vx, 0, vz], q: [0, 0, 0, 1], pins: number }` (alley-local metres rounded to `r2`, `pins` = 6-bit integer `0..63`, `1 << i` means pin `i` is down).
  - Returns `null` whenever Port Quay's Buoy-Alley is not mounted/active (`active !== 13`) or `!state.mine` (obeys `room-safety.md`: never leave a presence field set when stopped).
  - Receiver validates `Number.isSafeInteger(c.e) && c.e >= 0 && c.e < 2 ** 48`, finite bounded `p` (`|x| < 10, |z| < 20`), bounded `v` (`<= 40`), and `Number.isSafeInteger(c.pins) && c.pins >= 0 && c.pins <= 63` before passing to `owner.hear(...)`.
- **Who owns the ball and pins:** Exactly one tab simulates `createBuoyAlley()` at a time. Whoever's local Buddy kicks/bumps the ball (speed `>= 0.8 m/s`, within `0.86 m` of ball), knocks a standing pin directly (within `0.67 m`), or pulls `Reset buoy pins` calls `owner.claim('sim')` (incrementing `e`), applies the kick/reset immediately (zero input lag), and publishes `quayBall` at 20 Hz. Followers smooth `(p, v)` via `createSnaps` (`INTERP_MS`, `extrapolateMs: 120`) and reconcile `pins` bit-by-bit (`0 -> 1` starts the local topple + `thump`, all 6 down plays `bell`, `non-zero -> 0` snaps pins upright).
- **What a late joiner sees:** `hosted-room.ts` sends every connected peer's latest stored presence on join. The late joiner receives the owner's `quayBall`, snaps the ball to `p`, and sets any already-down pins (`(pins & (1 << i)) !== 0`) directly to their resting downed state (`age = 2`) with **no phantom `thump` or `bell`** on first read. If nobody owns it yet, after `JOIN_WAIT_MS` (1500 ms) the visible peer with the lowest peer label adopts it at the tee.
- **What happens when the owner leaves mid-roll:** `onPeerRemoved` drops the departing peer (`owner-sync.ts:65`). Remaining tabs keep the last sampled `(p, v)` and `pins` mask; after `ORPHAN_WAIT_MS` (600 ms), the visible peer with the lowest peer label runs `adoptOrphan()`, claims `e + 1`, and finishes the roll and any 6 s strike auto-reset cleanly from that exact `(p, v, pins)` state.
- **Server / wire / mixed-build impact:**
  - **Server files changed:** **None.** `server/src/host/hosted-room.ts:249-261` relays `m.d` presence objects verbatim (overwriting only `pid`) up to 64 KB — no server whitelist, no new `ops.define`, no `WORLD_NS` bump.
  - **Client wire change:** Adds one optional presence field `quayBall` (client-only).
  - **Mixed builds (web ahead of server for some minutes):** Per [mixed-builds.md](../agents/mixed-builds.md), Boogle carries no compatibility shims, and because Build 2 touches no server file or `WORLD_NS`, no server deploy is needed. During any brief window where one tab is on the new web build and another tab hasn't reloaded yet, `hosted-room.ts` relays `quayBall` harmlessly: the old tab ignores the unknown key and keeps its local alley, while the new tab runs normally with zero errors or disconnects until the old tab reloads.
- **Ranking against leaving the alley local:** **Worth doing as Build 2, not ahead of Build 1.** Leaving the alley local means two friends bowling side-by-side at Port Quay immediately disagree on whether a roll was a strike or whether the reset lever worked — breaking DESIGN 8 ("Enjoyable alone and together") at a flagship hangout. Because it needs zero server edits and zero world wipe (~80 lines reusing `createOwnerSync`), Build 2 is cheap and well-contained; keeping it second lets Build 1 ship immediately with no review bottleneck.

### 4. Detailed spec for each view-only item (Build 1)

| Item | Player sees & hears | Trigger & numbers | Reuses | Files touched | Low Detail & Reduced Motion |
| --- | --- | --- | --- | --- | --- |
| **1. Canopy Bounce Net hoops** | Passing hoop `i` (`0, 1, 2`): ascending `windChime` (`beat = i`), hoop swings (`rot.z = 0.24 * sin(14t) * exp(-3.5t)` for `1.2 s`), 12 pennants flare (`scale.y` `+25%` decaying over `0.8 s`), 8 leaf-glint `chips`. All 3 hoops in one run: `chordSound` + 18 leaf-glint `chips` (zero HUD score). | Swept segment (`prev -> curr`, guarded by `dist <= 8 m` to ignore teleports) crossing `rings`-local plane `x = 6 + i * 6` within `r <= 1.75 m` (1.55 m torus + 0.20 m slapstick margin). Checked for `me.body` and visible `remotes`. Per-hoop cooldown `0.6 s` per player; 3-hoop `Set<number>` resets on landing (`me.coyote > 0` for `> 0.15 s`) or `12 s` after first hoop. | `windChime` (`machine-sfx.ts`), `chordSound` (`honk.ts`), `chips` (`particle-effects.ts`), `remotes` (`net.ts`), `reducedMotion` (`constants.ts`), `lowerParticleDetail` (`particles.ts`) | `src/entities/route-greybox/canopy-town-toys.ts`, new `src/entities/route-greybox/canopy-hoops.ts`, new `test/canopy-hoops.test.ts` | **Low Detail:** halves `chips` (`8 -> 4`, `18 -> 8`); audio & sway stay full. **Reduced motion:** no hoop sway, no pennant flare, no `chips`; ascending chimes & 3-hoop chord stay. |
| **2. Ring Island folk cheers** | Idle standing/resting crew (up to 6) and Hooter turn toward `RING_HANGOUT` and perform `folk.ts`'s staggered ballistic hop + arms-up cheer for `1.4 s`. Silent on its own (bell / build fanfare provides audio). | Fired when `ringIslandNear.mounted` and: (a) `localTownPulls` fires for `slot 16` or `17`, (b) `room.onMessage` delivers `{ t: 'bell', id: 16 \| 17 }`, or (c) `Plot` `16` or `17` crosses live completion (`tick - row.at >= TRADE.buildTicks`, edge-only, never on first read/restore). Global cooldown `3.0 s`; duration `1.4 s`. Skips any crew `walking` or `talking`, and skips Hooter while `hooterGuide.speaking()` or `whistled > 0`. | `folk.ts` `case 'cheer'` pose (`folk.ts:986-999`), `localTownPulls` (`signal-state.ts`), `onRoomReady` (`net.ts`), `RING_HANGOUT` (`railway-ring-layout.ts`), `reducedMotion` (`constants.ts`) | `src/entities/ring-folk/view.ts`, `src/entities/ring-folk/shape.ts`, new `test/ring-folk-cheer.test.ts` | **Low Detail:** identical (zero extra draws or particles). **Reduced motion:** sets `g.cheer = 0` and `g.mood = 'wave'` for `1.4 s` while turning toward the hangout (grounded wave, no vertical hop). |
| **3. High Gorge hook-ring chimes** | Hooking `gorge-0`, `gorge-1`, or `gorge-2`: instant ascending `windChime` (`beat = chainStep`, `0..2`) + 6 glint `chips` at `ring.at`. Hooking all 3 distinct `gorge-*` rings within `10 s`: celebratory `chordSound` + 14 glint `chips` at the 3rd ring (zero HUD score), then resets chain. | Local `press(ring)` in `hook-shot.ts` when `ring.id.startsWith('gorge-')`. Chain window `10 s` from last `gorge-*` pull; per-ring repeat cooldown `0.5 s` so cancel-rehook spam never floods audio. Any order of the 3 rings completes the chain. | `windChime` (`machine-sfx.ts`), `chordSound` (`honk.ts`), `chips` (`particle-effects.ts`), `gorgeHookRings` (`hook-path.ts`), `reducedMotion` (`constants.ts`), `lowerParticleDetail` (`particles.ts`) | `src/entities/railway/hook-shot.ts`, new `src/entities/railway/gorge-hook-chime.ts`, new `test/gorge-hook-chimes.test.ts` | **Low Detail:** halves `chips` (`6 -> 3`, `14 -> 6`); chimes stay full. **Reduced motion:** no `chips`; ascending chimes & 3-ring chord stay. |

### 5. Solo vs. two friends

- **What a solo player gets:** Gliding off Canopy's Bounce Net through the 3 hanging hoops finally sings and flutters with a 3-hoop chord payoff; ringing Ring Island's Signal Bellhouse (or finishing a hangout there) makes Rivet, Squint, Hooter, and the crew turn and cheer across the yard; swinging across High Gorge's 3 hook rings plays an ascending 3-ring chain into the cowbell raft; and Port Quay's Buoy-Alley works identically solo (zero change to solo feel).
- **What two friends get that one does not:** At Canopy Town, watching a friend glide through the hoops triggers the hoop sway, pennant flare, leaf-glints, and chime on your screen via `remotes` (fun to spectate, `minigames-and-physics-minigames.md` #6). At Ring Island, one friend ringing the Signal Bellhouse makes the whole Ringworks crew cheer while the other friend stands in the square. At Port Quay (Build 2), both friends finally bowl on **one shared lane** — taking turns kicking the same ball, watching the same pins scatter, and resetting the rack for each other with one lever pull.

### 6. What this leaves for Part 14 (one line)

- **Part 14 — Port Quay or Canopy Town freight-staked second plot (world bump v96, Saltpan salt → Port Quay on `cave` or Gorge copper → Canopy Town after `wall`, reusing Part 12's `yardAtStop` multi-yard machinery).**

### 7. Risks & containment

- *Canopy hoop false-triggers on teleport or spawn:* Guard swept segment checks with `prevValid && dist <= 8 m` and per-hoop `0.6 s` cooldown, matching `ball-targets.ts`'s swept guard.
- *Ring folk cheer fighting Hooter's shift whistle or active dialogue:* Never overwrite `g.mood` when `walking`, `talking`, `hooterGuide.speaking()`, or `whistled > 0`, and never fire on first read or restore (edge-only on `Plot` completion).
- *Build 2 `quayBall` presence leak after leaving Port Quay or unmounting:* Return `null` from `addPresenceField('quayBall', ...)` whenever `!enabled || !mine`, and release ownership on `disable` / unmount.
- *Build 2 phantom audio on late join:* Track `hydrated` per mount so the first remote `quayBall` snapshot snaps `pins` silently (`age = 2`) without playing `thump` or `bell`.

---

## Done means

### Build 1 (View-only, local — one proof look per item, no independent review)
1. **Canopy Bounce Net hoops (`--rail-seed canopy-reached`, `--eval` buying `slot 48, kind 10`):** Launch off the bounce net and glide through hoop 0 (or all 3 hoops); still/motion sheet shows the hoop swayed + leaf-glint burst, and console/eval probe confirms ascending chime calls + 3-hoop chord with zero HUD score.
2. **Ring Island folk cheers (`--rail-seed ring-joined`, `--eval` buying `slot 16, kind 7` and pulling Signal Bellhouse):** Still from the Ringworks square within `1.0 s` of the bell pull shows idle crew members turned toward `RING_HANGOUT` mid-cheer (`mood === 'cheer'`, arms raised/hopping), and confirms `whistled`/talking guards + `reducedMotion` wave fallback.
3. **High Gorge hook-ring chimes (`--rail-seed gorge-reached`, `--eval` buying `slot 32, kind 9`):** Hook `gorge-0 -> gorge-1 -> gorge-2`; eval probe confirms ascending `windChime` beats `0, 1, 2` + 3-ring `chordSound` and glint burst in still.
4. **Checks:** Pure unit tests (`test/canopy-hoops.test.ts`, `test/ring-folk-cheer.test.ts`, `test/gorge-hook-chimes.test.ts`) + `node dev/ship-check.ts` green; zero `src/sim/`, `server/src/`, `WORLD_NS`, Part 11, or Part 12 code overlap.

### Build 2 (Shared Quay Buoy-Alley — independent review + two-tab proof)
1. **Two-tab shared roll & reset (`--rail-seed port-reached`, `--eval` buying `slot 64, kind 13` on Tab A & Tab B):** Tab A kicks the buoy ball down the lane; two-tab proof shows Tab A and Tab B matching ball position and identical downed-pin bitmask, then Tab B pulls `Reset buoy pins` and both tabs snap all 6 pins upright and ball to tee.
2. **Late join & orphan handoff:** Unit tests in `test/quay-alley-sync.test.ts` prove `quayBall` validation, claim/handoff on kick and reset, silent late-join snap (zero phantom `thump`/`bell`), `null` presence on disable, and `adoptOrphan` continuing a mid-roll ball when the owner drops.
3. **Checks:** `node dev/ship-check.ts` + `npm run test:net` green; zero `server/src/` or `WORLD_NS` diff; independent review pass.

---

## Open questions

Each proceeds on its recommendation unless the owner says otherwise; nothing waits for a playtest, and none requires a new reward kind, currency, score, fast travel, or story.

1. **Split Part 13 into Build 1 (view-only local pass: Canopy hoops, Ring folk cheers, Gorge hook chimes — starting today beside Part 11/12 with no independent review) and Build 2 (Owner-synced `Quay Buoy-Alley` on presence key `quayBall`, with an independent review and two-tab proof)?**
   - **Recommended:** **Yes.** Lets Build 1 ship immediately on the Mac with zero netcode risk and zero Part 11/12 file overlap, while giving Build 2's shared physics sync the independent review and two-tab proof it needs under `d-2026-11-28-faster-reviews`.
   - Answer: ___
2. **Promote Port Quay's `Quay Buoy-Alley` to Owner sync (`createOwnerSync` on client presence key `quayBall`, zero server edits, zero `WORLD_NS` bump) in Build 2 rather than leaving the alley local?**
   - **Recommended:** **Yes.** Costs ~80 lines reusing `createOwnerSync` with zero server/world bump, and fixes a jarring co-op mismatch when two friends bowl together at Port Quay.
   - Answer: ___
3. **Keep Canopy's 3-hoop glide flourish and High Gorge's 3-ring hook chain strictly audiovisual (ascending chimes + chord + glints, zero HUD score or reward), matching Part 8's Caddy Shed 3-cup stroll?**
   - **Recommended:** **Yes.** Preserves DESIGN 2 & 3 (optional fun, no scores/rewards) and avoids any HUD clutter or sim state.
   - Answer: ___
4. **Have Ring Island's folk cheer on Signal Bellhouse pulls (`slot 16` and Part 11's spare `slot 17`) and live Ring Island hangout completions — skipping walking, talking, and Hooter's whistle, and using a grounded wave under reduced motion?**
   - **Recommended:** **Yes.** Gives Ring Island an in-world audience across the 37 m yard without touching `src/entities/ring-island/*` (zero Part 11 overlap) or disrupting the crew's staring rota.
   - Answer: ___

---

## Parked

- **Part 14 — Port Quay or Canopy Town freight-staked second plot (v96):** Saltpan salt → Port Quay (`cave`) or Gorge copper → Canopy Town (`after: 'wall'`), reusing Part 12's `yardAtStop` multi-yard machinery.
- **High Gorge & Canopy Town folk cheers:** Once High Gorge or Canopy Town gain their own local folk cast (owner's character pass per `d-2026-11-11-the-story-and-characters-are-the-owner-s`).
- **Two-player synchronized Canopy hoop relay:** A bonus harmony chord if two friends clear different hoops within 2 s (easy follow-up once Build 1's `remotes` hoop check is live).
- **`[Placeholder: Soapbox Garage]`:** Remains parked behind [d-2026-11-02-the-soapbox-is-removed](../decisions-process.md#d-2026-11-02-the-soapbox-is-removed).

---

## Design review (2026-11-28)

Run on this brief by its author after rereading from the top. Checked against [DESIGN.md](../../DESIGN.md), [owner-calls.md](../agents/owner-calls.md), [decisions-core-loop.md](../decisions-core-loop.md), [decisions-process.md](../decisions-process.md), [decisions-audio.md](../decisions-audio.md), [decisions-look.md](../decisions-look.md), [decisions-characters.md](../decisions-characters.md), [direction.md](../direction.md), [playtests.md](../playtests.md), [context.md#design-work-rules](../agents/context.md#design-work-rules), [sync.md](../agents/sync.md), [room-safety.md](../agents/room-safety.md), [mixed-builds.md](../agents/mixed-builds.md), [lane-c-part8.md](lane-c-part8.md), [lane-c-part10.md](lane-c-part10.md), [lane-c-part12.md](lane-c-part12.md), `docs/plans/lane-c-part11.md` (on `codex/lane-c-part11`), `src/entities/route-greybox/canopy-town-toys.ts`, `src/entities/route-greybox/buoy-alley.ts`, `src/entities/route-greybox/quay-town-toys.ts`, `src/entities/route-greybox/quay-town-plots.ts`, `src/entities/ring-folk/view.ts`, `src/entities/ring-folk/shape.ts`, `src/place/folk.ts`, `src/entities/route-greybox/gorge-town-plots.ts`, `src/entities/railway/hook-shot.ts`, `src/entities/railway/hook-view.ts`, `src/netplay/owner-sync.ts`, `src/entities/frisbee/state.ts`, `server/src/host/hosted-room.ts`, and research ([minigames-and-physics-minigames](../research/minigames-and-physics-minigames.md), [comedy-in-games](../research/comedy-in-games.md), [coop-physics-vehicles-netcode](../research/coop-physics-vehicles-netcode.md)).

### Calls table

| # | Call | Kind | Source or recommendation |
| --- | --- | --- | --- |
| 1 | Towns are where choice and hanging out live; every building adds something to do | Decided | [d-2026-11-27-course-change](../decisions-core-loop.md#d-2026-11-27-course-change) |
| 2 | Physics toys and side activities are optional fun, never gates, scores, or `first contribution` sources | Decided | [DESIGN.md](../../DESIGN.md) principles 2 & 3 |
| 3 | Keep the backlog stocked with work that touches no railway rule file so free slots run side by side | Decided | [d-2026-11-28-backlog-beyond-rail-rules](../decisions-process.md#d-2026-11-28-backlog-beyond-rail-rules) |
| 4 | Independent review is required only for what can desync players or lose saves; view-only passes ship on one proof look | Decided | [d-2026-11-28-faster-reviews](../decisions-process.md#d-2026-11-28-faster-reviews), [d-2026-11-27-flow-one-pass-then-refine](../decisions-process.md#d-2026-11-27-flow-one-pass-then-refine) |
| 5 | Use the cheapest sync kind (Local for views/flourishes, Owner via `createOwnerSync` for shared physics toys); no mixed-build shims | Decided | [d-2026-11-16-design-sync-model-applied](../decisions-process.md#d-2026-11-16-design-sync-model-applied), [sync.md](../agents/sync.md), [mixed-builds.md](../agents/mixed-builds.md) |
| 6 | Building names, board words and prompts stay placeholders; none of The Boogler's copy is touched | Decided | [d-2026-11-11-the-story-and-characters-are-the-owner-s](../decisions-characters.md#d-2026-11-11-the-story-and-characters-are-the-owner-s) |
| 7 | Split Part 13 into Build 1 (view-only local pass: Canopy hoops, Ring folk cheers, Gorge hook chimes — starting today beside Part 11/12) and Build 2 (Owner-synced `Quay Buoy-Alley`) | New | Recommend yes (open question 1); unblocks immediate parallel work on the Mac while giving shared buoy-ball sync its own independent review and two-tab proof |
| 8 | Promote Port Quay's `Quay Buoy-Alley` ball and 6-pin bitmask to Owner sync (`createOwnerSync` on new client presence key `quayBall`, zero server edits, zero `WORLD_NS` bump) | New | Recommend yes (open question 2); fixes co-op desync at Port Quay's bowling lane with zero server/save cost |
| 9 | Canopy Bounce Net hoops: swept pass-through (`r <= 1.75 m`, `0.6 s` per-hoop cooldown, `<= 8 m` teleport guard) for local player & `remotes`, ascending `windChime` (`0..2`), `1.2 s` hoop sway + pennant flare + `chips` (halved on low Detail, suppressed under `reducedMotion`), and `12 s` 3-hoop `chordSound` flourish (zero HUD score) | Default | Recommend yes (open question 3); cheap to tune after playtest, matches Part 8's Caddy Shed 3-cup stroll grammar |
| 10 | Ring Island folk hangout cheers: idle crew + Hooter turn toward `RING_HANGOUT` and run `folk.ts`'s `cheer` pose for `1.4 s` (`3.0 s` cooldown, grounded `wave` under `reducedMotion`) on Signal Bellhouse pulls (`slot 16 \| 17`) and live Ring Island plot completions, never interrupting walking, talking, or Hooter's whistle | Default | Recommend yes (open question 4); reuses `folk.ts` cheer pose and stays 100% off `src/entities/ring-island/*` |
| 11 | High Gorge hook-ring chimes: local `press(ring)` on `gorge-0/1/2` in `hook-shot.ts` plays ascending `windChime` (`0..2`) + `chips` (`0.5 s` per-ring cooldown), with a `10 s` 3-ring `chordSound` + glint burst (zero HUD score, halved on low Detail, audio-only under `reducedMotion`) | Default | Cheap to tune after playtest; instant press feedback and stays 100% off `gorge-town-plots.ts` |

**Counts:** **6 Decided, 3 Default, 2 New.**

### Findings

1. **Port-from-Place / reuse fit check (owner call "Port from Place only what still fits"):**
   - **Existing `createOwnerSync`, `windChime`, `chordSound`, `chips`, `localTownPulls`, `folk.ts` `cheer` pose, `gorgeHookRings`:** All live production systems; zero Place ports or duplicate helpers introduced.
2. **Level design & Route Contract check (`level-design.md`, `route-contract.md`):**
   - *No new buildings, terrain, or colliders:* Part 13 places zero new geometry or colliders and changes zero movement velocities, hook ranges, or jump/glide heights. Every existing walk-second, sightline, and clearance across Canopy Town, Ring Island, High Gorge, and Port Quay stays unchanged.
   - *Route contract (Rules 1–3):* Zero work edges or gates are touched; nobody can be stranded.
3. **First meeting, solo vs. co-op, late arrival:**
   - *First meeting:* Every reaction is self-explanatory through sound and motion (hoop chimes + sway, crew hopping, hook-ring chimes, shared bowling pins) with zero tutorial text or HUD counters (DESIGN 11).
   - *Solo:* All three Build 1 items and Build 2's alley play cleanly solo.
   - *Co-op & late joiner:* `remotes` lets friends hear/see each other clear Canopy hoops; Ring folk cheer for remote bell pulls; Build 2's `quayBall` gives both friends one shared lane, snaps late joiners silently to current pin state, and hands off mid-roll cleanly on disconnect (`ORPHAN_WAIT_MS = 600 ms`).
4. **Research alignment:** Follows [minigames-and-physics-minigames](../research/minigames-and-physics-minigames.md) recs 1, 2, 6, 8 (toy first, instant read, fun to spectate, no score/mode), [comedy-in-games](../research/comedy-in-games.md) recs 7–8 (sound does half the work, in-world audience), and [coop-physics-vehicles-netcode](../research/coop-physics-vehicles-netcode.md) rec 6 (claim-on-touch Owner authority for shared physics toys). No research recommendation contradicted.

### Suspect or placeholder lines

- None of The Boogler's copy is touched; no new UI strings, board words, or prompts are added.
- Existing placeholder building names referenced for the owner: `Canopy Bounce Net`, `Treetop Wind Chime`, `Signal Bellhouse`, `Canyon Hook-Perch`, `Quay Buoy-Alley`, `Soapbox Garage`.

*(Note: Per task scope — docs-only brief in `docs/brainstorms/lane-c-part13.md` — Calls 7 to 11 are ready to be logged in `docs/agent-calls.md` when the builder/orchestrator picks up Part 13.)*
