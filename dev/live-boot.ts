// Live boot probe (smoke.yml, after dev/live-smoke.ts): opens the deployed game once in headless Chromium, in a smoke
// room, never presses Jump in, and reads the page's own boot marks (src/boot/timeline.ts). Exit 1 when the game did
// not boot for a reason other than missing WebGPU. Added 11 November 2026: v27's startup throw in a railway mount showed
// "Can't draw the island", the same lobby as a device without WebGPU, and every gate passed.
//   boot:interactive                         PASS: the game booted.
//   boot:gpu, then graphics-failed/failed    FAIL: WebGPU started and something threw during startup.
//   boot:failed without graphics-failed      FAIL: a file or chunk did not download (src/boot/failure.ts).
//   graphics-failed without boot:gpu         WARN (a GitHub annotation in Actions), exit 0: this browser has no WebGPU,
//                                            so a throw in a view mount is unproven; FAIL if the page threw anyway.
//   none of these in time                    FAIL (a module that throws on import never marks anything).
// Usage: node dev/live-boot.ts [--url https://boogle.club/] [--wait <seconds>] [--offline] [--backend webgpu|webgl2|any]
// deploy.yml runs it --offline on the built dist (vite preview) before Pages deploys: only the page's origin loads, so
// a room server outage never blocks a client deploy (a boot that fails only once the server answers is Smoke's to see);
// smoke.yml runs it online on the live site after.
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const option = (name: string) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args[i + 1];
};
const url = new URL(option('--url') || 'https://boogle.club/');
const backend = args.includes('--backend') ? option('--backend') : 'webgpu';
if (backend !== 'webgpu' && backend !== 'webgl2' && backend !== 'any')
  throw new Error('Expected --backend webgpu|webgl2|any');
if (backend === 'webgl2') url.searchParams.set('forceWebGL', '1');
// Its own seven rooms, as live-smoke.ts's: never boogle or a friend's room.
url.searchParams.set('room', `smoke-boot-${new Date().getUTCDay()}`);
const waitMs = Number(option('--wait') || 150) * 1000;
const offline = args.includes('--offline');

// dev/look/lib.ts's launch flags: Linux (the runner) gets WebGPU on SwiftShader; a Mac uses its GPU through Metal.
const flags = ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist'];
if (process.platform === 'darwin' || process.platform === 'win32')
  flags.push(process.platform === 'win32' ? '--use-angle=d3d11' : '--use-angle=metal');
else
  flags.push(
    ...['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    ...['--enable-features=Vulkan', '--use-vulkan=swiftshader', '--use-webgpu-adapter=swiftshader'],
  );

// On Windows the full Chromium build, headless (dev/look/lib.ts browserChannel; LOOK_CHANNEL overrides): Playwright's
// headless shell ships no dxcompiler.dll, so requestDevice fails there ("DynamicLib.Open: dxcompiler.dll Windows Error:
// 87") before the game starts.
const channel = process.env.LOOK_CHANNEL ?? (process.platform === 'win32' ? 'chromium' : undefined);
const browser = await chromium.launch({ args: flags, headless: true, ...(channel ? { channel } : {}) });
const failures: string[] = [];
const pageErrors: string[] = [];
const refused = new Set<string>(); // --offline: the hosts the page tried and did not get
let exitCode = 1;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  if (offline) {
    // Only the page's own origin loads: the room server (HTTP and WebSocket) and any other host are refused, so the
    // verdict never depends on a server being up.
    await page.route(
      (u) => u.origin !== url.origin,
      (route) => (refused.add(new URL(route.request().url()).host), route.abort('blockedbyclient')),
    );
    await page.routeWebSocket(/.*/, (ws) => (refused.add(new URL(ws.url()).host), ws.close({ code: 1001 })));
  }
  page.on('console', (m) => {
    if (m.type() === 'error' && m.text().includes('[boot] startup failed')) failures.push(m.text());
  });
  page.on('pageerror', (e) =>
    pageErrors.push(
      String(e.stack || e)
        .split('\n')
        .slice(0, 4)
        .join(' | '),
    ),
  );
  const start = performance.now();
  await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const marks = () =>
    page.evaluate(() => performance.getEntriesByType('mark').map((m) => m.name.replace(/^boot:/, '')));
  let seen: string[] = [];
  const done = (m: string[]) => m.includes('interactive') || m.includes('graphics-failed') || m.includes('failed');
  while (performance.now() - start < waitMs) {
    seen = await marks();
    if (done(seen)) break;
    await page.waitForTimeout(500);
  }
  if (!seen.includes('interactive') && done(seen)) await page.waitForTimeout(500); // let the console line arrive
  const adapter = await page.evaluate(async () => {
    const a = await (navigator as Navigator & { gpu?: GPU }).gpu?.requestAdapter().catch(() => null);
    return a ? `${a.info.vendor} ${a.info.architecture} ${a.info.description}`.trim() || 'unnamed adapter' : 'none';
  });
  const secs = ((performance.now() - start) / 1000).toFixed(1);
  const why = [...failures, ...pageErrors.map((e) => `page error: ${e}`)].join('\n  ') || 'no error logged';
  const active = await page.evaluate(
    () => (performance.getEntriesByName('boot:gpu')[0] as PerformanceMark | undefined)?.detail?.backend,
  );
  if (seen.includes('interactive') && (failures.length || (backend !== 'webgpu' && pageErrors.length)))
    console.error(`FAIL live boot: interactive with errors\n  ${why}`);
  else if (
    seen.includes('interactive') &&
    (active === 'webgpu' || active === 'webgl2') &&
    (backend === 'any' || active === backend)
  ) {
    console.log(
      `PASS live boot: ${url.href} interactive in ${secs}s (backend: ${active}, WebGPU adapter: ${adapter})${offline ? `, offline: refused ${[...refused].join(', ') || 'nothing'}` : ''}`,
    );
    exitCode = 0;
  } else if (seen.includes('gpu') && (seen.includes('graphics-failed') || seen.includes('failed')))
    console.error(`FAIL live boot: ${active} started, then startup threw\n  ${why}`);
  else if (seen.includes('failed') && !seen.includes('graphics-failed'))
    console.error(`FAIL live boot: a file or chunk did not load\n  ${why}`);
  else if (seen.includes('graphics-failed') && pageErrors.length)
    console.error(`FAIL live boot: no WebGPU here, and the page threw before it got that far\n  ${why}`);
  else if (
    backend === 'webgpu' &&
    (seen.includes('graphics-failed') || (seen.includes('interactive') && active === 'webgl2' && adapter === 'none'))
  ) {
    const line = `WebGPU did not start in this browser (adapter: ${adapter}, backend: ${active ?? 'none'}); WebGPU boot is unproven`;
    // A GitHub annotation on the run, not only a log line.
    if (process.env.GITHUB_ACTIONS) console.log(`::warning title=Live boot unproven::${line}`);
    console.warn(`WARN live boot unproven: ${line}\n  ${why}`);
    exitCode = 0;
  } else
    console.error(
      `FAIL live boot: expected ${backend}, got ${active ?? 'none'} in ${secs}s; marks: ${seen.join(' ')}\n  ${why}`,
    );
  if (exitCode === 0 && pageErrors.length) console.warn(`WARN page errors:\n  ${pageErrors.join('\n  ')}`);
} catch (error) {
  console.error('FAIL live boot threw:', error);
} finally {
  await browser.close();
}
process.exit(exitCode);
