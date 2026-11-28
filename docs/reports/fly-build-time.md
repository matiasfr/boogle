# Where Fly spends the server deploy

On 27–28 November 2026, Fly regenerated the railway jump-in saves on **20 of 20** server deploys. The median seed build took **11.01 minutes** inside an **11.59-minute** flyctl step. The dependency install took **2.4 seconds**. The smallest change with a minutes-scale payoff is to promote the image the **same deploy run** already built and booted when its test job ran. That covers 16 of these 20 releases without a new cross-workflow trust decision.

## Phase timings

Seconds unless labeled otherwise. Spread is minimum–maximum. Rows measure nested or overlapping work. BuildKit rounds vertex durations to tenths of a second. Independent medians do not add to a representative run.

| Interval or quantity | Median | Spread | Evidence |
| --- | ---: | ---: | --- |
| Whole flyctl step | 695.5 | 554–804 | Actions step start/end |
| Command start through request for Depot builder | 0.60 | 0.26–0.98 | Run group to first waiting marker |
| Waiting for builder | 14.35 | 1.41–67.82 | Waiting for depot builder → Building image with Depot |
| Base image, node:26-alpine | 0.0 | 0.0–3.2 | FROM completion, can overlap context |
| Sending context | 0.4 | 0.3–1.0 | Final transfer duration on load build context |
| Context sent, MB | 1.75 | 1.73–1.78 | Same line |
| WORKDIR /app | 0.0 | 0.0–3.1 | Cached 18/20 |
| COPY root package.json | 0.0 | 0.0–0.1 | Cached 17/20 |
| COPY server package.json and lock | 0.0 | 0.0–0.0 | Cached 17/20 |
| npm ci --omit=dev and cache clean | 2.4 | 1.9–13.1 | Rebuilt 20/20 |
| Seven source COPYs, summed per run | 0.0 | 0.0–0.5 | Server, world, sim, ECS, place, math, net. Each rebuilt 20/20 |
| Generate jump-in saves | **660.6** | **515.7–767.5** | prebuild.ts vertex rebuilt 20/20 |
| Install su-exec, create data dir and chown | 0.9 | 0.9–1.5 | Rebuilt 20/20 |
| Export and push image | 1.2 | 0.9–7.2 | Export vertex DONE |
| Registry push within export | 0.77 | 0.47–4.03 | Pushing layers for → pushing manifest done |
| Reported image size, MB | 57 | 57–57 | flyctl image size, distinct from bytes uploaded |
| Build request through image size | **678.25** | **537.29–787.55** | Gross remote work replaceable by digest promotion |
| Release and rollout to started | 6.15 | 4.29–8.67 | Image size → machine reached started state |
| Started through rollout checks and DNS | 10.70 | 9.20–12.01 | Started → Visit your newly deployed app |
| External health probe, after flyctl | 0.16 | 0.05–0.28 | Health step command group → Healthy URL |
| CI image job, separate sample of seven | 343 | 281–498 | Includes setup and cleanup |
| CI docker build within job | 323 | 263–479 | Actions build step |
| CI boot check within job | 2 | 1–2 | Actions boot step |

The earlier [deploy-gate sample](../plans/deploy-gate.md) measured 11.7 minutes inside Fly. The refreshed window still puts almost all of that time before machine replacement. The started marker does not measure player downtime. There is no separate timed release command in server/fly.toml.

## What changes the cache key

This is one Dockerfile stage. The repo root is the context, so the root .dockerignore applies. The server-local .dockerignore would apply to a server-directory context. BuildKit sends the selected inputs. The new server identity enters through ARG and ENV BOOGLE_BUILD before the first RUN. A new value changes the execution environment even when the package files are identical. The first RUN then invalidates the descendant COPY and RUN chain. A CACHED manifest copy is compatible with a freshly executed npm ci. Cache eviction, a new base digest or changed file contents can also cause misses. Normal progress output does not give the reason for an individual miss.

- A docs/ prose merge usually triggers no server deploy, changes no copied input and retains serverBuild(). A forced deploy may hit a warm cache. Prose *inside* a copied directory can still change image bytes.
- A client-only merge outside the image paths likewise retains serverBuild(). Shared sim, world, ECS and the listed place, math and net files are server inputs even when the visible change is on the client.
- A server change normally advances serverBuild(). A server manifest or lock change independently requires npm ci. A change anywhere in the copied sources invalidates the downstream seed build. A test-only server change can advance the identity even when Docker copies identical sources.

CI's image is **not directly deployable**. Both workflows build from the root with server/Dockerfile, but CI and the deploy test job bake in BOOGLE_BUILD=ci-boot. The boot script checks that literal value and /healthz. The image remains a runner-local tag. Fly builds with serverBuild() from the merge's full history, and the image configuration includes that value. A tag change cannot fix the bytes. The page needs this source commit, which can differ from the merge SHA. Admission additionally checks world, and Smoke requires the expected Pages release, matching live identity and a room round-trip. A healthy process alone proves none of those identities. [Example CI boot and build](https://github.com/matiasfr/boogle/actions/runs/46183494075)

## Options in recommended order

1. **Promote within the existing deploy run first.** On the 16 local build/boot paths, remove a median **11.19 min gross**. The other four retain the current remote path. Across all 20, the gross saving averages **9.03 min/deploy** (median 10.99). Net saving subtracts the new runner-to-registry upload, digest verification and any extra checkout cost. Those operations have no timings here. This uses the merge already checked out by the trusted deploy workflow and requires no search for a pre-merge artifact.
2. **Have CI publish its booted image to the Fly registry and deploy its digest.** A verified hit removes **11.30 min gross** at the all-hit sample median. Coverage and net saving are unmeasured. Main CI can skip image, finish late or be superseded. Do not wait for main CI on a miss. Produce an exact-release image on a trusted main build, record repository, workflow, attempt, checkout/tree, computed build, platform and registry manifest digest, and check the boot verdict against that digest. Use a trusted publisher with scoped registry access; PR/ship code must never receive production publish credentials. An identical ship tree can still have a different serverBuild(). Reject mismatches, missing/skipped jobs, changed inputs or stale attempts and use the existing path. Prove those refusals, reject tag substitution, and prove a pulled digest boots and passes the same version/world and room checks. Keep previous digests with their release identities and retain the remote-build fallback. Count additional hits over option 1 before taking on the cross-run lookup.
3. **Move ARG/ENV BOOGLE_BUILD below the last filesystem RUN.** Retain every COPY input and the runtime identity. With a warm cache and unchanged manifest/base, this saves about **0.04 min** on a typical deploy. Comparing the actual checkout to the preceding deploy, only one of 20 pairs had identical Dockerfile, ignores and copied inputs. That pair could also have avoided its **10.48-minute** seed build. All other pairs had an input change. Context trimming alone has at most the observed **0.4 s** median transfer to remove. Prove two warm builds with only the identity changed hit the dependency and seed vertices, both boot with their requested identities, and changing shared sim or the lock forces the correct rebuild. Revert the Dockerfile change to restore current behavior. Do not cache generated saves on a lockfile-only key.
4. **Keep remote builds.** **0 min saved.** The merge checkout, computed identity and current production checks stay together. This remains the fallback whenever a tested image cannot be bound to this release. Retain it if the digest proof fails or measured transfer cost consumes the gain.

## One ship and its acceptance check

Change .github/workflows/deploy-server.yml and extend test/server-image.test.ts with workflow-contract checks. In the test job's existing local-build branch, use full history, compute serverBuild() from the fixed event checkout and fail on an empty identity. Build once for the Fly machine's platform, boot that exact local image with the computed identity, then push that image to the selected app's registry on trusted main only. Preserve the token guard for forks. Pass the validated immutable registry manifest digest, app, checkout SHA and build identity via same-run job outputs. The deploy job must recompute the expected values, require its own app and sha256 digest, and select flyctl deploy --image registry.fly.io/APP@sha256:… with the existing config and --ha=false. Never override BOOGLE_BUILD on an old image to make /version agree.

The existing green-tree skip can intentionally emit no image and use the remote path. A failed build, boot, publication or contradictory provenance must stop promotion. A retry may explicitly take the original checked remote path. Preserve the single-machine volume, serialization, health probe, admission and Smoke. Reverting this workflow restores remote builds on future releases. An emergency previous digest belongs with its matching Pages identity and compatible world/save state; rolling back one service alone cannot make a mismatched page join.

Before enabling promotion, exercise local-build, green-tree skip, missing token, wrong app, stale SHA, wrong digest and failed boot cases. Verify the pushed platform manifest resolves to the local config ID that passed boot, and compare the machine's deployed image digest to that manifest. On the next eligible deploy, the log should name the event SHA, serverBuild(), booted config ID, pushed digest and matching deployed digest, show the existing external Healthy line, and contain no Depot or seed prebuild in the deploy job. Downstream Smoke must pass exact identity and room exchange. Record push duration and total flyctl time. That measures the net gain before expanding to CI artifacts.

## Reproduce the numbers

Use the same snapshot or repeat against a later window. List the latest 30 deploys and take the newest 20 completed successful deploy jobs (one newer run was active). For CI, take the latest 30 successful workflow runs at sampling and retain the seven with a successful image job. This CI sample measures build cost across refs, not paired merge-to-live latency.

~~~sh
gh run list --workflow deploy-server.yml --limit 30 --json databaseId,status,headSha
gh run list --workflow ci.yml --status success --limit 30 --json databaseId,headSha
gh run view "$id" --json jobs
gh run view "$id" --job "$job_id" --log
~~~

Deploy IDs, newest first:

~~~text
46176028332 46172958702 46165933580 46156331540 46153493924
46147739101 46147251383 46141170832 46137933420 46137341550
46134270315 46129986942 46122330684 46119368946 46108907241
46106536311 46104444742 46100888950 46100455324 46079313887
~~~

CI IDs: 46183494075, 46182678964, 46181615786, 46180700995, 46179261665, 46176635269, 46175033942.

Use UTC Actions timestamps for paired messages and jobs JSON for step durations. Match vertex numbers by instruction within each log, use the last DONE duration or zero for CACHED, and take transfer size/time from the final transferring context line on the context vertex. For the gross saving subtract the first standalone “Building image” timestamp from “image size”. For option 1 set that duration to zero when the deploy test job's Boot the image step was skipped, then aggregate. For option 3 compare successive deploy head SHAs with git diff --name-only over the Dockerfile, root ignore and every Dockerfile COPY source. This models consecutive warm reuse only. [Example remote build and rollout](https://github.com/matiasfr/boogle/actions/runs/46176028332)

The logs do not separate provider queueing from builder startup, identify registry bytes sent, or expose individual players' disconnect/reconnect times. Provider-side queued/ready timestamps, registry byte counters and client telemetry respectively would be needed for those splits. For the open production decision, add one timed line around the new push: `time docker push "$image"`. Actions already timestamps the rollout. Compare the next 30 eligible pushes, including retries, against the gross budget above.
