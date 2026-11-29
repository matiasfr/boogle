import type { Proof } from './run.ts';
import { sleep } from '../lib.ts';
import { writeRailSeed } from '../rail-seed.ts';

type Point = { x: number; z: number };
type Mark = Point & { title: string; y: number };

function local(origin: Point, dx: number, dz: number, a: number, b: number): Point {
  const length = Math.hypot(dx, dz);
  return { x: origin.x + (a * dx + b * dz) / length, z: origin.z + (a * dz - b * dx) / length };
}

const quay = (a: number, b: number) => local({ x: 137.6, z: 942.25 }, -17.6, 17.75, a, b);
const canopy = (a: number) => local({ x: -889.06, z: -89.93 }, -5, -100, a, -5.8);

const routes: Record<string, { seed: string; marks: Mark[] }> = {
  quay: {
    seed: 'port-reached',
    marks: [
      { title: 'Platform', ...quay(17, -5.8), y: 3.9 },
      { title: 'Crossing entrance', ...quay(29, -5.8), y: 3.35 },
      { title: 'Across the Wall bed', ...quay(29, 7.4), y: 3.35 },
      { title: 'Ramp foot', x: 109, z: 982, y: 3.02 },
      { title: 'Ramp head', x: 10, z: 996, y: 55 },
      { title: 'High Port top', x: 0, z: 1000, y: 55 },
    ],
  },
  canopy: {
    seed: 'wall-closed',
    marks: [
      { title: 'Wall outward platform ramp foot', ...canopy(-26), y: 12 },
      { title: 'Wall outward platform ramp', ...canopy(-22), y: 12.95 },
      { title: 'Wall outward platform deck', ...canopy(-17), y: 13.9 },
    ],
  },
};

function route(variant?: string) {
  const selected = routes[variant ?? ''];
  if (!selected) throw new Error('Choose walk quay or walk canopy');
  return selected;
}

export async function prepare(dataDir: string, room: string, variant?: string) {
  await writeRailSeed(dataDir, room, route(variant).seed);
}

export async function run({ pages, variant, onBoth, pair }: Proof) {
  const { marks } = route(variant);
  const start = marks[0]!;
  const walker = pages[0]!;
  await onBoth(`
    const { me, cam } = await import('/src/player/player.ts');
    const { PLAYER_R } = await import('/src/constants.ts');
    const { localJumpCount } = await import('/src/entities/player/state.ts');
    const { teleport } = await import('/src/physics/engine.ts');
    const { railReady } = await import('/dev/look/rail-read.ts');
    if (!await railReady()) throw new Error('Railway seed did not mount');
    const face = ({ x, z }) => {
      const p = me.body.position;
      cam.yaw = me.yaw = Math.atan2(p.x - x, p.z - z);
    };
    const pose = () => ({
      tick: window.boogle.sync.world.tick,
      x: me.body.position.x, y: me.body.position.y, z: me.body.position.z,
      velocity: [me.body.velocity.x, me.body.velocity.y, me.body.velocity.z], grounded: me.coyote > 0, feet: me.body.position.y - PLAYER_R, jumps: localJumpCount(),
    });
    const move = ({ x, y, z }, clearance = 0.95) => {
      teleport(me.body, x, y + clearance, z);
      me.body.velocity.set(0, 0, 0);
    };
    const steer = async ({ x, y, z }) => {
      const target = { x, z };
      const end = performance.now() + 35000;
      let nearest = Infinity, lastProgress = performance.now();
      const samples = [];
      while (performance.now() < end) {
        const p = pose();
        const distance = Math.hypot(p.x - x, p.z - z);
        samples.push(p);
        if (distance < 0.42) return { reached: Math.abs(p.feet - y) < 0.75, samples };
        if (nearest - distance > 0.08) {
          nearest = distance;
          lastProgress = performance.now();
        }
        if (performance.now() - lastProgress > 1100) break;
        face(target);
        await new Promise(resolve => setTimeout(resolve, 75));
      }
      return { reached: false, samples };
    };
    window.__routeWalk = { face, pose, move, steer };
  `);
  const stage = () =>
    onBoth(`
    const start = ${JSON.stringify(start)};
    if (location.search.includes('player=2')) start.x += 3;
    window.__routeWalk.move(start);
    window.__routeWalk.face(${JSON.stringify(marks[1])});
  `);
  await stage();
  await sleep(1400);
  await stage(); // Settle onto the platform after nearby scenery and colliders have streamed in.
  await sleep(650);
  const placed = await walker.eval<Mark & { feet: number }>('return window.__routeWalk.pose()');
  if (Math.abs(placed.feet - start.y) > 0.55 || Math.hypot(placed.x - start.x, placed.z - start.z) > 0.75)
    throw new Error('Walk staging missed its starting surface: ' + JSON.stringify(placed));
  async function capture(title: string, label: string, next: Point) {
    const p = await walker.eval<Point & { y: number }>('return window.__routeWalk.pose()');
    const angle = Math.atan2(next.z - p.z, next.x - p.x);
    await pages[1]!.eval(`window.__debugCam.set(
      ${JSON.stringify([p.x - 5 * Math.cos(angle) + 5 * Math.sin(angle), p.y + 4, p.z - 5 * Math.sin(angle) - 5 * Math.cos(angle)])},
      ${JSON.stringify([p.x + 2 * Math.cos(angle), p.y - 0.3, p.z + 2 * Math.sin(angle)])}, 65)`);
    await pair(title, label, 'window.__routeWalk.pose()');
  }
  await capture(start.title, 'start', marks[1]!);
  for (const [i, mark] of marks.entries()) {
    if (i === 0) continue;
    for (const jump of [false, true]) {
      await walker.eval(`window.__routeWalk.face(${JSON.stringify(mark)})`);
      await walker.down('KeyW');
      let result: { reached: boolean; samples: unknown[] };
      try {
        if (jump) await walker.key('Space', 120);
        result = await walker.eval(`return await window.__routeWalk.steer(${JSON.stringify(mark)})`);
      } finally {
        await walker.up('KeyW');
      }
      console.log('WALK ' + JSON.stringify({ mark, jump, ...result }));
      await sleep(250);
      if (result.reached) {
        await capture(mark.title, 'mark-' + i, marks[i + 1] ?? marks[i - 1]!);
        break;
      }
      await capture(mark.title + (jump ? ' · jump did not clear' : ' · walking stopped'), `snag-${i}-${jump}`, mark);
      if (jump) return;
    }
  }
  if (variant === 'quay') {
    // Restore old standing poses into the repaired solid. Include a piece of
    // the former rim directly over the newly exposed ramp.
    for (const old of [
      { x: 59.5, z: 989, y: 29 },
      { x: 12, z: 995.5, y: 55 },
      { x: 5, z: 998, y: 55 },
    ]) {
      await walker.eval(`window.__routeWalk.move(${JSON.stringify(old)}, 0.45)`);
      await sleep(1200);
      const rested = await walker.eval<{ grounded: boolean; feet: number }>('return window.__routeWalk.pose()');
      if (!rested.grounded || Math.abs(rested.feet - old.y) > 1.8)
        throw new Error('Old Quay standing pose did not settle: ' + JSON.stringify({ old, rested }));
      const target = old.y < 55 ? marks[4]! : marks[5]!;
      await walker.eval(`window.__routeWalk.face(${JSON.stringify(target)})`);
      await walker.down('KeyW');
      try {
        const reached = await walker.eval(`return (await window.__routeWalk.steer(${JSON.stringify(target)})).reached`);
        if (!reached) throw new Error('Could not walk from restored Quay pose: ' + JSON.stringify(old));
      } finally {
        await walker.up('KeyW');
      }
      console.log('RESTORED', JSON.stringify({ old, rested, target: target.title }));
    }
  }
}
