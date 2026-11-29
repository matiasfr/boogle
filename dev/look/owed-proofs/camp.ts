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
    const { interactTarget } = await import('/src/player/hands.ts');
    const { cart, qjob } = await import('/src/sim/railway-rows.ts');
    const { haltYardStock } = await import('/src/sim/railway-queries-yard.ts');
    const { CART_PHASE } = await import('/src/sim/railway-cart.ts');
    const { campMarked, CAMP_YARD } = await import('/src/sim/railway-queries-gift.ts');
    const { HALT_YARDS } = await import('/src/sim/railway-yard-layout.ts');
    const { haltFrame } = await import('/src/prefab/halt-deck.ts');
    if (!(await railReady())) throw new Error('Camp seed did not mount');
    const x = 1013.60, z = -138.10;
    const guest = location.search.includes('player=2');
    const move = (x, z, y = H(x,z) + 0.87) => {
      teleport(me.body, x, y, z);
      me.body.velocity.set(0, 0, 0);
    };
    const findBin = async (gift = false) => {
      for (const radius of [2.7, 1.9, 3.6]) {
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6;
          const px = x + radius * Math.sin(a), pz = z + radius * Math.cos(a);
          move(px, pz);
          cam.yaw = Math.atan2(px - x, pz - z);
          me.yaw = cam.yaw;
          await new Promise((resolve) => setTimeout(resolve, 100));
          const target = interactTarget();
          if (target?.id === 'halt-yard-1-0' && target.run && (!gift || target.note === '8 logs')) return target;
        }
      }
      throw new Error('Camp log bin prompt was never in reach');
    };
    const yard = HALT_YARDS[CAMP_YARD];
    const bx = yard.x / 100, bz = yard.z / 100, by = H(bx, bz);
    const { c, yaw } = haltFrame(1, false);
    const side = (c.x - bx) * Math.cos(yaw) - (c.z - bz) * Math.sin(yaw) >= 0 ? 1 : -1;
    const nx = side * Math.cos(yaw), nz = -side * Math.sin(yaw);
    const sx = bx - 0.85 * nx, sz = bz - 0.85 * nz;
    const rack = () => {
      if (!guest) move(sx - 0.8 * nx, sz - 0.8 * nz);
      window.__debugCam.set([sx + 3.35 * nx, by + 1.65, sz + 3.35 * nz], [sx, by + 1.16, sz], 52);
    };
    const board = () => {
      const at = { x: HALL_BOARD.x + ORIGIN.x, z: HALL_BOARD.z };
      const boards = [];
      scene.traverse((node) => {
        if (node.name === 'railway:works-board') {
          const p = node.getWorldPosition(node.position.clone());
          boards.push({node,p,dist:Math.hypot(p.x - at.x,p.z - at.z)});
        }
      });
      const {node,p} = boards.sort((a,b) => a.dist-b.dist)[0];
      const n = node.position.clone().set(0,0,1).applyQuaternion(node.getWorldQuaternion(node.quaternion.clone()));
      // The post face starts 0.65 m above the floor and is 1.65 m tall.
      p.y += 0.65 + 1.65 / 2;
      const eye = p.clone().addScaledVector(n, 2.85);
      const behindCamera = eye.clone().addScaledVector(n, 2);
      move(behindCamera.x, behindCamera.z, HALL.floor + 0.9);
      window.__debugCam.set(eye.toArray(), p.toArray(), 43);
    };
    const sign = scene.children.flatMap(function walk(node) {
      if (Math.hypot(node.position.x - sx, node.position.y - by - 1.2, node.position.z - sz) < 0.001) return [node];
      return node.children.flatMap(walk);
    })[0];
    if (!sign) throw new Error('Could not locate Camp rack sign');
    window.__camp = {
      take: async () => { (await findBin()).run(); },
      give: async () => {
        const target = await findBin(true);
        const before = window.__camp.state();
        if (before.phase !== 'HOME' && before.phase !== 'BACK') throw new Error('Missed stocking cart return: ' + JSON.stringify(before));
        target.run();
        return before;
      },
      rack, board, state: () => {
        const w = rw(), c = cart(w), bill = qjob(w, 1);
        return { tick: window.boogle.sync.world.tick, carry: railBack().carry, bin: haltYardStock(w, 1, 0),
          rows: worksBoardRows({x,z}), queued: campMarked(w, 1), aboard: c.giftGivers.length / 2,
          phase: Object.keys(CART_PHASE).find((key) => CART_PHASE[key] === c.phase), pin: c.giftJob,
          stock: bill.stock, delivered: bill.delivered, signVisible: sign.visible };
      }
    };
  `);
  const state = 'window.__camp.state()';
  await guest.eval('await window.__camp.take()');
  await until(state + '.phase === "HOME" || ' + state + '.phase === "BACK"', 30000);
  console.log('GIVE BEFORE', JSON.stringify(await onBoth('return ' + state)));
  console.log('GIVE AT', JSON.stringify(await guest.eval('return await window.__camp.give()')));
  await onBoth('window.__camp.rack()');
  await until(state + '.queued === 8', 5000);
  await pair('Camp rack · first eight queued read', 'queued-first', state);
  await until(state + '.signVisible', 3000);
  await pair('Camp rack · eight queued', 'queued', state);
  await guest.page.setViewportSize({ width: 390, height: 844 });
  await sleep(350);
  console.log('PORTRAIT BEFORE', JSON.stringify(await onBoth('return ' + state)));
  await guest.still('queued-390');
  console.log('PORTRAIT AFTER', JSON.stringify(await onBoth('return ' + state)));
  await guest.page.setViewportSize({ width: 600, height: 390 });
  await until(state + '.aboard === 8', 240000);
  await sleep(250);
  await pair('Camp rack · after pickup', 'rack-cleared', state);
  await guest.page.setViewportSize({ width: 390, height: 844 });
  await sleep(250);
  await guest.still('cleared-390');
  await guest.page.setViewportSize({ width: 600, height: 390 });
  await onBoth('window.__camp.board()');
  await sleep(250);
  await pair('Home hall · eight aboard', 'aboard', state);
  await until(state + '.stock === 8 && ' + state + '.aboard === 0', 240000);
  await sleep(250);
  await pair('Home hall · delivered', 'delivered', state);
}
