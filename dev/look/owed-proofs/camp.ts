import type { Proof } from './run.ts';
import { sleep } from '../lib.ts';

export async function run({ pages, onBoth, until, pair }: Proof) {
  const guest = pages[1]!;
  await onBoth(`
    const { railReady, railBack, rw } = await import('/dev/look/rail-read.ts');
    const { me, cam } = await import('/src/player/player.ts');
    const { teleport } = await import('/src/physics/engine.ts');
    const { H } = await import('/src/place/terrain.ts');
    const { scene } = await import('/src/render/scene.ts');
    const { worksBoardRows } = await import('/src/entities/railway/works-board-state.ts');
    const { HALL_BOARD, HALL } = await import('/src/place/home-station.ts');
    const { ORIGIN } = await import('/src/place/layout.ts');
    const { boardToward } = await import('/src/entities/railway/works-board-state.ts');
    const { interactTarget } = await import('/src/player/hands.ts');
    const { railwayCommands } = await import('/src/entities/railway/state.ts');
    const { cart } = await import('/src/sim/railway-rows.ts');
    const { haltYardStock } = await import('/src/sim/railway-queries-yard.ts');
    if (!(await railReady())) throw new Error('Camp seed did not mount');
    const x = 1013.60, z = -138.10;
    const guest = location.search.includes('player=2');
    const move = (x, z, y = H(x,z) + 0.87) => {
      teleport(me.body, x, y, z);
      me.body.velocity.set(0, 0, 0);
    };
    const findBin = async () => {
      for (const radius of [2.7, 1.9, 3.6]) {
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6;
          const px = x + radius * Math.sin(a), pz = z + radius * Math.cos(a);
          move(px, pz);
          cam.yaw = Math.atan2(px - x, pz - z);
          me.yaw = cam.yaw;
          await new Promise((resolve) => setTimeout(resolve, 100));
          const target = interactTarget();
          if (target?.id === 'halt-yard-1-0' && target.run) return target;
        }
      }
      throw new Error('Camp log bin prompt was never in reach');
    };
    move(x + (guest ? -2 : 3), z + 2);
    const bin = () => {
      const p = me.body.position;
      window.__debugCam.set([p.x + (guest ? 3.9 : 4.2), H(x,z) + 3.1, p.z + 4.4], [x, H(x,z) + 0.8, z], 52);
    };
    const board = (hall) => {
      const at = hall ? { x: HALL_BOARD.x + ORIGIN.x, z: HALL_BOARD.z } : boardToward(0, 1, {x, z});
      if (!at) throw new Error('Camp platform works board missing');
      if (hall) move(at.x - 2, at.z, HALL.floor + 0.9);
      const boards = [];
      scene.traverse((node) => {
        if (node.name === 'railway:works-board') {
          const p = node.getWorldPosition(node.position.clone());
          boards.push({node,p,dist:Math.hypot(p.x - at.x,p.z - at.z)});
        }
      });
      const {node,p} = boards.sort((a,b) => a.dist-b.dist)[0];
      const n = node.position.clone().set(0,0,1).applyQuaternion(node.getWorldQuaternion(node.quaternion.clone()));
      p.y += hall ? 0.65 : 0;
      const eye = p.clone().addScaledVector(n, hall ? 2.65 : 1.25);
      console.log('CAMP BOARD',JSON.stringify({hall, pos:p.toArray(), eye:eye.toArray(), parentVisible:node.parent.visible}));
      window.__debugCam.set(eye.toArray(), p.toArray(), 43);
    };
    window.__camp = {
      take: async () => { (await findBin()).run(); bin(); },
      give: () => { const t = interactTarget(); if (t?.id !== 'halt-yard-1-0' || t.note !== '8 logs') throw new Error('Wrong Camp gift prompt: ' + JSON.stringify(t)); t.run(); },
      bin, board, state: () => ({ tick: window.boogle.sync.world.tick, carry: railBack().carry, bin: haltYardStock(rw(),1,0),
        rows: worksBoardRows({x,z}), cart: cart(rw()).giftGivers.length / 2,
        pending: railwayCommands().read.pending() })
    };
  `);
  await guest.eval('await window.__camp.take()');
  await sleep(1100);
  const ready = await guest.eval<{ carry: number }>('return window.__camp.state()');
  if (ready.carry !== 8) throw new Error('Guest did not pick up the eight logs: ' + JSON.stringify(ready));
  await onBoth('window.__camp.bin()');
  await guest.eval('window.__camp.give()');
  await until('window.__camp.state().rows.some((row) => row.includes("8 queued"))', 5000);
  await pair('Camp log bin · eight logs given', 'gift', 'window.__camp.state()');
  await onBoth('window.__camp.board(false)');
  await sleep(220);
  await pair('Camp platform · before loading', 'platform', 'window.__camp.state()');
  await onBoth('window.__camp.board(true)');
  await until('window.__camp.state().cart === 8', 240000);
  await pair('Home hall · eight aboard', 'hall', 'window.__camp.state()');
}
