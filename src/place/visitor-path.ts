import { RULE_MS } from '../world/room-clock.ts';

// World metres, off the west side of the line 2 sea bents.
export const crossing = { x: 1356, z: -550 };
export const visitorHz = 1000 / RULE_MS;
const period = 240;
const periodTicks = period * visitorHz;
const window = 35;
const surfaceHeight = 0.18;
export const spraySeconds = 2;

export function visitorPose(tick: number, rest = false) {
  const seconds = (tick % periodTicks) / visitorHz;
  const surfaced = seconds < window;
  const angle = ((rest ? 0 : seconds - window / 2) * 2 * Math.PI) / period;
  const x = crossing.x + 34 * Math.cos(angle);
  const z = crossing.z + 65 * Math.sin(angle);
  const edge = Math.min(seconds, window - seconds);
  const depth = Math.min(seconds - window, period - seconds);
  const height = surfaced ? surfaceHeight * Math.min(1, edge / 3) : -2.8 * Math.min(1, depth / 5);
  return {
    x,
    z,
    height: rest ? surfaceHeight : height,
    yaw: Math.atan2(-34 * Math.sin(angle), 65 * Math.cos(angle)),
    surfaced,
    seconds,
  };
}

// Keep the high-water mark through backwards corrections. A seek samples the new pose silently.
export function visitorOnset() {
  let previous = NaN;
  let latest = -1;
  return (tick: number) => {
    const cycle = Math.floor(tick / periodTicks);
    const crossed = cycle > latest && previous < cycle * periodTicks && tick - previous <= spraySeconds * visitorHz;
    latest = Math.max(latest, cycle);
    previous = tick;
    return crossed;
  };
}
