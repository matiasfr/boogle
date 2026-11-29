import { lerp, r2 } from '../../math.ts';
import { addPresenceField, onNetState, onPeerRemoved, onRemotePresence } from '../../netplay/net.ts';
import { createOwnerSync, type OwnerClaim } from '../../netplay/owner-sync.ts';

type Mode = 0 | 1 | 2 | 3;
export type RingClaim = OwnerClaim & { m: Mode; post: number };
type Stream = { post: number; at: number };
type Sample = RingClaim & { stream: Stream; peer: string };
const state = { e: 0, myE: 0, mine: false, remoteOwned: false };
function peg(): RingClaim {
  return { e: 0, m: 0, post: -1, p: [0, 0.64, 0], v: [0, 0, 0], q: [0, 0, 0, 1] };
}
const body = peg();
const streams = new Map<string, { at: number; stream: Stream; e: number }>();
let active = false;
let observed: Stream | undefined;
let pendingHit = -1;

// Finish a live landing whose pose is still inside the interpolation buffer at handoff.
function finishLanding() {
  if (observed && body.post === -1 && observed.post >= 0 && performance.now() - observed.at <= 500)
    pendingHit = observed.post;
  observed = undefined;
}
let lastOwner: string | undefined;
let hit = -1;

const owner = createOwnerSync<Sample>(state, {
  setMode() {},
  loadBody() {},
  onRelease() {},
  onOwner(sample) {
    if (sample) lastOwner = sample.peer;
  },
  eligibleOrphanPeer(peer) {
    return peer !== lastOwner;
  },
  adoptOrphan() {
    if (body.m === 1) body.m = 2;
    owner.claim('sim');
  },
  extrapolateMs: 120,
  writePose(p, a, b, u) {
    const snap = u < 1 ? a : b;
    if (observed !== snap.stream) finishLanding();
    else if (body.post === -1 && snap.post >= 0) hit = snap.post;
    observed = snap.stream;
    body.p = [...p];
    body.v = a.v.map((v, i) => lerp(v, b.v[i]!, u));
    body.m = snap.m;
    body.post = snap.post;
  },
});

function valid(value: unknown): value is RingClaim {
  const c = value as Partial<RingClaim> | null;
  return (
    !!c &&
    Number.isSafeInteger(c.e) &&
    c.e! >= 0 &&
    c.e! < 2 ** 48 &&
    Array.isArray(c.p) &&
    c.p.length === 3 &&
    c.p.every(Number.isFinite) &&
    Math.abs(c.p[0]!) <= 45 &&
    c.p[1]! >= -10 &&
    c.p[1]! <= 40 &&
    Math.abs(c.p[2]!) <= 45 &&
    Array.isArray(c.v) &&
    c.v.length === 3 &&
    c.v.every((n) => Number.isFinite(n) && Math.abs(n) <= 40) &&
    Array.isArray(c.q) &&
    c.q.length === 4 &&
    c.q.every((n, i) => n === Number(i === 3)) &&
    Number.isInteger(c.m) &&
    c.m! >= 0 &&
    c.m! <= 3 &&
    Number.isInteger(c.post) &&
    c.post! >= -1 &&
    c.post! <= 2 &&
    (c.post === -1 || c.m === 3)
  );
}
function forget(peer: string) {
  if (observed === streams.get(peer)?.stream) observed = undefined;
  streams.delete(peer);
  owner.hear(peer, null, 0);
}
onPeerRemoved((r) => {
  if (observed === streams.get(r.peer)?.stream) observed = undefined;
  streams.delete(r.peer);
});
onNetState((next, prev) => {
  if (next !== prev) {
    observed = undefined;
    pendingHit = -1;
    for (const peer of streams.keys()) forget(peer);
  }
});
onRemotePresence((r, pr, time) => {
  const c = pr.ringToss;
  if (!valid(c)) return forget(r.peer);
  const last = streams.get(r.peer);
  const at = performance.now();
  const stream = last && last.e === c.e && at - last.at <= 500 ? last.stream : { post: -1, at };
  stream.post = c.post;
  stream.at = at;
  if (stream !== last?.stream) owner.hear(r.peer, null, time);
  streams.set(r.peer, { e: c.e, at, stream });
  owner.hear(r.peer, { ...c, stream, peer: r.peer }, time);
});
addPresenceField('ringToss', (): RingClaim | null =>
  active && state.mine ? { ...body, e: state.myE, p: body.p.map(r2), v: body.v.map(r2) } : null,
);

export const ringTossSync = {
  body,
  get mine() {
    return state.mine;
  },
  enable(on: boolean) {
    if (active === on) return;
    active = on;
    pendingHit = -1;
    observed = undefined;
    if (!on) {
      owner.release();
      Object.assign(body, peg());
    }
  },
  claim(m: Mode) {
    if (!active) return;
    owner.resolve(performance.now());
    finishLanding();
    body.m = m;
    body.post = -1;
    owner.claim('sim');
  },
  update() {
    hit = -1;
    if (active) {
      const now = performance.now();
      for (const [peer, stream] of streams) if (now - stream.at > 600) forget(peer);
      owner.resolve(now);
      owner.sample();
    }
    const result = hit >= 0 ? hit : pendingHit;
    pendingHit = -1;
    return result;
  },
};
