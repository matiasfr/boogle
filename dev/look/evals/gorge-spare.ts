// npm run look -- --rail-seed gorge-steel-half --eval dev/look/evals/gorge-spare.ts --real --cam -86.61,5.7,-2013.26 --look -92.69,5.2,-2016.93 --size 1200x800 --fov 44 --warm 2 --wall 190 --name gorge-steel-count --question "Does the complete steel count fit the board at eight?"
// Mount the actual town around the player before the requested camera frames the board or dive.
const { railReady } = await import('/dev/look/rail-read.ts' as string);
const { me } = await import('/src/player/player.ts' as string);
const { gorgeAt } = await import('/src/sim/railway-route.ts' as string);
const { teleport } = await import('/src/physics/engine.ts' as string);
const { routeAreas } = await import('/src/entities/route-greybox/state.ts' as string);
if (!(await railReady()) || !me.body) throw new Error('Railway or body unavailable');
const spot = gorgeAt(-2, -10, 4.5);
teleport(me.body, spot.x, spot.y, spot.z);
const timeout = performance.now() + 30000;
while (!routeAreas.get('gorge')?.mounted && performance.now() < timeout) await new Promise((r) => setTimeout(r, 50));
if (!routeAreas.get('gorge')?.mounted) throw new Error('Gorge is unloaded');
export {};
