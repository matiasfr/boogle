import { enterGame, sleep } from '../lib.ts';
import type { Proof } from './run.ts';

type Position = [number, number, number];
type Sample = {
  ms: number;
  tick: number;
  p: Position;
  v: Position;
  peer: Position | null;
  input: boolean;
  down: boolean;
  ground: boolean;
  ready: boolean;
  placements: number;
};
const read = 'window.__stackSamples?.at(-1)';
const probe = `
  if (!window.__stackSamples) {
    const samples = window.__stackSamples = [];
    const { physicsTime, teleportCount } = await import('/src/physics/engine.ts');
    const { coverLifted } = await import('/src/boot/cover-hold.ts');
    const { input } = await import('/src/player/input-state.ts');
    let previous = -1;
    function sample() {
      const app = window.boogle, me=app?.me, b=me?.body;
      const physics = physicsTime();
      if (b && me.entered && (physics !== previous || !samples.length)) {
        previous = physics;
        const target = [...app.remotes.values()].find((r) => r.entered)?.target;
        const p = b.position, v=b.velocity;
        samples.push({ms:performance.timeOrigin+performance.now(), tick:app.sync.world.tick,
          p:[p.x,p.y,p.z], v:[v.x,v.y,v.z], peer:target ? [target.x,target.y,target.z] : null,
          input:!!(input.keys.size || input.stickX || input.stickY), down:me.down,
          ground:me.coyote>0, ready:coverLifted(), placements:teleportCount(b)});
        if (samples.length > 1800) samples.shift();
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  }
`;
const move = (p: Position) => `
  const { teleport } = await import('/src/physics/engine.ts');
  const b = window.boogle.me.body;
  teleport(b, ...${JSON.stringify(p)});
  b.velocity.set(0,0,0);
`;
const view = (x: number, y: number, z: number) =>
  `window.__debugCam.set([${x + 7},${y + 3.7},${z + 6}],[${x - 0.5},${y + 0.6},${z + 0.5}],53);`;

export async function run({ pages, until, onBoth, pair, variant }: Proof) {
  const [resident, arrival] = pages as [Proof['pages'][number], Proof['pages'][number]];
  await onBoth(probe);
  let condition: string;
  let topic: string;
  if (variant?.startsWith('fall')) {
    topic = 'First fall';
    const y = await resident.eval<number>('return window.boogle.me.body.position.y');
    await onBoth(view(986, y, -162.5));
    condition = 's.down && s.ground';
    if (variant.startsWith('fall-on')) {
      topic = 'First fall onto occupied footprint';
      // The control run identified the untouched fall's footprint. Occupy it once the cart has committed this run.
      if ((await arrival.waitFor(read + '?.p[1] > 85', { timeout: 12000 })) < 0)
        throw new Error('Guest never started the opening fall');
      const x = 984.99255;
      const z = -160.71326;
      await resident.eval(move([x, y, z]));
    }
  } else if (variant === 'reload') {
    topic = 'Reload onto occupied saved spot';
    await until(read + '?.ground && ' + read + '?.ready');
    const saved = await arrival.eval<Position>('return ' + read + '.p');
    const shot = view(...saved);
    await resident.eval(shot);
    // Keep the returning player's actual saved pose. Move the resident there after the old page leaves.
    await arrival.ctx.addInitScript({
      content: `
        const timer = setInterval(async () => {
          if (!window.boogle?.sync || !window.__debugCam) return;
          clearInterval(timer);
          ${shot}
          try { ${probe} } catch(error) { console.error(error); }
        }, 15);
      `,
    });
    await arrival.page.route(
      '**/src/boot/index.ts*',
      async (route) => {
        await resident.eval(move(saved));
        await sleep(750);
        await route.continue();
      },
      { times: 1 },
    );
    await arrival.page.reload({ waitUntil: 'domcontentloaded' });
    await enterGame(arrival.page, 60000);
    await arrival.page.addStyleTag({ content: '.splash { display: none !important }' });
    condition = `s.ready && s.ground && Math.hypot(s.p[0]-(${saved[0]}),s.p[2]-(${saved[2]}))<6`;
    console.log('SAVED', saved);
  } else if (variant === 'respawn') {
    topic = 'Fall-through respawn';
    await until(read + '?.ground && ' + read + '?.ready');
    const spawn = await resident.eval<Position>(`
      const { SPAWN } = await import('/src/constants.ts');
      const { groundHeight } = await import('/src/island/heights.ts');
      return [SPAWN.x, groundHeight(SPAWN.x,SPAWN.z)+0.85, SPAWN.z];
    `);
    await resident.eval(move(spawn));
    await arrival.eval(move([spawn[0] + 7, spawn[1] + 0.2, spawn[2]]));
    await onBoth(view(...spawn));
    await sleep(1500);
    const baseline = await arrival.eval<Sample>('return ' + read);
    if (!baseline.peer || Math.hypot(baseline.peer[0] - spawn[0], baseline.peer[2] - spawn[2]) > 0.25)
      throw new Error('Resident did not appear at the respawn point: ' + JSON.stringify(baseline));
    // Stage the below-world pose after the terrain net. The normal fall check owns the return.
    await arrival.eval(`
      const { onFrame } = await import('/src/loop.ts');
      const { teleport } = await import('/src/physics/engine.ts');
      let armed = true;
      onFrame(() => {
        if (!armed) return;
        armed = false;
        const b = window.boogle.me.body;
        teleport(b, ${spawn[0] + 7}, -26, ${spawn[2]});
        b.velocity.set(0,0,0);
      }, { phase: 'world', order: -291 });
    `);
    condition = `s.ms>${baseline.ms} && s.placements>${baseline.placements} && s.p[1]>-10 &&
      Math.hypot(s.p[0]-${spawn[0]},s.p[2]-${spawn[2]})<4`;
  } else {
    throw new Error('Choose fall, reload or respawn');
  }
  const event = `window.__stackSamples?.find((s) => ${condition})`;
  if ((await arrival.waitFor(event, { step: 25, timeout: 65000 })) < 0) {
    console.log('LAST', await onBoth('return ' + read));
    throw new Error('Did not see ' + topic + ' at its destination');
  }
  const anchor = await arrival.eval<Sample>('return ' + event);
  console.log('ARRIVAL', JSON.stringify({ topic, anchor }));
  const at = [0, 500, 1500, 5000];
  for (const ms of at) {
    const track = variant === 'fall-on-track' && ms > 0;
    await sleep(Math.max(0, anchor.ms + ms - Date.now() - (track ? 45 : 0)));
    if (track) {
      const p = await resident.eval<Position>('return ' + read + '.p');
      await resident.eval(view(...p));
      await sleep(Math.max(25, anchor.ms + ms - Date.now()));
    }
    const elapsed = (Date.now() - anchor.ms) / 1000;
    await pair(topic + ' · +' + elapsed.toFixed(2) + ' s', 't' + ms, read);
  }
  const evidence = await onBoth(`return window.__stackSamples.filter((s) => s.ms >= ${anchor.ms}-1000 &&
    s.ms <= ${anchor.ms}+5200);`);
  console.log('TRAIL', JSON.stringify({ anchor: anchor.ms, evidence }));
}
