// Split-rock Works and the Roundhouse through ordinary inputs (docs/plans/split-rock-roundhouse.md, J5d): after the
// pier, take the breaker if it was skipped on the way out, open the stall and the throat, light the kiln, carry two footings home by hand (trains on
// request, at a lever and aboard), fit the cradle with rails, turn the table, then ride the footing wagon's train to
// the pier and set twelve footings in the sea.
// Inspection observes; it never seeds a world or moves a player.
import { triggerAction } from '../../../src/player/controls.ts';
import { garage } from '../../../src/entities/railway/garage-state.ts';
import { garageRow, polarAt } from '../../../src/entities/railway/garage-geo.ts';
import type { Bot } from '../bot.ts';
import {
  capacityOf,
  LOGS,
  railBack,
  forge,
  inspectRailway,
  railRead,
  rock,
  rw,
  shed as shedRow,
  trains as trainRows,
  works as worksRow,
} from '../rail-read.ts';
import { me, cam } from '../../../src/player/player.ts';
import { interactTarget } from '../../../src/player/hands.ts';
import {
  WORKS,
  WORKS_BREAKER,
  WORKS_SEAMS,
  WORKS_KILN,
  WORKS_RACK,
  SHED_STALL,
  WORKS_ROCKS,
  SHED_TABLE,
  PIER_RACK,
  PIER_FRAME,
} from '../../../src/sim/railway-works-layout.ts';
import { STALL_SOCKETS } from '../../../src/entities/railway/works-shape.ts';
import { HALT, line2Rides } from './railway-ride.ts';

export type WorksRoute = {
  bot: Bot;
  checkpoint: (name: string) => Promise<void>;
  walkQuarry?: (from: number, to: number) => Promise<void>;
};
/** Where the segment starts: on from the pier (the full route), or an accepted `--rail-seed` stage. */
export type WorksFrom = 'pier' | 'works' | 'wagon';

type Scene = NonNullable<ReturnType<typeof inspectRailway>>;
const cm = (p: { x: number; z: number }) => ({ x: p.x / 100, z: p.z / 100 });

export async function splitRockToCrossing({ bot, checkpoint }: WorksRoute, from: WorksFrom = 'pier') {
  // Rows are read now, each time: a published world is never written, so none is held across an await.
  const scene = () => inspectRailway()!;
  const carry = () => railBack().carry;
  const stoneCarry = () => railBack().stone;
  const railsCarry = () => railBack().rails;
  const foot = () => railBack().foot;
  const pending = () => railRead()!.pending();
  const works = () => worksRow(rw());
  const shed = () => shedRow(rw());
  const trains = () => trainRows(rw());
  const check = (ok: unknown, beat: string) => {
    if (!ok) throw new Error(beat);
  };
  // The page races about 10x faster than the authority: these are page-time budgets, not schedules.
  const until = async (fn: () => unknown, beat: string, ms = 2400000) => check(await bot.until(fn, ms, beat), beat);
  const walk = async (x: number, z: number, radius = 1) =>
    check(await bot.walk(x, z, radius), `Works walked to ${x.toFixed(1)}, ${z.toFixed(1)} without recovery`);
  const use = async (p: { x: number; z: number }, verb: RegExp, beat: string) => {
    if (await bot.use(p.x, p.z, beat, verb)) return;
    const at = me.body!.position;
    console.log(
      `WORKS USE MISSED ${JSON.stringify({ beat, at, yaw: cam.yaw, carry: carry(), works: works().breaker, view: scene().worksView })}`,
    );
    check(false, `${beat} offered`);
  };
  const settle = (beat: string) => until(() => pending() === 0, `${beat} settles`, 30000);
  const face = (x: number, z: number) => {
    const p = me.body!.position;
    cam.yaw = me.yaw = Math.atan2(-(x - p.x), -(z - p.z));
  };
  const { ride: rideLine2, view, hopTo } = line2Rides(bot);
  const ride = async (haltId: number, destination: number) => void (await rideLine2(haltId, destination));

  /** Fill the back with logs from the nearest reachable ordinary trees (the route's own chop loop). */
  const fillLogs = async (max: number) => {
    for (let attempts = 0; carry() < max; attempts++) {
      check(attempts < 24, 'found enough reachable logs for the kiln');
      const p = me.body!.position;
      const candidates = scene()
        .trees.filter((t) => !t.cleared && t.remaining > 0 && t.id !== 28 && t.id !== 209 && t.id !== 232)
        .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
      let chosen: Scene['trees'][number] | undefined;
      for (const candidate of candidates.slice(0, 20)) {
        const route = await bot.plan(candidate.x, candidate.z, 2.6);
        if (route.arrives && route.path.every((point) => point.y >= 3)) {
          chosen = candidate;
          break;
        }
      }
      check(chosen, 'a reachable ordinary tree exists for the kiln logs');
      await walk(chosen!.x, chosen!.z, 2.6);
      face(chosen!.x, chosen!.z);
      for (let swing = 0; swing < 60 && carry() < max; swing++) {
        const target = interactTarget();
        if (!target?.click || target.verb !== 'Chop') break;
        bot.press();
        await bot.wait(380);
        if (scene().trees.find((t) => t.id === chosen!.id)?.remaining === 0) break;
      }
      await settle('kiln log harvest');
    }
  };

  const seam = (id: number) => cm(WORKS_SEAMS[id]!);
  const kiln = cm(WORKS_KILN),
    worksRack = cm(WORKS_RACK),
    stall = cm(SHED_STALL),
    table = cm(SHED_TABLE),
    pierRack = cm(PIER_RACK),
    pierFrame = cm(PIER_FRAME);

  if (from === 'pier') await ride(HALT.pier, 0);
  if (from !== 'wagon') {
    // 1. The breaker on the boiler's old pedestal.
    if (works().breaker === 1) {
      await use(cm(WORKS_BREAKER), /^Take the breaker$/, 'take the breaker');
      await until(() => works().breaker === 2, 'breaker taken', 30000);
      await checkpoint('breaker');
    }
    // 2. The stall slab, 15 m from the pedestal: the harmless first strike.
    await use(seam(0), /^Strike the seam$/, 'strike the stall slab');
    await until(() => works().seams & 1, 'stall slab struck', 30000);
    await checkpoint('stall open');
    // 3. Sixteen logs, then line 2 to the quarry and the throat.
    await fillLogs(Math.min(capacityOf(rw(), LOGS), WORKS.kilnLogs));
    check(carry() === WORKS.kilnLogs, 'a back of sixteen logs for the kiln');
    await ride(HALT.village2, 1);
    await use(seam(1), /^Strike the seam$/, 'strike the throat');
    await until(() => works().seams & 2, 'throat struck', 30000);
    await checkpoint('throat open');
    // 4. The logs into the kiln through the cut; the bowl's two rocks; the stone into the kiln.
    await use(kiln, /^Fill the kiln$/, 'fill the kiln with logs');
    await until(() => works().logs === WORKS.kilnLogs && carry() === 0, 'kiln holds its logs', 30000);
    await settle('kiln logs');
    for (const [k, spot] of WORKS_ROCKS.entries()) {
      const at = cm(spot);
      await use(at, /^Chop$/, `mine bowl rock ${k}`);
      check(
        await bot.work(() => rock(rw(), spot.id).left === 0 || stoneCarry() >= WORKS.kilnStone, 60000),
        `bowl rock ${k} gives its stone`,
      );
      await settle(`bowl rock ${k}`);
    }
    check(stoneCarry() === WORKS.kilnStone, 'a back of sixteen stone from the bowl');
    await use(kiln, /^Fill the kiln$/, 'fill the kiln with stone');
    await until(() => works().lit >= 0, 'kiln lit', 30000);
    await checkpoint('kiln lit');
    // 5. The first cast comes down the roller road.
    await walk(worksRack.x, worksRack.z, 2.5);
    await until(() => works().rack >= 1, 'first footing on the Works rack', 600000);
    await checkpoint('first footing');
    // 6. The stall's two footings home by hand (the cradle takes rails only, works-late-game step 2a).
    for (let trip = 0; trip < WORKS.stall + WORKS.cradle; trip++) {
      if (trip > 0) await ride(HALT.village2, 1);
      await until(() => works().rack >= 1, `a footing waits on the Works rack (trip ${trip + 1})`, 600000);
      await use(worksRack, /^Shoulder a footing$/, `shoulder footing ${trip + 1}`);
      await until(() => foot() === 1, `footing ${trip + 1} on the back`, 30000);
      await ride(HALT.quarry, 0);
      const site = trip < WORKS.stall ? 0 : 1;
      // The set is offered within the stall's reach of its centre, and a socket sits near that edge: come at the
      // socket from the stall's side, 1.5 m in, so arriving from the halt never stops just outside the reach.
      const socket = STALL_SOCKETS[Math.min(trip, STALL_SOCKETS.length - 1)]!,
        inward = Math.hypot(stall.x - socket.x, stall.z - socket.z) || 1;
      const to =
        site === 0
          ? {
              x: socket.x + ((stall.x - socket.x) / inward) * 1.5,
              z: socket.z + ((stall.z - socket.z) / inward) * 1.5,
            }
          : stall;
      await use(to, /^Set the footing$/, `set footing ${trip + 1}`);
      await until(() => foot() === 0, `footing ${trip + 1} set`, 30000);
      await settle(`footing ${trip + 1}`);
      bot.note(`hand trip ${trip + 1} home (${site ? 'cradle' : 'stall'})`);
      if (trip === WORKS.stall - 1) {
        await until(() => shed().stall === WORKS.stall, 'stall stands on two footings', 30000);
        await checkpoint('stall built');
      }
    }
    // Eight rails from the forge rack fit the cradle.
    const rack = view().forgeRack;
    await until(() => forge(rw()).rack >= WORKS.cradleRails, 'the forge rack holds eight rails', 600000);
    await use(rack, /^Take rails$/, 'take rails for the cradle');
    await until(() => railsCarry() >= WORKS.cradleRails, 'eight rails on the back', 30000);
    await settle('cradle rails');
    await use(stall, /^Fit the cradle$/, 'fit the cradle');
    await until(() => shed().fitted >= 0, 'cradle fitted', 30000);
    // The pier's footings need an empty back: the forge rack gives only what the cradle takes.
    await until(() => pending() === 0, 'cradle fit settles', 30000);
    check(
      !carry() && !stoneCarry() && !railsCarry() && !foot(),
      `an empty back after the cradle (rails ${railsCarry()})`,
    );
    await checkpoint('cradle fitted');
    // 7. Turn the table; the shunter pushes the wagon out and line 2 couples it at the village.
    await use(table, /^Turn the table$/, 'turn the table');
    await until(() => shed().table === 1, 'table turned for line 2', 30000);
    await checkpoint('table turned');
    const { geo, table: centre } = garageRow();
    const post = polarAt(centre, geo.post);
    const stood = polarAt(centre, { bearing: geo.post.bearing + 6, r: geo.post.r - 0.6 });
    check(await bot.walk(stood.x, stood.z, 0.3), 'walked to the upgrade post');
    face(post.x, post.z);
    await until(() => interactTarget()?.id === 'railway-garage', 'the garage is offered', 20000);
    bot.press();
    await until(() => garage.api?.isOpen(), 'the garage opened', 8000);
    check(garage.api!.snap().sel === 'blast' && garage.api!.snap().canInstall, 'the free upgrade is ready');
    await bot.wait(700);
    triggerAction('interact', 'down');
    try {
      await until(() => garage.api!.snap().facts.boilerRev >= 1, 'the upgrade accepted', 30000);
    } finally {
      triggerAction('interact', 'up');
    }
    await until(() => garage.api!.snap().phase === 'idle', 'the upgrade settled', 15000);
    garage.api!.close();
    await checkpoint('upgrade installed');
    await until(() => trains().some((r) => r.wagon), 'line 2 couples the footing wagon');
    await checkpoint('wagon coupled');
    // From the upgrade post the walk to the Village platform crosses the departing wagon's track.
    // Let its tail leave the crossing before walking over to call the next train.
    const village = view().halts[HALT.village2]!;
    await until(() => {
      const wagonTrain = view().trains.find((t) => t.wagon);
      return (
        wagonTrain &&
        wagonTrain.to !== village.stop &&
        wagonTrain.cars.every((car) => Math.hypot(car.x - village.x, car.z - village.z) > 25)
      );
    }, 'the coupled wagon clears the Village crossing');
    await walk(village.x, village.z, 0.5);
  }
  // 8. Ride the wagon's train to the pier; set twelve footings from the pier rack into the sea.
  await ride(HALT.village2, 3);
  await until(() => works().pierRack >= 1, 'the wagon unloads at the pier rack');
  await checkpoint('footings at the pier');
  // The pier rack stands on the Pier halt's deck (west of the rails) and the jib on the pier head's east apron; the
  // track between them is the way, short of Q6's parked machine. `lat` < 0 is the halt's side.
  const { LINKS, ORIGIN, lineAt } = await import('../../../src/place/layout.ts');
  const beside = (along: number, lat: number) => {
    const p = lineAt(LINKS[1]!.line, along, { x: 0, z: 0, ux: 0, uz: 1 });
    return { x: p.x - p.uz * lat + ORIGIN.x, z: p.z + p.ux * lat + ORIGIN.z };
  };
  // A train standing at the pier fills the track there (s 721-736): cross only while it is away.
  const pierStop = view().halts[HALT.pier]!.stop;
  const trackClear = () =>
    until(
      () =>
        view().trains.every(
          (t) =>
            t.line !== 1 ||
            (t.to !== pierStop && t.cars.every((car) => Math.hypot(car.x - pierRack.x, car.z - pierRack.z) > 25)),
        ),
      'the Pier track is clear of approaching and departing cars',
    );
  const step = async (along: number, lat: number, beat: string) => {
    if (Math.abs(lat) < 1.9) await trackClear();
    const p = beside(along, lat);
    check(await bot.straight(p.x, p.z, 0.5, 12000), beat);
    await until(() => me.coyote > 0 && !me.swimming, `${beat}: supported`, 5000);
  };
  await step(731, 0, 'down off the Pier halt onto the track');
  for (let n = 0; works().pierSet < WORKS.pier; n++) {
    check(n < WORKS.pier + 2, 'the pier takes twelve in bounded sets');
    await step(732.5, -1.2, 'beside the pier rack');
    await until(() => works().pierRack >= 1, `a footing on the pier rack (set ${n + 1})`);
    await use(pierRack, /^Shoulder a footing$/, `shoulder pier footing ${n + 1}`);
    await until(() => foot() === 1, `pier footing ${n + 1} on the back`, 30000);
    await step(731.5, 0, 'back onto the track');
    // The apron is a raised platform. A footing allows the plain jump onto it.
    const apron = beside(731.5, 3);
    await hopTo(apron.x, apron.z, 'onto the pier-head apron', 15000, 0.5);
    await until(() => me.coyote > 0 && !me.swimming, 'standing on the pier-head apron', 5000);
    await step(741, 3.4, 'along the apron to the jib');
    const before = works().pierSet;
    await use(pierFrame, /^Set the footing$/, `set pier footing ${n + 1}`);
    await until(() => works().pierSet > before && foot() === 0, `pier footing ${n + 1} set`, 30000);
    await settle(`pier footing ${n + 1}`);
    await step(731.5, 3, 'back along the apron');
    // The next load waits across the track. Once the crossing stands, Q7 is on this apron.
    if (works().pierSet < WORKS.pier) await step(731.5, 0, 'back onto the track');
  }
  await until(() => works().crossing >= 0, 'twelve footed: the crossing stands', 30000);
  // The finale (whistle and two rockets at the last bent) plays on this page once the last bent stands, within 10 s.
  const finale = () => scene().crossingView?.shows ?? 0;
  await until(() => finale() >= 1, 'the crossing finale plays', 120000);
  await checkpoint('crossing footed');
}
