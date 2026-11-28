# Two-player warp

Serves DESIGN.md's **Light tests, real playtests**: exercise the real room and both renderers quickly, with measured clocks.

```sh
npm run look -- --players 2 --rail-seed trains-on --query shot=play --eval dev/look/evals/railway-passenger-car-two.ts \
  --until window.__placeDone --wall 240
# Same run at real speed:
node dev/look/look.ts --players 2 --rail-seed trains-on --query shot=play --real \
  --eval dev/look/evals/railway-passenger-car-two.ts --until window.__placeDone --wall 240
```

Two local players default to a 5x cap. `--warp-speed N` changes it; `--real` opts out. Loading and captures stay at
1x. `--query` goes to both pages; `--query2 '<params>'` goes to the second page only (for example `railLag=400` to
lag one tab). Setup runs concurrently on both pages, so one eval can await the other's move. That eval starts from an accepted
server seed and drives both players by real input; for the whole route by two players, `npm run playthrough --
--players 2`.

The normal `startStack()` path used by scenarios and real-time runs still uses the in-process server. Only
`startStack({ warp: true })` starts a disposable server child. Its preload changes Date, performance.now and the
callback timeout/interval APIs, including their node:timers exports. An IPC disconnect shuts it down. Vite, the
parent harness and Playwright retain real time. A loopback-only control endpoint switches the server's rate with
both pages; it isn't part of the game/server application.

The server clock advances in small steps, at most the requested rate, yielding to socket traffic between bounded batches (at most eight steps or two real milliseconds).
Simply multiplying elapsed wall time lets an OS pause exceed the world's existing catch-up cap and discard ticks.
The preload avoids that jump without changing the cap or any game state. Its pump stays referenced while the child
lives: an unreferenced immediate can otherwise wait for socket traffic to wake Node. The pages use the existing
fixed 60 Hz warp and draw one frame in 30. No clock is copied into another clock and no network state is corrected
by this harness. If a process cannot keep up, its deficit is reported.

Every two-player run writes `<name>-warp.json`, including `--real` runs. Samples are taken about once per real
second, concurrently but not atomically. The report includes:

- Actual server/page clock rates and peak deficits against the requested rate.
- Actual world-tick progress against achieved server-clock elapsed time (page elapsed time in unwarped runs),
  using TICK_MS. Requested wall-time acceleration is not simulation elapsed time.
- The maximum sampled tick gap between pages and wall-time skew between the reads.
- Machine state and train positions. Train gaps include network latency and read skew. Both the all-sample gaps
  and gaps while both train clocks are running are printed; a scripted skip can produce a large transient jump.

A peak deficit over one game second prints **DRIFT**, even if the process catches up. Remaining clock or world-tick
deficit over one game second at the end fails the run. Requested-rate failures are labelled harness capacity;
world deficits compare against the achieved source clock. Final co-op convergence runs with clocks still advancing,
before their final rate check, so a rate failure cannot hide an independent state mismatch and a final effect's
temporary lag has the normal convergence interval to catch up. Population joins the convergence check.
These are harness diagnostics, not proof of tight
synchronization throughout the run. Use a lower cap on a busy machine. The measured interval covers setup and
warm-up; shader loading, browser startup and captures add real time. Background work on the shared Mac changes the
achievable rate. Warp is not a feel, smoothness, GPU-performance or real-network-latency test.

## Sandbox bridge

Use `node dev/codex/see.ts` with the same flags. It owns the local child and passes its loopback clock URL through
the existing broker. The broker itself needs no new privilege or protocol: it continues running only its own
checkout's trusted look harness. That checkout must also contain this updated harness. An old checkout rejects
`--clock-url` explicitly; the bridge never silently substitutes real time or restarts the broker.

During development the already-running broker belonged to an older parent checkout. A `--real` baseline through
`see.ts` passed; the warped bridge request was rejected with `unknown option --clock-url`. The edited harness was
verified directly with local GPU access, without editing the parent checkout or starting another broker.

## Measurements on the shared Mac

The final 10x run (`coop-verified10`) measured 237.8 game seconds in 23.8 real seconds: both page clocks,
the server clock and world ticks averaged 10.00x. The pages were at most one tick apart in the samples. Their
clock deficits peaked at 0.059/0.124 game seconds. The server briefly fell 4.415 game seconds behind and recovered;
the run explicitly printed DRIFT. Train-position gaps peaked at 7.254/10.030 m, ending at 0.256/0.016 m. This
supports fast co-op checks, not a claim that all three clocks stay tightly aligned under load.

With `--warp-speed 5` (`coop-verified5`), 234.5 game seconds took 46.9 real seconds and all clocks/world ticks
averaged 5.00x. Peak server deficit was 0.742 game seconds; page deficits were 0.006/0.003 seconds, with at most
two ticks between pages. While both train clocks ran, position gaps peaked at 3.398/6.090 m, ending at
0.379/0.094 m. The all-sample maxima were 193/507 m at the scripted skip before the follower started its trains;
those samples remain in the report. On the build of 3 November, 10x failed on drift and 5x held (174.6 game seconds in 34.9 s, server deficit 0.8 s, running trains within 5.3 m), so 5x is the default.

The real baseline showed the follower's 8 logs on the authority, matching money ($120), machine mode, chest upgrade
and train unlocks. The same outcomes occurred warped. An early 30x trial only achieved about 16x on the pages and
accumulated about 200 game seconds of page-clock deficit: 30x is not a supported rate on that run. A later short
30x trial exited with a clock-drift error. 10x is a target to measure, not a guarantee or a machine maximum.

The final measurements and capture paths are recorded in the local `.look/` artifacts; these are intentionally
not committed. Capture checks establish WebGPU, advancing game frames and no graphics/page/console errors. Opened
motion sheets show a train descending the bridge; they do not establish real-time smoothness. No 30-minute
end-to-end bot playthrough was performed.

Seeded starts: `--rail-seed <stage>` writes a stage from `src/sim/railway-seeds.ts` as the run's save; `--query from=<stage>`
runs a playtest jump-in through `POST /jump` instead, and `dev/look/evals/jump-in.ts` checks where it landed.

## Train in frame

Use Node 26 and the existing look harness. The preload skips the seed driver's ECS audit, which serializes rows around
each system step. The same rules build the route and advance it to an outward approach. The host validates and saves
the result. `stack-at` mounts the scenery near the camera, then the action checks the live room tick and starts the
capture when an outward train is 10–44 m from the halt. The seed schedules about 34 seconds of room time for setup.

Port Quay still (1200 × 750, from `port-reached`) and ten-second Lantern Notch motion sheet:

```sh
timeout 720s node --import ./test/helpers/rail-no-audit.ts dev/look/look.ts \
  --rail-seed train-port-quay --query 'shot=play&stackat=137.6,7,942.25&trainshot=train-port-quay' \
  --eval dev/look/evals/stack-at.ts --action dev/look/evals/train-approach.ts \
  --cam 135,12,908 --look 155,5,932 --fov 62 --size 1200x750 \
  --name port-quay --wall 105 --real --warm 0 --seconds 0.1 --frames 2

timeout 720s node --import ./test/helpers/rail-no-audit.ts dev/look/look.ts \
  --rail-seed train-lantern-notch --query 'shot=play&stackat=-1558,12,-945&trainshot=train-lantern-notch' \
  --eval dev/look/evals/stack-at.ts --action dev/look/evals/train-approach.ts \
  --cam -1571,22,-911 --look -1564,9,-948 --fov 62 --size 1200x750 \
  --name lantern-notch --wall 105 --real --warm 0 --seconds 10 --frames 4
```

For the other stills, substitute the seed in both `--rail-seed` and `trainshot`, plus the coordinates below.

| Look seed | Base stage | `stackat` | `--cam` | `--look` |
| --- | --- | --- | --- | --- |
| `train-lantern-notch` | `notch-reached` | `-1558,12,-945` | `-1571,22,-911` | `-1564,9,-948` |
| `train-high-gorge` | `gorge-reached` | `-105,6,-1987` | `-105,12,-1940` | `-74,4,-1967` |
| `train-bell-rock` | `bay-reached` | `-41,18,-850` | `-54,26,-813` | `-24,16,-836` |

On HOTBOX, the Port Quay and High Gorge stills took 46–50 seconds and the Lantern Notch sheet took 61 seconds
from bot-slot acquisition. The outer `timeout` includes the queue and seed build. The harness's `--wall` starts once
the seed is written.
Use the resulting still and sheet to check framing and coarse movement. This recipe covers the four local outward
approaches. Occupied coach views, dispatch from an unrelated stage and continuous motion quality need their own proof.
Slow startup can miss the capture window. Check for the `TRAIN` line and open the images.
