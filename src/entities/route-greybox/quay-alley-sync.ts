import { INTERP_MS } from '../../constants.ts';
import { lerp, r2 } from '../../math.ts';
import { addPresenceField, onNetState, onRemotePresence } from '../../netplay/net.ts';
import { createOwnerSync, type OwnerClaim } from '../../netplay/owner-sync.ts';
import { createBuoyAlley } from './buoy-alley.ts';

export type QuayBall = OwnerClaim & { pins: number; resetIn?: number };
type Stream = { peer: string; discontinuous: boolean };
type Sample = QuayBall & { stream: Stream; receivedAt: number };
const model = createBuoyAlley();
const state = { e: 0, myE: 0, mine: false, remoteOwned: false };
let active = false;
let observed: Stream | 'local' | undefined;
let lastKnownAt = -Infinity;
let winning: Sample | null = null;
const quiet = { hits: 0, strike: false };
let effects = quiet;
const extrapolateMs = 120;
const owner = createOwnerSync<Sample>(state, {
  needsSimulation: (c) => c.pins === 63 || c.v.some((speed) => speed !== 0),
  setMode(mode) {
    if (mode === 'sim') {
      observed = 'local';
      lastKnownAt = performance.now();
      winning = null;
    }
  },
  loadBody() {},
  onRelease() {},
  adoptOrphan() {
    owner.claim('sim');
  },
  onOwner(claim) {
    winning = claim;
  },
  writePose(p, a, b, u) {
    const snap = u < 1 ? a : b;
    let silent = false;
    if (observed !== snap.stream) {
      const gap = performance.now() - lastKnownAt;
      // A new owner starts at its own sampled ball. Allow the interpolation and extrapolation
      // windows between views, but never animate hits across a teleport or reconnect.
      const reachable = 0.1 + (16 * (gap + INTERP_MS + extrapolateMs)) / 1000;
      silent =
        !observed ||
        (observed !== 'local' && observed.peer === snap.stream.peer) ||
        snap.stream.discontinuous ||
        gap > 500 ||
        Math.hypot(model.ball.x - p[0]!, model.ball.z - p[2]!) > reachable;
    }
    Object.assign(model.ball, { x: p[0]!, z: p[2]!, vx: lerp(a.v[0]!, b.v[0]!, u), vz: lerp(a.v[2]!, b.v[2]!, u) });
    effects = model.follow(snap.pins, snap.resetIn ?? Infinity, silent);
    observed = snap.stream;
    lastKnownAt = winning!.receivedAt;
  },
  extrapolateMs,
});
onNetState((next, prev) => {
  if (next === 'live' && prev !== 'live') observed = undefined;
});

addPresenceField('quayBall', (): QuayBall | null => {
  if (!active || !state.mine) return null;
  const { x, z, vx, vz } = model.ball;
  const pins = model.mask;
  return {
    e: state.myE,
    p: [r2(x), 0, r2(z)],
    v: [r2(vx), 0, r2(vz)],
    q: [0, 0, 0, 1],
    pins,
    ...(pins === 63 ? { resetIn: r2(model.remaining) } : {}),
  };
});

function valid(wire: unknown): wire is QuayBall {
  const c = wire as Partial<QuayBall> | null;
  return (
    !!c &&
    Number.isSafeInteger(c.e) &&
    c.e! >= 0 &&
    c.e! < 2 ** 48 &&
    Array.isArray(c.p) &&
    c.p.length === 3 &&
    c.p.every(Number.isFinite) &&
    Math.abs(c.p[0]!) < 10 &&
    c.p[1] === 0 &&
    Math.abs(c.p[2]!) < 20 &&
    Array.isArray(c.v) &&
    c.v.length === 3 &&
    c.v.every((n) => Number.isFinite(n) && Math.abs(n) <= 40) &&
    c.v[1] === 0 &&
    Array.isArray(c.q) &&
    c.q.length === 4 &&
    c.q.every(Number.isFinite) &&
    Number.isSafeInteger(c.pins) &&
    c.pins! >= 0 &&
    c.pins! <= 63 &&
    (c.pins === 63 ? Number.isFinite(c.resetIn) && c.resetIn! >= 0 && c.resetIn! <= 6 : c.resetIn === undefined)
  );
}

const latest = new WeakMap<object, { time: number; sample: Sample }>();
onRemotePresence((r, pr, time) => {
  const wire = pr.quayBall;
  const last = latest.get(r);
  if (!valid(wire)) {
    latest.delete(r);
    owner.hear(r.peer, null, time);
    return;
  }
  const gap = last ? time - last.time : Infinity;
  const discontinuity =
    !last ||
    gap > 500 ||
    gap < 0 ||
    Math.hypot(wire.p[0]! - last.sample.p[0]!, wire.p[2]! - last.sample.p[2]!) > 0.1 + (16 * gap) / 1000;
  if (discontinuity || wire.e !== last?.sample.e) owner.hear(r.peer, null, time);
  const sample = {
    ...wire,
    receivedAt: performance.now(),
    stream: discontinuity ? { peer: r.peer, discontinuous: !!last } : last!.sample.stream,
  };
  latest.set(r, { sample, time });
  owner.hear(r.peer, sample, time);
});

export const quayAlley = {
  ball: model.ball,
  pins: model.pins,
  enable(enabled: boolean) {
    if (active === enabled) return;
    active = enabled;
    observed = undefined;
    winning = null;
    if (!enabled) {
      owner.release();
      model.reset();
    }
  },
  reset() {
    if (!active) return;
    owner.resolve(performance.now());
    model.reset();
    owner.claim('sim');
  },
  update(dt: number, poses: Parameters<typeof model.contact>[1]) {
    if (!active) return quiet;
    effects = quiet;
    owner.resolve(performance.now());
    owner.sample();
    const incoming = winning;
    const touched = model.contact(
      dt,
      poses,
      incoming
        ? {
            pins: incoming.pins,
            apply() {
              const latestHits = model.follow(incoming.pins, incoming.resetIn ?? Infinity, false);
              effects = { hits: effects.hits + latestHits.hits, strike: effects.strike || latestHits.strike };
            },
          }
        : undefined,
    );
    if (state.mine || touched) {
      const event = model.advance(dt);
      if (!state.mine) owner.claim('sim');
      lastKnownAt = performance.now();
      return effects.hits ? { hits: effects.hits + event.hits, strike: effects.strike || event.strike } : event;
    }
    for (const pin of model.pins) if (pin.down) pin.age += dt;
    return effects;
  },
};
