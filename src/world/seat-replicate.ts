// Transient Server seats: publish a complete occupancy table at packet boundaries, including empty refills.
import { defineReplicated, GLOBAL_CELL } from './replicate.ts';
import { RULE_STEPS } from './room-clock.ts';
import type { Mirror } from './replicate-client.ts';
import type { Replicator } from './replicate-server.ts';
import type { SeatRow, SeatHold } from '../sim/seats.ts';
import type { HomeVisit } from '../sim/home-departure.ts';
import type { SeatsApi } from './rules/seats.ts';

export const SEAT = defineReplicated('seat', { pid: 'str' });

export const HOLD = defineReplicated('seatHold', {
  pid: 'str',
  epoch: 'int',
  line: 'int',
  slot: 'int',
  stop: 'int',
  visit: 'int',
});
export const VISIT = defineReplicated('homeVisit', { slot: 'int', due: 'int', visit: 'int' });
export function projectSeats(replication: Replicator, api: SeatsApi, visits = new Map<number, HomeVisit>()) {
  replication.define({
    schema: HOLD,
    ids: () => api.seats.holds.keys(),
    project: (id) => {
      const h = api.seats.holds.get(String(id));
      return h ? { pid: h.pid, epoch: h.epoch, line: h.line, slot: h.slot, stop: h.stop, visit: h.visit } : null;
    },
    cell: () => GLOBAL_CELL,
  });
  replication.define({
    schema: VISIT,
    ids: () => visits.keys(),
    project: (id) => {
      const v = visits.get(Number(id));
      return v ? { slot: v.slot, due: v.due, visit: v.visit } : null;
    },
    cell: () => GLOBAL_CELL,
  });
  replication.define({
    schema: SEAT,
    ids: () => api.seats.bySeat.keys(),
    project: (id) => {
      const pid = typeof id === 'string' ? api.seats.bySeat.get(id) : undefined;
      return pid === undefined ? null : { pid };
    },
    cell: () => GLOBAL_CELL,
  });
  replication.touchAll(SEAT.kind);
}

export function createSeatMirror(mirror: Mirror) {
  let rows: SeatRow[] = [];
  let holds: SeatHold[] = [];
  let visits: HomeVisit[] = [];
  let bySeat = new Map<string, string>();
  let byPid = new Map<string, string>();
  const listeners = new Set<(event: { rows: SeatRow[]; tick: number }) => void>();
  const snapshot = () => rows.map((row) => ({ ...row }));
  mirror.onPacket((packet) => {
    if (!mirror.whole() || packet.m) return;
    holds = [...mirror.entries(HOLD.kind)].map(([id, h]) => ({ ...h, id }) as SeatHold);
    visits = [...mirror.entries(VISIT.kind)].map(([line, v]) => ({ ...v, line }) as HomeVisit);
    const next: SeatRow[] = [];
    const nextBySeat = new Map<string, string>();
    const nextByPid = new Map<string, string>();
    for (const [id, row] of mirror.entries(SEAT.kind)) {
      if (typeof id !== 'string' || typeof row.pid !== 'string' || nextByPid.has(row.pid)) return;
      next.push({ id, pid: row.pid });
      nextBySeat.set(id, row.pid);
      nextByPid.set(row.pid, id);
    }
    next.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (!packet.w && JSON.stringify(next) === JSON.stringify(rows)) return;
    rows = next;
    bySeat = nextBySeat;
    byPid = nextByPid;
    for (const fn of listeners) fn({ rows: snapshot(), tick: Math.floor(packet.tk / RULE_STEPS) });
  });
  return {
    hold: (pid: string) => holds.find((h) => h.pid === pid),
    holder: (id: string) => holds.find((h) => h.id === id)?.pid,
    visit: (line: number) => visits.find((v) => v.line === line),
    occupant: (id: string) => bySeat.get(id) ?? holds.find((h) => h.id === id)?.pid ?? null,
    seatOf: (pid: string) => byPid.get(pid) ?? null,
    rows: snapshot,
    onChange(fn: (event: { rows: SeatRow[]; tick: number }) => void) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
