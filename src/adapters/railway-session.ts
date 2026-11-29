// The railway as a client sees it (docs/plans/replication.md, R1a and R1b): the server's state mirrored through
// replication into worlds the views read through `read` (docs/plans/ecs-migration-railway.md, M12). Actions go up with
// the actor's position and action time. Your own material actions are predicted (R1b): the same rule the server runs
// (railApply, through railPredict) applies to a clone of the confirmed world at once, the views read that predicted
// world, and the action's effect
// plays the moment you press. Each packet drops the actions it settled and replays the rest on the new mirror. When the
// server's answer (`ok`: what each of your accepted actions moved), or a replay on a newer mirror, gives you less than
// you were shown (a refusal, the last log taken by someone else), onCorrected names what went back and to whom, so the
// views can return it physically; when it gives more, the extra plays as another predicted effect. Only a whole, final
// chunk is read for that: a mirror being refilled, or the first chunks of a split send, is not a consistent state.
//
//   adapter.chop/mine/take/rackTake/drop/deposit/...   false when the rule would not accept it now ("not yet"): no
//                                                      request is sent and nothing is shown
//   onAccepted(fn)       effects: your predicted actions at once (predicted: true), everyone else's as the server
//                        confirms them (returned: how many of their pieces a correction already flies to them)
//   onCorrected(fn)      a predicted action gave back `lost` pieces (reason: refused, noop, contested, session)
//   onRefused(fn)        an action that is not predicted (nothing was shown for it, so there is nothing to correct) was
//                        refused by the server, or acknowledged without being accepted: its view stops waiting
//   onRemap(fn)          fn(request, id): your drop of that request landed in pile `id`, not the pile it was shown
//                        landing in (a temporary id, or a merge the server made a new pile)
import { SERVER_ID } from '../net/ids.ts';
import { railInt, RAILWAY_MAX_INT, RAILWAY_WINDOW } from '../sim/railway.ts';
import { account as accountRow } from '../sim/railway-rows.ts';
import type { World } from '../ecs/index.ts';
import { RULE_STEPS } from '../world/room-clock.ts';
import { createRailwayClock, RAIL_CLOCK_EVERY_MS, RAIL_CLOCK_TIMEOUT_MS } from '../world/railway-clock.ts';
import type { RailwayMirror } from '../world/railway-replicate.ts';
import type { ServerPacket } from '../world/replicate.ts';
import type { WorldRoom } from '../world/sync.ts';
import { createRailwayCommands, type CommandAccepted, type CommandRefusal } from './railway-commands.ts';
import type { RailwayAccepted, RailwayCorrection, RailwayRefusal } from './railway-effects.ts';
import { railwayActs, type RailwayIntent } from './railway-intents.ts';
import { createRailwayPrediction } from './railway-prediction.ts';
import { createRailwayRead, type RailwayMovement, type RailwayStatus } from './railway-read.ts';

const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
// Metres to whole centimetres; `|| 0` turns -0 (which railInt refuses) into 0.
const cm = (m: number) => Math.round(m * 100) || 0;

export type { CommandAccepted, CommandRefusal } from './railway-commands.ts';

export type ActorPose = () => { x: number; y: number; z: number } | null;
export function createRailwayAdapter({
  mirror: rail,
  movement,
  movementRev,
  trade,
  pid,
  pose = () => null,
  now = () => performance.now(),
}: {
  mirror: RailwayMirror;
  movement: () => RailwayMovement;
  trade?: () => import('../sim/railway-trade-layout.ts').TradePct;
  /** A number that changes whenever `movement()`'s values may have (the tune state's `rev`, bumped by every edit and
   * load), so a read checks it instead of reading the 18 tunables. Absent (tests, tools), they are read and compared. */
  movementRev?: () => number;
  pid: string;
  /** The local body's position in metres, sent with each action. */
  pose?: ActorPose;
  /** The client's monotonic clock in ms: action times, the server step estimate and the stall cue. */
  now?: () => number;
}) {
  const confirmed = () => rail.confirmed();
  const { commands, commandAccepted, commandRefused, refuseCommand, settleCommands } = createRailwayCommands(rail);
  const readyListeners = new Set<() => void>();
  let wasReady = false;
  const resets = new Set<(soft: boolean) => void>();
  let room: WorldRoom | null = null;
  let offRoom: (() => void)[] = [];
  let connected = false;
  let disposed = false;
  let synced = false;
  let epoch = 0;
  let next = 1;
  // storage: the room lost its storage; full: the server has no session for this player (the account cap). Both stop.
  let status = 'connecting' as RailwayStatus;
  let clock = 0;
  let probeAt = -Infinity;
  let resyncAt = -Infinity;
  const stopped = () => status === 'storage' || status === 'full';
  // The estimated server tick (the action tick). Between whole states it never goes backwards (a late stamp can
  // re-anchor the estimate a little lower). Connected, it follows the newest step heard plus the time since, capped
  // at LEAD_STEPS (two ticks) past that step, so an action predicted at it usually reaches the server at the same tick
  // or later, and at most two ticks early: a tick-gated rule (the wake's readiness) the prediction accepts, the server
  // accepts too, or refuses as it would any other late correction. With the link down it runs on the page clock,
  // uncapped; a room that paused meanwhile stood still, so when a whole state lands (`reseatTick`, from settle's
  // rebuild) it is re-seated on the mirror's capped estimate and can step back once, there and nowhere else.
  let shownTick = 0;
  const tick = () => {
    const step = rail.mirror.step(now(), frozen !== null && !connected);
    if (step >= 0) shownTick = Math.max(shownTick, Math.floor(step / RULE_STEPS));
    return shownTick;
  };
  const reseatTick = () => {
    shownTick = 0;
    tick();
  };
  // All replicated movers use one RTT-compensated room time. The conservative tick above remains for actions.
  const moverClock = createRailwayClock();
  let clockSent: number | null = null;
  let clockProbeAt = -Infinity;
  const tickNow = () => {
    const at = now();
    return Math.max(0, moverClock.now(at, rail.mirror.step(at, frozen !== null && !connected)) / RULE_STEPS);
  };
  function probeClock() {
    const at = now();
    if (!connected || !room || !epoch || stopped() || at - clockProbeAt < RAIL_CLOCK_EVERY_MS) return;
    if (clockSent !== null && at - clockSent < RAIL_CLOCK_TIMEOUT_MS) return;
    clockSent = Math.max(0, Math.round(at));
    clockProbeAt = at;
    room.send({ t: 'r:clock', at: clockSent });
  }

  const prediction = createRailwayPrediction({ pid, confirmed, view, tick, now, send: sendIntent, lose, finishSettle });
  const { predictor, effects, corrections, refusals, remaps } = prediction;

  /** What the views read: the mirror, with your pending actions applied. */
  // While a whole state comes again (a lost connection, a resync), what was last shown stays shown, its timed jobs still
  // advancing: no blink, no snap. The new state replaces it at its last chunk, and the views ease to it.
  let frozen: World | null = null;
  function view(): World {
    return frozen ?? (predictor.pending().length ? predictor.state() : confirmed());
  }
  function refill() {
    if (synced) frozen ??= view();
    rail.refill();
    synced = false;
  }

  const available = () =>
    !disposed &&
    connected &&
    synced &&
    epoch > 0 &&
    accountRow(confirmed(), pid)?.epoch === epoch &&
    !stopped() &&
    predictor.pending().length + commands.size < RAILWAY_WINDOW;

  function notifyReady() {
    const ready = available();
    if (ready) status = 'ready';
    const changed = ready && !wasReady;
    wasReady = ready;
    if (changed) for (const fn of readyListeners) fn();
  }

  // The session is gone (a refusal that is not about the action itself, a takeover, a reconnect): its unconfirmed
  // actions are the server's to settle, and a new epoch starts. When the server certainly never applied them (it said
  // so: from request `from` on), what they showed goes back; a lost socket instead rebuilds every view from the whole
  // state. Earlier actions keep what they showed: the server may have applied them, and the mirror shows if it did.
  function lose(from: number | null) {
    const back = prediction.sessionCorrections(from, synced);
    prediction.clearShown();
    wasReady = false;
    epoch = 0;
    predictor.session(0, 1);
    probeAt = -Infinity;
    if (!stopped()) status = connected ? 'starting' : 'connecting';
    prediction.correct(back);
  }
  function probe() {
    if (!connected || !room || epoch || stopped() || clock - probeAt < 500) return;
    probeAt = clock;
    room.send({ t: 'r:open' });
  }

  function settle(p: ServerPacket) {
    settleCommands(p);
    const rebuilt = !synced && rail.synced();
    if (rebuilt) synced = true;
    // This packet is read against the session it was sent for, even if a refusal below ends that session.
    const ep = epoch;
    // Only a whole mirror at the last chunk of a send is a consistent state to replay on: the first chunks of a split
    // send (a big catch-up after a hidden tab) or of a refill after a resync would show every pending action losing.
    const consistent = rail.synced() && !p.m;
    prediction.settle(p, ep, rebuilt, consistent);
  }

  function finishSettle(rebuilt: boolean) {
    if (rebuilt) {
      // The packet that completes a whole state already shows what its events did: views rebuild from it (softly,
      // after a refill: no snap), and playing its events or corrections would replay effects.
      const soft = frozen !== null;
      frozen = null;
      reseatTick();
      predictor.invalidate();
      for (const fn of resets) fn(soft);
    }
    notifyReady();
  }
  rail.mirror.onPacket((p) => {
    if (!disposed) settle(p);
  });
  // A mirror that differs from the server (a refused packet, a hash mismatch) is refilled whole, shown as it was until
  // then; the server keeps this client's ack, so its pending actions still settle. At most one request a second.
  rail.mirror.onDiverged((why) => {
    if (disposed || !room || clock - resyncAt < 1000) return;
    resyncAt = clock;
    console.warn(`[railway] mirror diverged (${why}): asking for the whole state`);
    refill();
    room.send({ t: 'r:resync' });
  });
  function hear(message: unknown, from: string) {
    if (disposed || from !== SERVER_ID || !object(message)) return;
    if (message.t === 'r:clock') {
      if (message.to === room?.selfId && clockSent !== null && message.at === clockSent && railInt(message.step)) {
        moverClock.hear(message.step, clockSent, now());
        clockSent = null;
      }
      return;
    }
    if (message.t === 's') {
      rail.mirror.apply(message, now());
      return;
    }
    // Room status, sent at once (the room clock is held while it starts or after its storage failed): the action it
    // names was not applied.
    if (message.t === 'r:state' && message.to === room?.selfId) {
      if (message.state === 'storage' || message.state === 'full') {
        status = message.state;
        for (const command of commands.values())
          refuseCommand(command, message.state === 'storage' ? 'storage' : 'unknown');
      }
      // The action it names and every later one were not applied; earlier ones are settled by the mirror.
      lose(railInt(message.request, RAILWAY_MAX_INT, 1) && message.epoch === epoch ? message.request : next);
      return;
    }
    // The room clock's stamps (w:c, every 200 ms) keep the step estimate fresh between packets.
    if (typeof message.t === 'string' && message.t.startsWith('w:') && Number.isSafeInteger(message.ht))
      rail.mirror.stamp((message.ht as number) * RULE_STEPS, now());
    if (
      message.t === 'r:session' &&
      message.to === room?.selfId &&
      railInt(message.epoch, RAILWAY_MAX_INT, 1) &&
      railInt(message.next, RAILWAY_MAX_INT, 1)
    ) {
      if (message.epoch < epoch) return;
      next = message.epoch === epoch ? Math.max(next, message.next) : message.next;
      if (message.epoch !== epoch) prediction.clearShown();
      epoch = message.epoch;
      for (const command of commands.values()) {
        if (command.epoch !== epoch) refuseCommand(command, 'unknown');
        else {
          next = Math.max(next, command.request + 1);
          room?.send({ t: 'r:edit', e: command.wire });
        }
      }
      predictor.session(epoch, next);
      if (!stopped()) status = 'starting';
      notifyReady();
    }
  }

  function submit(intent: RailwayIntent): boolean {
    const pressed = now();
    if (!available() || !room || next >= RAILWAY_MAX_INT) return false;
    return prediction.submit(intent, pressed);
  }

  function sendIntent(sent: RailwayIntent, epoch: number, request: number, ms: number) {
    next = request + 1;
    const body = pose();
    const at =
      body && Number.isFinite(body.x) && Number.isFinite(body.y) && Number.isFinite(body.z)
        ? ([cm(body.x), cm(body.y), cm(body.z)] as [number, number, number])
        : undefined;
    room!.send({ t: 'r:edit', e: { ...sent, epoch, request, ms, ...(at ? { at } : {}) } });
  }

  /** Queue a server command without prediction. Retain the exact identity and payload across a reconnect. */
  function act(op: string, fields: Record<string, unknown>): number | false {
    if (!available() || !room || next >= RAILWAY_MAX_INT || !op || op.startsWith('rail.')) return false;
    const body = pose();
    if (!body || !Number.isFinite(body.x) || !Number.isFinite(body.y) || !Number.isFinite(body.z)) return false;
    const request = next++;
    predictor.session(epoch, next);
    const wire = {
      ...fields,
      op,
      epoch,
      request,
      ms: Math.max(0, Math.round(now())),
      at: [cm(body.x), cm(body.y), cm(body.z)],
    };
    commands.set(request, { op, fields: { ...fields }, epoch, request, wire });
    room.send({ t: 'r:edit', e: wire });
    return request;
  }
  function onAccepted(fn: (event: RailwayAccepted) => void): () => boolean;
  function onAccepted(fn: (event: CommandAccepted) => void, kind: 'command'): () => boolean;
  function onAccepted(fn: ((event: RailwayAccepted) => void) | ((event: CommandAccepted) => void), kind?: 'command') {
    if (kind === 'command') {
      const listener = fn as (event: CommandAccepted) => void;
      commandAccepted.add(listener);
      return () => commandAccepted.delete(listener);
    }
    const listener = fn as (event: RailwayAccepted) => void;
    effects.add(listener);
    return () => effects.delete(listener);
  }
  function onRefused(fn: (event: RailwayRefusal) => void): () => boolean;
  function onRefused(fn: (event: CommandRefusal) => void, kind: 'command'): () => boolean;
  function onRefused(fn: ((event: RailwayRefusal) => void) | ((event: CommandRefusal) => void), kind?: 'command') {
    if (kind === 'command') {
      const listener = fn as (event: CommandRefusal) => void;
      commandRefused.add(listener);
      return () => commandRefused.delete(listener);
    }
    const listener = fn as (event: RailwayRefusal) => void;
    refusals.add(listener);
    return () => refusals.delete(listener);
  }

  // ---------------------------------------------------------------- reads
  const { read, nextFrame, latch } = createRailwayRead({
    view,
    tick,
    tickNow,
    available,
    pid,
    status: () => status,
    pending: () => predictor.pending(),
    stalled: (at) => predictor.stalled(at),
    now,
    movement,
    movementRev,
    trade,
    debug: () => ({
      connected,
      synced,
      step: rail.step(),
      get hash() {
        return rail.hash();
      },
      epoch,
      next,
      prediction: prediction.statsSnapshot(),
    }),
  });
  return {
    read,
    attach(nextRoom: WorldRoom) {
      if (disposed || room === nextRoom) return;
      for (const off of offRoom) off();
      // A new room (a new socket) sends the whole state again.
      if (room) refill();
      room = nextRoom;
      connected = true;
      lose(null);
      offRoom = [
        room.onMessage(hear),
        room.onConnection((live) => {
          connected = live;
          moverClock.reset();
          clockSent = null;
          clockProbeAt = -Infinity;
          if (!live) {
            // The server re-sends everything whole when the socket comes back: keep showing this until it has.
            refill();
            lose(null);
          } else lose(null);
        }),
      ];
      probe();
    },
    update(nowMs: number) {
      if (disposed) return;
      clock = nowMs;
      nextFrame();
      probe();
      probeClock();
      latch();
    },
    ...railwayActs(submit, view),
    act,
    /** The whole mirror and session can arrive in either order. No per-frame polling is required. */
    onReady(fn: () => void) {
      readyListeners.add(fn);
      if (available()) fn();
      return () => readyListeners.delete(fn);
    },
    onAccepted,
    onCorrected(fn: (c: RailwayCorrection) => void) {
      corrections.add(fn);
      return () => corrections.delete(fn);
    },
    onRefused,
    onRemap(fn: (request: number, id: number) => void) {
      remaps.add(fn);
      return () => remaps.delete(fn);
    },
    /** fn(soft): the whole state arrived; soft after a refill (views ease to it rather than rebuild and snap). */
    onReset(fn: (soft: boolean) => void) {
      resets.add(fn);
      return () => resets.delete(fn);
    },
    dispose() {
      disposed = true;
      for (const off of offRoom) off();
      offRoom = [];
      prediction.clearShown();
      predictor.session(0, 1);
      for (const command of commands.values()) refuseCommand(command, 'unknown');
      commandAccepted.clear();
      commandRefused.clear();
      effects.clear();
      corrections.clear();
      remaps.clear();
      resets.clear();
      readyListeners.clear();
      room = null;
    },
  };
}
export type RailwayAdapter = ReturnType<typeof createRailwayAdapter>;
