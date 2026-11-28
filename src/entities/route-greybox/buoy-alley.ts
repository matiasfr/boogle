/** Local coordinates in metres. +z rolls down the alley from the chalk tee. */
export function createBuoyAlley() {
  const ball = { x: 0, z: 1, vx: 0, vz: 0 };
  const pins = Array.from({ length: 6 }, (_, i) => {
    const row = i < 1 ? 0 : i < 3 ? 1 : 2;
    return { x: (i - (row * (row + 1)) / 2 - row / 2) * 0.82, z: 10.5 + row * 0.9, down: false, age: 0, dx: 0, dz: 0 };
  });
  type Pose = { x: number; z: number };
  let previous = new Map<string, Pose>();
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
  return {
    ball,
    pins,
    reset,
    update(dt: number, poses: Map<string, Pose>) {
      let hits = 0;
      let strike = false;
      const scatter = (start: Pose, end: Pose, r: number) => {
        const dx = end.x - start.x,
          dz = end.z - start.z,
          length = Math.hypot(dx, dz);
        if (!length) return;
        for (const pin of pins) {
          if (pin.down || !touches(start, end, pin, r)) continue;
          Object.assign(pin, { down: true, age: 0, dx: dx / length + pin.x * 0.24, dz: dz / length });
          hits++;
        }
      };
      if (dt > 0) {
        if ((resetIn -= dt) <= 0) reset();
        for (const [id, end] of poses) {
          const start = previous.get(id);
          if (!start) continue;
          const vx = (end.x - start.x) / dt,
            vz = (end.z - start.z) / dt;
          const speed = Math.hypot(vx, vz);
          if (speed < 0.8 || speed > 35) continue;
          scatter(start, end, 0.67);
          if (touches(start, end, ball, 0.86)) {
            const kick = Math.max(8, Math.min(16, speed * 2));
            ball.vx = (vx * kick) / speed;
            ball.vz = (vz * kick) / speed;
          }
        }
        const start = { x: ball.x, z: ball.z };
        const drag = Math.exp(-0.48 * dt);
        ball.x += (ball.vx * (1 - drag)) / 0.48;
        ball.z += (ball.vz * (1 - drag)) / 0.48;
        ball.vx *= drag;
        ball.vz *= drag;
        scatter(start, ball, 0.89);
        if (Math.abs(ball.x) > 2.5 || ball.z < 0 || ball.z > 14) tee();
        for (const pin of pins) if (pin.down) pin.age += dt;
        if (hits && pins.every((p) => p.down)) {
          resetIn = 6;
          strike = true;
        }
      }
      previous = poses;
      return { hits, strike };
    },
  };
}
