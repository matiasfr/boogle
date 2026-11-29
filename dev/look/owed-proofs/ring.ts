import assert from 'node:assert/strict';
import { createStore } from '../../../server/src/store.ts';
import { SERVER_ID } from '../../../src/net/ids.ts';
import { town } from '../../../src/sim/railway-rows.ts';
import { act, advance } from '../../../src/sim/railway-seed-route.ts';
import { buildSeedWorld } from '../../../src/sim/railway-seeds.ts';
import { PLOT_KIND, TRADE } from '../../../src/sim/railway-trade-layout.ts';
import { railwayRoomId } from '../../../src/world/railway-namespace.ts';
import { sleep } from '../lib.ts';
import { seedDoc } from '../ring-mid-seed.ts';
import type { Proof } from './run.ts';

export async function prepare(dataDir: string, room: string) {
  const seed = buildSeedWorld('ring-joined');
  assert.equal(act(seed, 'a', 'rail.buy', { id: 16, kind: PLOT_KIND.lookout }), 1);
  const limit = seed.t + 20000;
  while (town(seed.w, 1).stone < 16 && seed.t < limit) advance(seed, 10);
  assert.ok(town(seed.w, 1).stone >= 16);
  assert.equal(act(seed, 'a', 'rail.buy', { id: 17, kind: PLOT_KIND.ringtoss }), 1);
  advance(seed, TRADE.buildTicks + 20);
  const store = createStore({ dataDir, maxRooms: 2 });
  await store.init();
  const result = await store.write(railwayRoomId(room), {
    ...(await seedDoc(seed)),
    writerId: SERVER_ID,
    updatedAt: new Date().toISOString(),
  });
  assert.equal(result.status, 200);
}

export async function run({ pages, onBoth, until, pair }: Proof) {
  const thrower = pages[0]!;
  await onBoth(`
    const { railReady } = await import('/dev/look/rail-read.ts');
    const { me, cam, followEye } = await import('/src/player/player.ts');
    const { teleport } = await import('/src/physics/engine.ts');
    const { handPosition } = await import('/src/player/state.ts');
    const { releasePoint } = await import('/src/player/throw.ts');
    const { interactTarget } = await import('/src/player/hands.ts');
    const { ringAt, RING_HANGOUT_2 } = await import('/src/sim/railway-ring-layout.ts');
    const { islandGround } = await import('/src/entities/ring-island/state.ts');
    const { ringTossSync: sync } = await import('/src/entities/ring-island/ring-toss-sync.ts');
    const { getAudio } = await import('/src/render/audio.ts');
    const { scene } = await import('/src/render/scene.ts');
    if (!(await railReady())) throw new Error('Railway not ready');
    const ground = await islandGround();
    const map = RING_HANGOUT_2;
    const point = (u, lat) => {
      const p = ringAt(map.u + u, map.lat + lat);
      return { x: p.x / 100, z: p.z / 100 };
    };
    const peg = point(180, 310), post = point(240, 600);
    const postY = ground.islandH(post.x, post.z);
    const dx = post.x-peg.x, dz = post.z-peg.z, dist = Math.hypot(dx,dz);
    const ux = dx/dist, uz = dz/dist;
    const active = location.search.includes('player=1');
    const x = peg.x - ux * 1.1 + (active ? 0 : uz * 1.75);
    const z = peg.z - uz * 1.1 - (active ? 0 : ux * 1.75);
    teleport(me.body, x, ground.islandH(x,z)+0.9,z);
    me.body.velocity.set(0,0,0);
    cam.yaw = me.yaw = Math.atan2(x-peg.x,z-peg.z);
    const look = [peg.x + dx * 0.55, postY + 0.75, peg.z + dz * 0.55];
    window.__debugCam.set([look[0]+uz*5.3-ux*3.2,look[1]+2.6,look[2]-ux*5.3-uz*3.2],look,44);
    const cues = [], oscillators = [];
    const originalUpdate = sync.update;
    sync.update = function () {
      const hit = originalUpdate.call(this);
      if (hit >= 0) cues.push({hit, ms: performance.now()});
      return hit;
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      if (this.type === 'triangle' && [880, 1100, 1320].includes(this.frequency.value))
        oscillators.push({hz:this.frequency.value, ms:performance.now()});
      return start.apply(this,args);
    };
    const ringMesh = () => {
      let mesh;
      scene.traverse((node) => {
        if (node.geometry?.type === 'TorusGeometry' && node.geometry.parameters.radius === 0.34 &&
            node.parent?.visible && Math.hypot(node.position.x-peg.x,node.position.z-peg.z)<15) mesh=node;
      });
      return mesh;
    };
    window.__ringProof = {
      ready: () => !!ringMesh(),
      pick: () => {
        const t = interactTarget();
        if (t?.id !== 'ring.toss.pick') throw new Error('Expected pick target: ' + t?.id);
        t.run();
      },
      throw: () => {
        const t = interactTarget();
        if (t?.id !== 'ring.toss.throw') throw new Error('Expected throw target: ' + t?.id);
        const { p } = releasePoint(null);
        // Aim the native quick toss at the centre of the first post's descending crossing.
        // No ring pose or velocity is assigned by the capture.
        const x = post.x-p.x, z=post.z-p.z, h=postY+0.9-p.y;
        let seconds=0.1;
        const rises = (s) => (h+7.5*(s*s-s/60))/s-1.5;
        while (Math.hypot(x/seconds, rises(seconds),z/seconds)>8 && seconds<1) seconds+=0.0001;
        const direction = p.clone().set(x/seconds,rises(seconds),z/seconds).normalize();
        const scale=0.12*direction.y+Math.sqrt(1-0.12**2+(0.12*direction.y)**2);
        direction.multiplyScalar(scale).y-=0.12;
        followEye.copy(p);
        cam.yaw=Math.atan2(-direction.x,-direction.z);
        cam.pitch=Math.asin(direction.y);
        t.run();
        t.release();
      },
      state: () => ({
        tick:window.boogle.sync.world.tick, ms:performance.now(), mode:sync.body.m, post:sync.body.post,
        p:sync.body.p, mesh:ringMesh()?.position.toArray(), hand:handPosition().toArray(), cues,
        oscillators, audio:getAudio('work')?.ctx.state, target:interactTarget()?.id
      })
    };
  `);
  await until('window.__ringProof.ready()');
  await thrower.eval('window.__ringProof.pick()');
  await until('window.__ringProof.state().mode === 1');
  await pair('Held ring', 'held', 'window.__ringProof.state()');
  await thrower.eval('window.__ringProof.throw()');
  await until('window.__ringProof.state().mode === 3', 6000);
  await pair('First shared landing read', 'landing', 'window.__ringProof.state()');
  await sleep(1400);
  await pair('Rest on first scoring post', 'rest', 'window.__ringProof.state()');
  await until('window.__ringProof.state().post === 0', 1000);
}
