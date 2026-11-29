// Local railway prediction and the effects reconciled against server receipts.
import type { World } from '../ecs/index.ts';
import { playMark } from '../proto/mark.ts';
import { cloneWorld } from '../sim/railway-queries.ts';
import { account as accountRow, beam as beamRow, boiler as boilerRow } from '../sim/railway-rows.ts';
import { isTradeRefusal, RAILWAY_WINDOW, type RailAction } from '../sim/railway.ts';
import {
  RAIL_CADENCE_SLACK_MS,
  RAIL_PREDICTED,
  railCadence,
  railParseTempPile,
  railPredict,
  type RailEffect,
  type RailPrediction,
} from '../world/railway-predict.ts';
import { createPredictor } from '../world/replicate-client.ts';
import type { ServerPacket } from '../world/replicate.ts';
import { RULE_STEPS } from '../world/room-clock.ts';
import {
  accepted,
  effectOf,
  holds,
  sameTarget,
  type RailwayAccepted,
  type RailwayCorrection,
  type RailwayRefusal,
} from './railway-effects.ts';
import { implied, intentOf, NOT_MATERIAL, NOT_WHILE_HAULING, TAKES, type RailwayIntent } from './railway-intents.ts';
import { createRailwayProgressMarks, railwayActionMarks } from './railway-marks.ts';

/** Corrections kept for measurement. */
const LOG_MAX = 256;

type Act = { intent: RailwayIntent; tick: number; predict: boolean };
type Shown = { event: RailwayAccepted; n: number };

export function createRailwayPrediction({
  pid,
  confirmed,
  view,
  tick,
  now,
  send,
  lose,
  finishSettle,
}: {
  pid: string;
  confirmed: () => World;
  view: () => World;
  tick: () => number;
  now: () => number;
  send: (intent: RailwayIntent, epoch: number, request: number, ms: number) => void;
  lose: (from: number) => void;
  finishSettle: (rebuilt: boolean) => void;
}) {
  const progressMarks = createRailwayProgressMarks();
  const effects = new Set<(event: RailwayAccepted) => void>();
  const corrections = new Set<(c: RailwayCorrection) => void>();
  const refusals = new Set<(r: RailwayRefusal) => void>();
  const remaps = new Set<(request: number, id: number) => void>();
  const results = new Map<number, RailPrediction>(); // request -> its result in the last rebuild
  const shown = new Map<number, Shown>(); // request -> the effect shown for it, while unsettled
  const cadenceAt = new Map<string, number>(); // cadence kind -> the action clock (ms) of the last one sent
  const stats = {
    predicted: 0,
    confirmed: 0,
    corrected: 0,
    lost: 0,
    contested: 0,
    notYet: 0,
    unpredicted: 0,
    /** ms from a press to its predicted effect having played (the input-to-response cost in the adapter). */
    responseMs: [] as number[],
    log: [] as { request: number; op: string; lost: number; reason: string; winner?: string }[],
  };
  // The predicted state is a copy-on-write clone of the confirmed world: only the tables a prediction writes are copied.
  const predictor = createPredictor<World, Act>({
    confirmed,
    clone: (x) => {
      results.clear();
      return cloneWorld(x);
    },
    apply: (x, a, [e, r]) => {
      if (a.predict) results.set(r, railPredict(x, pid, { ...a.intent, epoch: e, request: r } as RailAction, a.tick));
    },
    window: RAILWAY_WINDOW,
  });

  function correct(list: RailwayCorrection[]) {
    for (const c of list) {
      stats.corrected++;
      stats.lost += c.lost;
      if (c.reason === 'contested') stats.contested++;
      stats.log.push({
        request: c.event.request,
        op: c.event.op,
        lost: c.lost,
        reason: c.reason,
        ...(c.winner ? { winner: c.winner } : {}),
      });
      if (stats.log.length > LOG_MAX) stats.log.shift();
      for (const fn of corrections) fn(c);
    }
  }

  function settle(p: ServerPacket, ep: number, rebuilt: boolean, consistent: boolean) {
    // A drop of yours that landed in another pile than it was shown in (a temporary id, or a merge the server made a
    // new pile): its pieces still in flight follow it, before anything draws them.
    if (!rebuilt)
      for (const [temp, id] of p.ids ?? []) {
        const t = railParseTempPile(temp);
        const shownIn = t && t[0] === ep ? shown.get(t[1])?.event.pile : undefined;
        if (t && typeof id === 'number' && shownIn !== undefined && shownIn !== id)
          for (const fn of remaps) fn(t[1], id);
      }
    const tick = Math.floor(p.tk / RULE_STEPS);
    // Read only accepted packets, before confirm removes the pending intents. Never use the predicted view here.
    const pending = new Map(predictor.pending().map((q) => [q.id[1], q.action]));
    for (const [e, r, n] of p.ok ?? []) {
      const intent = e === ep ? pending.get(r)?.intent : undefined;
      if (intent) for (const [name, data] of railwayActionMarks(intent, n, true)) playMark(name, data);
    }
    for (const [e, r, reason] of p.rej ?? []) {
      const intent = e === ep ? pending.get(r)?.intent : undefined;
      if (intent) playMark('railway refused', { op: intent.op, reason, authority: 'server' });
    }
    if (consistent) for (const [name, data] of progressMarks(confirmed(), rebuilt)) playMark(name, data);
    const events: RailwayAccepted[] = [];
    for (const raw of p.ev ?? []) {
      const full = implied(raw);
      const intent = intentOf(full);
      if (!intent || !accepted(full)) continue;
      // Predicted local actions arrive in ok, other actions arrive as events.
      if (full.pid !== pid || !p.ok?.some(([e, r]) => e === ep && r === full.request))
        for (const [name, data] of railwayActionMarks(intent, full.accepted as number, full.pid === pid))
          playMark(name, data);
      events.push({
        ...intent,
        pid: full.pid as string,
        request: full.request as number,
        accepted: full.accepted as number,
        status: 'accepted' as const,
        tick,
        ...effectOf(full),
      });
    }
    // The server sends you no event for an action you predicted; any event of yours is one you did not predict.
    const mine = (e: RailwayAccepted) => e.pid === pid;
    // What each of your accepted actions moved, as the server recorded it.
    const moved = new Map<number, number>();
    for (const [e, r, n] of p.ok ?? []) if (e === ep) moved.set(r, n);
    // What this packet settled: refusals by reason, then everything up to the ack.
    const settled = new Map<number, RailwayRefusal['reason']>();
    let sessionLost: number | null = null; // the first request a session or order refusal named
    for (const [e, r, reason] of p.rej ?? []) {
      if (e !== ep) continue;
      settled.set(r, isTradeRefusal(reason) ? reason : 'refused');
      predictor.reject([e, r]);
      if (reason === 'order' || reason === 'session') sessionLost = Math.min(sessionLost ?? r, r);
    }
    if (p.ack && p.ack[0] === ep)
      for (const q of predictor.pending())
        if (q.id[1] <= p.ack[1] && !settled.has(q.id[1])) settled.set(q.id[1], 'noop');
    if (p.ack) predictor.confirm(p.ack);
    predictor.invalidate();
    const back: RailwayCorrection[] = [];
    const more: RailwayAccepted[] = [];
    // A shared flag someone else set (the machine woken, the lever pulled) stands: no return, and their event replays
    // nothing over the animation you already started.
    const standing = new Set<string>();
    const differ = (was: Shown, kept: number, reason: RailwayCorrection['reason'], effect?: RailEffect | null) => {
      if (kept > was.n) more.push(Object.freeze({ ...was.event, ...(effect ?? {}), accepted: kept - was.n }));
      else if (kept < was.n && holds(confirmed(), was.event.op, was.event)) standing.add(was.event.op);
      else if (kept < was.n) back.push({ event: was.event, kept, lost: was.n - kept, reason });
    };
    // Unpredicted actions this packet settled with nothing to show for them. Delivered after the `rebuilt` return
    // below, as corrections are: a refill keeps the ack but drops the queued events, so an accepted action would
    // read here as a no-op, and the views settle from the whole state instead.
    const refused: RailwayRefusal[] = [];
    for (const [r, reason] of settled) {
      const was = shown.get(r);
      if (!was) {
        // Not predicted, so never shown: the server's accept arrives as an event of yours in this packet. Without
        // one, the request is settled and nothing came of it.
        const action = pending.get(r);
        if (action && !action.predict && !events.some((e) => e.pid === pid && e.request === r))
          refused.push({ intent: action.intent, request: r, reason });
        continue;
      }
      shown.delete(r);
      const kept = reason === 'noop' ? (moved.get(r) ?? 0) : 0;
      if (kept === was.n) stats.confirmed++;
      differ(was, kept, kept > 0 ? 'contested' : reason === 'noop' ? 'noop' : 'refused');
    }
    if (sessionLost !== null) lose(sessionLost);
    // Replay what is still pending on the new mirror: an action that now moves less (someone took part of the pile
    // first) gives the difference back now rather than at its ack; one that now moves more plays the extra.
    if (consistent && shown.size && predictor.pending().length) {
      predictor.state();
      for (const [r, was] of shown) {
        const now = results.get(r);
        const n = now?.n ?? 0;
        if (n === was.n) continue;
        differ(was, n, 'contested', now?.effect);
        was.n = n;
      }
    }
    finishSettle(rebuilt);
    if (rebuilt) return;
    // A piece you were shown but did not get flies to whoever did get it, when their action is in this packet.
    const returned = new Map<RailwayAccepted, number>();
    const matched = back.map((c) => {
      if (!TAKES.has(c.event.op)) return c;
      const winner = events.find((e) => !mine(e) && sameTarget(c.event, e) && (returned.get(e) ?? 0) < e.accepted);
      if (!winner) return c;
      returned.set(winner, Math.min(winner.accepted, (returned.get(winner) ?? 0) + c.lost));
      return { ...c, winner: winner.pid };
    });
    correct(matched);
    for (const r of refused) for (const fn of refusals) fn(r);
    for (const e of more) for (const fn of effects) fn(e);
    for (const e of events) {
      if (!mine(e) && standing.has(e.op)) continue;
      if (mine(e)) stats.unpredicted++;
      const event: RailwayAccepted = Object.freeze(returned.has(e) ? { ...e, returned: returned.get(e)! } : e);
      for (const fn of effects) fn(event);
    }
  }

  function submit(intent: RailwayIntent, pressed: number): boolean {
    const v = view();
    const account = accountRow(v, pid);
    const beam = beamRow(v);
    if (beam.state === 'held' && beam.holder === pid && !NOT_MATERIAL.has(intent.op)) return false;
    const boiler = boilerRow(v);
    if (
      boiler.state === 'held' &&
      boiler.holder === pid &&
      (!NOT_MATERIAL.has(intent.op) || NOT_WHILE_HAULING.has(intent.op))
    )
      return false;
    // A footing fills your back: only setting it or putting it down moves anything.
    const foot = account?.foot ?? 0;
    if (
      foot &&
      !NOT_MATERIAL.has(intent.op) &&
      intent.op !== 'rail.footSet' &&
      !(intent.op === 'rail.drop' && intent.kind === 3)
    )
      return false;
    if (
      (intent.op === 'rail.beamTake' || intent.op === 'rail.boilerTake') &&
      ((account ? account.carry + account.stone + account.rails : 0) || foot || predictor.pending().length)
    )
      return false;
    const t = tick();
    const predict = RAIL_PREDICTED.has(intent.op);
    const sent: RailwayIntent = intent.op === 'rail.wake' ? { ...intent, tk: t } : intent;
    const ms = Math.max(0, Math.round(pressed));
    // The server's swing/unload cadence on this client's own clock, predicted exactly: too soon is "not yet".
    const cadence = railCadence(intent.op);
    if (predict && ms - (cadenceAt.get(cadence.kind) ?? -Infinity) < cadence.ms - RAIL_CADENCE_SLACK_MS) {
      stats.notYet++;
      return false;
    }
    const id = predictor.act({ intent: sent, tick: t, predict }, pressed);
    if (!id) return false;
    const [e, request] = id;
    // The rule decides on the predicted state: what it would not accept now is not sent ("not yet").
    const r = predict ? (predictor.state(), results.get(request)) : undefined;
    if (predict && !(r && r.n > 0)) {
      predictor.withdraw(id);
      stats.notYet++;
      playMark('railway refused', { op: intent.op, reason: 'not yet', authority: 'local' });
      return false;
    }
    cadenceAt.set(cadence.kind, ms);
    send(sent, e, request, ms);
    if (!r) return true;
    const event: RailwayAccepted = Object.freeze({
      ...sent,
      pid,
      epoch: e,
      request,
      accepted: r.n,
      status: 'accepted' as const,
      tick: t,
      ...(r.effect ?? {}),
      predicted: true,
    });
    shown.set(request, { event, n: r.n });
    stats.predicted++;
    for (const fn of effects) fn(event);
    stats.responseMs.push(now() - pressed);
    if (stats.responseMs.length > LOG_MAX) stats.responseMs.shift();
    return true;
  }

  function sessionCorrections(from: number | null, synced: boolean) {
    const back: RailwayCorrection[] = [];
    if (from !== null && synced)
      for (const [r, { event, n }] of shown)
        if (r >= from && n > 0) back.push({ event, kept: 0, lost: n, reason: 'session' });
    return back;
  }

  function statsSnapshot() {
    // A copy: a tool that writes to it or holds it across frames never touches the session's own counters.
    return {
      ...stats,
      responseMs: [...stats.responseMs],
      log: stats.log.map((l) => ({ ...l })),
    };
  }

  return {
    predictor,
    settle,
    submit,
    correct,
    sessionCorrections,
    clearShown: () => shown.clear(),
    effects,
    corrections,
    refusals,
    remaps,
    statsSnapshot,
  };
}
