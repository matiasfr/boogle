import type { Bot } from '../../bot.ts';
import * as R from '../../rail-read.ts';
import type { RailwayViewInspection } from '../../../../src/entities/railway/state.ts';
import { me } from '../../../../src/player/player.ts';
import { input } from '../../../../src/player/input.ts';
import { interactTarget } from '../../../../src/player/hands.ts';
import { pressJump, releaseJump } from '../../../../src/entities/player/state.ts';
import { teleport } from '../../../../src/physics/engine.ts';
import { H } from '../../../../src/place/terrain.ts';
import { HALT_YARDS } from '../../../../src/sim/railway-yard-layout.ts';
import { carry } from '../../../../src/physics/platforms.ts';
import {
  LINE1_STATIONS,
  LINE1_GREAT_TREE,
  LINE1_INITIAL,
  LINE1_RAIL_PAIRS,
  LINE1_ROCKS,
  linePanels,
} from '../../../../src/sim/railway-line-layout.ts';
import { PLAYER_R } from '../../../../src/constants.ts';
import { fallArrival } from '../../../../src/fall/arrival.ts';
import { net, remotes } from '../../../../src/netplay/net.ts';
import { RAIL_STOPS } from '../../segments.ts';
import { RAIL_STONE } from '../../../../src/sim/railway-works-layout.ts';
import { hookCheck } from './navigation.ts';
import type { RailwayRoute } from './session.ts';

/** A guest lifts ordinary timber at a halt and gives it at the same bin. */
export async function giveHaltTimber(bot: Bot, yardIndex: number, stoneBin = false) {
  const bin = () => (interactTarget()?.id === `halt-yard-${yardIndex}-0` ? interactTarget() : null);
  hookCheck(bot, await bot.until(() => bin()?.verb === 'Pick up', 12000, 'halt logs offered'), 'halt log pickup');
  const at = bin()!.at;
  bot.press();
  hookCheck(bot, await bot.until(() => R.railBack().carry === 8, 10000, 'eight halt logs'), 'eight lifted');
  if (stoneBin) {
    const yard = HALT_YARDS[2]!;
    const x = (2 * yard.x) / 100 - at.x,
      z = (2 * yard.z) / 100 - at.z;
    teleport(me.body!, x, H(x, z) + PLAYER_R + 1, z);
    const stone = () => (interactTarget()?.id === 'halt-yard-2-1' ? interactTarget() : null);
    hookCheck(bot, await bot.until(() => stone()?.verb === 'Pick up', 12000, 'stone pickup'), 'stone bin reached');
    bot.press();
    const leave = () => stone()?.verb === 'Leave it here' && stone()?.note === '2 stone';
    hookCheck(bot, await bot.until(leave, 12000, 'stone deposit offered'), 'empty bin names the two carried stone');
    bot.press();
    hookCheck(
      bot,
      await bot.until(() => R.railBack().stone === 0 && R.railBack().carry === 8, 12000, 'only stone left the back'),
      'eight logs kept',
    );
    hookCheck(
      bot,
      await bot.until(() => stone()?.verb === 'Pick up', 12000, 'stone returned'),
      'stone available again',
    );
    bot.press();
    hookCheck(bot, await bot.until(leave, 12000, 'stone deposit shown again'), 'stone prompt for capture');
    return;
  }
  await bot.straight(at.x, at.z, 0.8, 3000);
  // The yard suppresses its prompts during the pickup flight.
  hookCheck(
    bot,
    await bot.until(() => bin()?.verb === 'Give to works', 12000, 'pickup flight finished'),
    'halt gift prompt',
  );
  bot.press();
  hookCheck(bot, await bot.until(() => R.railBack().carry === 0, 10000, 'halt deposit settles'), 'halt gift deposited');
}

export async function playOpening(route: RailwayRoute, stopBeforeReward: boolean) {
  const {
    query,
    coop,
    second,
    stopAt,
    peers,
    bot,
    read,
    require,
    until,
    LAYING_MS,
    mark,
    checkpoint,
    dismiss,
    friendCard,
    settled,
    walk,
    face,
  } = route;
  const job = R.railStation;
  const ride = async (station: number) => {
    if (query.get('ride') !== '1') return;
    const name = LINE1_STATIONS[station]!.id;
    await walk(read().machine.x, read().machine.z, 3);
    const aboard = () => carry.on?.id === 'railway:T1:flatbed' || carry.on?.id === 'railway:T1:loco';
    const end = performance.now() + 15000;
    while (!aboard() && performance.now() < end && !job(station).completion) {
      face(read().machine.x, read().machine.z);
      input.keys.add('KeyW');
      if (me.coyote > 0) pressJump();
      await bot.wait(120);
      releaseJump();
      await bot.wait(80);
    }
    input.keys.delete('KeyW');
    require(aboard(), `boarded ${name} layer by real jump`);
    await checkpoint(`${name} layer boarded`);
    if (query.get('seat') === '1') return sit(station);
    let stayedAboard = true;
    await until(() => {
      stayedAboard &&= aboard() && !me.swimming;
      return job(station).completion;
    }, `${name} completes while riding`);
    require(stayedAboard, `${name} rider stayed aboard throughout laying`);
    require(aboard() && !me.swimming, `${name} rider remains aboard and dry`);
    mark(`${name} layer ride completed`);
  };
  const interact = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  };
  // &seat=1 (with &ride=1): take a track-layer chair by Interact, ride the whole laying seated, stand up aboard.
  const sit = async (station: number) => {
    const name = LINE1_STATIONS[station]!.id;
    const { seatState } = await import('../../../../src/entities/railway/seat.ts');
    const remoteSeated = () =>
      [...remotes.values()].some((r) => r.avatar && performance.now() - (r.avatar.userData.seatedAt ?? -1e9) < 300);
    // Boarding lands on the deck within reach (2.5 m) of a chair: Sit is the prompt when nothing else acts.
    await until(() => interactTarget()?.verb === 'Sit', `${name} Sit offered aboard`, 15000);
    interact();
    require(!!seatState().sitting, `${name} seated on the press`);
    await until(
      () => Object.values(seatState().occupants).includes(read().pid) || !net.room,
      `${name} server confirms the chair`,
      10000,
    );
    if (coop) await until(remoteSeated, `${name} friend seen seated`, 60000);
    await checkpoint(`${name} seated`);
    const startCount = R.railPanelCount(R.rw());
    let stayed = true;
    let midway = false;
    await until(() => {
      stayed &&= !!seatState().sitting && !me.swimming;
      if (!midway && R.railPanelCount(R.rw()) >= startCount + 6) midway = true;
      return midway;
    }, `${name} lays while seated`);
    await checkpoint(`${name} seated laying`);
    await until(() => {
      stayed &&= !!seatState().sitting && !me.swimming;
      return job(station).completion;
    }, `${name} completes while seated`);
    require(stayed, `${name} rider stayed seated throughout laying`);
    if (coop) require(remoteSeated(), `${name} friend still seen seated at completion`);
    await checkpoint(`${name} seated ride completed`);
    await until(() => interactTarget()?.verb === 'Stand up', `${name} Stand up offered`, 5000);
    interact();
    require(!seatState().sitting, `${name} stood up on the press`);
    await until(
      () => !Object.values(seatState().occupants).includes(read().pid) || !net.room,
      `${name} server releases the chair`,
      10000,
    );
    await bot.wait(600);
    const aboard = carry.on?.id === 'railway:T1:flatbed' || carry.on?.id === 'railway:T1:loco';
    require(aboard && !me.swimming, `${name} stood up onto the deck`);
    await checkpoint(`${name} stood up`);
  };
  /** After `stations` stops: their rail pairs are laid and the rest stay on the stack. */
  const panels = (stations: number) => {
    const ids = LINE1_STATIONS.slice(0, stations).map((s) => s.id);
    const committed = linePanels().filter((p) => ids.includes(p.station)).length,
      stock = LINE1_RAIL_PAIRS - committed;
    require(R.railPanelCount(R.rw()) === committed &&
      R.railPanelStock(R.rw()) === stock, `${committed} accepted rail pairs leave ${stock} on the stack`);
  };
  const logs = async (station: number, loads: number) => {
    for (let load = 0; load < loads; load++) {
      let attempts = 0;
      while (R.railBack().carry < 8) {
        await settled();
        require(++attempts <= 20, `${LINE1_STATIONS[station]!.id} found enough reachable logs`);
        const p = me.body!.position;
        const candidates = read()
          .trees.filter(
            (tree) => !tree.cleared && tree.remaining > 0 && tree.id !== 28 && tree.id !== 209 && tree.id !== 232,
          )
          .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
        let chosen: RailwayViewInspection['trees'][number] | undefined;
        for (const candidate of candidates.slice(0, 20)) {
          const route = await bot.plan(candidate.x, candidate.z, 2.6);
          if (route.arrives && route.path.every((point) => point.y >= 3)) {
            chosen = candidate;
            break;
          }
        }
        require(chosen, 'a physically reachable ordinary source exists');
        await walk(chosen!.x, chosen!.z, 2.6);
        face(chosen!.x, chosen!.z);
        const before = R.railBack().carry;
        for (let swing = 0; swing < 100 && R.railBack().carry < 8; swing++) {
          const target = interactTarget();
          if (!target?.click || target.verb !== 'Chop') break;
          bot.press();
          await bot.wait(380);
          if (read().trees.find((source) => source.id === chosen!.id)?.remaining === 0) break;
        }
        await until(() => read().pending === 0, 'harvest requests settle');
        require(R.railBack().carry > before, `source ${chosen!.id} transferred accepted logs`);
      }
      require(R.railBack().carry === 8 && R.railBack().stone === 0, 'eight-piece log back');
      mark(`${LINE1_STATIONS[station]!.id} load ${load + 1} carried`);
      const frame = read().station;
      await walk(frame.x, frame.z, 3);
      await until(() => R.railBack().carry === 0 && read().pending === 0, 'automatic log deposit settles');
      mark(`${LINE1_STATIONS[station]!.id} load ${load + 1} deposited`);
    }
  };
  const box = async (station: 0 | 1) => {
    const id = station === 0 ? 'T1' : 'T2';
    const reward = read().reward.boxes.find((row) => row.station === id)!;
    require(reward, `${id} has its authored personal box`);
    if (stopBeforeReward && station === 0) {
      await walk(reward.x, reward.z, 2);
      mark('T1 unopened reward reached');
      return;
    }
    require(await bot.use(reward.x, reward.z, `open the ${id} cosmetic box`, /^Open/), `${id} box offered`);
    await until(
      () => read().reward.boxes.some((row) => row.station === id && row.claimed && row.owned),
      `${id} ownership stored`,
    );
    mark(`${id} cosmetic claimed`);
    await dismiss(`${id} cosmetic reveal`);
    require(!read().reward.error, 'profile write succeeded');
  };
  await until(() => !!me.body && R.railRead()?.ready(), 'verified production room ready');
  await until(() => !fallArrival.active && me.coyote > 0 && !me.swimming, 'opening arrival lands dry');
  require(!('__place' in window), 'production installs no mutable legacy Place surface');
  require(R.railPhase(R.rw()) === 'asleep' &&
    R.railBack().carry === 0, 'fresh production route starts asleep and empty');
  if (coop) await until(() => R.accounts(R.rw()).length === 2, 'both independent players joined');
  if (second) {
    const spawn = { x: me.body!.position.x, z: me.body!.position.z };
    await until(
      () =>
        [...peers].some(
          ([peer, p]) =>
            remotes.has(peer) &&
            performance.now() - p.seenAt < 2000 &&
            Math.hypot(p.x - spawn.x, p.z - spawn.z) >= 8 &&
            Math.hypot(p.x - me.body!.position.x, p.z - me.body!.position.z) >= 8,
        ),
      'leader clears the shared spawn before follower departs',
      30000,
    );
    // The shared arrival can lift a stationary peer. Start planning only after that peer lands again.
    await until(
      () => !fallArrival.active && me.coyote > 0 && !me.swimming && Math.abs(me.body!.velocity.y) < 0.5,
      'follower lands dry after leader departure',
      10000,
    );
  }
  const [{ PATH_SAMPLES }, layout] = await Promise.all([
    import('../../../../src/place/terrain.ts'),
    import('../../../../src/place/layout.ts'),
  ]);
  const line = layout.LINKS[0]!;
  const railAt = (s: number) => layout.lineAt(line.line, s, { x: 0, z: 0, ux: 0, uz: 1 });
  // Give each walker a lane on the completed deck. At the pillar the friend waits for the finder to clear the lip.
  const trackPoint = (s: number) => {
    const p = railAt(s);
    const lane = coop ? (second ? -1.1 : 1.1) : 0;
    return { x: p.x + layout.ORIGIN.x + p.uz * lane, z: p.z - p.ux * lane };
  };
  const walkTrack = async (from: number, to: number) => {
    const direction = Math.sign(to - from);
    for (let s = from; direction * (to - s) >= 0; s += direction * 3) {
      const point = trackPoint(s);
      require(await bot.straight(point.x, point.z, 0.5, 12000), `walked rail at ${s.toFixed(0)} m`);
      await until(() => me.coyote > 0 && !me.swimming, 'track supports the walker', 5000);
      require(Math.abs(me.body!.position.y - PLAYER_R - layout.railY(line.line, s)) <
        1, 'walker remains at track height');
    }
    const end = trackPoint(to);
    require(await bot.straight(end.x, end.z, 0.5, 12000), 'reached track endpoint');
  };
  if (stopAt === RAIL_STOPS['audio-loop']) {
    // Action coverage for audio changes: walk a leg of the opening path, jump, land dry; three times.
    for (let i = 0; i < 3; i++) {
      const point = PATH_SAMPLES[0]![Math.min(3 * (i + 1), PATH_SAMPLES[0]!.length - 1)]!;
      await walk(point[0] + layout.ORIGIN.x, point[1]);
      await until(() => me.coyote > 0, 'grounded before the audio-loop jump', 5000);
      pressJump();
      await until(() => me.coyote <= 0 && me.body!.velocity.y > 0, `audio-loop jump ${i + 1} leaves the ground`, 3000);
      await bot.wait(330);
      releaseJump();
      await until(() => me.coyote > 0 && !me.swimming, `audio-loop jump ${i + 1} lands dry`, 5000);
      await bot.wait(500);
    }
    mark(RAIL_STOPS['audio-loop']);
  }
  mark('T1 opening started');
  const machine = read().machine;
  await walk(machine.x, machine.z, 3);
  if (coop && !second)
    await until(
      () => [...peers].some(([peer, p]) => remotes.has(peer) && Math.hypot(p.x - machine.x, p.z - machine.z) <= 3.2),
      'friend completes opening walk',
    );
  if (!second) {
    // Approach inside both the resident's hand-off radius and the server wake reach.
    await walk(machine.x - 3, machine.z + 2.8, 0.7);
    await until(() => interactTarget()?.id === 'railway-take-axe', 'camp resident offers Take axe');
    interact();
    require(R.railPhase(R.rw()) === 'waking' && read().pending === 1, 'single wake tap predicts immediately');
  }
  await until(() => R.railPhase(R.rw()) === 'idle', 'accepted wake ready');
  require(read().prediction.corrected === 0, 'single wake tap was not refused');
  mark('awake');
  // The waker gets the card on the press; a friend who heard the wake gets their own as it ends, once free.
  if (second) await friendCard('multi-axe', 'multi-axe');
  else await dismiss('multi-axe reveal');
  mark('T1 multi-axe dismissed');
  if (second) await until(() => job(0).delivered === 16, 'friend supplied sixteen logs');
  await logs(0, coop ? (second ? 1 : 2) : 3);
  await until(() => job(0).start >= 0, 'funded T1 begins');
  mark('T1 funded');
  require(!R.rail(R.rw()).jump && R.capacityOf(R.rw(), R.LOGS) === 8, 'T1 funds only the track');
  await ride(0);
  await until(() => job(0).completion === 1, 'T1 laid once', LAYING_MS);
  panels(1);
  require(job(0).used === 24 && job(0).allocation === 0, 'T1 contains exactly 24 logs');
  mark('T1 laid');
  // Stand on the laid stretch, clear of the layer parked at its new head.
  const firstFrame = LINE1_STATIONS[0]!;
  const track = railAt((firstFrame.fromCm + firstFrame.toCm) / 200);
  await walk(track.x + layout.ORIGIN.x, track.z, 0.8);
  await until(() => me.coyote > 0 && !me.swimming, 'standing on laid T1');
  mark('T1 track stood on');
  await box(0);
  if (stopBeforeReward) return;
  mark('T1 production completed');
  if (R.jobs(R.rw()).length === 1 || query.get('t1Only') === '1') {
    document.documentElement.dataset.railwayProof = 'done';
    bot.finish('T1 real inputs and personal claim');
    return;
  }
  await until(() => R.railActiveStation(R.rw()) === 1, 'T2 opens after T1');
  require(!R.rail(R.rw()).axe, 'proper axe remains locked at T2');
  if (!coop) {
    // A swing always answers: before Station 3 opens the great tree rebounds, and nothing is sent.
    const tree = LINE1_GREAT_TREE;
    await walk(tree.x / 100, tree.z / 100, 2.6);
    face(tree.x / 100, tree.z / 100);
    await until(() => interactTarget()?.id === 'place-tree28', 'the great tree is targeted before Station 3', 5000);
    await checkpoint('great tree before Station 3');
    bot.press();
    await bot.wait(900);
    require(R.beam(R.rw()).state === 'standing' &&
      R.beam(R.rw()).work === 0 &&
      read().pending === 0, 'the great tree rebounds before Station 3, sending nothing');
    mark('great tree rebounds before Station 3');
  }
  if (!second) await logs(1, 4);
  if (!coop || second) {
    const rock = LINE1_ROCKS.find((r) => R.rock(R.rw(), r.id).left >= 8)!;
    require(rock, 'stone source available');
    await walk(rock.x / 100, rock.z / 100, 2.6);
    face(rock.x / 100, rock.z / 100);
    await until(() => interactTarget()?.id === `railway-rock${rock.id}`, 'the chosen rock is targeted', 5000);
    require(await bot.work(
      () => R.railBack().stone === 8,
      30000,
    ), 'eight productive rock strokes (1 a hit) fill the stone row');
    await until(() => read().pending === 0, 'stone requests settle');
    mark('T2 stone carried');
    await walk(read().station.x, read().station.z, 3);
    await until(() => R.railBack().stone === 0 && read().pending === 0, 'stone automatically deposited');
    mark('T2 stone deposited');
  }
  await until(() => job(1).start >= 0, 'T2 exact mixed bill funded');
  mark('T2 funded');
  await ride(1);
  await until(() => job(1).completion === 1, 'T2 laid once', LAYING_MS);
  panels(2);
  require(job(1).used === 32 && job(1).stoneUsed === 8, 'T2 embodies 32 logs and 8 stone');
  await checkpoint('T2 laid');
  await box(1);
  await until(() => R.railActiveStation(R.rw()) === 2, 'T3 opens after T2');
  require(!R.rail(R.rw()).axe, 'proper axe not granted by T2 completion');
  require(!read().reward.axeChest.available, 'Station 3 offers no proper axe (it is the forge’s)');
  // The great beam pass: logs and beam fund T3 in either order. Solo lays the beam first (the last log starts the
  // feed); a pair brings the logs first (the beam starts it). Station 3 takes 32 logs: four loads of 8.
  const t3Bill = LINE1_STATIONS[2]!.bill[0];
  const beamFirst = !coop;
  const laid = () => R.beam(R.rw()).state === 'allocated' || R.beam(R.rw()).state === 'used';
  const t3Logs = async () => {
    if (second) await until(() => job(2).delivered === 24, 'friend supplies the first 24 T3 logs');
    await logs(2, coop ? (second ? 1 : 3) : 4);
    await until(() => job(2).stock === t3Bill || job(2).start >= 0, `T3 has ${t3Bill} accepted logs`);
  };
  if (!beamFirst) {
    await t3Logs();
    require(job(2).start < 0, 'logs alone do not feed T3');
    await checkpoint('T3 logs delivered');
  }
  if (!second) {
    const tree = LINE1_GREAT_TREE;
    await walk(tree.x / 100, tree.z / 100, 2.6);
    face(tree.x / 100, tree.z / 100);
    await until(() => interactTarget()?.id === 'place-tree28', 'the great tree is targeted', 5000);
    require(!R.rail(R.rw()).axe, 'the first axe is the one that fells the great tree');
    require(await bot.work(
      () => R.beam(R.rw()).state === 'available',
      30000,
    ), 'great tree yields unique beam after twelve first-axe strokes');
    await until(() => read().pending === 0, 'great tree requests settle');
    mark('T3 beam available');
    const beam = R.beam(R.rw());
    require(R.railBack().carry === 0 && R.railBack().stone === 0, 'empty back before unique beam claim');
    require(await bot.use(beam.x / 100, beam.z / 100, 'pick up unique beam', /^Pick up/), 'beam pickup offered');
    await until(
      () => R.beam(R.rw()).state === 'held' && R.beam(R.rw()).holder === read().pid,
      'unique beam held by carrier',
    );
    await checkpoint('T3 beam carried');
    if (coop) {
      const holder = read().pid;
      const revision = R.beam(R.rw()).revision;
      const helperNear = () =>
        [...peers.values()].some(
          (p) =>
            p.beamHelp === holder &&
            performance.now() - p.seenAt < 1500 &&
            Math.hypot(p.x - me.body!.position.x, p.z - me.body!.position.z) <= 3.5,
        );
      await until(helperNear, 'friend activates Help carry beside the sole beam holder', 30000);
      mark('T3 beam helper joined');
      const start = { ...me.body!.position };
      const route = await bot.plan(read().station.x, read().station.z, 3);
      require(route.arrives, 'a real helped-beam route reaches T3');
      let last = { x: start.x, z: start.z };
      let shown = false;
      for (const point of route.path) {
        if (laid()) break;
        if (Math.hypot(point.x - last.x, point.z - last.z) < 2) continue;
        await until(helperNear, 'helper stays near before the next short beam leg', 10000);
        require(R.beam(R.rw()).holder === holder &&
          R.beam(R.rw()).revision === revision, 'help never claims a second beam');
        await walk(point.x, point.z, 0.7);
        last = point;
        if (!shown && Math.hypot(me.body!.position.x - tree.x / 100, me.body!.position.z - tree.z / 100) >= 9) {
          await until(helperNear, 'helper remains beside the carried beam after moving', 10000);
          require(Math.hypot(me.body!.position.x - start.x, me.body!.position.z - start.z) >=
            5, 'helped beam moves at least five metres');
          shown = true;
          await checkpoint('T3 helped beam carried');
        }
      }
      require(shown, 'helped beam carry was observed before delivery');
      await walk(read().station.x, read().station.z, 3);
    } else await walk(read().station.x, read().station.z, 3);
    await until(laid, 'beam laid in the frame’s saddles');
  } else {
    await until(() => R.beam(R.rw()).state === 'held', 'friend picks up the sole beam');
    const holder = R.beam(R.rw()).holder;
    const carrier = () => [...peers.values()].find((p) => p.pid === holder && performance.now() - p.seenAt < 1500);
    await until(carrier, 'carrier has a fresh real position');
    const initial = carrier()!;
    await walk(initial.x, initial.z, 2.5);
    face(initial.x, initial.z);
    await checkpoint('T3 beam carried');
    require(await bot.use(initial.x, initial.z, 'help carry the beam', /^Help carry$/), 'Help carry offered');
    await until(() => interactTarget()?.id === 'railway-beam-help-release', 'helper grip activated', 5000);
    mark('T3 beam helper joined');
    let shown = false;
    let stoppedAt = performance.now();
    let lastCarrier = { x: initial.x, z: initial.z };
    const deadline = performance.now() + 120000;
    while (!laid() && performance.now() < deadline) {
      const p = carrier();
      require(p && !me.swimming, 'helper follows a fresh dry carrier');
      if (Math.hypot(p!.x - lastCarrier.x, p!.z - lastCarrier.z) > 0.1) {
        stoppedAt = performance.now();
        lastCarrier = { x: p!.x, z: p!.z };
      }
      face(p!.x, p!.z);
      if (Math.hypot(p!.x - me.body!.position.x, p!.z - me.body!.position.z) > 2.1) input.keys.add('KeyW');
      else input.keys.delete('KeyW');
      if (interactTarget()?.id === 'railway-beam-help') bot.press();
      // In a targeted photo the carrier freezes after finishing its short leg. Keep following until that
      // stop is observed, rather than freezing as soon as its moving presence first crosses the threshold.
      const photoReady =
        query.get('railStop') !== 'T3 helped beam carried' ||
        (performance.now() - stoppedAt >= 250 &&
          Math.hypot(p!.x - me.body!.position.x, p!.z - me.body!.position.z) <= 2.5);
      if (!shown && photoReady && Math.hypot(p!.x - LINE1_GREAT_TREE.x / 100, p!.z - LINE1_GREAT_TREE.z / 100) >= 9) {
        require(interactTarget()?.id === 'railway-beam-help-release', 'helper grip remains active after moving');
        require(R.beam(R.rw()).holder === holder &&
          R.railBack().carry === 0 &&
          R.railBack().stone === 0, 'helper has an empty back and no second beam claim');
        shown = true;
        await checkpoint('T3 helped beam carried');
      }
      await bot.wait(40);
    }
    input.keys.delete('KeyW');
    require(shown, 'helper moved with the held beam');
    await until(laid, 'friend delivered unique beam');
  }
  if (beamFirst) {
    require(job(2).start < 0, 'the beam alone does not feed T3');
    await checkpoint('T3 beam seated');
    await t3Logs();
  }
  await until(() => job(2).start >= 0, beamFirst ? 'the last log starts the feed' : 'the beam starts the feed');
  await checkpoint('T3 funded');
  await ride(2);
  await until(() => job(2).completion === 1, 'T3 laid once', LAYING_MS);
  panels(3);
  require(R.beam(R.rw()).state === 'used' && job(2).used === t3Bill, `single beam and ${t3Bill} logs embodied`);
  require(read().reward.claims === 2, 'only T1 and T2 personal boxes earned');
  const counts = R.railCounts(R.rw());
  require(counts.total === LINE1_INITIAL[0] + counts.produced, 'counted logs conserve initial supply and renewal');
  require(counts.stone &&
    counts.stone.total === RAIL_STONE + counts.stone.produced, 'counted stone conserves initial supply and renewal');
  await checkpoint('T3 laid');
  require(!R.rail(R.rw()).jump, 'walk home does not need optional jump');
  const access = railAt(116);
  await walk(access.x + layout.ORIGIN.x, access.z, 0.8);
  await walkTrack(116, 191);
  mark('path camp reached');
  await walkTrack(191, 30);
  mark('path joined village stub');
  // The moving machine is not in the ground planner's static obstacle map. Walk its clear grass side explicitly.
  const join = railAt(30);
  const village = railAt(14);
  const bypass = [
    { x: join.x + layout.ORIGIN.x, z: join.z },
    { x: join.x + layout.ORIGIN.x - join.uz * 4, z: join.z + join.ux * 4 },
    { x: village.x + layout.ORIGIN.x - village.uz * 4, z: village.z + village.ux * 4 },
    { x: village.x + layout.ORIGIN.x, z: village.z },
  ];
  const walkBypass = async (points: typeof bypass) => {
    for (const point of points) {
      require(await bot.straight(point.x, point.z, 0.5, 12000), 'walked a clear waypoint beside the parked machine');
      await until(() => me.coyote > 0 && !me.swimming, 'parked-machine bypass remains dry and supported', 5000);
    }
  };
  await walkBypass(bypass.slice(1));
  await checkpoint('path walked home');
  require(!R.rail(R.rw()).jump, 'walk home completed before jump discovery');
  await walkBypass([...bypass].reverse().slice(1));
  require(Math.abs(me.body!.position.y - PLAYER_R - layout.railY(line.line, 30)) <
    1, 'village stub rejoins the new deck');
  mark('path returned to village join');
  await walkTrack(30, 191);
  mark('path walked back');
  // The completed path reaches the first pillar's authored lip without spending the optional ability.
  await walkTrack(191, 92);
  const { PILLARS } = await import('../../../../src/place/tech-layout.ts');
  const pillar = PILLARS[0]!;
  require(pillar.lipTo, 'first pillar has its walkable approach');
  const approach = { x: pillar.x - pillar.lipTo!.x, z: pillar.z - pillar.lipTo!.z };
  const length = Math.hypot(approach.x, approach.z);
  const forward = { x: approach.x / length, z: approach.z / length };
  const slot = (side: number) => ({
    x: pillar.x + layout.ORIGIN.x + forward.x * 0.65 - forward.z * side * 1.35,
    z: pillar.z + forward.z * 0.65 + forward.x * side * 1.35,
  });
  const ownSlot = slot(second ? -1 : 1);
  const friendSlot = slot(second ? 1 : -1);
  const friendAt = (point: { x: number; z: number }) =>
    [...peers].some(
      ([peer, p]) =>
        remotes.has(peer) &&
        Math.hypot(p.x - point.x, p.z - point.z) < 0.8 &&
        Math.abs(p.y - PLAYER_R - pillar.top) < 0.5,
    );
  // Clear the single-width entry before the second player crosses it.
  if (second) await until(() => friendAt(friendSlot), 'friend clears the first-pillar entry lip');
  require(await bot.straight(
    pillar.lipTo!.x + layout.ORIGIN.x,
    pillar.lipTo!.z,
    0.4,
    6000,
  ), 'walked from completed rail to first-pillar lip');
  require(await bot.straight(ownSlot.x, ownSlot.z, 0.4, 6000), 'walked the lip onto the first pillar');
  await until(() => me.coyote > 0 && !me.swimming, 'first pillar supports the player');
  if (!second) require(!R.rail(R.rw()).jump, 'first pillar reached before optional jump discovery');
  mark('first pillar reached');
  if (coop && !second)
    await until(() => friendAt(friendSlot), 'friend reaches the first pillar before shared discovery');
  if (!second) {
    const device = read().reward.jumpDevice;
    require(await bot.use(device.x, device.z, 'take the first jump device', /^Take it$/), 'jump device offered');
  }
  await until(() => R.rail(R.rw()).jump, 'shared optional jump accepted');
  // The finder gets the card on the press; a friend online gets their own once free.
  if (second) await friendCard('jump', 'jump');
  else await dismiss('optional jump reveal');
  mark('optional jump discovered');
  require(await bot.straight(ownSlot.x, ownSlot.z, 0.4, 6000), 'stood clear of the device for the jump');
  await until(
    () => me.coyote > 0 && !me.swimming && Math.abs(me.body!.velocity.y) < 0.5,
    'grounded before jump demonstration',
  );
  const jumpsBefore = read().reward.tools.jumps;
  pressJump();
  await until(() => me.coyote <= 0 && me.body!.velocity.y > 0, 'ordinary first jump leaves the pillar', 3000);
  releaseJump();
  await bot.wait(180);
  pressJump();
  await until(() => read().reward.tools.jumps === jumpsBefore + 1, 'second press uses the optional air jump', 3000);
  releaseJump();
  await until(
    () => me.coyote > 0 && me.body!.velocity.y <= 0 && !me.swimming,
    'air jump lands dry on first pillar',
    6000,
  );
  require(Math.abs(me.body!.position.y - PLAYER_R - pillar.top) < 1, 'air jump returns to the same pillar');
  // The railway's ops are Server kind, never in the lockstep registry: ask the state.
  require(!R.rail(R.rw()).glide && !read().glider.owned, 'the glider is not granted after line one');
  await checkpoint('optional jump used');
  if (query.get('line2') === '0') {
    document.documentElement.dataset.railwayProof = 'done';
    bot.finish('T1/T2/T3, unique beam, both path walks and first optional jump');
    return;
  }
  return {
    layout,
    async returnHome() {
      // Back down the pillar lip and home along line one.
      require(await bot.straight(
        pillar.lipTo!.x + layout.ORIGIN.x,
        pillar.lipTo!.z,
        0.4,
        6000,
      ), 'left the pillar by its lip');
      await walkTrack(92, 30);
      await walkBypass(bypass.slice(1));
    },
  };
}
