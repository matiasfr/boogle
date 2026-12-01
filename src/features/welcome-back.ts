// Welcome back: a returning player (src/player/arrival.ts) lands straight in the world and gets a small card at the top
// for a few seconds, "Welcome back, <name>", plus what changed in this room since their last visit when that is known:
// friends who were here and railway sections laid. It reads the roster and railway rows through their read facades
// against what this browser remembered about the room last time. Never blocks: no clicks, no input.
// More welcome-back lines (persistent progress, a mailbox) are `addWelcomeItem` calls. Local. Serves DESIGN.md 8
// (Designed for drop-in) and 9 (Leave something for the next visitor: you hear what the others did).
import { rules, railwayMirror } from '../world/game-world.ts';
import './welcome-back.css';
import { publishWelcomeRows, setWelcomeDestination, setWelcomePickRefresh } from '../player/welcome-board.ts';
import { workSite, worksThanks } from '../sim/railway-queries-gift.ts';
import { roomWorks } from '../sim/railway-queries-room.ts';
import { defineKind, despawn, spawn, type GameEntity } from '../entity/entity.ts';
import { me } from '../player/player.ts';
import { identity } from '../player/identity.ts';
import { getRoomId, remotes } from '../netplay/net.ts';
import { INTERP_MS } from '../constants.ts';
import { HALL } from '../place/home-station.ts';
import { toWorld } from '../place/layout.ts';
import { friendDestination, nearbyHalt } from '../place/friend-arrival.ts';
import { RAIL_LINES } from '../sim/railway-lines.ts';
import { createReturnHalts } from '../entities/railway/return-halts.ts';
import { worldStatus } from '../world/sync.ts';
import { productionRailway } from '../proto/flags.ts';
import { railwayWorldRead } from '../entities/railway/state.ts';
import {
  railwayKnown,
  railwaySnapshot,
  railwayDiff,
  stretchesLaid,
  stretchesSince,
} from '../player/welcome-railway.ts';
import { showCard, addWelcomeItem, rememberVisit, roomMemory, welcomeLines, nameList } from '../player/arrival.ts';

const WAIT_MS = 4000; // the longest the card waits for the room's state before it says just hello
const COVER_WAIT_MS = 60000; // backstop for a mount that never removes its splash
const SHOW_MS = 3500; // on screen, plus LINE_MS for each change it lists
const LINE_MS = 800;
const SAVE_MS = 5000; // how often this visit is remembered while you play

// ---------------------------------------------------------------- what a returning player hears about
const railway = () => railwayKnown(railwayWorldRead());
const otherPlayers = () => rules.roster.roster.pids.filter((pid) => pid !== identity.pid);
const playerNames = (pids: readonly string[]) =>
  pids.map((pid) => rules.roster.nameOf(rules.roster.indexOf(pid)) || 'Someone');
function newFriends(previous: unknown) {
  return previous && typeof previous === 'object'
    ? playerNames(otherPlayers().filter((pid) => !Object.hasOwn(previous, pid)))
    : [];
}
function friendGreeting(previous: unknown) {
  const names = newFriends(previous);
  return names.length ? `${nameList(names)} ${names.length === 1 ? 'was' : 'were'} here` : null;
}
addWelcomeItem({
  key: 'friends',
  save: () =>
    railwayMirror && !railwayMirror.synced()
      ? undefined
      : Object.fromEntries(rules.roster.roster.pids.map((pid) => [pid, 0])),
  since: friendGreeting,
});

type Railway = NonNullable<ReturnType<typeof railway>>;
function arrivalSummary(w: Railway) {
  const snapshot = railwaySnapshot(w);
  const rich = then?.items.railway;
  const laid = then?.items.laid;
  // A cached client can advance its numeric count between visits by newer clients.
  const baseline =
    rich && typeof rich === 'object' && typeof laid === 'number' ? { ...rich, lines: laid } : (rich ?? laid);
  const diff = railwayDiff(snapshot, baseline);
  const newcomers = newFriends(then?.items.friends);
  const away = !!(diff.sections || diff.places.length || diff.built.length || newcomers.length);
  const current = roomWorks(w);
  const stop = workSite.findIndex((site) => site === current.site);
  const helpers =
    stop > 0 || current.ops.includes('rail.legStock')
      ? playerNames(worksThanks(w, Math.max(0, stop)).filter((pid) => rules.roster.indexOf(pid) >= 0))
      : [];
  const places = away ? diff.places : snapshot.places;
  const sections = away ? diff.sections : snapshot.lines + snapshot.legs.reduce((n, v) => n + v, 0);
  const built = away ? diff.built : Object.values(snapshot.plots);
  // [placeholder: While you were away] [placeholder: Room log] [placeholder: Connected]
  // [placeholder: Built] [placeholder: New friends] [placeholder: Helping now]
  const row = (label: string, values: string[]) => label + ' \u00b7 ' + (values.join(', ') || '\u2014');
  const rows = [
    away ? 'While you were away' : 'Room log',
    row('Connected', [String(sections), ...places.slice(-1)]),
    row('Built', built.slice(-2)),
    row('New friends', (away ? newcomers : playerNames(otherPlayers())).slice(0, 6)),
    row('Helping now', helpers.slice(0, 6)),
  ];
  publishWelcomeRows(rows);
  const lines = [];
  if (diff.places.length) lines.push(row('Connected', diff.places.slice(-1)));
  if (diff.built.length) lines.push(row('Built', diff.built.slice(-2)));
  return { lines, diff, rows };
}
let arrival: ReturnType<typeof arrivalSummary> | undefined;
const onArrival = (w: Railway) => (arrival ??= arrivalSummary(w));

addWelcomeItem({
  key: 'laid',
  save: () => {
    const w = railway();
    if (!w) return undefined;
    onArrival(w);
    return stretchesLaid(w);
  },
  since: (previous) => {
    const w = railway();
    if (!w) return null;
    const n = then?.items.railway ? onArrival(w).diff.sections : stretchesSince(previous, stretchesLaid(w));
    if (!n) return null;
    return n === 1 ? 'A new stretch of track was laid' : `${n} new stretches of track were laid`;
  },
});
addWelcomeItem({
  key: 'railway',
  absent: null,
  save: () => {
    const w = railway();
    return w ? railwaySnapshot(w) : undefined;
  },
  since: () => {
    const w = railway();
    return w ? onArrival(w).lines : null;
  },
});

// ---------------------------------------------------------------- the card
const room = getRoomId();
const then = roomMemory(room); // before this visit remembers anything
let shown = !!showCard(); // a first visit gets the card instead
let savedAt = -1e9;
let liveAt = -Infinity;
let lastLive = '';
const home = { x: toWorld(HALL.x), z: HALL.z };

function refreshLiveRow(now: number) {
  if (!arrival) return;
  const friends = [...remotes.values()].flatMap((r) => {
    const pose = r.entered && r.pid !== identity.pid && r.snaps.sample(now - INTERP_MS)?.b.p;
    return pose ? [{ x: pose[0]!, z: pose[2]!, name: r.name, pid: r.pid }] : [];
  });
  let live = '';
  setWelcomeDestination(null);
  if (railwayMirror?.synced()) {
    const confirmed = railwayMirror.confirmed() as unknown as Railway;
    const halts = createReturnHalts(() => confirmed);
    const { standing, works } = halts.friends();
    const pick = friendDestination(friends, standing, home, works);
    const solo = ![...remotes.values()].some((r) => r.entered && r.pid !== identity.pid);
    const candidate =
      pick ?? (solo ? { friend: { pid: null, name: 'works' }, platforms: nearbyHalt(works, standing) } : null);
    const target = candidate?.platforms[0];
    if (candidate && target?.line !== undefined && target.stop !== undefined)
      setWelcomeDestination({
        pid: candidate.friend.pid ?? null,
        name: candidate.friend.name,
        line: target.line,
        stop: target.stop,
      });
    const halt = pick?.platforms[0];
    if (halt && halt.line !== undefined && halt.stop !== undefined) {
      const names = friends
        .filter(
          (f) => f === pick.friend || friendDestination([f], standing, home, works)?.platforms[0]?.halt === halt.halt,
        )
        .map((f) => f.name);
      const who =
        names
          .slice(0, 3)
          .map((n) => (n.length > 12 ? n.slice(0, 11) + '…' : n))
          .join(', ') + (names.length > 3 ? ' +' + (names.length - 3) : '');
      // [placeholder: Out on the line · <Friend> at <Halt>]
      live = 'Out on the line · ' + who + ' at ' + RAIL_LINES[halt.line]!.halts[halt.stop]!.name;
    }
  }
  if (live === lastLive) return;
  lastLive = live;
  publishWelcomeRows(live ? [...arrival.rows.slice(0, -1), live] : arrival.rows);
}

setWelcomePickRefresh(() => refreshLiveRow(performance.now()));

function show(lines: string[]) {
  const card = document.createElement('div');
  card.className = 'welcome-back';
  card.setAttribute('role', 'status');
  const h = document.createElement('p');
  h.className = 'welcome-back-hi';
  h.textContent = `Welcome back, ${me.name}`;
  card.append(h);
  for (const line of lines) {
    const p = document.createElement('p');
    p.className = 'welcome-back-line';
    p.textContent = line;
    card.append(p);
  }
  (document.querySelector('.hud') ?? document.body).append(card);
  requestAnimationFrame(() => card.classList.add('shown'));
  setTimeout(
    () => {
      card.classList.remove('shown');
      setTimeout(() => card.remove(), 400);
    },
    SHOW_MS + lines.length * LINE_MS,
  );
}

// The room's state is here: joined (a tab starts 'local', with an empty world that reads as ready) and loaded, and in
// the railway room the railway's whole state too.
const known = () => {
  const w = worldStatus();
  return w.mode !== 'local' && w.ready && (!productionRailway || !!railway());
};

// The wait for the room: done once the card is up. A first visit has none to wait for.
defineKind('welcome-back', { lateUpdate: 44 });
if (!shown) {
  let enteredAt = 0;
  const splash = globalThis.document?.querySelector('.splash');
  const waiting: GameEntity = spawn({
    kind: 'welcome-back',
    lateUpdate({ now }) {
      if (!me.entered) return;
      if (!enteredAt) enteredAt = now;
      if (splash?.isConnected && now - enteredAt < COVER_WAIT_MS) return; // wait through the fade
      const ready = known();
      if (ready || now - enteredAt > WAIT_MS) {
        shown = true;
        const friends = ready ? null : friendGreeting(then?.items.friends);
        show(ready ? welcomeLines(then) : friends ? [friends] : []);
        despawn(waiting);
      }
    },
  });
}

// Remember the room only once it is known (and after the welcome read the old memory).
defineKind('room-memory', { lateUpdate: 44 });
spawn({
  kind: 'room-memory',
  lateUpdate({ now }) {
    if (!me.entered) return;
    if (shown && now - savedAt > SAVE_MS && known()) {
      savedAt = now;
      rememberVisit(room);
    }
    if (now - liveAt >= 1000) {
      liveAt = now;
      refreshLiveRow(performance.now());
    }
  },
});
addEventListener('pagehide', () => me.entered && known() && rememberVisit(room));
