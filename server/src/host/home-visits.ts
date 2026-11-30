import { HALL, SOUTH_POST } from '../../../src/place/home-station.ts';
import { directStop, homeLines, homeStand, projectHome, type HomeVisit } from '../../../src/sim/home-departure.ts';
import { account, beam, boiler, line, rail, train } from '../../../src/sim/railway-rows.ts';
import { runningLine, trainStops } from '../../../src/sim/railway-queries-trains.ts';
import { RAIL_TRAINS, RAIL_LINES } from '../../../src/sim/railway-lines.ts';
import { TRAIN_PHASE } from '../../../src/sim/railway-train.ts';
import { railLinePoint } from '../../../src/sim/railway-line-path.ts';
import type { World } from '../../../src/ecs/index.ts';
import type { SeatHold } from '../../../src/sim/seats.ts';
import type { ServerEdit } from '../../../src/world/server-ops.ts';
import type { RailwayPosition } from './railway-supply.ts';

export function homeVisits(
  world: () => World,
  advance: (w: World, t: number) => void,
  positions: () => (RailwayPosition | null)[],
  now: () => number,
  changed: () => void,
) {
  const visits = new Map<number, HomeVisit>();
  const bound = new Set<number>();
  let sequence = 0;
  let key = '';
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
    bound.clear();
    projection = undefined;
    key = '';
  }
  return {
    visits,
    clear,
    update(tick: number) {
      const w = world();
      if (rail(w).trains < 0 || (!positions().some((p) => fresh(p) && nearPost(p)) && !visits.size)) return clear();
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
      const signature = JSON.stringify(
        homeLines.map((l) => [
          trainStops(w, l),
          line(w, l).req,
          RAIL_TRAINS.flatMap((_, k) => (runningLine(w, k) === l ? [train(w, k)] : [])),
        ]),
      );
      if (signature !== key) {
        projection = projectHome(w, tick, advance);
        key = signature;
      }
      if (
        projection?.advance(32, (line, slot, due) => {
          const old = visits.get(line);
          if (old?.slot === slot && old.due === due) return;
          if (old && old.slot !== slot) bound.delete(old.slot);
          visits.set(line, { line, slot, due, visit: old?.slot === slot ? old.visit : ++sequence });
          if (homeStand(w, slot)) bound.add(slot);
          changed();
        })
      )
        projection = undefined;
    },
    valid(h: SeatHold) {
      return (
        visits.get(h.line)?.visit === h.visit &&
        empty(h.pid) &&
        account(world(), h.pid)?.epoch === h.epoch &&
        !!directStop(world(), h.line, h.stop)
      );
    },
    offer(pid: string, edit: ServerEdit) {
      const p = positions().find((p) => p?.pid === pid);
      if (!p || !fresh(p) || !nearPost(p) || !empty(pid) || !Number.isInteger(edit.stop)) return null;
      const v = visits.get(edit.line as number);
      if (!v || v.visit !== edit.visit || v.slot !== edit.slot || !directStop(world(), v.line, edit.stop as number))
        return null;
      return { ...v, stop: edit.stop as number };
    },
    reaches(pid: string, h: SeatHold) {
      const p = positions().find((p) => p?.pid === pid);
      if (!p || !fresh(p) || !homeStand(world(), h.slot)) return false;
      const halt = RAIL_LINES[h.line]!.halts[0]!;
      const centre = railLinePoint(h.line, halt.s);
      return (
        Math.hypot(100 * p.x - centre.x, 100 * p.z - centre.z) <= 350 &&
        Math.abs((p.y ?? Infinity) * 100 - halt.platforms[0]!.y) <= 300
      );
    },
  };
}
