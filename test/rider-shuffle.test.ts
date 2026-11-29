import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Vector3 } from 'three/webgpu';
import { readFileSync } from 'node:fs';
import { LINE2_END_S, line2At, line2World, line2Y } from '../src/entities/railway/line2-path.ts';
import { gorgeRiderPlatform, riderQueuePoint } from '../src/entities/railway/rider-platform.ts';
import { riderWalk, poseRiderWalk } from '../src/entities/railway/rider-shuffle.ts';
import type { CoachSeat } from '../src/entities/railway/coach-kit.ts';

import { TRAIN } from '../src/sim/railway-train.ts';

const glb = readFileSync(new URL('../assets/built/rider-coach.glb', import.meta.url));
const nodes = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12))).nodes as {
  name: string;
  extras: { coachSeats: CoachSeat[]; side: number; hinge: [number, number, number] };
}[];
const seats = nodes.find((n) => n.name === 'coach_shell')!.extras.coachSeats;
const steps = nodes
  .filter((n) => n.name.startsWith('coach_step_'))
  .map((n) => {
    const step = new Group();
    step.position.fromArray(n.extras.hinge);
    step.userData.side = n.extras.side;
    return step;
  });

for (const joined of [false, true])
  for (const homeward of [false, true])
    for (const mode of ['boarding', 'exit', 'exchange', 'dwell']) {
      test(`Gorge rider ${mode}, joined=${joined}, homeward=${homeward}`, () => {
        const west = joined && homeward;
        const p = gorgeRiderPlatform(west);
        const s = LINE2_END_S - 20;
        const rail = line2World(s, west ? -4 : 0, { x: 0, z: 0 });
        const dir = line2At(s, { x: 0, z: 0, ux: 0, uz: 1 });
        const coach = new Group();
        coach.position.set(rail.x, line2Y(s), rail.z);
        coach.rotation.y = Math.atan2(dir.ux, dir.uz) + (homeward ? Math.PI : 0);
        const side = (west ? 1 : -1) * (homeward ? -1 : 1);
        const group = (boards: boolean) =>
          seats.map((seat, i) => {
            const q = riderQueuePoint(i, 1, p, dir, { x: 0, y: 0, z: 0, yaw: 0 });
            const queue = new Vector3(q.x, q.y, q.z);
            if (!boards) {
              queue.x += Math.cos(q.yaw) * 1.3;
              queue.z -= Math.sin(q.yaw) * 1.3;
            }
            const local = coach.worldToLocal(queue.clone());
            assert.ok(local.x * side >= 1.8 && local.x * side <= 6.3, 'queue on platform slab');
            assert.ok(Math.abs(local.y - 0.9) < 0.02, 'queue at deck height');
            return riderWalk(
              coach,
              seat,
              steps,
              side,
              queue,
              boards,
              i,
              mode === 'exchange' || mode === 'dwell',
              true,
            )!;
          });
        const walks =
          mode === 'boarding' ? group(true) : mode === 'exit' ? group(false) : [...group(false), ...group(true)];
        if (mode === 'dwell') {
          for (const walk of walks)
            assert.ok(walk.times.at(-1)! - walk.elapsed <= TRAIN.dwellTicks * 0.1, 'finishes before departure');
          return;
        }
        // Between consecutive waypoints each relative trajectory is a straight segment.
        const times = [...new Set([0, ...walks.flatMap((w) => w.times.map((t) => t - w.elapsed))])].sort(
          (a, b) => a - b,
        );
        let previous: Vector3[] = [];
        for (const [index, time] of times.entries()) {
          const poses = walks.map((walk) => {
            const p = new Vector3();
            poseRiderWalk(walk, time - (times[index - 1] ?? 0), p);
            return coach.worldToLocal(p);
          });
          for (const [i, pos] of poses.entries()) {
            assert.ok(pos.x * side >= -0.8 && (pos.x * side >= 1.8 || Math.abs(pos.z) <= 1.45), 'clear of coupling');
            for (let j = 0; j < i; j++) {
              const end = pos.clone().sub(poses[j]!);
              const start = previous.length ? previous[i]!.clone().sub(previous[j]!) : end.clone();
              const delta = end.sub(start);
              const nearest = delta.lengthSq() ? Math.max(0, Math.min(1, -start.dot(delta) / delta.lengthSq())) : 0;
              const opposite = walks[i]!.boards !== walks[j]!.boards;
              if ([walks[i]!, walks[j]!].some((w) => !w.boards && w.elapsed > w.times.at(-1)! + 1e-9)) continue;
              assert.ok(
                start.addScaledVector(delta, nearest).length() > (opposite || !walks[i]!.boards ? 0.45 : 0.025),
                `seats ${i} and ${j} approaching ${time}s`,
              );
            }
          }
          previous = poses;
        }
      });
    }
