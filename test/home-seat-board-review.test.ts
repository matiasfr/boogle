import assert from 'node:assert/strict';
import test from 'node:test';
import { Group } from 'three/webgpu';
import { buildSeedWorld, railTick, train } from './helpers/rail.ts';
import { trainStops } from '../src/sim/railway-queries-trains.ts';
import { homeStand } from '../src/sim/home-departure.ts';
import { LINE2, RAIL_TRAINS, RAIL_LINES } from '../src/sim/railway-lines.ts';
import { trainRequestable } from '../src/sim/railway-train.ts';
import { benchPlaces, playerCarId, type SeatHold } from '../src/sim/seats.ts';
import type { OwnedView } from '../src/render/owned-view.ts';

test('a rider gets the destination cue when their onboard lever offers that halt', { timeout: 300000 }, async (t) => {
  const seed = buildSeedWorld('ring-joined');
  const stops = trainStops(seed.w, LINE2);
  const slot = RAIL_TRAINS.findIndex((desc) => desc.line === LINE2 && !desc.cargo);
  const requestable = () => trainRequestable(train(seed.w, slot), LINE2, stops, seed.t);
  for (let i = 0; i < 6000 && !(homeStand(seed.w, slot) && requestable()?.stop === 1); i++) railTick(seed.w, ++seed.t);
  assert.equal(requestable()?.stop, 1);
  const trip = { line: LINE2, slot, visit: 4, stop: 2 };
  let hold: SeatHold | undefined;
  let riding = false;
  const note = { text: '' };
  const noop = () => {};
  const mirror = {
    synced: () => true,
    confirmed: () => seed.w,
    seats: {
      hold: () => hold,
      occupant: () => null,
      visit: () => ({ ...trip, due: seed.t + 10 }),
    },
  };
  let accept!: (e: object) => void;
  const session = {
    act: () => 10,
    read: { pid: 'guest', ready: () => true, debug: () => ({ epoch: 1 }), tick: () => seed.t },
    onReset: () => noop,
    onRefused: () => noop,
    onAccepted(fn: typeof accept) {
      accept = fn;
      return noop;
    },
  };
  const stub = (path: string, exports: object) => t.mock.module(path, { exports });
  stub('../src/world/game-world.ts', { railwayMirror: mirror });
  stub('../src/entities/railway/state.ts', {
    railwayCommands: () => session,
    onRailwayCommands(fn: (s: typeof session) => void) {
      fn(session);
      return noop;
    },
  });
  stub('../src/player/welcome-board.ts', {
    watchWelcomeRows: () => noop,
    welcomeDestination: () => ({ ...trip, name: 'works' }),
  });
  stub('../src/player/hands.ts', { handsNote: note, NO_TARGETS: [] });
  stub('../src/player/inventory.ts', { heldId: () => null, onHandChange: () => noop });
  stub('../src/player/player.ts', { me: { body: { position: { x: 0, y: 1, z: 0 } } } });
  stub('../src/physics/platforms.ts', { aboard: () => riding && { id: playerCarId(slot) } });
  stub('../src/prefab/instantiate.ts', {
    instantiate: (_key: string, _data: unknown, opts: { handlers: Record<string, () => unknown> }) => ({
      setEnabled: noop,
      targets: opts.handlers['railway.hold-seat'],
    }),
  });
  // Only the guest's empty account is read from the railway for the board's load check.
  const { railSession } = await import('../src/sim/railway-sys-core.ts');
  railSession(seed.w, 'guest', 1);
  let animate!: (frame: { now: number }) => void;
  const owner = {
    root: new Group(),
    cleanup: noop,
    animate(fn: typeof animate) {
      animate = fn;
    },
  };
  const { installHomeSeatBoard } = await import('../src/entities/railway/home-seat-board.ts');
  const targets = installHomeSeatBoard(owner as unknown as OwnedView, { x: 0, y: 0, z: 0 }, noop);
  targets()[0]!.run!();
  hold = { ...trip, id: benchPlaces(slot)[0]!, epoch: 1, pid: 'guest' };
  riding = true;
  accept({ request: 10, op: 'seat.hold', fields: trip });
  animate({ now: 0 });
  note.text = '';
  for (let i = 1; i < 6000; i++) {
    railTick(seed.w, ++seed.t);
    if (!homeStand(seed.w, slot)) hold = undefined;
    animate({ now: i * 100 });
    if (requestable()?.stop === trip.stop) {
      animate({ now: i * 100 + 1000 });
      assert.equal(note.text, 'Request ' + RAIL_LINES[LINE2]!.halts[trip.stop]!.name + ' on board');
      return;
    }
  }
  assert.fail('the destination never became requestable');
});
