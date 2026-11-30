// npm run look -- --rail-seed works-arrive --query 'shot=play&railFrom=works' --eval dev/look/evals/railway-works-bot.ts --until window.__railStop
//  (railFrom=works with works-arrive, railFrom=wagon with --rail-seed wagon-on; dev/look/evals/railway-photo.ts imports it)
// Run either Split-rock half against an accepted host seed (docs/plans/split-rock-roundhouse.md, J5e):
// `railFrom=works` with `--rail-seed works-arrive`, `railFrom=wagon` with `--rail-seed wagon-on`; `railStop` ends at a
// named checkpoint. No teleport, direct op or recovery.
// npm run look -- --rail-seed works-arrive --query 'shot=play&railFrom=works&railStop=breaker' --eval dev/look/evals/railway-works-bot.ts --until window.__placeDone
const { makeBot } = (await import('/dev/look/bot.ts' as string)) as typeof import('../bot.ts');
const { splitRockToCrossing } = (await import(
  '/dev/look/bots/railway-works.ts' as string
)) as typeof import('../bots/railway-works.ts');
const { railCheckpoint } = (await import(
  '/dev/look/bots/railway-checkpoint.ts' as string
)) as typeof import('../bots/railway-checkpoint.ts');
const { inspectRailway, railRead, rw, shed, trains, works, worksStage } = (await import(
  '/dev/look/rail-read.ts' as string
)) as typeof import('../rail-read.ts');
const { me } = (await import('/src/player/player.ts' as string)) as typeof import('../../../src/player/player.ts');
const { background } = (await import('/src/async.ts' as string)) as typeof import('../../../src/async.ts');
const query = new URLSearchParams(location.search);
const from = query.get('railFrom');
if (from !== 'works' && from !== 'wagon')
  throw new Error('Split-rock seeded proof needs railFrom=works or railFrom=wagon');
const started = Date.now();
const bot = makeBot({
  recover: () => {
    throw new Error('Split-rock requested forbidden recovery');
  },
});
const shot = window as Window & { __railStop?: string; __placeDone?: boolean; __railPhoto?: boolean };
// Match the full railway bot: a station box can interrupt this seeded segment too. Read its card, then use E.
let boxCardAt = 0;
setInterval(() => {
  const reward = inspectRailway()?.reward;
  if (!reward?.stationBoxes.showing || !reward.showing) return void (boxCardAt = 0);
  boxCardAt ||= performance.now();
  if (performance.now() - boxCardAt < 1600) return;
  boxCardAt = 0;
  bot.note(`put away the ${reward.stationBoxes.showing} from a station box`);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
}, 100);
setTimeout(() => window.__debugCam!.clear(), 100);
background(
  (async () => {
    if (!(await bot.until(() => railRead()?.ready() && me.body && me.coyote > 0, 300000, 'Split-rock seed arrived')))
      throw new Error('Split-rock seed did not arrive');
    const want = from === 'works' ? 'breaker' : 'wagon';
    if (!(await bot.until(() => worksStage(rw()) === want, 30000, `seed at stage ${want}`)))
      throw new Error(`Split-rock seed is at ${worksStage(rw())}, not ${want}`);
    const route = {
      bot,
      checkpoint: railCheckpoint(bot, `Split-rock seeded ${from}`, () => {
        const w = rw();
        return {
          works: works(w),
          stage: worksStage(w),
          shed: shed(w),
          trains: trains(w),
          crossingView: inspectRailway()!.crossingView,
          wall: Date.now(),
          seconds: Math.round((Date.now() - started) / 100) / 10,
        };
      }),
    };
    await splitRockToCrossing(route, from);
    if (query.get('railStop') === 'Q7 laid') {
      const { ringDeckRoute } = (await import(
        '/dev/look/bots/railway-ring.ts' as string
      )) as typeof import('../bots/railway-ring.ts');
      await ringDeckRoute(route);
    }
    bot.finish(`Split-rock seeded ${from} to the crossing; no recovery`);
  })().catch((error: unknown) => {
    bot.never(`Split-rock seeded ${from}: ${error instanceof Error ? error.message : String(error)}`);
    shot.__placeDone = true;
    // Its look waits on __railStop: end it now (the rethrown error fails the capture's health check, named).
    shot.__railStop ||= `failed: ${error instanceof Error ? error.message : String(error)}`;
    throw error;
  }),
  'Split-rock seeded real-input route',
);
export {};
