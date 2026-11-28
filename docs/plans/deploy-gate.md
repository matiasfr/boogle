# Shorten the server deploy gate

Reduce the time a published page waits for its matching Fly server. Preserve the exact-build admission and room checks. This serves “Enjoyable alone and together” and makes no gameplay design call.

## What the last 30 deploys paid

Snapshot of 26–28 November 2026 UTC. Median merge to confirmed healthy was **25.2 minutes** across 29 completed runs. One deploy was still running. Of total merge-to-healthy time, **36.5%** was local npm install/test and Docker build/boot, **11.2%** was waiting to start the test job, **48.4%** was inside `flyctl deploy`, and **3.9%** was dispatch, runner setup, job handoff and other overhead. Smoke is downstream and contributes zero deploy minutes.

Nine completed runs skipped both checks. The other twenty reran them, but only five reruns qualify in the conservative docs-only replay below. Queueing was bursty: median **3 seconds**, maximum **22.2 minutes**. About 79 minutes of queue time overlapped the preceding deploy. #2699 spent 17.4 of its 42.0 minutes queued. #2722 skipped both checks and still took 33.6 minutes.

Median flyctl time was **11.7 minutes**. In 28 logs with both markers, the median from the remote builder reporting image size to the machine reaching started state was **6.2 seconds**. That interval includes handoff and is not a measurement of player downtime. The separate health step used **0.01%** of total time. The Fly remote build and rollout deserve separate treatment if the gate savings prove insufficient.

Source: last 30 `gh run list --workflow deploy-server.yml --limit 30` IDs, `gh run view ID --json jobs` and timestamped logs. Match each main SHA to its squash PR's `merge_commit_sha` and `merged_at`. Queue = run created to first job started (includes runner pickup). Live = successful external health step end minus merge, a proxy for availability. Jobs include setup and teardown. Fly and health are contained in deploy. Minutes rounded independently; dash means unfinished at sampling. Each PR number links to the measured run.

| PR | Merge UTC | Queue | Test/image steps | Test job | Deploy job | Fly | Health | Merge to healthy |
|---|---|---:|---|---:|---:|---:|---:|---:|
| [2777](https://github.com/matiasfr/boogle/actions/runs/46172958702) | 11-28 17:54:17 | 0.1 | ran/ran | 9.8 | — | — | — | — |
| [2764](https://github.com/matiasfr/boogle/actions/runs/46165933580) | 11-28 16:34:59 | 0.1 | ran/ran | 13.4 | 11.5 | 11.2 | 0.0 | 25.1 |
| [2741](https://github.com/matiasfr/boogle/actions/runs/46156331540) | 11-28 14:45:49 | 0.1 | ran/ran | 17.7 | 13.7 | 13.4 | 0.0 | 31.6 |
| [2733](https://github.com/matiasfr/boogle/actions/runs/46153493924) | 11-28 14:12:43 | 0.1 | ran/ran | 13.1 | 13.3 | 12.8 | 0.0 | 27.0 |
| [2722](https://github.com/matiasfr/boogle/actions/runs/46147739101) | 11-28 13:03:54 | 20.0 | skip/skip | 0.4 | 13.2 | 12.8 | 0.0 | 33.6 |
| [2720](https://github.com/matiasfr/boogle/actions/runs/46147251383) | 11-28 12:58:06 | 0.1 | ran/ran | 12.9 | 12.7 | 12.2 | 0.0 | 25.8 |
| [2710](https://github.com/matiasfr/boogle/actions/runs/46141170832) | 11-28 11:42:43 | 1.1 | ran/ran | 13.5 | 13.2 | 12.8 | 0.0 | 27.9 |
| [2699](https://github.com/matiasfr/boogle/actions/runs/46137933420) | 11-28 11:01:53 | 17.4 | ran/ran | 12.6 | 11.8 | 11.5 | 0.0 | 42.0 |
| [2697](https://github.com/matiasfr/boogle/actions/runs/46137341550) | 11-28 10:54:08 | 0.1 | ran/ran | 13.3 | 11.8 | 11.3 | 0.0 | 25.2 |
| [2691](https://github.com/matiasfr/boogle/actions/runs/46134270315) | 11-28 10:14:55 | 0.1 | skip/skip | 0.3 | 12.5 | 12.0 | 0.0 | 13.0 |
| [2688](https://github.com/matiasfr/boogle/actions/runs/46129986942) | 11-28 09:20:09 | 0.1 | ran/ran | 12.4 | 12.2 | 11.8 | 0.0 | 24.8 |
| [2674](https://github.com/matiasfr/boogle/actions/runs/46122330684) | 11-28 07:40:57 | 0.1 | ran/ran | 10.1 | 11.9 | 11.5 | 0.0 | 22.2 |
| [2671](https://github.com/matiasfr/boogle/actions/runs/46119368946) | 11-28 07:02:38 | 0.0 | ran/ran | 13.3 | 11.7 | 11.2 | 0.0 | 25.1 |
| [2665](https://github.com/matiasfr/boogle/actions/runs/46108907241) | 11-28 04:44:02 | 0.1 | skip/skip | 0.3 | 11.7 | 11.3 | 0.0 | 12.2 |
| [2661](https://github.com/matiasfr/boogle/actions/runs/46106536311) | 11-28 04:13:29 | 0.2 | ran/ran | 12.1 | 11.6 | 11.2 | 0.0 | 24.0 |
| [2659](https://github.com/matiasfr/boogle/actions/runs/46104444742) | 11-28 03:46:24 | 0.1 | ran/ran | 15.6 | 11.6 | 11.2 | 0.0 | 27.4 |
| [2655](https://github.com/matiasfr/boogle/actions/runs/46100888950) | 11-28 03:01:52 | 18.6 | skip/skip | 0.3 | 12.1 | 11.7 | 0.0 | 31.1 |
| [2656](https://github.com/matiasfr/boogle/actions/runs/46100455324) | 11-28 02:56:12 | 0.1 | ran/ran | 12.0 | 12.1 | 11.7 | 0.0 | 24.3 |
| [2637](https://github.com/matiasfr/boogle/actions/runs/46079313887) | 11-27 22:53:17 | 0.1 | ran/ran | 15.8 | 12.7 | 12.2 | 0.0 | 28.6 |
| [2630](https://github.com/matiasfr/boogle/actions/runs/46070187874) | 11-27 21:25:07 | 0.1 | ran/ran | 15.3 | 13.9 | 13.5 | 0.0 | 29.4 |
| [2626](https://github.com/matiasfr/boogle/actions/runs/46062066106) | 11-27 20:12:43 | 0.1 | ran/ran | 15.5 | 13.8 | 13.5 | 0.0 | 29.5 |
| [2625](https://github.com/matiasfr/boogle/actions/runs/46060284985) | 11-27 19:57:24 | 0.1 | skip/skip | 0.2 | 14.1 | 13.6 | 0.0 | 14.4 |
| [2622](https://github.com/matiasfr/boogle/actions/runs/46049378781) | 11-27 18:25:30 | 0.1 | skip/skip | 0.2 | 13.2 | 12.8 | 0.0 | 13.7 |
| [2616](https://github.com/matiasfr/boogle/actions/runs/45990015544) | 11-27 11:22:54 | 0.1 | ran/ran | 15.5 | 11.8 | 11.4 | 0.0 | 27.5 |
| [2574](https://github.com/matiasfr/boogle/actions/runs/45951287144) | 11-27 06:20:58 | 0.1 | skip/skip | 0.3 | 12.1 | 11.6 | 0.0 | 12.5 |
| [2570](https://github.com/matiasfr/boogle/actions/runs/45947692711) | 11-27 05:45:23 | 0.1 | ran/ran | 15.8 | 11.9 | 11.5 | 0.0 | 27.8 |
| [2553](https://github.com/matiasfr/boogle/actions/runs/45931921064) | 11-27 03:03:22 | 0.1 | skip/skip | 0.2 | 11.9 | 11.4 | 0.0 | 12.2 |
| [2544](https://github.com/matiasfr/boogle/actions/runs/45920417276) | 11-27 01:04:05 | 0.1 | ran/ran | 13.7 | 11.3 | 10.9 | 0.0 | 25.2 |
| [2523](https://github.com/matiasfr/boogle/actions/runs/45754390541) | 11-26 04:18:33 | 22.2 | skip/skip | 0.3 | 13.8 | 13.4 | 0.0 | 36.4 |
| [2522](https://github.com/matiasfr/boogle/actions/runs/45754210235) | 11-26 04:16:50 | 0.1 | ran/ran | 10.5 | 13.2 | 12.9 | 0.0 | 23.9 |

## Smoke timing

Latest 30 Smoke runs at the same sampling point, followed by the five most recent failures (a failure-enriched supplement, not a failure-rate denominator). Queue is created to live-job start. Identity wait is the logged wait announcement to PASS or convergence error; success includes the final room exchange. A displayed zero is under three seconds. Job includes Chromium boot. A dash means no completed observation. Five failures explicitly reported the wrong build after 1,440 seconds. On #2710 the deadline was 12:10:20 UTC and external health passed at 12:10:38, **18 seconds later**. The first instant the expected SHA was served between probes is unknown.

| Smoke run | Created UTC | Queue min | Identity wait min | Live job min | Outcome |
|---|---|---:|---:|---:|---|
| [46173986060](https://github.com/matiasfr/boogle/actions/runs/46173986060) | 11-28 18:05 | — | — | — | pending |
| [46173143850](https://github.com/matiasfr/boogle/actions/runs/46173143850) | 11-28 17:56 | 0.2 | — | — | in_progress |
| [46172677299](https://github.com/matiasfr/boogle/actions/runs/46172677299) | 11-28 17:51 | 2.1 | 0.0 | 1.1 | success |
| [46172116998](https://github.com/matiasfr/boogle/actions/runs/46172116998) | 11-28 17:44 | 0.0 | 0.0 | 1.2 | success |
| [46171643263](https://github.com/matiasfr/boogle/actions/runs/46171643263) | 11-28 17:39 | 0.1 | 0.0 | 1.1 | success |
| [46170833596](https://github.com/matiasfr/boogle/actions/runs/46170833596) | 11-28 17:30 | 0.1 | 0.0 | 1.1 | success |
| [46170436997](https://github.com/matiasfr/boogle/actions/runs/46170436997) | 11-28 17:25 | 0.1 | 0.0 | 1.1 | success |
| [46170204600](https://github.com/matiasfr/boogle/actions/runs/46170204600) | 11-28 17:23 | 0.1 | 0.0 | 1.0 | success |
| [46169529714](https://github.com/matiasfr/boogle/actions/runs/46169529714) | 11-28 17:15 | 0.1 | 0.0 | 0.8 | success |
| [46169259193](https://github.com/matiasfr/boogle/actions/runs/46169259193) | 11-28 17:12 | 0.1 | 0.0 | 1.1 | success |
| [46168980971](https://github.com/matiasfr/boogle/actions/runs/46168980971) | 11-28 17:09 | 0.1 | 0.0 | 1.1 | success |
| [46168825684](https://github.com/matiasfr/boogle/actions/runs/46168825684) | 11-28 17:07 | 0.1 | 0.0 | 0.8 | success |
| [46168683575](https://github.com/matiasfr/boogle/actions/runs/46168683575) | 11-28 17:06 | 0.1 | 0.0 | 1.1 | success |
| [46166356504](https://github.com/matiasfr/boogle/actions/runs/46166356504) | 11-28 16:39 | 20.9 | 0.0 | 1.1 | success |
| [46166065028](https://github.com/matiasfr/boogle/actions/runs/46166065028) | 11-28 16:36 | 0.1 | 23.2 | 24.2 | success |
| [46165588852](https://github.com/matiasfr/boogle/actions/runs/46165588852) | 11-28 16:31 | 0.1 | 0.0 | 1.0 | success |
| [46165444751](https://github.com/matiasfr/boogle/actions/runs/46165444751) | 11-28 16:29 | 0.1 | 0.0 | 1.2 | success |
| [46164697805](https://github.com/matiasfr/boogle/actions/runs/46164697805) | 11-28 16:21 | 0.1 | 0.0 | 0.7 | success |
| [46164539937](https://github.com/matiasfr/boogle/actions/runs/46164539937) | 11-28 16:19 | 0.1 | 0.0 | 1.1 | success |
| [46164388044](https://github.com/matiasfr/boogle/actions/runs/46164388044) | 11-28 16:17 | 0.1 | 0.0 | 1.1 | success |
| [46164221721](https://github.com/matiasfr/boogle/actions/runs/46164221721) | 11-28 16:16 | 0.1 | 0.0 | 0.9 | success |
| [46163349006](https://github.com/matiasfr/boogle/actions/runs/46163349006) | 11-28 16:06 | 0.1 | 0.0 | 0.8 | success |
| [46162658096](https://github.com/matiasfr/boogle/actions/runs/46162658096) | 11-28 15:58 | 0.1 | 0.0 | 1.1 | success |
| [46162538121](https://github.com/matiasfr/boogle/actions/runs/46162538121) | 11-28 15:57 | 0.1 | 0.0 | 1.1 | success |
| [46161639679](https://github.com/matiasfr/boogle/actions/runs/46161639679) | 11-28 15:46 | 0.1 | 0.0 | 1.3 | success |
| [46161411900](https://github.com/matiasfr/boogle/actions/runs/46161411900) | 11-28 15:44 | 0.1 | 0.0 | 1.1 | success |
| [46160884420](https://github.com/matiasfr/boogle/actions/runs/46160884420) | 11-28 15:37 | 0.3 | 0.0 | 1.1 | success |
| [46160153842](https://github.com/matiasfr/boogle/actions/runs/46160153842) | 11-28 15:29 | 0.1 | 0.0 | 1.1 | success |
| [46159841049](https://github.com/matiasfr/boogle/actions/runs/46159841049) | 11-28 15:26 | 0.1 | 0.0 | 1.1 | success |
| [46158947970](https://github.com/matiasfr/boogle/actions/runs/46158947970) | 11-28 15:15 | 2.1 | 0.0 | 1.1 | success |
| [46156468878](https://github.com/matiasfr/boogle/actions/runs/46156468878) | 11-28 14:47 | 0.1 | 24.0 | 25.1 | wait timeout |
| [46141411642](https://github.com/matiasfr/boogle/actions/runs/46141411642) | 11-28 11:45 | 0.1 | 24.0 | 25.1 | wait timeout |
| [46104583738](https://github.com/matiasfr/boogle/actions/runs/46104583738) | 11-28 03:48 | 0.1 | 24.0 | 25.1 | wait timeout |
| [46079458301](https://github.com/matiasfr/boogle/actions/runs/46079458301) | 11-27 22:54 | 0.1 | 24.0 | 25.1 | wait timeout |
| [46070337737](https://github.com/matiasfr/boogle/actions/runs/46070337737) | 11-27 21:26 | 0.1 | 24.0 | 24.7 | wait timeout |

## One ship per step, in order

- [ ] **1. Prove which CI results can be reused (shadow only, 0 minutes saved).** Add a pure helper under `dev/ci/`, extend `test/server-image.test.ts` and gate fixtures, and log the proposed decision beside the existing lookup in `.github/workflows/deploy-server.yml`. Preserve the independent whole-tree fast path for eligible successful runs. A shadow lookup failure must leave deployment on its existing path. Remove the shadow call in one line to disable it.
  - Use the merged main checkout and the merged PR's exact ship head. Verify repository, main base, merge SHA, same-repo ship branch, successful push/dispatch of this repo's ci.yml on that SHA, actual checked-out commit, and exactly one completed successful server and one image job on the same successful attempt. Verify npm test with rail audit, Docker build and boot steps actually ran successfully. Exclude PR synthetic merge refs, skips, stale attempts and ambiguous associations. Fetch missing commit objects by verified SHA, never execute candidate code. Keep the existing whole-tree lookup independently useful when an unrelated ship has the exact tested tree.
  - Hash the raw NUL-delimited output of `git ls-tree -r -z --full-tree COMMIT -- ...SERVER_IMAGE_PATHS` with SHA-256 separately at both commits, using one trusted path list from the merge. Check command status before hashing. Git's entries cover path, type, mode and object ID, including deletions and renames. Include the entire listed directories, including Markdown: Docker COPY can copy it. No extension filter on that hash. Reject missing required roots, unsupported entries, empty/truncated output or drift between the manifest, Docker COPY, .dockerignore and workflow triggers. Include Dockerfile, both server manifests, build helper and deploy workflow through the manifest. Leave the release identity computed by serverBuild() alone.
  - Matching image hashes alone cannot certify npm test. Tests also import `dev/look/observe.ts`, `dev/playtest/read.ts` and `test/helpers/rail.ts`. For the first ship allow differences outside the manifest **only** under `docs/` where the repository's `isDocs` returns true. Enumerate both sides using local `git diff --no-renames --name-only -z A B` without API file limits. Require regular prose/image blobs, reject symlinks, mode/type changes and paths the tests consume. This keeps CI definitions, toolchain, boot script, locks, test fixtures and non-doc source identical. If a future test starts reading prose, classify its inputs before enabling reuse. Freeze this rule in a negative fixture.
  - Replay the 30 PR head/merge pairs and actual CI jobs completed before dispatch. Five recorded reruns had docs-only deltas and green ship server/image jobs (#2544, #2661, #2671, #2674, #2688): **59.1 minutes combined, median 11.9, range 9.7–13.2** before lookup overhead. These are candidate savings, not all 36.5%. #2699 changed server tests; #2710 also changed non-doc source. Require fallback on both. Done when replay prints candidate SHA/run, both fingerprints and reason, including forced API/git errors, skipped boot, changed executable mode, removed file and Markdown under server/test. Independent review before merge for the new proof.
- [ ] **2. Enable verified reuse in deploy-server.yml** after the shadow replay agrees with inspected job steps. Add a single opt-in repo variable `DEPLOY_REUSE_SERVER_INPUTS=true`. Default the lookup output to false. Any missing evidence, exception, rate limit or timeout must run npm ci, audited tests, image build and boot before Fly. A failed check stops Fly. A hit skips only those checks; the token guard, Fly deploy and health probe still run. Never let a lookup error abort the job before fallback. Done when a dry-run matrix with the variable on/off proves identical deploy eligibility for hits and compulsory successful checks for misses. **Independent gate review before merge.** Turn off with `DEPLOY_REUSE_SERVER_INPUTS=false`. Estimated direct saving **2.0 minutes per completed deploy** across this sample, potentially more for the next queued run. No change to Fly build time.
- [x] **3. Give Smoke two deploy budgets while retaining exact identity polling.** Update `dev/deploy-wait.ts`, `dev/live-smoke.ts`, `.github/workflows/smoke.yml`, `test/deploy-wait.test.ts` and the two shipping guides. Use a 100-minute identity ceiling (two 20-minute test + 25-minute deploy limits plus ten minutes of dispatch slack), 102-minute script deadline and 110-minute live job. Set all three from a documented workflow mode with existing 24/26/32 defaults for rollback. Probe immediately, then every 15 seconds. Preserve the requested Pages build, exact version.json.serverBuild match, asset checks, room exchange and browser boot. Timeout reports expected, last actual and last probe. A superseded Pages release still fails its identity check. Risk: a permanently missing build occupies the Smoke group up to 76 minutes longer. **Zero deploy minutes saved**; #2710 needed about one or two more polls. Done when fake-clock replay passes for late exact matches (including two queued jobs), rejects a healthy old SHA and a missing response through deadline, and a Pages-only release passes on its first probe. Independent review before merge for the production Smoke verdict. Switch the workflow mode back to short in one line.

## Alternatives and owner calls

- **Wait on the deploy result?** Prefer exact endpoint polling for now. Pages can dispatch Smoke from a docs/client-only head, and serverBuild can be a ship source SHA distinct from the deploy run head. A successful run can even have its deploy job skipped for lack of a Fly token. Following the latest green run could certify an old server. A later improvement could pass an immutable run ID and expected server identity across the two independent dispatches, exit early on terminal failure, and still require live identity and the round-trip. It saves zero rollout minutes. Binding and permissions add work without shortening a successful wait. No step waits on this choice.
- **Supersede a pending deploy?** Keep the existing concurrency group and cancel-in-progress false. Default Actions concurrency already allows one running and one pending; a third arrival can replace the pending run. It does not promise FIFO. No sampled run demonstrates a saving from extra cancellation. Never cancel a job that may already be deploying. A custom coalescer could discard the only rollout for published Pages or allow an older main SHA to deploy last. Reject it. Any revisit must replay A running/B pending/C arriving, prove the active rollout completes, C contains B, and only C's exact live identity can pass C's Smoke. No ship waits on a queue decision.
- **Broaden reuse beyond proven docs?** Recommend measuring conservative hits first. Broader reuse requires a complete audited server-test input closure, including dynamic file reads. The replay above already yields savings without that decision. All three proposed ships are reversible. Reverting a gate affects future runs; it cannot rewind a completed Fly rollout.

**Fly's share, measured.** In 20 recent deploys, generating jump-in saves took 11.01 minutes of the 11.59-minute median flyctl step. Start by promoting the correctly identified image built and booted in the same deploy run. Sixteen runs qualified, for 9.03 minutes of gross saving per deploy averaged across all 20, before the runner upload. Keep the existing remote path on the four skips. [Phase timings and digest checks](../reports/fly-build-time.md)

### Same-run image promotion

1. The boot script already accepts the expected identity. Give both jobs full history and compute the same server source commit. Boot the Linux amd64 image locally and compare its manifest descriptor or classic-store config ID with the resolved registry manifest. An unverified index child uses the remote build.
2. The workflow also accepts manual dispatches on other refs. Restrict credentials to main and explain the skipped deploy on other refs. Keep the existing no-token skip and use the remote build when publication is unavailable or the six-minute promoted rollout command fails. Exercise missing and contradictory outputs separately in the workflow contract tests.
3. Compare the single machine's digest after rollout, then require external health and downstream Smoke. Record the upload time and the rollout step duration on the first eligible release.
