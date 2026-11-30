import { HALL, SOUTH_POST } from '../../../src/place/home-station.ts';
import { directStop, homeLines, homeStand, projectHome, type HomeVisit } from '../../../src/sim/home-departure.ts';
import { account, beam, boiler, line, rail, train } from '../../../src/sim/railway-rows.ts';
import { runningLine, trainStops } from '../../../src/sim/railway-queries-trains.ts';
import { RAIL_TRAINS, RAIL_LINES } from '../../../src/sim/railway-lines.ts';
import { TRAIN_PHASE, trainAlong } from '../../../src/sim/railway-train.ts';
import { railLinePoint } from '../../../src/sim/railway-line-path.ts';
import type { World } from '../../../src/ecs/index.ts';
import { playerCarId, type SeatHold } from '../../../src/sim/seats.ts';
import type { ServerEdit, ServerOpContext } from '../../../src/world/server-ops.ts';
import type { RailwayPosition } from './railway-supply.ts';

export function homeVisits(
  world: () => World,
  advance: (w: World, t: number) => void,
  positions: () => (RailwayPosition | null)[],
  now: () => number,
  changed: () => void,
  revision = () => 0,
) {
  const visits = new Map<number, HomeVisit>();
  const bound = new Set<number>();
  const identified = new Set<number>();
  let sequence = 0;
  let currentTick = 0;
  let key = '';
  let revisionSeen = -1;
  // A scheduled arrival or turn already included in the projection is not a timetable change.
  const expected = new Map<number, string>();
  const signatureOf = (w: World) =>
    JSON.stringify(
      homeLines.map((l) => [
        trainStops(w, l),
        line(w, l),
        RAIL_TRAINS.flatMap((_, k) => (runningLine(w, k) === l ? [train(w, k)] : [])),
      ]),
    );
  let projection: ReturnType<typeof projectHome> | undefined;
  const fresh = (p: RailwayPosition | null): p is RailwayPosition => !!p && now() >= p.at && now() - p.at < 2000;
  const nearPost = (p: RailwayPosition) =>
    Math.hypot(p.x - (1000 + SOUTH_POST.x), p.z - SOUTH_POST.z) <= 3 && Math.abs((p.y ?? Infinity) - HALL.floor) <= 3;
  const empty = (pid: string) => {
    const w = world(),
      a = account(w, pid);
    return (
      a &&
      !(
        a.carry ||
        a.stone ||
        a.rails ||
        a.foot ||
        a.legLogs ||
        a.legRails ||
        beam(w).holder === pid ||
        boiler(w).holder === pid
      )
    );
  };
  function clear() {
    if (visits.size) changed();
    visits.clear();
    identified.clear();
    bound.clear();
    projection = undefined;
    expected.clear();
    key = '';
  }
  return {
    visits,
    clear,
    update(tick: number, hasHolds = false) {
      currentTick = tick;
      const w = world();
      if (rail(w).trains < 0 || (!hasHolds && !positions().some((p) => fresh(p) && nearPost(p)))) return clear();
      for (const [l, v] of visits) {
        const r = train(w, v.slot);
        if (
          runningLine(w, v.slot) !== l ||
          r.phase === TRAIN_PHASE.SHED ||
          (bound.has(v.slot) && !homeStand(w, v.slot))
        ) {
          visits.delete(l);
          bound.delete(v.slot);
          key = '';
          changed();
        } else if (homeStand(w, v.slot)) bound.add(v.slot);
      }
      // Legs, platform calls and stop openings change service. An unchanged stand keeps its visit through a revised ETA.
      const signature = signatureOf(w);
      const expectedNow = expected.get(tick) ?? key;
      expected.delete(tick);
      if (!key || signature !== expectedNow || revision() !== revisionSeen) {
        identified.clear();
        expected.clear();
        revisionSeen = revision();
        let previous = signature;
        projection = projectHome(w, tick, (copy, t) => {
          advance(copy, t);
          const next = signatureOf(copy);
          if (next !== previous) expected.set(t, next);
          previous = next;
        });
      }
      key = signature;
      if (
        projection?.advance(32, (line, slot, due) => {
          identified.add(line);
          const old = visits.get(line);
          if (old?.slot === slot && old.due === due) return;
          if (old && old.slot !== slot) bound.delete(old.slot);
          visits.set(line, { line, slot, due, visit: old?.slot === slot ? old.visit : ++sequence });
          if (homeStand(w, slot)) bound.add(slot);
          changed();
        })
      ) {
        projection = undefined;
        for (const [l, v] of visits)
          if (!identified.has(l)) {
            visits.delete(l);
            bound.delete(v.slot);
            changed();
          }
      }
    },
    valid(h: SeatHold) {
      return (
        visits.get(h.line)?.visit === h.visit &&
        empty(h.pid) &&
        account(world(), h.pid)?.epoch === h.epoch &&
        !!directStop(world(), h.line, h.stop)
      );
    },
    offer(pid: string, edit: ServerEdit, actor: ServerOpContext['actor']) {
      if (!actor.reach((1000 + SOUTH_POST.x) * 100, SOUTH_POST.z * 100, 300) || !actor.height(HALL.floor * 100, 300))
        return null;
      const p = positions().find((p) => p?.pid === pid);
      if (!p || !fresh(p) || !nearPost(p) || !empty(pid) || !Number.isInteger(edit.stop)) return null;
      const v = visits.get(edit.line as number);
      if (
        !v ||
        !identified.has(v.line) ||
        revisionSeen !== revision() ||
        v.visit !== edit.visit ||
        v.slot !== edit.slot ||
        !directStop(world(), v.line, edit.stop as number)
      )
        return null;
      return { ...v, stop: edit.stop as number };
    },
    reaches(pid: string, h: SeatHold, actor: ServerOpContext['actor']) {
      const p = positions().find((p) => p?.pid === pid);
      if (!p || !fresh(p)) return false;
      if (!homeStand(world(), h.slot)) {
        // A guest can catch the car before its Home stand. Match the Owner's fresh platform frame
        // to the assigned car and to the host's running track at the sample time.
        const ride = p.riding;
        if (
          !Array.isArray(ride) ||
          ride.length !== 5 ||
          ride[0] !== playerCarId(h.slot) ||
          !ride.slice(1).every(Number.isFinite) ||
          Math.abs(ride[1]) > 1.6 ||
          Math.abs(ride[3]) > 2.1 ||
          ride[2] < 0 ||
          ride[2] > 2.8 ||
          p.y === undefined
        )
          return false;
        const row = train(world(), h.slot);
        if (row.phase === TRAIN_PHASE.SHED || runningLine(world(), h.slot) !== h.line) return false;
        const sampleTick = Math.max(row.depart, currentTick - (now() - p.at) / 100);
        const centre = railLinePoint(h.line, trainAlong(row, h.line, sampleTick));
        return (
          Math.hypot(p.x * 100 - centre.x, p.z * 100 - centre.z) <= 750 &&
          actor.reach(p.x * 100, p.z * 100, 350) &&
          Math.abs(p.y * 100 - centre.y) <= 180 &&
          actor.height(centre.y, 180)
        );
      }
      const halt = RAIL_LINES[h.line]!.halts[0]!;
      const centre = railLinePoint(h.line, halt.s);
      return (
        actor.reach(centre.x, centre.z, 350) &&
        actor.height(halt.platforms[0]!.y, 300) &&
        Math.hypot(100 * p.x - centre.x, 100 * p.z - centre.z) <= 350 &&
        Math.abs((p.y ?? Infinity) * 100 - halt.platforms[0]!.y) <= 300
      );
    },
  };
}
