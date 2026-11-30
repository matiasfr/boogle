import * as R from '../../rail-read.ts';
import { hookWhyNot, type RailwayViewInspection } from '../../../../src/entities/railway/state.ts';
import { triggerAction } from '../../../../src/player/controls.ts';
import { me } from '../../../../src/player/player.ts';
import { input } from '../../../../src/player/input.ts';
import { interactTarget } from '../../../../src/player/hands.ts';
import { pressJump, releaseJump } from '../../../../src/entities/player/state.ts';
import { carry } from '../../../../src/physics/platforms.ts';
import { LINE1_INITIAL } from '../../../../src/sim/railway-line-layout.ts';
import { PLAYER_R } from '../../../../src/constants.ts';
import { CART_PHASE } from '../../../../src/sim/railway-cart.ts';
import { splitRockToCrossing } from '../railway-works.ts';
import { LINE2_FORGE, LINE2_STATIONS, RAILS } from '../../../../src/sim/railway-line2-layout.ts';
import { YOKE_VERB } from '../../../../src/entities/railway/reward-data.ts';
import { HOME_APRON, walkQuarryRail } from './navigation.ts';
import type { playOpening } from './opening.ts';
import { boilerToPier } from './pier.ts';
import { seaToFarHead } from './sea.ts';
import type { RailwayRoute } from './session.ts';
import {
  aimHook,
  approachNeedleBell,
  climbNeedleBell,
  dropFromTower,
  glideToBoiler,
  hookLanding,
  HOOK_RELOAD_KEY,
  takeGlider,
} from './tower.ts';

export async function playLineTwo(
  route: RailwayRoute,
  { layout, returnHome }: NonNullable<Awaited<ReturnType<typeof playOpening>>>,
) {
  const {
    query,
    coop,
    second,
    legacy,
    botTo,
    stopAt,
    hookSeen,
    sawRemoteCable,
    bot,
    read,
    require,
    until,
    LAYING_MS,
    CART_MS,
    startFriendCards,
    logHashes,
    friendOnce,
    mark,
    checkpoint,
    dismiss,
    friendCard,
    walk,
    face,
  } = route;
  let jumpsAtLine2 = read().reward.tools.jumps;
  const noJump = (beat: string) =>
    require(read().reward.tools.jumps === jumpsAtLine2, `${beat} needed no extra air jump`);
  const v2 = () => read().line2View;
  const quarry = layout.LINKS[1]!;
  const qAt = (s: number) => layout.lineAt(quarry.line, s, { x: 0, z: 0, ux: 0, uz: 1 });
  /** Wait for the depot cart's load: when it comes, it was seen on its way and unloading at the rack. */
  const cartBrings = async (beat: string, done: () => boolean) => {
    if (done()) return;
    const seen = new Set<number>();
    await until(
      () => {
        seen.add(R.cart(R.rw()).phase);
        return done();
      },
      beat,
      CART_MS,
    );
    if (R.rail(R.rw()).depot + R.rail(R.rw()).depotRails > 0)
      require(seen.has(CART_PHASE.RUN) || seen.has(CART_PHASE.DROP), `${beat}: the cart was seen bringing it`);
    mark(`${beat} (the cart unloaded at the rack)`);
  };
  const walkQuarry = (from: number, to: number) => walkQuarryRail(bot, from, to);
  const friendTakesYoke = coop && query.get('yokeTaker') === 'friend';
  const openYoke = async () => {
    await until(() => read().reward.tools.yokeStand.available, 'Q1 releases the yoke', 1800000);
    const stand = read().reward.tools.yokeStand;
    await walk(stand.x, stand.z, 1.2);
    const verb = new RegExp('^' + YOKE_VERB.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');
    require(await bot.use(stand.x, stand.z, 'take the rail yoke', verb), 'yoke offered');
    require(await bot.work(() => R.rail(R.rw()).yoke && read().pending === 0, 5000, 380), 'yoke accepted');
    await dismiss('rail yoke reveal');
    require(R.capacityOf(R.rw(), RAILS) === 16, 'every back holds 16 rails');
    await checkpoint('yoke');
  };
  if (second) {
    // The friend stays in the room through line two; the leader plays it. Both peers report hashes per beat.
    // The leader opens the pack (at the forge, or after the lever under botOrder=legacy): the friend's back carries
    // 16 too. Each of the leader's finds (the pack, the proper axe, the hook, the glider) brings the friend their own
    // card once free, and `friendCards` puts each away; the keener edge has no card, only the flourish.
    startFriendCards(read().reward.arrival.cards.length);
    const shown = (key: string) => read().reward.arrival.cards.includes(key);
    const friendPack = async () => {
      await until(() => R.rail(R.rw()).pack, 'leader opens the pack', 1800000);
      await until(() => shown('pack') && !read().reward.showing, "friend's pack card shown and put away", 30000);
      require(R.capacityOf(R.rw(), R.LOGS) === 16, "the friend's back holds 16 logs");
      await checkpoint('pack');
    };
    if (!legacy) await friendPack();
    if (stopAt === 'forge lit') {
      await until(() => R.forge(R.rw()).lit >= 0, 'leader lights the forge', 1800000);
      await checkpoint('forge lit');
    }
    if (friendTakesYoke) await openYoke();
    else {
      await until(() => R.rail(R.rw()).yoke, 'leader takes the rail yoke', 1800000);
      await until(() => shown('yoke') && !read().reward.showing, "friend's yoke card shown and put away", 30000);
      require(read().reward.arrival.cards.filter((key) => key === 'yoke').length === 1, 'one yoke card for the friend');
      friendOnce.push('yoke');
      require(R.capacityOf(R.rw(), RAILS) === 16, "the friend's back holds 16 rails");
      await checkpoint('yoke');
    }
    if (stopAt === 'Q3 laid') {
      await until(() => R.line2Station(2).completion === 1, 'leader lays Q3', 1800000);
      await checkpoint('Q3 laid');
    }
    await until(() => R.line2GateOpen(R.rw()), 'leader opens the quarry gate', 1800000);
    require(hookSeen.size >= 5, `friend saw ${hookSeen.size} distinct hook ring ids`);
    require(sawRemoteCable(), 'friend saw a remote hook cable');
    await until(() => shown('axe') && shown('hook'), "friend's proper axe and hook cards shown", 30000);
    await checkpoint('quarry gate open');
    if (legacy) await friendPack();
    await until(() => R.line2Station(3).completion === 1, 'leader lays Q4', LAYING_MS * 3);
    await checkpoint('Q4 laid');
    await until(() => R.line2Station(4).completion === 1, 'leader lays Q5', LAYING_MS * 3);
    await checkpoint('Q5 laid');
    if (!legacy) {
      // The leader took the glider on the first climb: the friend gets its card once free.
      await until(() => R.rail(R.rw()).glide, 'leader takes the glider', LAYING_MS * 3);
      await until(() => shown('glide') && !read().reward.showing, "friend's glider card shown and put away", 30000);
      require(read().glider.owned, 'the friend owns the glider too');
      await checkpoint('glider taken');
    }
    await until(() => R.line2Station(5).completion === 1, 'leader lays Q6', LAYING_MS * 6);
    await checkpoint('Q6 laid');
    // Split-rock: the leader opens the Works and footes the crossing; the friend sees it stand.
    await until(() => (R.works(R.rw()).crossing ?? -1) >= 0, 'leader footes the crossing', LAYING_MS * 40);
    await checkpoint('crossing footed');
    document.documentElement.dataset.railwayProof = 'done';
    await bot.wait(3000);
    logHashes();
    require(!stopAt, `botTo ${botTo} was reached`);
    bot.finish('line one with a friend; line two and the crossing observed');
    return;
  }
  await returnHome();
  mark('line two started');
  const fill = async (max: number = R.capacityOf(R.rw(), R.LOGS)) => {
    let attempts = 0;
    while (R.railBack().carry < max) {
      require(++attempts <= 24, 'found enough reachable logs for line two');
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
      require(chosen, 'a reachable ordinary source exists for line two');
      await walk(chosen!.x, chosen!.z, 2.6);
      face(chosen!.x, chosen!.z);
      for (let swing = 0; swing < 60 && R.railBack().carry < max; swing++) {
        const target = interactTarget();
        if (!target?.click || target.verb !== 'Chop') break;
        bot.press();
        await bot.wait(380);
        if (read().trees.find((source) => source.id === chosen!.id)?.remaining === 0) break;
      }
      await until(() => read().pending === 0, 'line-two harvest settles');
    }
  };
  const forge = v2().forgeFrame;
  // The pack frame: its chest waits by the forge from the forge's first bill. Open it (16 logs a back for everyone).
  const openPack = async () => {
    const packChest = read().reward.tools.packChest;
    require(packChest.available, 'the pack chest waits by the forge');
    await walk(HOME_APRON.x, HOME_APRON.z, 3);
    await walk(packChest.x, packChest.z);
    require(await bot.use(packChest.x, packChest.z, 'open the pack chest', /^Open/), 'pack chest offered');
    require(await bot.work(() => R.rail(R.rw()).pack, 5000, 380), 'pack accepted after bounded retries');
    await bot.wait(1200);
    if (read().reward.showing || !coop) await dismiss('pack reveal');
    require(R.capacityOf(R.rw(), R.LOGS) === 16, 'every back holds 16 logs with the pack');
    if (!legacy) require(R.forge(R.rw()).used === LINE2_FORGE.bills[0], 'opened the pack on the first forge bill');
    await checkpoint('pack');
  };
  for (let load = 0; R.forge(R.rw()).used < LINE2_FORGE.logs; load++) {
    require(load < 12, 'forge bills fill in bounded loads');
    const firstBill = !legacy && !R.rail(R.rw()).pack;
    const target = firstBill ? LINE2_FORGE.bills[0] : LINE2_FORGE.logs;
    const remaining = () => target - R.forge(R.rw()).used;
    await fill(Math.min(R.capacityOf(R.rw(), R.LOGS), remaining()));
    // A two-log chop can exceed an odd balance. Put the spare down before entering the auto-unload radius.
    require(remaining() >= 0, 'forge bill still open before unloading');
    while (R.railBack().carry > remaining()) {
      const before = R.railBack().carry;
      triggerAction('place-drop', 'down');
      triggerAction('place-drop', 'up');
      await until(() => R.railBack().carry < before && read().pending === 0, 'put down the spare forge log', 5000);
    }
    await walk(forge.x, forge.z, 2.4);
    await until(() => R.railBack().carry === 0 && read().pending === 0, 'forge frame unloads automatically', 20000);
    mark(`forge load ${load + 1} (${R.forge(R.rw()).used}/${LINE2_FORGE.logs})`);
    if (firstBill && remaining() === 0) await openPack();
  }
  await until(() => R.forge(R.rw()).lit >= 0, 'forge lit by its second bill');
  await checkpoint('forge lit');
  // The proper axe is the lit forge's first made thing; the hardwoods by it rebound the first axe and fell to it.
  const hardwood = read().trees.find((tree) => tree.id === 209)!;
  await walk(hardwood.x, hardwood.z, 2.6);
  face(hardwood.x, hardwood.z);
  await until(() => interactTarget()?.id === 'place-tree209', 'a hardwood is targeted', 5000);
  bot.press();
  await bot.wait(900);
  require(read().trees.find((tree) => tree.id === 209)?.remaining === 15, 'a hardwood rebounds the first axe');
  mark('hardwood rebounds the first axe');
  const chest = read().reward.axeChest;
  require(chest.available, 'the lit forge offers the proper axe');
  await walk(chest.x, chest.z);
  require(await bot.use(chest.x, chest.z, 'open proper axe chest', /^Open/), 'proper axe chest offered');
  // A single press can be rejected before the host receives the settled Owner position.
  // Repeat ordinary input for a bounded window; acceptance remains the required beat.
  require(await bot.work(() => R.rail(R.rw()).axe, 5000, 380), 'proper axe accepted after bounded retries');
  // Whoever opened it gets the card on the press (a friend online gets theirs once free).
  await bot.wait(1200);
  if (read().reward.showing || !coop) await dismiss('proper axe reveal');
  else require(read().reward.arrival.seen.includes('axe'), "friend's proper axe flourish played");
  await checkpoint('proper axe earned at the forge');
  await walk(hardwood.x, hardwood.z, 2.6);
  face(hardwood.x, hardwood.z);
  await until(() => interactTarget()?.id === 'place-tree209', 'the hardwood is targeted again', 5000);
  bot.press();
  await until(
    () => (read().trees.find((tree) => tree.id === 209)?.remaining ?? 15) < 15,
    'the proper axe bites a hardwood',
    5000,
  );
  await until(() => read().pending === 0, 'hardwood stroke settles');
  mark('hardwood bites the proper axe'); // its logs ride on to Q1
  await until(() => v2().working, 'machine crosses to line two');
  const rack = v2().forgeRack;
  const takeRails = async (n: number) => {
    await until(
      () => R.forge(R.rw()).rack >= Math.min(n, R.capacityOf(R.rw(), RAILS)),
      'forge has poured enough rails',
      60000,
    );
    require(await bot.use(rack.x, rack.z, 'take rails from the forge rack', /^Take rails$/), 'forge rack offered');
    // As with the axe chest, a first press can precede the host's settled Owner position: repeat ordinary input.
    require(await bot.work(() => R.railBack().rails > 0, 5000, 380), 'rails accepted after bounded retries');
    await until(() => read().pending === 0, 'rails accepted onto the back');
  };
  const deliver = async (k: number, frameAt: { x: number; z: number }) => {
    await walk(frameAt.x, frameAt.z, 2.4);
    await until(
      () => (R.railBack().carry === 0 && R.railBack().rails === 0) || R.line2Station(k).start >= 0,
      `Q${k + 1} frame unloads automatically`,
      20000,
    );
    await until(() => read().pending === 0, 'unload settles');
  };
  // Q1, by hand beside the turntable.
  const q1 = v2().frames[0]!;
  const [q1Logs, q1Rails] = LINE2_STATIONS[0]!.bill;
  while (R.line2Station(0).start < 0 && R.line2Station(0).stock < q1Logs) {
    await fill(Math.min(R.capacityOf(R.rw(), R.LOGS), q1Logs - R.line2Station(0).stock));
    await deliver(0, q1);
  }
  await takeRails(q1Rails);
  await deliver(0, q1);
  await until(() => R.line2Station(0).start >= 0, 'Q1 funded from logs and rails');
  await checkpoint('Q1 funded');
  if (friendTakesYoke) {
    await until(() => R.rail(R.rw()).yoke, 'friend takes the rail yoke', 1800000);
    await friendCard('yoke', 'rail yoke');
    require(R.capacityOf(R.rw(), RAILS) === 16, 'every back holds 16 rails');
    await checkpoint('yoke');
  } else await openYoke();
  await until(() => R.line2Station(0).completion === 1, 'Q1 laid once', LAYING_MS);
  await checkpoint('Q1 laid');
  // Q2 and Q3: logs from the depot rack by the frame, rails from the forge by hand.
  const viaTrack = async (frameAt: { x: number; z: number }) => {
    // Q3's frame is across the gorge: walk the finished Q2 trestle.
    const start = qAt(10);
    await walk(start.x + layout.ORIGIN.x, start.z, 1);
    // The depot cart runs this track too and would shove a walker off the trestle: set out while it is on line one
    // (home, resting or loading at the camp), which leaves it at least a leg's run behind.
    const home = [CART_PHASE.HOME, CART_PHASE.REST, CART_PHASE.LOAD] as number[];
    await until(() => home.includes(R.cart(R.rw()).phase), 'the cart is off the quarry track', CART_MS);
    await walkQuarry(10, 112);
    // The parked machine fills the track's end (its rear is at 114 m): step off on the frame's side, clear of its
    // body. Aim 3 m on, at the up track's bed: square off the abutment at 112 m the ground between the two beds dips
    // 0.7 m, a pocket a walker without a jump can't step out of sideways (the double formation, 10 November).
    const off = besideQ(115, frameAt);
    require(await bot.straight(off.x, off.z, 0.6, 8000), 'stepped off the track beside the parked machine');
    await walk(frameAt.x, frameAt.z, 2.4);
  };
  function besideQ(s: number, toward: { x: number; z: number }) {
    const p = qAt(s);
    const x = p.x + layout.ORIGIN.x,
      z = p.z;
    const side = Math.sign(-p.uz * (toward.x - x) + p.ux * (toward.z - z)) || 1;
    return { x: x - p.uz * side * 4.5, z: z + p.ux * side * 4.5 };
  }
  const homeFromQuarry = async () => {
    const p = me.body!.position;
    if (p.x - layout.ORIGIN.x < -10) return;
    // Home on foot over the table and the quarry path's bridge; the trestle end is a drop, not a step.
    await walk(rack.x, rack.z, 3);
  };
  for (const k of [1, 2]) {
    const frameAt = v2().frames[k]!;
    const bill = [0, 24, 16][k]!,
      rails = [0, 12, 12][k]!;
    if (k === 2) await viaTrack(frameAt);
    while (R.line2Station(k).start < 0 && R.line2Station(k).stock < bill) {
      // The cart runs on the server's clock (a round trip of 70-90 s); the warped page clock can run ~9x faster.
      await cartBrings(`Q${k + 1} depot brings logs`, () => R.rail(R.rw()).depot > 0);
      const depot = v2().depot!;
      const stockBefore = R.line2Station(k).stock;
      require(await bot.use(depot[0]!, depot[2]!, 'take depot logs', /^Pick up$/), 'depot rack offered');
      // Confirmed within a round trip now, the logs can already have unloaded into the frame beside the rack.
      require(await bot.work(
        () => R.railBack().carry > 0 || R.line2Station(k).stock > stockBefore,
        5000,
        380,
      ), 'depot logs accepted after bounded retries');
      await until(() => read().pending === 0, 'depot logs settle');
      await walk(frameAt.x, frameAt.z, 2.4);
      await until(() => R.railBack().carry === 0 && read().pending === 0, `Q${k + 1} logs unload`, 20000);
    }
    mark(`Q${k + 1} logs delivered`);
    while (R.line2Station(k).start < 0 && R.line2Station(k).railStock < rails) {
      if (k === 2) await homeFromQuarry();
      await takeRails(rails - R.line2Station(k).railStock);
      if (k === 2) await viaTrack(frameAt);
      await deliver(k, frameAt);
    }
    await until(() => R.line2Station(k).start >= 0, `Q${k + 1} funded`);
    await checkpoint(`Q${k + 1} funded`);
    await until(() => R.line2Station(k).completion === 1, `Q${k + 1} laid once`, LAYING_MS);
    await checkpoint(`Q${k + 1} laid`);
    if (k === 1) {
      // The hook walk: from the finished deck near s=92 up the broad sloped walkway to pillar p2.
      require(v2()
        .routes.filter((r) => r.kind === 'hook')
        .every((r) => r.visible && r.solid), 'hook walk built by Q2');
      const deck = qAt(84);
      await walk(deck.x + layout.ORIGIN.x, deck.z, 1);
      await walkQuarry(84, 92);
      await approachNeedleBell(bot);
      noJump('hook walk');
      const hook = v2().hook;
      require(hook.available, 'hook device available after Q2');
      require(await bot.use(hook.x, hook.z, 'take the hook device', /^Take it$/), 'hook device offered');
      require(await bot.work(() => R.rail(R.rw()).hook, 5000, 380), 'shared hook accepted after bounded retries');
      // Whoever took it gets the card on the press (a friend online gets theirs once free).
      await bot.wait(1200);
      if (read().reward.showing || !coop) await dismiss('hook reveal');
      else require(read().reward.arrival.seen.includes('hook'), "friend's hook flourish played");
      await until(() => read().hookShot.pulls > 0, 'hook demo starts after the card', 5000);
      await hookLanding(bot, 't0');
      aimHook('t1');
      await until(() => read().hookShot.pick === 't1', `first climb ring picked: ${hookWhyNot('t1')}`, 3500);
      await checkpoint('hook taken');
      await climbNeedleBell(bot, async (id) => {
        if (id === 't2' && query.get('hookReload') === '1') {
          await bot.wait(5500); // Let the ordinary safe-ground pose writer save this actual landing.
          aimHook('t3');
          await until(() => read().hookShot.pick === 't3', `reload pull picked t3: ${hookWhyNot('t3')}`, 3500);
          triggerAction('hook', 'down');
          triggerAction('hook', 'up');
          await bot.wait(100);
          require(read().hookShot.pulling && read().hookShot.ring === 't3', 'reload happens during the t2 to t3 pull');
          sessionStorage.setItem(HOOK_RELOAD_KEY, JSON.stringify({ stage: 'hook', pid: read().pid }));
          location.reload();
          await new Promise<void>(() => {});
        }
      });
      noJump('hook climb');
      await checkpoint('needle bell summit');
      require(v2().glideDevice.available || R.rail(R.rw()).glide, 'the glider is available on the first climb');
      const drop = query.get('hookDrop');
      if (drop === 't3' || drop === 'summit') {
        await dropFromTower(bot, drop);
        bot.finish(`hook drop ${drop} walked home without recovery`);
        return;
      }
      await takeGlider(bot);
      await checkpoint('glider taken');
      await glideToBoiler(bot);
      await checkpoint('glided home');
      if (query.get('earlyLedge') === '1') {
        // Before Q3: reach the apron with the optional double jump; the uncoupled lever must do nothing.
        const [, top] = v2().routePoints.quarry;
        const leverAt = v2().lever;
        const edge = { x: top![0]!, z: top![2]! + 2.2 };
        await viaTrack(v2().frames[2]!); // The first flight left us at the forge.
        const off = besideQ(112, edge);
        require(await bot.straight(off.x, off.z, 0.6, 8000), 'stepped off beside the parked machine');
        await walk(edge.x, edge.z, 1);
        face(top![0]!, top![2]! - 2);
        require(!v2().drive && v2().routes.every((r) => r.kind !== 'quarry' || !r.solid), 'no ramp or drive before Q3');
        input.keys.add('KeyW');
        pressJump();
        await bot.wait(260);
        releaseJump();
        await bot.wait(120);
        pressJump();
        await bot.wait(200);
        releaseJump();
        await until(() => me.coyote > 0 && me.body!.velocity.y <= 0, 'landed after the early double jump', 6000);
        input.keys.delete('KeyW');
        require(Math.abs(me.body!.position.y - PLAYER_R - top![1]!) < 0.6, 'reached the apron early by jumping');
        require(await bot.use(leverAt.x, leverAt.z, 'try the uncoupled lever', /^Pull$/), 'lever reachable early');
        await bot.wait(1500);
        require(!R.rail(R.rw()).lever &&
          !R.line2GateOpen(R.rw()) &&
          v2().gateSolid, 'early pull does nothing before Q3');
        await checkpoint('early lever does nothing');
        require(await bot.straight(top![0]!, top![2]! + 4, 0.6, 6000), 'stepped off the apron');
        await until(() => me.coyote > 0, 'landed beside the apron', 6000);
        jumpsAtLine2 = read().reward.tools.jumps; // the early probe is separate from the walking route
      }
    }
  }
  // Q3 done: the quarry ramp, the coupled drive and the lever.
  require(v2().drive, 'Q3 connects the winch drive');
  require(v2()
    .routes.filter((r) => r.kind === 'quarry')
    .every((r) => r.visible && r.solid), 'quarry ramp built by Q3');
  const [low, high] = v2().routePoints.quarry;
  await walk(low![0]!, low![2]! + 2, 1.5);
  require(await bot.straight(low![0]!, low![2]!, 0.6, 10000), 'reached the foot of the quarry ramp');
  require(await bot.straight(high![0]!, high![2]! - 1, 0.6, 10000), 'walked up the quarry ramp');
  await until(
    () => me.coyote > 0 && Math.abs(me.body!.position.y - PLAYER_R - high![1]!) < 0.6,
    'standing on the apron',
  );
  noJump('quarry ramp');
  const lever = v2().lever;
  require(await bot.use(lever.x, lever.z, 'pull the quarry lever', /^Pull$/), 'lever offered');
  require(await bot.work(
    () => R.line2GateOpen(R.rw()),
    5000,
    380,
  ), 'quarry gate opens with Q3 complete and the lever pulled');
  await until(() => !v2().gateSolid, 'gate slab collider removed');
  await checkpoint('quarry gate open');
  // botOrder=legacy: the pack only now, home on foot after the lever.
  if (legacy && !R.rail(R.rw()).pack) {
    await walk(rack.x, rack.z, 3);
    await openPack();
  }
  // Q4, behind the gate now down: the depot cart brings its logs to the rack and its rails from the forge rack to
  // the shelf beside it; one back of 16 takes a load of each to the frame.
  const q4 = v2().frames[3]!;
  const toQ4 = async () => {
    const route = await bot.plan(q4.x, q4.z, 2.4);
    if (route.arrives) return walk(q4.x, q4.z, 2.4);
    // Otherwise along the laid line: the Q2 trestle and Q3's stretch to the quarry, then off beside the frame.
    const start = qAt(10);
    await walk(start.x + layout.ORIGIN.x, start.z, 1);
    await walkQuarry(10, 172);
    const off = besideQ(172, q4);
    require(await bot.straight(off.x, off.z, 0.6, 8000), 'stepped off the track beside Q4');
    await walk(q4.x, q4.z, 2.4);
  };
  // botOrder=legacy: out to Q4 on the depot cart: wait beside the turntable stop while it takes the forge's rails
  // (no call handle since 9 November), board it by a real jump and ride it to the rack. A player walks from the
  // lever to Q4 and waits there for the cart's loads.
  if (legacy) {
    const aboardCart = () => carry.on?.id === 'railway:cart';
    const stop = besideQ(0, rack);
    await walk(stop.x, stop.z, 1.6);
    await until(() => R.cart(R.rw()).phase === CART_PHASE.FORGE, 'the cart comes to the forge', CART_MS);
    // A loaded cart stands about 2 m tall: up with the optional double jump, as Place's porter boards it.
    const boardBy = performance.now() + 15000;
    while (!aboardCart() && performance.now() < boardBy && R.cart(R.rw()).phase === CART_PHASE.FORGE) {
      const c = v2().cart;
      face(c.x, c.z);
      input.keys.add('KeyW');
      if (me.coyote > 0) {
        pressJump();
        await bot.wait(120);
        releaseJump();
        await bot.until(() => me.body!.velocity.y <= 0.5 || aboardCart(), 1500);
        if (!aboardCart()) {
          face(c.x, c.z);
          pressJump();
          await bot.wait(120);
          releaseJump();
        }
      }
      await bot.wait(200);
    }
    input.keys.delete('KeyW');
    require(aboardCart(), 'boarded the cart by real jump');
    await checkpoint('cart ride');
    let stayed = true;
    await until(
      () => {
        stayed &&= aboardCart() && !me.swimming;
        return R.cart(R.rw()).phase === CART_PHASE.DROP;
      },
      'the cart reaches the Q4 rack',
      CART_MS,
    );
    require(stayed, 'rider stayed aboard the cart all the way');
    await checkpoint('cart at the rack');
    {
      const s = v2().cart.along / 100 - 196; // metres along line two (the forge stop is 196 m along its road)
      const off = besideQ(Math.round(s), q4);
      require(await bot.straight(off.x, off.z, 0.6, 8000), 'stepped off the cart beside the track');
    }
  }
  await toQ4();
  const q4Job = () => R.line2Station(3);
  for (let trip = 0; q4Job().start < 0; trip++) {
    require(trip < 8, 'Q4 funds in bounded trips');
    await cartBrings(
      'Q4 depot brings a load',
      () => R.rail(R.rw()).depot > 0 || R.rail(R.rw()).depotRails > 0 || q4Job().start >= 0,
    );
    if (q4Job().start >= 0) break;
    if (R.rail(R.rw()).depot > 0) {
      const depot = v2().depot!;
      const before = R.railBack().carry;
      require(await bot.use(depot[0]!, depot[2]!, 'take Q4 depot logs', /^Pick up$/), 'Q4 depot rack offered');
      require(await bot.work(
        () => R.railBack().carry > before || q4Job().stock > 0,
        5000,
        380,
      ), 'Q4 depot logs accepted');
      await until(() => read().pending === 0, 'Q4 depot logs settle');
    }
    const shelf = v2().shelf;
    if (R.rail(R.rw()).depotRails > 0 && shelf) {
      const before = R.railBack().rails;
      require(await bot.use(shelf.x, shelf.z, 'take Q4 shelf rails', /^Take rails$/), 'Q4 rails shelf offered');
      require(await bot.work(
        () => R.railBack().rails > before || q4Job().railStock > 0,
        5000,
        380,
      ), 'Q4 shelf rails accepted');
      await until(() => read().pending === 0, 'Q4 shelf rails settle');
    }
    await walk(q4.x, q4.z, 2.4);
    await until(
      () =>
        (R.railBack().carry === 0 && (R.railBack().rails === 0 || q4Job().railStock === 16) && read().pending === 0) ||
        q4Job().start >= 0,
      'Q4 frame unloads automatically',
      30000,
    );
    mark(`Q4 trip ${trip + 1} (${q4Job().stock}/16 logs, ${q4Job().railStock}/16 rails)`);
  }
  await until(() => q4Job().start >= 0, 'Q4 funded');
  await checkpoint('Q4 funded');
  await until(() => q4Job().completion === 1, 'Q4 laid once', LAYING_MS);
  await checkpoint('Q4 laid');
  await seaToFarHead({ bot, checkpoint, walkQuarry, quarryFrom: 172 });
  // The glider was taken on the first climb. The return from Far Head is a walk; a second climb is optional.
  await boilerToPier({ bot, checkpoint, walkQuarry });
  await splitRockToCrossing({ bot, checkpoint, walkQuarry });
  const totals = R.railCounts(R.rw());
  require(totals.rails && totals.rails.total === totals.rails.poured, 'rails conserve the forge pour');
  require(totals.total === LINE1_INITIAL[0] + totals.produced, 'logs conserve through line two');
  if (!coop && botTo !== 'crossing') {
    const { ringDeckRoute, ringIslandRoute } = await import('../railway-ring.ts');
    const { steelRoute } = await import('../railway-steel.ts');
    const { legRoute } = await import('../railway-legs.ts');
    const next = { bot, checkpoint };
    await ringDeckRoute(next);
    await ringIslandRoute(next);
    await steelRoute(next);
    let lastBeat = '';
    await legRoute({
      bot,
      checkpoint: async (beat) => {
        lastBeat = beat;
        await checkpoint(beat);
      },
    });
    require(lastBeat === 'ending card closed', 'reached and closed the ending card');
  }
  document.documentElement.dataset.railwayProof = 'done';
  if (coop) {
    await bot.wait(3000);
    logHashes();
  }
  require(!stopAt, `botTo ${botTo} was reached`);
  bot.finish(coop || botTo === 'crossing' ? 'crossing footed' : 'ending card closed');
}
