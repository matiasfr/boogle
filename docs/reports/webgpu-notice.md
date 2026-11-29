# When WebGPU stops a guest at the lobby

> 29 November 2026 · Measured game commit `cd8477c4b915517d7e83b9f89a5fe465e5b26cf3` (`git rev-parse HEAD` before the build).
>
> Five of the 25 recovered non-bot sessions logged a WebGPU startup error before entry, and none recorded whether the visitor saw the notice. The production lobby offers no way into the game after that error, while a diagnostic WebGL 2 build drew the first fall after bypassing two WebGPU-specific startup assumptions. Give a blocked guest a way to take the room link to a compatible browser first, and leave support for another renderer to the owner.

## 1. What the sessions establish

**Five adapter failures, one other exit within 40 seconds before entry, two longer sessions without entry, and 17 sessions that entered.** These are mutually exclusive counts from the rows below. Six entrants have a qualifying local server receipt. Two have the touchdown clock needed for the [two-minute checkpoint](../plans/course-change.md#the-measure). Both exceed the target. A short recording alone is a poor proxy for graphics failure. Five entrants also recorded at most 40 seconds.

**Coverage is incomplete.** The requested period starts on 20 November UTC. At collection, `npm run loop -- trace --since 2026-11-20` returned two non-bot sessions. Its [list reader](../../dev/playtest/fetch.ts) saw 200 uploads, of which 198 carried the bot flag. The oldest first upload on that page was 28 November at 03:33 UTC. The [server list](../../server/src/playdata.ts) sorts by last write and has a fixed cap with no pagination. Older sessions remain readable by exact ID. I recovered 23 more non-bot uploads using IDs from project reports and earlier heartbeat output, back to 21 November. The [previous trace](first-contribution-check.md#earlier-first-fall-sessions) alone saw 26 non-bot sessions since 26 November. An inventory of the retained playdata directory would be needed for a census back to the 20th. Visits that never uploaded anything would still be missing.

All three recovered starts after 27 November logged graphics failures. The fourth visit in the [backlog](../backlog.md) could not be individually identified. The uploads establish neither how many people visited nor what proportion would return in a different browser.

Each row comes from the same JSONL as `npm run playtest -- --solo --no-map <id>`. For older rows outside the listing, use `playdata().download(fullId)` from the list reader. Each session key below is the full lookup ID. Approximate UTC page start is the server timestamp of the first batch minus its page clock. Duration is the last event’s seconds since navigation. A plus means the upload has no end event and gives only a lower bound. “Entered” requires the recorder’s entry event. “Fall” requires observed descent from the high trolley. The contribution is the first local server receipt matching the [recorder’s allowlist](../../src/proto/playdata/first-contribution.ts). WebGPU initialization alone establishes neither a visible title nor entry.

| Page start (UTC, month-day) | Session key | Device / browser family | Furthest evidence | Recorded seconds |
| --- | --- | --- | --- | ---: |
| 11-21 07:08:09 | mwq2ggj3-dhrmawxg | phone / Safari | Fall | 3079 + |
| 11-21 09:47:51 | mwq85tny-gwbezmdq | phone / Safari | Entered | 8.6 |
| 11-22 02:57:11 | mwr8xjdv-bv3sc72q | desktop / Chrome | Adapter error before entry | 7.6 |
| 11-22 08:36:31 | mwrl2hur-6tcmmvax | desktop / Chrome | Adapter error before entry | 38.9 + |
| 11-22 18:25:25 | mws639s1-dcs9xy3m | phone / Safari | WebGPU initialized, no entry | 8.3 |
| 11-24 20:04:02 | mwv4hsy3-2jynj6ct | phone / Safari | Fall | 18.5 + |
| 11-27 04:05:26 | mwygknwz-n28cyrej | phone / Safari | Fall | 313.2 |
| 11-27 04:05:29 | mwygkr6t-ckipctb7 | phone / unknown | Fall | 313.3 |
| 11-27 04:06:57 | mwygmm2b-6jb23w4i | phone / unknown | Fall | 169 |
| 11-27 04:09:46 | mwygq8us-vonn6yis | phone / unknown | WebGPU initialized, no entry | 200.6 |
| 11-27 04:10:19 | mwygqva1-y3i7jj5w | phone / unknown | Fall → yard left at 297.7 s | 347.9 + |
| 11-27 04:10:45 | mwygrjgd-a17yt1lx | phone / Safari | WebGPU initialized, no entry | 294.5 |
| 11-27 04:20:34 | mwyh438t-5ijvt3i6 | phone / Safari | Entered | 2126.9 |
| 11-27 04:21:06 | mwyh4s0r-pu7idcfz | phone / unknown | Entered | 131.1 |
| 11-27 04:21:19 | mwyh50dt-6k52bbtt | phone / Safari | Entered → deposit at 70.5 s | 541.3 |
| 11-27 04:30:20 | mwyhgmbs-vabul2ly | phone / Safari | Entered → kiln filled at 594 s | 845.4 |
| 11-27 04:53:52 | mwyiaw07-32bhzhdr | phone / Safari | Entered | 6.8 + |
| 11-27 05:04:47 | mwyiox31-fa0czt64 | phone / Safari | Entered → footing set at 22.3 s | 671.6 |
| 11-27 06:00:12 | mwyko7gy-760uk96a | phone / Safari | Fall | 17 + |
| 11-27 06:01:45 | mwykq67b-wylss55h | phone / Safari | Entered | 16.7 |
| 11-27 20:57:52 | mwzgqoxx-st1vqcvu | phone / Safari | Fall → deposit at 262.1 s (235.1 s after touchdown) | 367.2 |
| 11-27 20:58:01 | mwzgqsjy-fk49yykn | phone / unknown | Fall → deposit at 289.1 s (240.9 s after touchdown) | 329.8 |
| 11-28 02:28:52 | mwzskdcs-erbfzjnw | phone / unknown | Adapter error before entry | 8.9 + |
| 11-28 19:09:51 | mx0sbxfa-la7fvnyu | desktop / Chrome | Adapter error before entry | 27.5 + |
| 11-28 23:32:05 | mx11oupe-licg1faa | desktop / Chrome | Adapter error before entry | 42.4 |

The uploads distinguish an adapter error from a short visit with working graphics. The recorder’s `startedWithFall` flag describes the intended start even when the game draws zero frames. The local `graphics-failed` boot timing and the uploaded exception likewise do not establish a visible notice. A single one-shot **graphics notice shown** mark, emitted after the visible lobby has painted the message and disabled its entry button, would distinguish those outcomes in a delivered upload. No instrumentation was added.

## 2. The blocked visitor’s screen

I ran `npm run build`, served its output on loopback, and removed `Navigator.prototype.gpu` before the application loaded in Chromium 152 (T3’s Electron browser on Windows). The page reported `'gpu' in navigator === false`. This exercises an absent API. It does not emulate an iPhone GPU. I opened both saved PNGs.

| Viewport | What was visible |
| --- | --- |
| [Desktop, 1200 × 800](webgpu-notice/desktop.png) | A white card on a flat blue screen. The browser advice sits above the name, dice and colour controls. The large disabled button reads “Can’t draw the island”. |
| [Portrait, 390 × 844](webgpu-notice/phone.png) | The card sits near the bottom. All the advice and the disabled button fit. The last colour wraps onto its own line. |

[scene.ts](../../src/render/scene.ts) disables three’s automatic WebGL fallback and awaits renderer initialization. On rejection, `graphicsFailed()` chooses the text by API **presence**. With the API absent, it names Chrome, Edge, Safari 26 on Apple devices and Firefox on Windows or Mac. With the API present and initialization rejected, it only explains that the device’s graphics cannot start WebGPU. That second branch has no recovery directions. [main.ts](../../src/main.ts) also calls the same handler for other startup exceptions. In both branches, the visitor can change their lobby appearance but cannot enter, retry or copy the room link using a control on the card. They must use the browser or app outside the game.

## 3. Which browser to open

These are documented default release configurations, checked on the report date. The browser family alone does not establish that an adapter is available.

| Visitor | What the available sources support |
| --- | --- |
| iPhone or iPad Safari | Safari on iOS and iPadOS 26 introduced ordinary WebGPU. Earlier stable OS versions lack it by default. Recommend Safari on an updated device. Switching apps on an older device can still leave the guest on the same WebKit engine. [WebKit release history](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/), [platform announcement](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/) |
| Firefox | Windows shipped in 141. Apple silicon shipped in 145 on macOS 26 and in 147 on earlier supported macOS releases. The implementation matrix lists Intel Mac and Linux as Nightly-only and Android as disabled by default. “Firefox on a Mac” is too broad. [GPUWeb implementation matrix](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status), [Mozilla’s Linux release tracker](https://bugzilla.mozilla.org/show_bug.cgi?id=2006676) |
| Android Chrome | The matrix lists ARM, Qualcomm and Intel on Android 12+ from Chrome 121, and Imagination on Android 16+ from Chrome 139. It lists Samsung Xclipse and other GPUs as pending. An updated browser on an older OS or excluded GPU can still fail. [GPUWeb implementation matrix](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status), [Chrome’s rollout](https://developer.chrome.com/blog/new-in-webgpu-121) |
| Desktop Chromium | Windows x86/x64, Mac and ChromeOS have released support. Linux coverage depends on the GPU and driver, including Intel Gen12+ and supported NVIDIA configurations on Wayland. Windows ARM64 is listed behind a flag. A bare “open Chrome” instruction can send an already blocked Chrome visitor back to the same page. [GPUWeb platform matrix](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status) |
| Link opened from a chat app | Some apps embed a WebView. Others open an Android Custom Tab, which inherits the preferred browser’s engine and features. A chat link can therefore work. For a failing embedded view, offer the app menu’s external-browser action or a copyable link. No specific chat app or embedded configuration was tested. [Chrome’s Custom Tabs documentation](https://developer.chrome.com/docs/android/custom-tabs), [MDN’s WebView compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/GPU.json) |

## 4. Cost of a WebGL 2 fallback

**Large for a supported renderer.** The opening scene took much less work to display than the current render contract would suggest. Keeping that path working through play, releases and device loss is the larger obligation.

The loopback server injected the missing-API condition into HTML and applied diagnostic substitutions to the compiled JavaScript in its responses. Each trial kept the WebGPU API absent. No game source changed. The local HTTP driver had a ten-minute timeout, and the final local game server and diagnostic driver had a three-minute timeout.

| Diagnostic | Observed result |
| --- | --- |
| Pass `forceWebGL: true` when constructing the renderer | The game canvas returned a WebGL 2 context. Startup then rejected on `backend.device.lost` in [scene.ts](../../src/render/scene.ts). Entry stayed disabled. |
| Also skip the device-loss listener when there is no GPUDevice | The frame loop drew, then warm-up and startup both reported a missing `queue`. [precompile.ts](../../src/render/precompile.ts) calls `device.queue.onSubmittedWorkDone()` from `gpuDone()`. The failed lobby still blocked entry. |
| Also resolve that fence immediately, using a production build pointed at a local room server | “Jump in” enabled, the local player entered, and I saw the avatar falling past the trolley above terrain, trees, water and the title. The page logged no captured JS or console errors in the sample, and a later `gl.getError()` returned zero. Resolving a fence immediately is a diagnostic shortcut. A supported path needs a real warm-up completion contract. |

At 1280 × 800, the change in `boogle.prof.last.frames` was 15 in 5010.4 ms after entry, or **about 334 ms per completed frame**. The last frame spent 55.2 ms on the CPU. [loop.ts](../../src/loop.ts) counts a completed render after the game draw returns. The WebGL device string identified ANGLE/D3D11 on an RTX 3080. Windows `Get-CimInstance Win32_Processor` reported an i9-10900K with 20 logical processors, 66% busy during boot and 100% immediately after sampling. This short loaded reading cannot predict an older phone’s frame time or the performance difference from WebGPU.

The observed failures were the loss listener and the queue fence. The sample drew TSL materials and a composed scene. It did not isolate every shader, output pass or blend mode. In particular, [particle-pool.ts](../../src/render/particle-pool.ts) uses storage-backed spawn and update compute passes. Their writes, instanced reads and effect parity during a contribution remain unverified. Three has a transform-feedback path for WebGL compute. The existence of that path does not prove that Boogle’s storage writes work. [Water post-processing](../../src/render/water/post.ts) and opaque-depth sampling need checks above and below water. The current water implementation has no compute pass.

Supporting this would change [the WebGPU-only contract](../../src/render/README.md), startup and loss recovery in scene.ts, precompile fences, [frame ownership](../../src/render/reference/frame.md), and the [capture-health gate](../../.claude/skills/look/references/capture-health.md) that deliberately rejects a non-WebGPU backend. A small startup patch can expose the island. Full support also needs evidence from the particle, shadow, water and post-processing paths, a playable contribution, recovery after context loss and real target hardware.

## 5. Recommendation and owner calls

| Rank | Option and cost | Who it might recover |
| ---: | --- | --- |
| 1 | Give both failure branches an actionable notice. Small. Preserve the room URL when copying and tailor the external-browser or OS-update instruction to the platform. | Guests with a compatible browser or second device available. It also gives the adapter-failure case an action. Recovery rate is unknown. |
| 2 | Keep the current renderer and notice. No implementation cost. | The existing absent-API advice may already help someone who can switch browsers. It adds no route for someone blocked in their only browser. |
| 3 | A lighter first screen. Small for an early capability message, medium if startup must be split and deferred. | Guests whose compatible device is slow to load. It could show instructions sooner on unsupported devices, but cannot get them to an accepted contribution there. The short exits do not measure demand for this change. |
| 4 | Support WebGL 2. Large. | Guests whose only device has usable WebGL 2 and enough performance for the opening and game. The diagnostic establishes a possible route for this group. Its size and the feasible device floor remain unknown. |

**Owner calls.** Should Boogle promise a second renderer? I recommend retaining WebGPU as the supported target unless the owner wants to serve WebGL-only hardware and fund its verification. Which words should a blocked guest see? I recommend the owner keep The Boogler’s voice and approve platform-specific actions. The two suspect lines are the broad Firefox-on-Mac advice and the adapter-error sentence that offers no next step. I would measure the painted notice before assigning more opening work to this cause.

Not tested on a device.
