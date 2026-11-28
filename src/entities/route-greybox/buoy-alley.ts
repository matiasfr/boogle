/** Local coordinates in metres. +z rolls down the alley from the chalk tee. */
export function createBuoyAlley() {
  const ball = { x: 0, z: 1, vx: 0, vz: 0 };
  const pins = Array.from({ length: 6 }, (_, i) => {
    const row = i < 1 ? 0 : i < 3 ? 1 : 2;
    return { x: (i - (row * (row + 1)) / 2 - row / 2) * 0.82, z: 10.5 + row * 0.9, down: false, age: 0, dx: 0, dz: 0 };
  });
  type Pose = { x: number; z: number };
  const previous = new Map<string, Pose & { elapsed: number }>();
  const ballStart = { x: 0, z: 0 };
  const event = { hits: 0, strike: false };
  let resetIn = Infinity;
  function tee() {
    Object.assign(ball, { x: 0, z: 1, vx: 0, vz: 0 });
  }
  function reset() {
    tee();
    for (const pin of pins) Object.assign(pin, { down: false, age: 0, dx: 0, dz: 0 });
    previous.clear();
    resetIn = Infinity;
  }
  function touches(start: Pose, end: Pose, target: Pose, radius: number) {
    const dx = end.x - start.x,
      dz = end.z - start.z;
    const t = Math.max(
      0,
      Math.min(1, ((target.x - start.x) * dx + (target.z - start.z) * dz) / (dx * dx + dz * dz || 1)),
    );
    return Math.hypot(start.x + t * dx - target.x, start.z + t * dz - target.z) <= radius;
  }
  function scatter(start: Pose, end: Pose, r: number) {
    const dx = end.x - start.x,
      dz = end.z - start.z,
      length = Math.hypot(dx, dz);
    if (!length) return;
    for (const pin of pins) {
      if (pin.down || !touches(start, end, pin, r)) continue;
      Object.assign(pin, { down: true, age: 0, dx: dx / length + pin.x * 0.24, dz: dz / length });
      event.hits++;
    }
  }
  return {
    ball,
    pins,
    reset,
    update(dt: number, poses: Map<string, Pose>) {
      event.hits = 0;
      event.strike = false;
      if (dt > 0) {
        if ((resetIn -= dt) <= 0) reset();
        for (const id of previous.keys()) if (!poses.has(id)) previous.delete(id);
        for (const [id, end] of poses) {
          const start = previous.get(id);
          if (!start) {
            previous.set(id, { x: end.x, z: end.z, elapsed: 0 });
            continue;
          }
          // Physics and remote poses can retain the same sample for several display frames.
          start.elapsed += dt;
          if (start.x === end.x && start.z === end.z) continue;
          const vx = (end.x - start.x) / start.elapsed,
            vz = (end.z - start.z) / start.elapsed;
          const speed = Math.hypot(vx, vz);
          if (speed >= 0.8 && speed <= 35) {
            scatter(start, end, 0.67);
            if (touches(start, end, ball, 0.86)) {
              const kick = Math.max(8, Math.min(16, speed * 2));
              ball.vx = (vx * kick) / speed;
              ball.vz = (vz * kick) / speed;
            }
          }
          start.x = end.x;
          start.z = end.z;
          start.elapsed = 0;
        }
        ballStart.x = ball.x;
        ballStart.z = ball.z;
        const drag = Math.exp(-0.48 * dt);
        ball.x += (ball.vx * (1 - drag)) / 0.48;
        ball.z += (ball.vz * (1 - drag)) / 0.48;
        ball.vx *= drag;
        ball.vz *= drag;
        scatter(ballStart, ball, 0.89);
        if (Math.abs(ball.x) > 2.5 || ball.z < 0 || ball.z > 14) tee();
        for (const pin of pins) if (pin.down) pin.age += dt;
        if (event.hits && pins.every((p) => p.down)) {
          resetIn = 6;
          event.strike = true;
        }
      }
      return event;
    },
  };
}
