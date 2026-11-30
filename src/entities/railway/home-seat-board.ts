import { Vector3 } from 'three/webgpu';
import { railwayMirror } from '../../world/game-world.ts';
import { directStop, homeStand } from '../../sim/home-departure.ts';
import { benchPlaces, playerCarId, type SeatHold } from '../../sim/seats.ts';
import { account, beam, boiler, train } from '../../sim/railway-rows.ts';
import { trainStops, runningLine } from '../../sim/railway-queries-trains.ts';
import { trainRequestable } from '../../sim/railway-train.ts';
import { RAIL_LINES } from '../../sim/railway-lines.ts';
import { railwayCommands, onRailwayCommands } from './state.ts';
import { watchWelcomeRows, welcomeDestination } from '../../player/welcome-board.ts';
import { handsNote, NO_TARGETS } from '../../player/hands.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { heldId, onHandChange } from '../../player/inventory.ts';
import { me } from '../../player/player.ts';
import { aboard } from '../../physics/platforms.ts';
import { islandLever } from '../../place/home-station.ts';
import { seatMarker } from './seat-marker.ts';
import type { OwnedView } from '../../render/owned-view.ts';

export function installHomeSeatBoard(
  owner: OwnedView,
  post: { x: number; y: number; z: number },
  paint: (rows: readonly string[]) => void,
) {
  const at = new Vector3(post.x, post.y + 1, post.z);
  const nearby = () => {
    const p = me.body?.position;
    return !!p && Math.abs(p.y - at.y) <= 2 && Math.hypot(p.x - at.x, p.z - at.z) <= 3;
  };
  const marker = seatMarker(owner, owner.root, 0.65);
  let history: readonly string[] = [];
  let last = '';
  let refresh = -Infinity;
  let wasNear = false;
  let ticket: SeatHold | undefined;
  let confirmed = 0;
  let pending: number | false = false;
  let asked = false;
  const note = (text: string) => Object.assign(handsNote, { text, until: performance.now() + 3500 });
  const info = (fresh = false) => {
    const session = railwayCommands(),
      mirror = railwayMirror;
    if (!session?.read.ready() || !mirror?.synced()) return null;
    const w = mirror.confirmed(),
      pid = session.read.pid,
      a = account(w, pid);
    const held = mirror.seats.hold(pid);
    const hold = held?.epoch === session.read.debug().epoch ? held : undefined;
    const target = welcomeDestination(fresh);
    const trip = target && directStop(w, target.line, target.stop);
    const visit = trip && mirror.seats.visit(trip.line);
    const loaded = !!(
      heldId() ||
      !a ||
      a.carry ||
      a.stone ||
      a.rails ||
      a.foot ||
      a.legLogs ||
      a.legRails ||
      beam(w).holder === pid ||
      boiler(w).holder === pid
    );
    const full = !!visit && benchPlaces(visit.slot).every((id) => mirror.seats.occupant(id));
    return { session, hold, target, trip, visit, loaded, full, w };
  };
  function press(expected: ReturnType<typeof info>) {
    const s = info(true);
    if (
      !nearby() ||
      !s ||
      !expected ||
      pending !== false ||
      s.hold?.visit !== expected.hold?.visit ||
      (!s.hold &&
        (s.visit?.visit !== expected.visit?.visit ||
          s.target?.pid !== expected.target?.pid ||
          s.trip?.stop !== expected.trip?.stop))
    )
      return;
    if (s.hold) pending = s.session.act('seat.cancel', { visit: s.hold.visit });
    else if (!s.loaded && !s.full && s.trip && s.visit)
      pending = s.session.act('seat.hold', { ...s.trip, slot: s.visit.slot, visit: s.visit.visit });
  }
  const targets = () => {
    if (!nearby()) return NO_TARGETS;
    const s = info();
    if (!s || !(s.hold || s.target)) return NO_TARGETS;
    const blocked = s.hold
      ? undefined
      : s.loaded
        ? 'Empty your hands and back'
        : !s.trip
          ? 'No direct train'
          : !s.visit
            ? 'Departure time pending'
            : s.full
              ? 'Seats taken'
              : undefined;
    return [
      {
        id: 'home-seat',
        at,
        r: 3,
        verb: s.hold ? 'Release seat' : 'Hold seat · ' + s.target!.name.slice(0, 12),
        blocked,
        run: () => press(s),
      },
    ];
  };
  const control = instantiate(
    'railway.seat-post-control',
    { id: 'home-seat', prefab: 'railway.seat-post-control', pos: [at.x, at.y, at.z] },
    { owner, handlers: { 'railway.hold-seat': targets } },
  );
  control.setEnabled(true);
  let off: (() => void)[] = [];
  const reset = () => {
    ticket = undefined;
    confirmed = 0;
    pending = false;
    asked = false;
  };
  owner.cleanup(
    onRailwayCommands((session) => {
      off.forEach((fn) => fn());
      off = [];
      reset();
      if (session)
        off = [
          session.onReset(reset),
          session.onAccepted((e) => {
            if (e.request !== pending) return;
            pending = false;
            if (e.op === 'seat.hold') confirmed = Number(e.fields.visit);
            else if (e.op === 'seat.cancel') {
              reset();
              note('Seat released');
            }
          }, 'command'),
          session.onRefused((e) => {
            if (e.request !== pending) return;
            pending = false;
            if (e.reason === 'taken') note('Seats taken');
          }, 'command'),
        ];
    }),
  );
  owner.cleanup(() => off.forEach((fn) => fn()));
  owner.cleanup(
    onHandChange(() => {
      if (!heldId()) return;
      const s = info();
      if (s?.hold && pending === false) pending = s.session.act('seat.cancel', { visit: s.hold.visit });
    }),
  );
  owner.cleanup(
    watchWelcomeRows((rows) => {
      history = rows;
      refresh = -Infinity;
    }),
  );
  owner.animate(({ now }) => {
    const near = nearby();
    if (near === wasNear && now - refresh < 1000 && !(heldId() && ticket && pending === false)) return;
    refresh = now;
    wasNear = near;
    const s = info(),
      h = s?.hold;
    marker.visible = !!h;
    if (s && h) {
      const p = islandLever(h.line === 0 ? 0 : 1);
      marker.position.set(p.x + 1000, RAIL_LINES[h.line]!.halts[0]!.platforms[0]!.y / 100 + 0.04, p.z);
      if (h.visit === confirmed && ticket?.visit !== confirmed) {
        ticket = h;
        asked = false;
        note(
          'Seat held · ' +
            RAIL_LINES[h.line]!.name +
            ' #' +
            (h.slot + 1) +
            ' · ' +
            RAIL_LINES[h.line]!.halts[h.stop]!.name,
        );
      }
      if (s.loaded && pending === false) pending = s.session.act('seat.cancel', { visit: h.visit });
    }
    if (s && ticket && !asked && aboard()?.id?.startsWith('railway:train' + ticket.slot + '-')) {
      const line = runningLine(s.w, ticket.slot);
      const lever = trainRequestable(train(s.w, ticket.slot), line, trainStops(s.w, line), s.session.read.tick());
      if (line === ticket.line && lever?.dir === 1 && lever.stop === ticket.stop) {
        note('Request ' + RAIL_LINES[line]!.halts[ticket.stop]!.name + ' on board');
        asked = true;
      }
    } else if (ticket && !h && !asked && aboard()?.id !== playerCarId(ticket.slot)) {
      const current = railwayMirror?.seats.visit(ticket.line)?.visit === ticket.visit;
      ticket = undefined;
      if (s) note(current || s.loaded ? 'Seat released' : 'Train departed');
    }
    let row = '';
    if (near && s && (h || s.target)) {
      const v = h ?? s.visit;
      if (v) {
        const label = RAIL_LINES[v.line]!.name + ' #' + (v.slot + 1);
        const stop = h?.stop ?? s.trip!.stop;
        const departure = railwayMirror?.seats.visit(v.line);
        const seconds = Math.max(0, Math.ceil(((departure?.due ?? 0) - s.session.read.tick()) / 10));
        const eta = String(Math.floor(seconds / 60)) + ':' + String(seconds % 60).padStart(2, '0');
        row =
          (h ? 'Seat held' : homeStand(s.w, v.slot) ? 'Boarding' : 'Next train') +
          ' · ' +
          label +
          ' to ' +
          RAIL_LINES[v.line]!.halts[stop]!.name +
          ((h ? directStop(s.w, h.line, h.stop) : s.trip)?.request ? ' (request)' : '') +
          ' · ' +
          (seconds ? '~' + eta : 'Waiting for signal');
      } else row = s.trip ? 'Departure time pending' : 'No direct train';
    }
    const rows = [...history];
    if (row && rows.length >= 3) rows[2] = row;
    const key = JSON.stringify(rows);
    if (key !== last) {
      last = key;
      paint(rows);
    }
  }, 45);
  return control.targets;
}
