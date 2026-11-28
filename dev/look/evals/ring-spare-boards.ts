// npm run look -- --rail-seed ring-spare-staked --real --eval dev/look/evals/ring-spare-boards.ts --cam 1395.82,7.60,-836.34 --look 1392.20,12.3,-857.45 --fov 55 --size 1280x800 --warm 3 --wall 190 --name ring-spare-terrace --question "From the ramp foot are the two staked boards facing the approaching player?"
// The host bought the first plot and ran live trains until both loads arrived.
const { railReady, rw, town, plot } = (await import(
  '/dev/look/rail-read.ts' as string
)) as typeof import('../rail-read.ts');
const { me } = (await import('/src/player/player.ts' as string)) as typeof import('../../../src/player/player.ts');
const { teleport } = (await import(
  '/src/physics/engine.ts' as string
)) as typeof import('../../../src/physics/engine.ts');
const { summitPathFoot } = (await import(
  '/src/entities/ring-island/path.ts' as string
)) as typeof import('../../../src/entities/ring-island/path.ts');
const { islandGround, ringIslandNear } = (await import(
  '/src/entities/ring-island/state.ts' as string
)) as typeof import('../../../src/entities/ring-island/state.ts');
const { RING_HANGOUT_2_BOARD } = (await import(
  '/src/sim/railway-ring-layout.ts' as string
)) as typeof import('../../../src/sim/railway-ring-layout.ts');
if (!(await railReady()) || !me.body) throw new Error('Railway or body unavailable');
const w = rw();
if (town(w, 1).stone < 16 || plot(w, 16).kind !== 6 || plot(w, 17).at >= 0)
  throw new Error('Expected the spare Ring offer');
const p = summitPathFoot(),
  g = await islandGround();
const y = g.islandH(p.x, p.z);
// The camera stays at the ramp foot while the player stands behind it.
teleport(me.body, p.x, g.islandH(p.x, p.z + 4) + 1, p.z + 4);
window.__debugCam?.set([p.x, y + 1.55, p.z], [RING_HANGOUT_2_BOARD.x / 100, 12.3, RING_HANGOUT_2_BOARD.z / 100], 60);
const until = performance.now() + 30000;
while (!ringIslandNear.mounted && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, 50));
if (!ringIslandNear.mounted) throw new Error('Ring Island did not mount');
export {};
