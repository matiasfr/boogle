import * as R from '../../rail-read.ts';
import { inspectRailway, type RailwayViewInspection } from '../../../../src/entities/railway/state.ts';
import { background } from '../../../../src/async.ts';
import { me, cam } from '../../../../src/player/player.ts';
import { input } from '../../../../src/player/input.ts';
import { pressJump, releaseJump } from '../../../../src/entities/player/state.ts';
import { carry } from '../../../../src/physics/platforms.ts';
import { RAIL_STOPS } from '../../segments.ts';
import { WORKS_BREAKER } from '../../../../src/sim/railway-works-layout.ts';
import { HOME_APRON, hookCheck, walkQuarryRail, type B4Route } from './navigation.ts';

/** B5–B8, observing accepted state and using the same inputs as the full route. */
export async function boilerToPier(
  { bot, checkpoint, walkQuarry = (a, b) => walkQuarryRail(bot, a, b) }: B4Route,
  from: 'far-head' | 'boiler' | 'q6' = 'far-head',
) {
  const read = () => inspectRailway()!;
  type Trains = ReturnType<
    Awaited<ReturnType<typeof import('../../../../src/entities/railway/train-view.ts').createRailwayTrains>>['inspect']
  >;
  type Halts = ReturnType<
    Awaited<ReturnType<typeof import('../../../../src/entities/railway/halts-view.ts').createRailwayHalts>>['inspect']
  >;
  const view = () => read().line2View as RailwayViewInspection['line2View'] & Trains & Halts;
  const check = (ok: unknown, beat: string) => hookCheck(bot, ok, beat);
  // The page races about 10x faster than the authority. These are page-time budgets, not train schedules.
  const until = async (fn: () => unknown, beat: string, ms = 2400000) => check(await bot.until(fn, ms, beat), beat);
  const walk = async (x: number, z: number, radius = 1) =>
    check(await bot.walk(x, z, radius), `B8 walked to ${x.toFixed(1)}, ${z.toFixed(1)} without recovery`);
  const straight = async (x: number, z: number) =>
    check(await bot.straight(x, z, 0.5, 12000), 'B8 walked a supported track waypoint');
  const { LINKS, ORIGIN, lineAt, FORMATION } = await import('../../../../src/place/layout.ts');
  const point = (line: number, s: number) => {
    const p = lineAt(LINKS[line]!.line, s, { x: 0, z: 0, ux: 0, uz: 1 });
    return { ...p, x: p.x + ORIGIN.x };
  };
  check(R.line2Station(4).completion === 1, 'B8 starts after Q5');
  check(view().boiler && view().trains && view().halts, 'B8 requires merged boiler, train and halt inspections');
  // The accepted q5-done and trains-on seeds stop short of the pack chest; the full route opened it at Q4.
  if (from !== 'far-head' && !R.rail(R.rw()).pack) {
    const chest = read().reward.tools.packChest;
    check(await bot.use(chest.x, chest.z, 'open the pack chest', /^Open/), 'seeded pack chest offered');
    check(await bot.work(() => R.rail(R.rw()).pack, 30000, 380), 'seeded pack accepted');
    await bot.wait(1600);
    if (read().reward.showing) {
      // The reveal owns the menu key rather than the world Interact action, as in the full route's dismiss().
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
      await until(() => !read().reward.showing, 'seeded pack reveal dismissed', 10000);
    }
  }
  if (from !== 'q6') {
    if (from === 'far-head') {
      await walkQuarry(546, 10);
      await walk(HOME_APRON.x, HOME_APRON.z, 3);
    }
    const b = view().boiler;
    check(await bot.use(b.x, b.z, 'pick up the boiler', /^Pick up$/), 'boiler pickup offered');
    check(await bot.work(() => view().boiler.mine, 30000, 380), 'boiler on its rope');
    await checkpoint('boiler');
    // Reverse the production path-home bypass, then follow line one's laid deck to camp.
    const village = point(0, 14),
      join = point(0, 30);
    await walk(village.x, village.z);
    await straight(village.x - village.uz * 4, village.z + village.ux * 4);
    await straight(join.x - join.uz * 4, join.z + join.ux * 4);
    await straight(join.x, join.z);
    for (let s = 30; s <= 192; s += 3) {
      const p = point(0, s);
      await straight(p.x, p.z);
      await until(() => me.coyote > 0 && !me.swimming, 'boiler path stays supported', 5000);
      check(view().boiler.mine, 'boiler stays on its carrier');
    }
    const saddle = view().boiler.saddle;
    check(await bot.use(saddle.x, saddle.z, 'fit the boiler', /^Fit the boiler$/), 'boiler fit offered');
    check(await bot.work(() => R.line2Trains(R.rw()), 30000, 380), 'boiler fitted at the old train');
    await checkpoint('TRAINS');
    // Cutscenes for everyone (step 3): every page gets the boiler's "Steam" card once its show hands back (a friend's
    // is put away by `friendCards`); the fitter puts theirs away as dismiss() does.
    await until(
      () => read().reward.arrival.cards.includes('boiler') && read().reward.showing,
      "the fitter's Steam card after the boiler's show",
      120000,
    );
    await bot.wait(Number(new URLSearchParams(location.search).get('cardMs')) || 1600);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
    await until(() => !read().reward.showing, 'Steam card dismissed with Interact', 10000);
  }
  // Slice 5 (R1, R2): `--to freight` waits wherever the seed landed the bot until line 1's first load of timber is at
  // the Village (the mirror's Town.wood >= 8); asked for only, so no other run waits for it.
  const params = new URLSearchParams(location.search);
  if (params.get('railStop') === RAIL_STOPS.freight || params.get('botTo') === 'freight') {
    await until(() => R.town(R.rw(), 0).wood >= 8, 'line 1 brings its first timber home');
    await checkpoint(RAIL_STOPS.freight);
  }
  // Slice 5 (R3): `--to fare` waits, the same way, until the first rider's fare is in the strongbox (the mirror's
  // Till.landed > 0); asked for only.
  if (params.get('railStop') === RAIL_STOPS.fare || params.get('botTo') === 'fare') {
    await until(() => R.till(R.rw()).landed > 0, 'the first fare lands in the strongbox');
    await checkpoint(RAIL_STOPS.fare);
  }
  // Trains stop on request (works-late-game step 1): the lever on the platform the way to `destination`; every ride
  // here ends at its line's end, so nothing is asked aboard. Whichever of the line's trains stops for it is the ride
  // (v26: line 2 runs two).
  const ride = async (line: number, haltId: number, destination: number, called: boolean) => {
    const halt = view().halts[haltId]!;
    await until(() => view().halts[haltId]!.up, 'halt drops into place');
    const dir = destination > halt.stop ? 1 : -1;
    const handle = view().halts[haltId]!.lever.find((h) => h.on && h.dir === dir);
    check(handle, `${halt.name} has a handle toward stop ${destination}`);
    check(await bot.walk(handle!.x, handle!.z, 0.6), `walked onto ${halt.name}'s lever platform`);
    if (!handle!.over)
      check(await bot.use(handle!.x, handle!.z, `request a train at ${halt.name}`, /^Request stop/), 'lever offered');
    await until(() => view().halts[haltId]!.calling, `${halt.name} halt calls a train`);
    if (called) await checkpoint('train called');
    await walk(halt.x, halt.z, 0.5);
    const standing = () =>
      view()
        .trains.filter((t) => t.line === line)
        .find((t) => {
          const r = R.trains(R.rw())[t.slot]!;
          return r.phase === 0 && r.at === halt.stop && (r.track ? -1 : 1) === dir;
        })?.slot;
    await until(() => standing() !== undefined, 'called train arrives');
    const slot = standing()!;
    const train = () => view().trains.find((t) => t.slot === slot)!;
    const aboard = () => train().cars.some((car) => car.riding);
    const end = performance.now() + 20000;
    try {
      while (!aboard() && performance.now() < end) {
        const car = train().cars[1]!;
        const p = me.body!.position;
        cam.yaw = me.yaw = Math.atan2(-(car.x - p.x), -(car.z - p.z));
        input.keys.add('KeyW');
        if (me.coyote > 0) pressJump();
        await bot.wait(120);
        releaseJump();
        await bot.wait(80);
      }
    } finally {
      input.keys.delete('KeyW');
      releaseJump();
    }
    check(aboard(), 'boarded passenger car by real jump');
    let ran = false;
    let sample: Promise<void> | undefined;
    // Warped, the page outruns the real-time room clock, so the drawn train snaps back tens of metres whenever its
    // clock re-anchors (train-view.ts, step()). A rider's support can drop for that one snap and come straight back.
    // Real time has no such snaps (0 in a 43 s line-2 ride at 60 fps), so only a rider who stays off fails.
    let offAt = -1;
    await until(
      () => {
        const on = aboard() && !me.swimming;
        if (!on && offAt < 0) {
          offAt = performance.now();
          const b = me.body!;
          console.log(
            `RIDE BLIP ${JSON.stringify({ line, slot, row: R.trains(R.rw())[slot], along: train().along, on: carry.on?.id ?? null, at: b.position, v: b.velocity, swimming: me.swimming })}`,
          );
        }
        if (on) offAt = -1;
        check(on || performance.now() - offAt < 1500, 'rider stays aboard throughout the train journey');
        const row = R.trains(R.rw())[slot]!;
        ran ||= row.phase === 1;
        if (row.phase === 1 && !sample && new URLSearchParams(location.search).has('railPerf')) {
          sample = (async () => {
            const { hardwareTiming } = await import('../../../../src/debug/prof-overlay.ts');
            const timing = await hardwareTiming(3);
            console.log(
              `RAILWAY MOVING PERF ${JSON.stringify({ line, timing, riding: aboard(), phase: R.trains(R.rw())[slot]!.phase })}`,
            );
          })();
          background(sample, 'moving train performance sample');
        }
        return on && ran && row.phase === 0 && row.at === destination;
      },
      `line ${line + 1} arrives with rider`,
    );
    await sample;
    if (line === 0 || from === 'q6') await checkpoint('train ride');
    else bot.note('line 2 train ride');
    const arrival = view().halts.find((h) => h.line === line && h.stop === destination)!;
    await straight(arrival.x, arrival.z);
    await until(() => !aboard() && me.coyote > 0, 'stepped off the train onto the halt', 10000);
  };
  if (from !== 'q6') await ride(0, 1, 0, true);
  // The breaker is already cast: take it on the first pass through Village, before riding out to Q6.
  if (R.works(R.rw()).breaker === 1) {
    check(
      await bot.use(WORKS_BREAKER.x / 100, WORKS_BREAKER.z / 100, 'take the breaker', /^Take the breaker$/),
      'breaker offered',
    );
    await until(() => R.works(R.rw()).breaker === 2, 'breaker taken before Q6', 30000);
    await checkpoint('breaker');
    // The breaker is across line one's road from the island platform.
    // Wait here until the Camp train has cleared the crossing with its last car.
    const village = view().halts[0]!;
    await until(
      () =>
        view()
          .trains.filter((t) => t.line === 0)
          .every(
            (t) =>
              t.to !== village.stop && t.cars.every((car) => Math.hypot(car.x - village.x, car.z - village.z) > 20),
          ),
      'the Camp train clears the walk from the breaker to the island',
    );
  }
  await ride(1, 2, 2, from === 'q6');
  await until(
    () => R.rail(R.rw()).depot === 32 && R.rail(R.rw()).depotRails === 32,
    'Q6 train unloads all 32 logs and 32 rails',
  );
  await checkpoint('Q6 stocked');
  check(R.capacityOf(R.rw(), R.LOGS) === 16, 'Q6: sixteen logs a back');
  const job = () => R.line2Station(5);
  const frame = view().frames[5]!;
  const deliver = async () => {
    await walk(frame.x, frame.z, 2.4);
    await until(
      () => R.railBack().carry === 0 && R.railBack().rails === 0 && read().pending === 0,
      'Q6 unload settles',
      30000,
    );
  };
  for (let trip = 0; job().start < 0; trip++) {
    check(trip < 6, 'Q6 funds in bounded carries (16 logs a back, 8 rails or 16 with the yoke)');
    if (job().stock < 32) {
      const depot = view().depot!;
      check(await bot.use(depot[0]!, depot[2]!, 'take Q6 depot logs', /^Pick up$/), 'Q6 depot offered');
      check(await bot.work(() => R.railBack().carry > 0, 30000, 380), 'Q6 logs accepted');
      await until(() => read().pending === 0, 'Q6 log take settles', 30000);
      await deliver();
    }
    if (job().railStock < 32) {
      const shelf = view().shelf!;
      check(await bot.use(shelf.x, shelf.z, 'take Q6 shelf rails', /^Take rails$/), 'Q6 shelf offered');
      check(await bot.work(() => R.railBack().rails > 0, 30000, 380), 'Q6 rails accepted');
      await until(() => read().pending === 0, 'Q6 rail take settles', 30000);
      await deliver();
    }
  }
  await checkpoint('Q6 funded');
  await until(() => job().completion === 1, 'Q6 laid once');
  await checkpoint('Q6 laid');
  // From the Q6 frame (on the up track's side) onto line 2 just past the formation's merge at the pier root, where one
  // bed on banked ground steps up from the side (generic-lines step 2). Beside the turnout the up track's bed stands
  // about 0.36 m over the unbanked ground, too high to walk up, so the old straight line from the frame to s 546
  // stalled against it; Far Head's plank crossing (s 538.5) is the other way on, but the frame stands in that line.
  const merge = FORMATION.quarry.to + 1;
  const beside = (s: number, lat: number) => {
    const p = point(1, s);
    return { x: p.x - p.uz * lat, z: p.z + p.ux * lat };
  };
  for (const [s, lat] of [
    [merge, -3.5], // along the frame's side of the turnout, on the ground, clear of the frame
    [merge, 0], // up onto the single track
  ] as const) {
    const p = beside(s, lat);
    await straight(p.x, p.z);
  }
  const start = point(1, 546);
  await straight(start.x, start.z);
  await walkQuarry(546, 739);
  const end = point(1, 739);
  pressJump();
  try {
    await straight(end.x, end.z);
  } finally {
    releaseJump();
  }
  await until(() => me.coyote > 0 && !me.swimming, 'pier end supports the walker', 5000);
  await checkpoint('pier');
}
