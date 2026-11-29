import { Vector3, type Object3D } from 'three/webgpu';
import type { CoachSeat } from './coach-kit.ts';

export type RiderWalk = {
  points: Vector3[];
  times: number[];
  elapsed: number;
  boards: boolean;
};

/** Capture the stopped coach's landmarks once. The queue and deck are in world space. */
export function riderWalk(
  coach: Object3D,
  seat: CoachSeat,
  steps: readonly Object3D[],
  side: number,
  queue: Vector3,
  boards: boolean,
  order: number,
  exchange = false,
  gorge = false,
): RiderWalk | null {
  const hinge = steps
    .filter((step) => step.userData.side === side)
    .sort((a, b) => Math.abs(a.position.z - seat.position[2]) - Math.abs(b.position.z - seat.position[2]))[0];
  if (!hinge) return null;
  const world = (x: number, y: number, z: number) => coach.localToWorld(new Vector3(x, y, z));
  const { x, y } = hinge.position;
  // Spread the four approaches across the tread, keeping each track inside the hinge bay.
  const inner = Math.abs(seat.position[2]) < Math.abs(hinge.position.z);
  const near = seat.position[0] * side > 0;
  const lane = (inner ? 2 : 0) + (near ? 0 : 1);
  const z = hinge.position.z - Math.sign(hinge.position.z) * (lane - 1.5) * 0.13;
  const landing = world(x + side * 1.15, y, z);
  landing.y = queue.y;
  const points = [
    world(...seat.position),
    world(boards ? seat.position[0] * 0.25 : x * 0.8, 0.7, boards ? z : seat.position[2]),
    world(x, 0.7, z),
    world(x + side * 0.14, y, z),
    landing,
    queue,
  ];
  // Give each seat at this door its own crossing time, independent of how far its queue slot is.
  const door = 0.55 + lane * 0.38;
  // Keep leavers on the platform edge, walking away from their door beside the waiting row.
  if (gorge && !boards) {
    points[5] = world(x + side * 1.15, y, z + Math.sign(z) * 2.6);
    points[5].y = queue.y;
  }
  let delay = 0.25 + order * 0.09;
  let times: number[];
  if (!boards) {
    delay += lane * 0.65;
    times = [0, 0.35, 0.55, 0.73, 1.1, 2.1];
  } else {
    points.reverse();
    times = [0, door * 0.48, door, door + 0.18, door + 0.55, 3].reverse().map((t) => 3 - t);
  }
  if (exchange) {
    // The last leaver clears the tread before the queue moves; both waves fit a normal stop.
    delay = (delay + (boards ? 4.8 : 0)) * 0.56;
    times = times.map((t) => t * 0.56);
  }
  return { points, times, elapsed: -delay, boards };
}

export function poseRiderWalk(walk: RiderWalk, dt: number, out: Vector3) {
  walk.elapsed += dt;
  for (let i = 1; i < walk.times.length; i++) {
    const end = walk.times[i]!;
    if (walk.elapsed <= end || i === walk.times.length - 1) {
      const a = walk.points[i - 1]!,
        b = walk.points[i]!;
      const start = walk.times[i - 1]!;
      out.lerpVectors(a, b, Math.max(0, Math.min(1, (walk.elapsed - start) / (end - start))));
      return { yaw: Math.atan2(b.x - a.x, b.z - a.z), done: walk.elapsed >= walk.times.at(-1)! };
    }
  }
  throw new Error('Empty rider path');
}
