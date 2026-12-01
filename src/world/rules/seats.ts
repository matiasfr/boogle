// Transient Server seats: authenticated commands, replicated occupancy, never checkpointed.
import {
  createSeats,
  validSeatList,
  pickSeat,
  sit,
  stand,
  releasePid,
  clear,
  seatOf,
  type SeatRow,
  type SeatTrip,
  type SeatHold,
  holdOf,
  cancelHold,
  benchPlaces,
} from '../../sim/seats.ts';
import type { ServerOps, ServerEdit, ServerOpContext } from '../server-ops.ts';
import type { Replicator } from '../replicate-server.ts';

export const SEAT_SIT_MS = 400;
const choices = (e: ServerEdit) => (e.alt === undefined ? [e.id] : Array.isArray(e.alt) ? [e.id, ...e.alt] : null);

type TripAuthority = {
  offer(pid: string, edit: ServerEdit, actor: ServerOpContext['actor']): SeatTrip | null;
  reaches(pid: string, hold: SeatHold, actor: ServerOpContext['actor']): boolean;
};
export function installSeats(ops: ServerOps, replication: Replicator, now: () => number, trips?: TripAuthority) {
  const seats = createSeats();
  const lastSit = new Map<string, number>();
  const changed = () => replication.touchAll('seat');
  const holdChanged = () => replication.touchAll('seatHold');
  const cancel = (pid: string) => {
    if (cancelHold(seats, pid)) holdChanged();
  };
  let selected: SeatTrip | null = null;
  ops.define('seat.hold', {
    validate(e, { actor }) {
      const trip = trips?.offer(e.u, e, actor);
      if (!trip || seatOf(seats, e.u) || holdOf(seats, e.u)) return false;
      selected = trip;
      return pickSeat(seats, e.u, benchPlaces(trip.slot)) !== null || 'taken';
    },
    apply(e) {
      const trip = selected!;
      selected = null;
      const id = pickSeat(seats, e.u, benchPlaces(trip.slot))!;
      seats.holds.set(id, { ...trip, id, pid: e.u, epoch: Number(e.epoch) });
      holdChanged();
      return id;
    },
  });
  ops.define('seat.cancel', {
    validate(e) {
      const hold = holdOf(seats, e.u);
      return !!hold && hold.visit === e.visit && hold.epoch === e.epoch;
    },
    apply(e) {
      cancel(e.u);
      return true;
    },
  });
  const reachable = (e: ServerEdit, ids: string[], actor: ServerOpContext['actor']) =>
    ids.filter((id) => {
      const hold = seats.holds.get(id);
      return !hold || (hold.pid === e.u && hold.epoch === e.epoch && trips?.reaches(e.u, hold, actor));
    });
  let chosen: string | null = null;
  ops.define('seat.sit', {
    validate(e, { actor }) {
      const ids = choices(e);
      if (!validSeatList(ids)) return false;
      const at = now();
      if (at - (lastSit.get(e.u) ?? -Infinity) < SEAT_SIT_MS) return 'rate';
      chosen = pickSeat(seats, e.u, reachable(e, ids, actor));
      if (!chosen) return 'taken';
      lastSit.set(e.u, at); // Only an accepted sit spends cadence; stand keeps it until actual departure.
      return true;
    },
    apply(e) {
      const id = chosen!;
      chosen = null;
      cancel(e.u);
      const result = sit(seats, e.u, id);
      changed();
      return result;
    },
  });
  ops.define('seat.stand', {
    validate: (e) => seatOf(seats, e.u) !== null,
    apply(e) {
      const result = stand(seats, e.u);
      changed();
      return result;
    },
  });
  return {
    seats,
    cancel,
    release(pid: string) {
      cancel(pid);
      releasePid(seats, pid);
      lastSit.delete(pid);
      changed();
    },
    clear() {
      clear(seats);
      holdChanged();
      lastSit.clear();
      changed();
    },
    rows: (): SeatRow[] => [...seats.bySeat].map(([id, pid]) => ({ id, pid })),
  };
}
export type SeatsApi = ReturnType<typeof installSeats>;
