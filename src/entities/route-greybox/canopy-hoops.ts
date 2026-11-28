type Point = { x: number; y: number; z: number };

export function createHoopPass() {
  let x = NaN,
    y = NaN,
    z = NaN,
    mask = 0,
    first = -Infinity,
    landed = Infinity;
  const last = [-Infinity, -Infinity, -Infinity];
  return (p: Point, now: number, ground: boolean, hit: (i: number, finish: boolean) => void) => {
    if (ground) landed = Math.min(now, landed);
    const dx = p.x - x,
      dy = p.y - y,
      dz = p.z - z;
    const valid = dx * dx + dy * dy + dz * dz <= 64;
    if (!valid || now - first > 12 || now - landed > 0.15) mask = 0;
    if (!ground) landed = Infinity;
    if (valid && dx !== 0)
      for (let step = 0; step < 3; step++) {
        const i = dx > 0 ? step : 2 - step;
        const t = (6 + 6 * i - x) / dx;
        if (t <= 0 || t > 1 || now - last[i]! < 0.6) continue;
        if (Math.hypot(y + t * dy - (8 - 2 * i), z + t * dz - 3) > 1.75) continue;
        last[i] = now;
        if (!mask) first = now;
        mask |= 1 << i;
        hit(i, mask === 7);
        if (mask === 7) mask = 0;
      }
    x = p.x;
    y = p.y;
    z = p.z;
  };
}
