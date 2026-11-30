import assert from 'node:assert/strict';
import { RAILWAY_SOURCES } from '../../src/sim/railway-layout.ts';
import type { RailAction } from '../../src/sim/railway.ts';
import {
  account,
  act,
  advance,
  apply,
  beam,
  buildSeedWorld,
  logs,
  rocks,
  trees,
  unaudited,
  type Seed,
} from './rail.ts';

export function send(s: Seed, pid: string, op: string, fields: Partial<RailAction> = {}) {
  const a = account(s.w, pid)!;
  return apply(s.w, pid, { op, epoch: a.epoch, request: a.request + 1, ...fields }, s.t).accepted;
}
/** One chop at the first tree with more than a hit's worth left; returns the logs it gave. */
export function chop(s: Seed, pid = 'a') {
  const k = trees(s.w).findIndex((t) => t.left > 5);
  return send(s, pid, 'rail.chop', { id: RAILWAY_SOURCES[k]![0], yaw: 0, collapsed: false });
}

export function atPileCeiling() {
  const s = unaudited(buildSeedWorld('awake'));
  for (let i = 0; i < 128; i++) {
    assert.equal(chop(s), 1);
    assert.equal(send(s, 'a', 'rail.drop', { n: 1, kind: 0, x: 90000 + i, z: 0, y: 0 }), 1);
  }
  return s;
}

/** Station 3 is open and unfunded, with the great tree felled. */
export function atBeam() {
  const s = unaudited(buildSeedWorld('t1-laid'));
  for (let i = 0; i < 8;) {
    const n = act(s, 'b', 'rail.mine', { id: rocks(s.w).findIndex((r) => r.left > 0) });
    assert.ok(n > 0);
    assert.equal(act(s, 'b', 'rail.deposit', { station: 'T2', kind: 1, n }), n);
    i += n;
  }
  logs(s, 'a', 'T2', 32);
  advance(s, 300);
  for (let i = 0; i < 12; i++) assert.equal(act(s, 'a', 'rail.beamChop'), 1);
  assert.equal(beam(s.w).state, 'available');
  return s;
}
