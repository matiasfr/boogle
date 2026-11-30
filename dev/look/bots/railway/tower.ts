import { makeBot, type Bot } from '../../bot.ts';
import * as R from '../../rail-read.ts';
import { inspectRailway, hookWhyNot } from '../../../../src/entities/railway/state.ts';
import { triggerAction } from '../../../../src/player/controls.ts';
import { me, cam } from '../../../../src/player/player.ts';
import { input } from '../../../../src/player/input.ts';
import { pressJump, releaseJump } from '../../../../src/entities/player/state.ts';
import { PLAYER_R } from '../../../../src/constants.ts';
import { LINE2_BOILER } from '../../../../src/sim/railway-line2-layout.ts';
import { hookCheck, walkQuarryRail, waitingBoxes, type B4Route } from './navigation.ts';

function hookRing(id: string) {
  const ring = inspectRailway()?.hookShot.rings.find((r) => r.id === id);
  if (!ring) throw new Error(`Missing production hook ring ${id}`);
  return ring;
}
export function aimHook(id: string) {
  const r = hookRing(id),
    p = me.body!.position;
  const d = Math.hypot(r.x - p.x, r.z - p.z);
  cam.yaw = me.yaw = Math.atan2(-(r.x - p.x), -(r.z - p.z));
  cam.pitch = Math.min(0.85, Math.atan2(r.y - p.y - 1.35, d) - 0.3);
}
export async function hookLanding(bot: Bot, id: string) {
  const { PADS, SEA_LEDGE } = await import('../../../../src/place/tech-layout.ts');
  // Ring Island's ring (ring-island-build1, R4b) lands on the railhead platform's gold pad, in world cm like the layout.
  const { RING_HOOK } = await import('../../../../src/sim/railway-ring-layout.ts');
  const pad =
    id === 'island'
      ? { x: RING_HOOK.pad.x / 100 - 1000, z: RING_HOOK.pad.z / 100, top: RING_HOOK.pad.y / 100 }
      : id === 'sea-jamb'
        ? SEA_LEDGE
        : PADS.find((p) => p.id === id)!;
  hookCheck(
    bot,
    await bot.until(
      () => {
        const p = me.body!.position;
        return (
          !inspectRailway()!.hookShot.pulling &&
          me.coyote > 0 &&
          !me.swimming &&
          Math.abs(p.y - PLAYER_R - pad.top) < 1 &&
          Math.hypot(p.x - pad.x - 1000, p.z - pad.z) < 4
        );
      },
      6000,
      `dry hook landing ${id}`,
    ),
    `hook landed on ${id}`,
  );
}
export async function hookTo(bot: Bot, id: string) {
  aimHook(id);
  hookCheck(
    bot,
    await bot.until(() => inspectRailway()?.hookShot.pick === id, 3500, `picked hook ${id}`),
    `hook ${id}: picked ${inspectRailway()?.hookShot.pick ?? 'nothing'}, ${hookWhyNot(id)}`,
  );
  hookCheck(bot, hookWhyNot(id) === 'nothing', `hook ${id} path is clear: ${hookWhyNot(id)}`);
  const before = inspectRailway()!.hookShot.pulls;
  triggerAction('hook', 'down');
  triggerAction('hook', 'up');
  hookCheck(bot, inspectRailway()!.hookShot.pulls === before + 1, `hook ${id} starts on the press`);
  await hookLanding(bot, id);
  bot.note(`hook: ${id}`);
}
export async function returnFromTower(bot: Bot, ids = ['t5', 't4', 't3', 't2', 't1', 't0', 'p2']) {
  const body = me.body!;
  for (const id of ids) {
    const departureY = body.position.y,
      started = performance.now();
    let clear = false;
    try {
      while (performance.now() - started < 3500) {
        aimHook(id);
        if (
          body.position.y < departureY - 1.5 &&
          inspectRailway()?.hookShot.pick === id &&
          hookWhyNot(id) === 'nothing'
        ) {
          clear = true;
          break;
        }
        input.keys.add('KeyW');
        await bot.wait(30);
      }
    } finally {
      input.keys.delete('KeyW');
    }
    hookCheck(bot, clear, `return hook ${id}: ${hookWhyNot(id)}`);
    triggerAction('hook', 'down');
    triggerAction('hook', 'up');
    await hookLanding(bot, id);
    bot.note(`return hook: ${id}`);
  }
  cam.pitch = -0.1;
}

/** The original p2 approach; the first visit pauses here to take the device and play its demo. */
export async function approachNeedleBell(bot: Bot) {
  const view = inspectRailway()!.line2View;
  let lowest = Infinity;
  for (const [x, y, z] of view.routePoints.hook) {
    hookCheck(bot, await bot.straight(x!, z!, 0.6, 10000), 'walked the hook walkway');
    hookCheck(
      bot,
      await bot.until(() => me.coyote > 0 && !me.swimming, 5000, 'walkway supports the walker'),
      'walkway supports the walker',
    );
    lowest = Math.min(lowest, me.body!.position.y - PLAYER_R - y!);
  }
  hookCheck(bot, lowest > -0.25, `hook walkway has no dip (${lowest.toFixed(2)} m)`);
}

export async function climbNeedleBell(bot: Bot, onRing?: (id: string) => Promise<void>) {
  // With no demo on a repeat visit, reach p2 by the same walkway and pull to t0 yourself.
  if (!onRing) {
    await approachNeedleBell(bot);
    await hookTo(bot, 't0');
  }
  for (const id of ['t1', 't2', 't3', 't4', 't5', 'summit']) {
    await hookTo(bot, id);
    await onRing?.(id);
  }
  hookCheck(
    bot,
    Math.abs(me.body!.position.y - PLAYER_R - 102.4) < 1 && me.coyote > 0,
    'standing on Needle Bell summit',
  );
}

/** The glide home (glider piece B, Home flow finding 2): back up Needle Bell by hook after Q5, take the woken glider,
 * and fly off the summit's west edge to the boiler's apron by the forge, letting go of the stick 9 m short so the
 * canopy brakes and sinks you onto dry ground. Real inputs only; the result goes in the bot's notes. */
export async function glideHome(
  { bot, checkpoint, walkQuarry = (a, b) => walkQuarryRail(bot, a, b) }: B4Route,
  from: 'far-head' | 'village',
) {
  const check = (ok: unknown, beat: string) => hookCheck(bot, ok, beat);
  check(R.line2Station(4).completion === 1, 'the glide home starts after Q5');
  if (from === 'far-head') await walkQuarry(546, 92);
  else {
    const { LINKS, ORIGIN, lineAt } = await import('../../../../src/place/layout.ts');
    const deck = lineAt(LINKS[1]!.line, 84, { x: 0, z: 0, ux: 0, uz: 1 });
    check(await bot.walk(deck.x + ORIGIN.x, deck.z, 1), 'walked to the quarry deck below Needle Bell');
    await walkQuarry(84, 92);
  }
  await climbNeedleBell(bot);
  await takeGlider(bot);
  await checkpoint('glider taken');
  await glideToBoiler(bot);
  await checkpoint('glided home');
}

/** Take the lit glider on Needle Bell's summit with Interact, standing by it; the finder's card is dismissed with
 * Interact after `cardMs` (a co-op partner's find shows none). Returns whether the card showed. */
export async function takeGlider(bot: Bot) {
  const read = () => inspectRailway()!;
  const view = () => read().line2View;
  const check = (ok: unknown, beat: string) => hookCheck(bot, ok, beat);
  const until = async (fn: () => unknown, beat: string, ms = 60000) => check(await bot.until(fn, ms, beat), beat);
  const query = new URLSearchParams(location.search);
  const coop = query.get('player') === '1' || query.get('player') === '2';
  const device = view().glideDevice;
  if (device.taken) return { card: false };
  check(device.available && device.woken, 'the summit glider is lit and waiting on the first climb');
  check(await bot.use(device.x, device.z, 'take the glider', /^Take it$/), 'glider device offered');
  check(await bot.work(() => R.rail(R.rw()).glide, 5000, 380), 'the glider accepted after bounded retries');
  await bot.wait(1200);
  const card = read().reward.showing;
  if (card || !coop) {
    await until(() => read().reward.showing, 'glider reveal appears', 10000);
    await bot.wait(Number(query.get('cardMs')) || 1600);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
    await until(() => !read().reward.showing, 'glider reveal dismissed with Interact', 10000);
  }
  await until(() => read().glider.owned, 'the glider is owned', 5000);
  check(view().glideDevice.taken, 'the summit device reads taken');
  return { card };
}

/** In the air with W held: open the canopy with the Glide action and steer at `target` (metres, x/z), letting go of the
 * stick `releaseWithin` m short so the canopy brakes, until the ground or the sea. Full stick from 3 s after the canopy
 * opens to the let-go is sampled. The caller holds and clears KeyW. Shared by the glide home and the Ring Island gap. */
export async function glideAcross(
  bot: Bot,
  target: { x: number; z: number },
  { releaseWithin, pitch = -0.35, budgetMs = 90000 }: { releaseWithin: number; pitch?: number; budgetMs?: number },
) {
  const b = me.body!;
  const face = () => {
    cam.yaw = me.yaw = Math.atan2(-(target.x - b.position.x), -(target.z - b.position.z));
    cam.pitch = pitch;
  };
  const started = performance.now();
  const samples: { sink: number; speed: number }[] = [];
  let released = 0;
  face();
  triggerAction('glide', 'down');
  triggerAction('glide', 'up');
  const open = await bot.until(() => inspectRailway()!.glider.open, 1000, 'the Glide action opens the canopy');
  hookCheck(bot, open, 'the Glide action opens the canopy');
  const opened = performance.now();
  for (;;) {
    face();
    if (!released && performance.now() - opened >= 3000)
      samples.push({ sink: -b.velocity.y, speed: Math.hypot(b.velocity.x, b.velocity.z) });
    if (!released && Math.hypot(b.position.x - target.x, b.position.z - target.z) < releaseWithin) {
      input.keys.delete('KeyW');
      released = performance.now();
    }
    if (me.coyote > 0 || me.swimming) break;
    hookCheck(bot, performance.now() - started < budgetMs, 'the glide lands within its budget');
    await bot.wait(100);
  }
  return { samples, released };
}

/** From beside the taken device: step off the summit's west edge and fly to the boiler's apron by the forge, letting go
 * of the stick 9 m short so the canopy brakes and sinks you onto dry ground. Full stick from 3 s after the canopy
 * opens to the let-go is sampled for the BotW numbers. Real inputs only; the result goes in the bot's notes. */
export async function glideToBoiler(bot: Bot) {
  const read = () => inspectRailway()!;
  const check = (ok: unknown, beat: string) => hookCheck(bot, ok, beat);
  const until = async (fn: () => unknown, beat: string, ms = 60000) => check(await bot.until(fn, ms, beat), beat);
  const device = read().line2View.glideDevice;
  // The step-off: a stride south-east of the drum, so the line to the pedestal clears it.
  const pedestal = { x: LINE2_BOILER.x / 100, z: LINE2_BOILER.z / 100 };
  check(await bot.straight(device.x + 1, device.z + 1.3, 0.4, 6000), 'stood at the summit step-off');
  const toPedestal = () => Math.hypot(me.body!.position.x - pedestal.x, me.body!.position.z - pedestal.z);
  const b = me.body!;
  const flightsBefore = read().glider.flights;
  cam.yaw = me.yaw = Math.atan2(-(pedestal.x - b.position.x), -(pedestal.z - b.position.z));
  cam.pitch = -0.35;
  input.keys.add('KeyW');
  const started = performance.now();
  let samples: { sink: number; speed: number }[] = [],
    released = 0;
  try {
    await until(() => me.coyote <= 0 && b.velocity.y < -0.5, 'stepped off the summit, falling', 8000);
    ({ samples, released } = await glideAcross(bot, pedestal, { releaseWithin: 9 }));
  } finally {
    input.keys.delete('KeyW');
  }
  await bot.wait(300);
  const sinkMean = samples.reduce((a, s) => a + s.sink, 0) / Math.max(1, samples.length);
  const speedMax = Math.max(0, ...samples.map((s) => s.speed));
  const result = {
    seconds: +((performance.now() - started) / 1000).toFixed(1),
    sinkMean: +sinkMean.toFixed(2),
    speedMax: +speedMax.toFixed(2),
    samples: samples.length,
    released: released ? +((released - started) / 1000).toFixed(1) : null,
    landing: {
      x: +b.position.x.toFixed(1),
      y: +b.position.y.toFixed(1),
      z: +b.position.z.toFixed(1),
      dry: !me.swimming,
      toPedestal: +toPedestal().toFixed(1),
    },
    flights: read().glider.flights - flightsBefore,
  };
  bot.note(`GLIDE HOME ${JSON.stringify(result)}`);
  console.log(`GLIDE HOME ${JSON.stringify(result)}`);
  check(samples.length > 0 && Math.abs(sinkMean - 3.2) <= 0.3, `glide sink 3.2 m/s at full stick (${result.sinkMean})`);
  check(Math.abs(speedMax - 10) <= 0.5, `glide speed 10 m/s at full stick (${result.speedMax})`);
  check(!me.swimming, 'the first flight lands dry');
  check(result.landing.toPedestal < 14, `landed within 14 m of the boiler (${result.landing.toPedestal} m)`);
  check(result.flights === 1, `one flight (${result.flights})`);
  check(!read().glider.open, 'the canopy shuts on the ground');
  return result;
}

export async function dropFromTower(bot: Bot, id: 't3' | 'summit') {
  if (id === 't3') await returnFromTower(bot, ['t5', 't4', 't3']);
  const [{ PADS }, layout] = await Promise.all([
    import('../../../../src/place/tech-layout.ts'),
    import('../../../../src/place/layout.ts'),
  ]);
  const pad = PADS.find((p) => p.id === id)!,
    b = me.body!;
  // Walk outwards from the spire, beyond this pad's outer edge. No hook or recovery on the way home.
  const dx = pad.x - 8,
    dz = pad.z + 10;
  cam.yaw = me.yaw = Math.atan2(-dx, -dz);
  cam.pitch = -0.1;
  input.keys.add('KeyW');
  try {
    hookCheck(bot, await bot.until(() => b.position.y < pad.top - 2, 5000, `walked off ${id}`), `walked off ${id}`);
  } finally {
    input.keys.delete('KeyW');
  }
  if (id === 'summit') input.keys.add('KeyW'); // Walk off an intermediate slab too, rather than calling t5 the ground.
  try {
    hookCheck(
      bot,
      await bot.until(
        () => (me.coyote > 0 || (me.swimming && Math.abs(b.velocity.y) < 1.5)) && b.position.y < 30,
        20000,
        `landed on terrain or surface water below ${id}`,
      ),
      `drop ${id} reached terrain or surface water`,
    );
  } finally {
    input.keys.delete('KeyW');
  }
  aimHook('p2');
  await bot.wait(200);
  const ring = hookRing('p2');
  const distance = Math.hypot(ring.x - b.position.x, ring.y - b.position.y, ring.z - b.position.z);
  console.log(
    `HOOK DROP GROUND ${JSON.stringify({ id, position: b.position, p2Distance: distance, p2WhyNot: hookWhyNot('p2') })}`,
  );
  const deck = layout.lineAt(layout.LINKS[1]!.line, 84, { x: 0, z: 0, ux: 0, uz: 1 });
  // The production player can surface-swim. Opt in only for this return, preserving the main route's dry checks.
  const returning = makeBot({
    allowSwimming: true,
    avoid: waitingBoxes,
    recover: () => {
      throw new Error('Gorge return requested forbidden relocation recovery');
    },
  });
  // Reaching the trestle's x/z on the floor is not reaching its deck. Follow the existing low quarry footbridge
  // and its authored graded path up the east bank. Join behind the parked machine, as the Q3 delivery route does.
  const footpath = layout.PATHS[1]!;
  for (const [x, z] of b.position.y - PLAYER_R < 15 ? footpath.pts.slice(footpath.bridgeAt + 1) : []) {
    hookCheck(
      bot,
      await returning.walk(x + layout.ORIGIN.x, z, 1, { limit: 300000 }),
      `gorge return reached existing quarry path (${x}, ${z}) without recovery`,
    );
  }
  bot.note(`hook drop ${id} reached the existing upper quarry path`);
  const line = layout.LINKS[1]!.line;
  const frame = inspectRailway()!.line2View.frames[2]!;
  hookCheck(
    bot,
    await returning.walk(frame.x, frame.z - 5, 0.8),
    'gorge return rounded the north side of the Q3 frame',
  );
  const join = layout.lineAt(line, 112, { x: 0, z: 0, ux: 0, uz: 1 });
  const x = join.x + layout.ORIGIN.x;
  const side = Math.sign(-join.uz * (frame.x - x) + join.ux * (frame.z - join.z)) || 1;
  hookCheck(
    bot,
    await returning.straight(x - join.uz * side * 4.5, join.z + join.ux * side * 4.5, 0.6, 10000),
    'gorge return walked the clear side of the parked machine',
  );
  // The track has a raised timber edge: approach on the bank, then use an ordinary held jump onto it.
  hookCheck(
    bot,
    await returning.straight(x - join.uz * side * 2.25, join.z + join.ux * side * 2.25, 0.6, 10000),
    'gorge return reached the track edge',
  );
  hookCheck(
    bot,
    await bot.until(() => me.coyote > 0, 3000, 'supported before the track-edge jump'),
    'track-edge jump starts on the bank',
  );
  pressJump();
  try {
    hookCheck(bot, await returning.straight(x, join.z, 0.5, 10000), 'gorge return jumped onto the rail');
  } finally {
    releaseJump();
  }
  hookCheck(
    bot,
    await bot.until(() => me.coyote > 0 && !me.swimming, 5000, 'track-edge jump lands'),
    'gorge return landed on the rail',
  );
  for (let s = 112; s > 84; s -= 3) {
    const p = layout.lineAt(line, s, { x: 0, z: 0, ux: 0, uz: 1 });
    hookCheck(
      bot,
      await returning.straight(p.x + layout.ORIGIN.x, p.z, 0.5, 10000),
      `gorge return followed rail s=${s}`,
    );
    hookCheck(bot, Math.abs(b.position.y - PLAYER_R - layout.railY(line, s)) < 1, `gorge return stays on deck s=${s}`);
  }
  hookCheck(
    bot,
    await returning.straight(deck.x + layout.ORIGIN.x, deck.z, 0.5, 10000),
    `DROP RETURN BLOCKED: ${id} must walk/swim to quarry s=84 without recovery`,
  );
  hookCheck(
    bot,
    Math.abs(b.position.y - PLAYER_R - layout.railY(layout.LINKS[1]!.line, 84)) < 1 && me.coyote > 0,
    `drop ${id} returned to the quarry deck`,
  );
  bot.note(`hook drop ${id} walked/swam home without recovery`);
}

export const HOOK_RELOAD_KEY = 'look.railway-hook-reload';
