// The caves: walk in at the south mouth, through the hub and the mine, out of the east mouth; check the underground pond. Physics is stepped directly in the page (fast and repeatable).
import type { T } from './run.ts';
const STEP_ROUTE = `
  const { GROUP } = await import('/src/physics/physics.ts');
  const { stepFixed, getMask } = await import('/src/physics/engine.ts');
  const { SEGMENTS } = await import('/src/pois/caves/network.ts');
  const { caveSd } = await import('/src/pois/caves/mesh.ts');
  const { groundHeight } = await import('/src/island/terrain.ts');
  const { me } = window.boogle;
  const seg = (a, b) => SEGMENTS.find((s) => s.from === a && s.to === b).pts.map((p) => [p.x, p.z]);
  const route = [[-31.5, -70.6], ...seg('south', 'hub').slice(0, -1), [-49, -89.5], ...seg('hub', 'mine').slice(1, -1),
    [-36.5, -92.5], ...seg('mine', 'east').slice(1), [-17, -95]];
  const b = me.body;
  b.position.set(-31, groundHeight(-31, -69.5) + 1.2, -69.5);
  b.previousPosition.set(b.position.x, b.position.y, b.position.z);
  b.velocity.set(0, 0, 0);
  let w = 0, best = Infinity, bestAt = 0, stuck = 0, wentIn = false, sank = 0;
  for (let k = 0; k < 60 * 120 && w < route.length; k++) {
    if (k % 120 === 0) await new Promise((r) => setTimeout(r, 0)); // let the browser breathe
    const [tx, tz] = route[w];
    const dx = tx - b.position.x, dz = tz - b.position.z, d = Math.hypot(dx, dz);
    if (d < 1.3) { w++; best = Infinity; bestAt = k; continue; }
    if (d < best - 0.3) { best = d; bestAt = k; }
    if (k - bestAt > 240) { stuck++; w++; best = Infinity; bestAt = k; continue; }
    me.wish.set(dx / d, 0, dz / d);
    stepFixed();
    if (!(getMask(b) & GROUP.SCENERY)) {
      wentIn = true;
      sank = Math.max(sank, 0.45 + caveSd(b.position.x, b.position.y, b.position.z)); // > 0: centre below its rest height
    }
  }
  me.wish.set(0, 0, 0);
  return { reached: w, of: route.length, stuck, wentIn, outside: !!(getMask(b) & GROUP.SCENERY), sank: +sank.toFixed(2) };`;

export default {
  island: true, // the classic island by the court (run.ts)
  about: 'walk through the caves; check the underground pond',
  async run(t: T) {
    const g = await t.open({ name: 'caver', size: [480, 300] });
    const ready = await g.waitFor(`(async () => (await import('/src/pois/caves/index.ts')).cavesReady())()`, {
      timeout: 60000,
    });
    t.check('the caves are built in the background', ready >= 0, ready + ' ms');
    const rooms = await g.eval(`
      const { inCave } = await import('/src/pois/caves/index.ts');
      const { NODES } = await import('/src/pois/caves/network.ts');
      const out = [];
      for (const [id, n] of Object.entries(NODES)) {
        if (n.kind === 'mouth') continue;
        const [rx, , rz] = n.r ?? n.half;
        for (let k = 0; k < 24; k++) {
          const a = k * 2.399, f = 0.25 + 0.5 * ((k * 7) % 10) / 10;
          const x = n.x + Math.cos(a) * rx * f, z = n.z + Math.sin(a) * rz * f;
          if (!inCave(x, n.y + 1.6, z)) out.push([id, +x.toFixed(1), +z.toFixed(1)]);
        }
      }
      return out;`);
    t.check('every chamber counts as underground all the way through', rooms.length === 0, JSON.stringify(rooms));
    const walk = await g.eval(STEP_ROUTE);
    t.check(
      'walked from the south mouth to the east mouth',
      walk.reached === walk.of && !walk.stuck,
      JSON.stringify(walk),
    );
    t.check('switched to the cave colliders inside and back outside', walk.wentIn && walk.outside);
    t.check('never sank into the cave floor', walk.sank < 0.25, walk.sank + ' m');
    const pond = await g.eval(`
      const { waterField } = await import('/src/physics/water-field.ts');
      const { POND } = await import('/src/pois/caves/network.ts');
      const sample = waterField.sampleAt('cave-check', { x: POND.x, y: POND.level, z: POND.z });
      return { id: sample.bodyId, height: sample.height, level: POND.level };`);
    t.check(
      'the underground pond has water at its surface',
      pond.id === 'cave-pond' && pond.height === pond.level,
      JSON.stringify(pond),
    );
    await g.view({ cam: [-46, 5.9, -84.5], look: [-50.5, 5, -89] }, 72);
    await t.sleep(1500);
    t.check('hub still', true, await g.still('hub'));
    await g.view({ cam: [-58, 6.4, -87.5], look: [-65, 3, -90] }, 72);
    await t.sleep(1500);
    t.check('pond still', true, await g.still('pond'));
  },
};
