import { createStore } from '../../../server/src/store.ts';
import { SERVER_ID } from '../../../src/net/ids.ts';
import { visitorHz } from '../../../src/place/visitor-path.ts';
import { advance } from '../../../src/sim/railway-seed-route.ts';
import { buildSeedWorld } from '../../../src/sim/railway-seeds.ts';
import { railwayRoomId } from '../../../src/world/railway-namespace.ts';
import { enterGame } from '../lib.ts';
import { seedDoc } from '../ring-mid-seed.ts';
import type { Proof } from './run.ts';

const period = 240 * visitorHz;

export async function prepare(dataDir: string, room: string) {
  const seed = buildSeedWorld('gorge-reached');
  const nextPass = (Math.floor(seed.t / period) + 1) * period;
  advance(seed, nextPass - 200 - seed.t);
  const doc = await seedDoc(seed);
  const store = createStore({ dataDir, maxRooms: 2 });
  await store.init();
  const result = await store.write(railwayRoomId(room), {
    ...doc,
    writerId: SERVER_ID,
    updatedAt: new Date().toISOString(),
  });
  if (result.status !== 200) throw new Error('Crossing seed refused: ' + result.status);
  console.log('Crossing seed', seed.t, 'next pass', nextPass);
}

type Reading = {
  tick: number;
  clock: number;
  ready: boolean;
  uncovered: boolean;
  visible: boolean;
  position: [number, number, number];
  yaw: number;
};

const probe = `
  const { scene } = await import('/src/render/scene.ts');
  const { railwayWorldRead } = await import('/src/entities/railway/state.ts');
  const { coverLifted } = await import('/src/boot/cover-hold.ts');
  const { crossing, visitorPose } = await import('/src/place/visitor-path.ts');
  const { SEA } = await import('/src/constants.ts');
  const { LINE2_END_S, line2World, line2Y } = await import('/src/entities/railway/line2-path.ts');
  const { teleport } = await import('/src/physics/engine.ts');
  const { me } = await import('/src/player/player.ts');
  const guest = location.search.includes('player=2');
  let nearest = Infinity, along = 0;
  const point = { x: 0, z: 0 };
  for (let s = 0; s < LINE2_END_S; s++) {
    line2World(s, 0, point);
    const distance = Math.hypot(point.x - crossing.x, point.z - crossing.z);
    if (distance < nearest) {
      nearest = distance;
      along = s;
    }
  }
  const s = along + (guest ? 2 : -2);
  const deck = line2World(s, 0, point);
  const deckY = line2Y(s);
  teleport(me.body, deck.x, deckY + 2, deck.z);
  window.__visitorPlayer = [deck.x, deckY, deck.z];
  window.__visitorCamera = (tick, water = false) => {
    const target = visitorPose(tick);
    window.__debugCam.set(
      water ? [target.x - 25, SEA + 0.85, target.z - 18] : [deck.x - 11, deckY - 2, deck.z],
      [target.x, SEA, target.z], water ? 65 : 52,
    );
  };
  const samples = window.__visitorSamples = new Map();
  let mesh, lastFrame = -1, last;
  const sample = () => {
    const frame = window.boogle.prof?.last.frames;
    if (frame !== lastFrame) {
      lastFrame = frame;
      const read = railwayWorldRead();
      mesh = mesh?.parent ? mesh : scene.getObjectByName('crossing-visitor');
      if (mesh && read) {
        const tick = window.boogle.sync.world.tick;
        last = {
          tick, clock: read.tickNow(), ready: read.status() === 'ready',
          uncovered: coverLifted(), visible: mesh.visible,
          position: mesh.position.toArray(), yaw: mesh.rotation.y,
        };
        if (!samples.has(tick) || (!samples.get(tick).uncovered && last.uncovered)) samples.set(tick, last);
        if (last.uncovered && !window.__visitorFirst) window.__visitorFirst = last;
        if (samples.size > 500) samples.delete(samples.keys().next().value);
      }
    }
    requestAnimationFrame(sample);
  };
  window.__visitorRead = () => last;
  requestAnimationFrame(sample);
`;

export async function run({ pages, onBoth, until, pair }: Proof) {
  await onBoth(probe);
  const read = 'window.__visitorRead?.()';
  await until(read + '?.ready && ' + read + '?.uncovered');
  console.log('DECK', await onBoth('return window.__visitorPlayer'));
  const [friend, guest] = pages;
  const current = await friend!.eval<number>(`return ${read}.clock`);
  const pass = (Math.floor(current / period) + (current % period < 40 ? 0 : 1)) * period;

  async function matched(label: string, target: number, reload = false) {
    const [left, right] = (await onBoth(
      `return Array.from(window.__visitorSamples.values()).filter(s => s.tick >= ${target} && s.ready && s.visible && s.uncovered)`,
    )) as Reading[][];
    const first = reload ? await guest!.eval<Reading>('return window.__visitorFirst') : undefined;
    const guestByTick = new Map(right!.map((sample) => [sample.tick, sample]));
    const a = left!.find((sample) => guestByTick.has(sample.tick));
    const b = a && guestByTick.get(a.tick);
    if (!a || !b) throw new Error('No matched rendered samples for ' + label);
    console.log(
      'MATCH ' +
        JSON.stringify({
          label,
          friend: a,
          guest: b,
          firstAfterReload: first,
          deltaM: Math.hypot(...a.position.map((value, index) => value - b.position[index]!)),
        }),
    );
  }

  for (const seconds of [5, 13, 22]) {
    const target = pass + seconds * visitorHz;
    await onBoth(`window.__visitorCamera(${target})`);
    await until(read + `?.tick >= ${target}`, 300000);
    await pair(`Crossing visitor · first pass, target tick ${target}`, 'pass-' + seconds, read);
    await matched('pass-' + seconds, target);
  }

  const reloadTick = pass + period + 35;
  await onBoth(`window.__visitorCamera(${reloadTick + 45})`);
  await until(read + `?.tick >= ${reloadTick}`, 300000);
  await pair('Crossing visitor · before Guest reloads', 'before-reload', read);
  await guest!.page.reload({ waitUntil: 'domcontentloaded' });
  await enterGame(guest!.page, 45000);
  await guest!.page.waitForFunction(() => window.boogle?.sync && window.__debugCam);
  await guest!
    .eval(
      `
    const { coverLifted: lifted } = await import('/src/boot/cover-hold.ts');
    const deadline = performance.now() + 10000;
    while (!lifted() && performance.now() < deadline) await new Promise(r => setTimeout(r, 25));
    if (!lifted()) throw new Error('Guest world stayed covered');
    const { x, y, z } = window.boogle.me.body.position;
    const spawn = [x, y, z];
    ${probe}
    window.__visitorCamera(${reloadTick + 45});
    return spawn;
  `,
    )
    .then((spawn) => console.log('RELOAD SPAWN', spawn));
  await until(read + '?.ready && ' + read + '?.uncovered', 45000);
  await pair('Crossing visitor · Guest back in the room', 'after-reload', read);
  if ((await guest!.eval<number>(`return ${read}.tick`)) >= pass + period + 350)
    throw new Error('Guest returned to the crossing after the surface window');
  await matched('after-reload', reloadTick, true);

  const waterTick = Math.max(pass + period + 170, (await friend!.eval<number>(`return ${read}.tick`)) + 2);
  if (waterTick < pass + period + 330) {
    await onBoth(`window.__visitorCamera(${waterTick}, true)`);
    await until(read + `?.tick >= ${waterTick}`);
    await pair('Crossing visitor · water-level view', 'water', read);
  }
}
