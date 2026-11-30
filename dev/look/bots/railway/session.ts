import { makeBot } from '../../bot.ts';
import * as R from '../../rail-read.ts';
import { inspectRailway, type RailwayViewInspection } from '../../../../src/entities/railway/state.ts';
import { me, cam } from '../../../../src/player/player.ts';
import { input } from '../../../../src/player/input.ts';
import { releaseJump } from '../../../../src/entities/player/state.ts';
import { carry } from '../../../../src/physics/platforms.ts';
import { playMark } from '../../../../src/proto/mark.ts';
import { fallArrival } from '../../../../src/fall/arrival.ts';
import { onRemotePresence } from '../../../../src/netplay/net.ts';
import { RAIL_STOPS } from '../../segments.ts';
import { waitingBoxes } from './navigation.ts';

/** `?botTo=<stop>` ends the route after that beat: a segment, not a failure. */
export class RouteStop extends Error {}

export function createRailwayRoute(solo: boolean) {
  const query = new URLSearchParams(location.search);
  const player = query.get('player');
  const coop = !solo && (player === '1' || player === '2');
  const second = coop && player === '2';
  // &botOrder=legacy keeps the later pack take and cart ride to Q4; both routes use the approved fly-first order.
  // The default plays in a player's order (Home flow finding 4):
  // the pack at the forge, the glider on the first climb, and the sea switch at its gate after Q4.
  const legacy = query.get('botOrder') === 'legacy';
  const botTo = query.get('botTo');
  if (botTo !== null && !(botTo in RAIL_STOPS)) throw new Error(`Unknown botTo ${botTo}`);
  // `pier` is the whole route: its closing totals still run.
  const stopAt = botTo && botTo !== 'crossing' ? RAIL_STOPS[botTo as keyof typeof RAIL_STOPS] : null;
  const hookSeen = new Set<string>();
  let remoteCableSeen = false;
  const peers = new Map<
    string,
    { pid: string | null; x: number; y: number; z: number; seenAt: number; beamHelp: string | null }
  >();
  const offPresence = coop
    ? onRemotePresence((remote, presence) => {
        if (
          second &&
          typeof presence.railwayHook === 'string' &&
          ['p2', 't0', 't1', 't2', 't3', 't4', 't5', 'summit'].includes(presence.railwayHook)
        )
          hookSeen.add(presence.railwayHook);
        if (remote.entered && Array.isArray(presence.p))
          peers.set(remote.peer, {
            pid: remote.pid ?? null,
            x: presence.p[0] as number,
            y: presence.p[1] as number,
            z: presence.p[2] as number,
            seenAt: performance.now(),
            beamHelp: typeof presence.railwayBeamHelp === 'string' ? presence.railwayBeamHelp : null,
          });
        else peers.delete(remote.peer);
      })
    : () => {};
  const bot = makeBot({
    recover: () => {
      throw new Error('Production route needed recovery; no relocation is permitted');
    },
    avoid: waitingBoxes,
  });
  const read = (): RailwayViewInspection => {
    const state = inspectRailway();
    if (!state) throw new Error('Production railway view is unavailable');
    return state;
  };
  const require = (ok: unknown, beat: string) => {
    bot.check(beat, ok);
    if (!ok) throw new Error(beat);
  };
  const until = async (fn: () => unknown, beat: string, ms = 300000) => require(await bot.until(fn, ms, beat), beat);
  // Laying runs on the server's real-time ticks while the page's clock races ahead, so a loaded machine needs longer here.
  const LAYING_MS = 600000;
  // The depot cart runs on the server's clock (a round trip of 70-101 s of it), which a loaded machine runs well behind
  // the warped page clock: as with laying, its waits get twice the default.
  const CART_MS = 600000;
  // Co-op witness: mirrored railway hashes by server step, compared offline between the two peers' logs.
  const tickHashes = new Map<number, number>();
  const sampler = coop
    ? setInterval(() => {
        const state = inspectRailway();
        if (second && state && state.hookShot.remoteCables >= 1) remoteCableSeen = true;
        // A segment run (botTo) may end before the forge: witness its whole route.
        if (state?.ready && (stopAt || R.forge(R.rw()).used > 0) && state.step >= 0)
          tickHashes.set(state.step, state.hash);
      }, 50)
    : 0;
  // A station box (Q2-Q6) opens when you walk into it, and the route passes some. Its card holds you until you put it
  // away, as a player would: wait the card's readable time, then press E. The route's own cards keep dismiss().
  // Through line two the friend idles while the leader finds things, and gets each find's card once free (cutscenes
  // for everyone, step 1): from `friendCards` on, each friend's card handed over after the ones already put away is
  // put away the same way (and nothing else), so the next one can come up.
  let boxCardAt = 0,
    friendCards = -1;
  const sweptFriendCards: string[] = [];
  const sweptOtherCards: string[] = [];
  const cardReady = () => !!document.querySelector('.place-got:not([hidden]) .place-got-hint:not(:empty)');
  setInterval(() => {
    const reward = inspectRailway()?.reward;
    const cards = reward?.arrival.cards ?? [];
    const friendKey = friendCards >= 0 && cards.length > friendCards ? cards.at(-1) : undefined;
    const what = reward?.stationBoxes.showing
      ? `${reward.stationBoxes.showing} from a station box`
      : friendKey && `friend's ${friendKey} card`;
    if (!what || !reward?.showing) return void (boxCardAt = 0);
    boxCardAt ||= performance.now();
    if (performance.now() - boxCardAt < 1600 || !cardReady()) return;
    boxCardAt = 0;
    if (!reward.stationBoxes.showing && friendKey) {
      friendCards = cards.length;
      // The same sweeper also handles the separately awarded Yoke and Steam cards.
      const swept = friendKey === 'yoke' || friendKey === 'boiler' ? sweptOtherCards : sweptFriendCards;
      swept.push(friendKey);
    }
    bot.note(`put away the ${what}`);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
  }, 100);
  const logHashes = () =>
    console.log(`RAILWAY TICKHASH ${JSON.stringify({ player: player ?? 'solo', hashes: [...tickHashes] })}`);
  // The friend's cards friendCard() put away: each must still have come up exactly once at every later beat.
  const friendOnce: string[] = [];
  const mark = (name: string) => {
    const cards = read().reward.arrival.cards;
    for (const key of sweptFriendCards)
      require(['pack', 'axe', 'hook', 'glide'].includes(key), `expected friend's card at ${name}: ${key}`);
    for (const swept of [sweptFriendCards, sweptOtherCards])
      require(new Set(swept).size === swept.length, `no duplicate swept cards at ${name}: ${swept.join(', ')}`);
    for (const key of friendOnce)
      require(cards.filter((k) => k === key).length === 1, `still one ${key} card for the friend at ${name}`);
    const state = read();
    // The facts are rows and queries on one world, taken once for the line.
    const w = R.rw();
    const active = R.railActiveStation(w);
    const stations = R.railJobs(w).map(({ job, run }) => ({ ...job, ...run }));
    const now = stations[active]!;
    const me1 = R.railBack();
    const counts = R.railCounts(w);
    document.documentElement.dataset.railwayBeat = name;
    playMark(name, { tick: state.tick, stock: now.stock, carry: me1.carry, completion: counts.completion });
    bot.note(name);
    console.log(
      `RAILWAY CHECKPOINT ${JSON.stringify({
        beat: name,
        player: player ?? 'solo',
        pid: state.pid,
        tick: state.tick,
        hash: state.hash,
        phase: R.railPhase(w),
        ready: state.ready,
        activeStation: active,
        stations,
        carry: me1.carry,
        stoneCarry: me1.stone,
        completion: counts.completion,
        stock: now.stock,
        allocation: now.allocation,
        used: now.used,
        delivered: now.delivered,
        pending: state.pending,
        accounts: R.accounts(w),
        counts,
        panelCount: R.railPanelCount(w),
        panelStock: R.railPanelStock(w),
        axe: R.rail(w).axe,
        jump: R.rail(w).jump,
        pack: R.rail(w).pack,
        forgeLogs: R.forge(w).used,
        beam: R.beam(w),
        rocks: R.rocks(w),
        head: state.head,
        targetHead: state.targetHead,
        machine: state.machine,
        station: state.station,
        position: me.body?.position,
        swimming: me.swimming,
        grounded: me.coyote > 0,
        aboard: carry.on?.id ?? null,
        reward: state.reward,
        pathOpen: state.pathOpen,
        hookShot: state.hookShot,
        beamHelpPeers: [...peers.values()].filter((p) => p.beamHelp && performance.now() - p.seenAt < 1500),
        workedSources: state.trees
          .filter((tree) => tree.work > 0)
          .map(({ id, remaining, work, growth }) => ({ id, remaining, work, growth })),
      })}`,
    );
    if (name === stopAt) throw new RouteStop(name);
  };
  // A targeted still replays real inputs to this beat. Pose checkpoints cannot restore shared progress.
  const checkpoint = async (name: string) => {
    mark(name);
    if (query.get('railStop') !== name) return;
    input.keys.clear();
    releaseJump();
    (window as Window & { __railStop?: string }).__railStop = name;
    // railResume=<s>: hold the beat that long, then play on (a real-time clip that starts at the beat).
    const resume = Number(query.get('railResume'));
    if (resume > 0) return void (await bot.wait(resume * 1000));
    await new Promise<void>(() => {});
  };
  const dismiss = async (name: string) => {
    await until(() => read().reward.showing, `${name} appears`);
    // &cardMs= holds a card up longer, for a capture of it.
    await bot.wait(Number(query.get('cardMs')) || 1600);
    await until(cardReady, `${name} offers the dismiss prompt`);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true }));
    await until(() => !read().reward.showing, `${name} dismissed with Interact`);
  };
  // Cutscenes for everyone (step 1): a friend online for a find gets their own "You got" card once free (on the
  // ground, not seated or gliding), not a flourish; put it away as dismiss() does.
  const friendCard = async (key: string, name: string) => {
    await until(() => read().reward.arrival.cards.includes(key), `friend's ${name} card owed and shown`, 30000);
    await dismiss(`friend's ${name} card`);
    require(read().reward.arrival.cards.filter((k) => k === key).length === 1, `one ${name} card for the friend`);
    friendOnce.push(key);
  };
  const settled = async () => {
    // Peer bumps need a landing wait. A sleeping solo body can have an expired coyote timer while supported.
    if (!coop) return;
    await until(
      () => !!me.body && !fallArrival.active && me.coyote > 0 && !me.swimming && Math.abs(me.body.velocity.y) < 0.5,
      'landed dry and settled before route planning',
      10000,
    );
  };
  const walk = async (x: number, z: number, radius = 1.8) => {
    await settled();
    require(await bot.walk(x, z, radius), `walked to ${x.toFixed(1)}, ${z.toFixed(1)} without recovery`);
  };
  const face = (x: number, z: number) => {
    const p = me.body!.position;
    cam.yaw = me.yaw = Math.atan2(-(x - p.x), -(z - p.z));
  };
  return {
    query,
    coop,
    second,
    legacy,
    botTo,
    stopAt,
    peers,
    hookSeen,
    bot,
    read,
    require,
    until,
    LAYING_MS,
    CART_MS,
    logHashes,
    friendOnce,
    mark,
    checkpoint,
    dismiss,
    friendCard,
    settled,
    walk,
    face,
    offPresence,
    sampler,
    sawRemoteCable: () => remoteCableSeen,
    startFriendCards: (count: number) => {
      friendCards = count;
    },
  };
}

export type RailwayRoute = ReturnType<typeof createRailwayRoute>;
