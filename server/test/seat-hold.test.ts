import test from 'node:test';
import assert from 'node:assert/strict';
import { createServerOps, type ServerOpContext } from '../../src/world/server-ops.ts';
import { installSeats } from '../../src/world/rules/seats.ts';
import { createReplicator } from '../../src/world/replicate-server.ts';
import { benchPlaces } from '../../src/sim/seats.ts';
import { projectSeats } from '../../src/world/seat-replicate.ts';

test('holds own four distinct bench places; alternates and conversion respect them', () => {
  const ops = createServerOps();
  const trip = { line: 0, slot: 0, stop: 1, visit: 8 };
  let near = false;
  const replication = createReplicator();
  const seats = installSeats(ops, replication, () => 1000, { offer: () => trip, reaches: () => near });
  projectSeats(replication, seats);
  const run = (pid: string, op: string, fields = {}) =>
    ops.run(pid, { op, epoch: 1, ...fields }, { from: pid, tick: 0 } as ServerOpContext);
  for (const pid of ['a', 'b', 'c', 'd']) assert.equal(run(pid, 'seat.hold').status, 'accepted');
  assert.deepEqual([...seats.seats.holds.keys()], benchPlaces(0));
  assert.deepEqual(seats.rows(), []);
  assert.equal(run('f', 'seat.hold').reason, 'taken');
  const [id] = benchPlaces(0);
  assert.equal(run('f', 'seat.sit', { id, alt: ['chair'] }).result, true);
  assert.equal(run('a', 'seat.sit', { id }).reason, 'taken');
  assert.equal(run('a', 'seat.cancel', { visit: 7 }).status, 'rejected');
  near = true;
  assert.equal(run('a', 'seat.sit', { id }).result, true);
  assert.equal(seats.seats.holds.size, 3);
  seats.release('b');
  assert.equal(seats.seats.holds.size, 2);
  seats.clear();
  assert.equal(seats.seats.holds.size, 0);
});
