import type { Proof } from './run.ts';
import { sleep } from '../lib.ts';
import { writeRailSeed } from '../rail-seed.ts';

const seeds: Record<string, string> = {
  board: 'train-port-quay',
  clearance: 'train-port-quay',
  notch: 'train-lantern-notch',
};

export async function prepare(dataDir: string, room: string, variant?: string) {
  const stage = seeds[variant ?? ''];
  if (!stage) throw new Error('Choose train board, train clearance, or train notch');
  await writeRailSeed(dataDir, room, stage);
}

type TrainState = {
  tick: number;
  remaining: number;
  deadline: number;
  phase: number;
  riding: boolean;
};

export async function run({ pages, onBoth, until, pair, variant }: Proof) {
  const rider = pages[0]!;
  const notch = variant === 'notch';
  await onBoth(`
    const { me, cam } = await import('/src/player/player.ts');
    const { PLAYER_R } = await import('/src/constants.ts');
    const { BOTTOM } = await import('/src/entities/railway/car-path.ts');
    const { TRAILER } = await import('/src/entities/railway/cars.ts');
    const { rowAt, rowWorld, rowY } = await import('/src/entities/railway/row-path.ts');
    const { camera } = await import('/src/render/scene.ts');
    const { interactTarget } = await import('/src/player/hands.ts');
    const { teleport } = await import('/src/physics/engine.ts');
    const { inspectRailway, railReady, railAt, rw, trainStops } = await import('/dev/look/rail-read.ts');
    const { RAIL_LINES, RAIL_HALTS } = await import('/src/sim/railway-lines.ts');
    const { railCallPlatform } = await import('/src/sim/railway-queries-trains.ts');
    const { TRAIN, trainSpeed } = await import('/src/sim/railway-train.ts');
    const { trainApproach } = await import('/dev/look/train-approaches.ts');
    const notch = ${notch};
    const { line, halt } = trainApproach(${JSON.stringify(seeds[variant ?? ''])});
    const index = RAIL_LINES[line].halts.findIndex(h => h.name === halt);
    const haltId = RAIL_HALTS.findIndex(h => h.line === line && h.stop === index);
    const stop = () => trainStops(rw(), line)[index];
    if (!await railReady()) throw new Error('Railway seed did not mount');
    let slot;
    const trains = () => inspectRailway().line2View.trains;
    const arrivingOrStanding = (t) => t.line === line &&
      ((t.phase === 1 && t.track === 0 && t.dest === stop() && t.along < stop()) ||
      (t.phase === 0 && t.at === index));
    const train = () => {
      const all = trains();
      return slot === undefined ? all.find(arrivingOrStanding) : all[slot];
    };
    const car = (role = 'player') => train()?.cars.find(c => c.role === role);
    const move = (x, y, z) => {
      teleport(me.body, x, y, z);
      me.body.velocity.set(0, 0, 0);
    };
    const face = (x, z) => {
      const p = me.body.position;
      cam.yaw = me.yaw = Math.atan2(p.x - x, p.z - z);
    };
    const mark = () => railCallPlatform(rw(), haltId, -1, railAt());
    const state = () => {
      const t = train(), body = me.body, prompt = interactTarget();
      if (!t) return null;
      return {
        tick: window.boogle.sync.world.tick, railTick: railAt(), phase: t.phase, track: t.track,
        deadline: t.depart + TRAIN.dwellTicks, depart: t.depart, arrived: t.arrived,
        remaining: (stop() - t.along) / 100, riding: !!car()?.riding,
        holdLamp: t.holdLamp, doors: t.doors,
        prompt: prompt ? { id: prompt.id, verb: prompt.verb, blocked: prompt.blocked } : null,
        player: [body.position.x, body.position.y, body.position.z], eye: camera.position.toArray(), coach: car(),
      };
    };
    const stage = (mode) => {
      const p = mark();
      if (mode === 'wait') {
        move(p.x / 100, notch ? 8.9 : 4.88, p.z / 100);
        face(notch ? -1620 : 137.6, notch ? -986 : 942.25);
        return;
      }
      slot = trains().findIndex(arrivingOrStanding);
      const c = car();
      if (!c) throw new Error('Player car missing');
      if (mode === 'ride') {
        move(c.x, c.y + (TRAILER.top - BOTTOM) / 2 + PLAYER_R + 0.025, c.z);
        const at = rowAt(line, train().along / 100, { x: 0, z: 0, ux: 0, uz: 0 });
        const speed = trainSpeed(train(), line, railAt()) / 10;
        me.body.velocity.set(at.ux * speed, 0, at.uz * speed);
        face(-1620, -986);
        return;
      }
      const e = car('engine');
      const dx = c.x - e.x, dz = c.z - e.z, length = Math.hypot(dx, dz);
      let nx = -dz / length, nz = dx / length;
      if ((p.x / 100 - c.x) * nx + (p.z / 100 - c.z) * nz < 0) {
        nx = -nx; nz = -nz;
      }
      const observer = location.search.includes('player=2');
      if (observer) {
        move(c.x + nx * 3, 4.88, c.z + nz * 3);
        window.__debugCam.set([c.x + nx * 7 + dx, c.y + 3.8, c.z + nz * 7 + dz], [c.x, c.y + 0.8, c.z], 60);
      } else if (mode === 'clearance') {
        // At the terminus the train reverses. Its former tail is now the leading car.
        const last = train().cars.filter(car => car.y > -30).at(-1);
        const x = last.x + dx / length * 2.5, z = last.z + dz / length * 2.5;
        move(x, rowY(line, train().along / 100) + PLAYER_R + 0.2, z);
        face(last.x, last.z);
      } else {
        move(c.x + nx * 2.12, 4.88, c.z + nz * 2.12);
        face(c.x,c.z);
      }
    };
    const oppositeRail = () => {
      const s = train().along / 100;
      const p = rowWorld(line, s, -2, { x: 0, z: 0 });
      window.__debugCam.set([p.x, rowY(line, s) + 2.5, p.z], [-1620, 9, -986], 62);
    };
    const platform = () => window.__debugCam.set([-1584.2, 9.5, -979.35], [-1620, 9, -986], 58);
    window.__routeTrain = { state, stage, oppositeRail, platform, faceLantern: () => face(-1620, -986) };
    stage('wait');
  `);

  const read = 'window.__routeTrain.state()';
  if (notch) {
    await until(read + '?.phase === 1 && ' + read + '?.remaining < 230 && ' + read + '?.remaining > 55', 65000);
    await rider.eval("window.__routeTrain.stage('ride')");
    await sleep(750);
    if (!(await rider.eval<TrainState | null>('return ' + read))?.riding)
      throw new Error('Player never settled on the moving car');
    for (const distance of [95, 65, 43, 20, 7]) {
      await until(read + '?.remaining < ' + distance, 35000);
      await rider.eval('window.__routeTrain.faceLantern()');
      await pages[1]!.eval('window.__routeTrain.oppositeRail()');
      await pair('Notch within ' + distance + ' m · rider / other rail sightline', 'approach-' + distance, read);
    }
    await until(read + '?.phase === 0', 20000);
    await rider.eval('window.__routeTrain.faceLantern()');
    await pages[1]!.eval('window.__routeTrain.platform()');
    await pair('Lantern Notch · stopped / platform at standing height', 'notch-stop', read);
    return;
  }

  await until(read + '?.phase === 0', 70000);
  await onBoth(`window.__routeTrain.stage(${JSON.stringify(variant)})`);
  await sleep(550);
  await pair('Port Quay · train standing', 'standing', read);
  const before = await rider.eval<TrainState>('return ' + read);
  if (before.phase !== 0) throw new Error('Missed the standing window');
  await until(read + '?.tick >= ' + (before.deadline - 9), 12000);
  if (variant === 'board') {
    console.log('BOARD INPUT', await rider.eval('return ' + read));
    await rider.down('KeyW');
    try {
      await rider.key('Space', 120);
      await rider.waitFor(
        `(() => {
          const s = ${read};
          return s && Math.hypot(s.player[0] - s.coach.x, s.player[2] - s.coach.z) < 0.72;
        })()`,
        { timeout: 900, step: 30 },
      );
    } finally {
      await rider.up('KeyW');
    }
    await rider.waitFor(read + '?.riding', { timeout: 1400, step: 30 });
  }
  await pair(
    variant === 'board' ? 'Boarding input at dwell end' : 'Standing on the rail at dwell end',
    'deadline',
    read,
  );
  await until(read + '?.phase === 1', 100000);
  await sleep(500);
  await pair('Port Quay · departure', 'departure', read);
}
