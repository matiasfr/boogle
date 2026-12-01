import fs from 'node:fs';
import assert from 'node:assert/strict';
import { sourceModule } from '../../dev/level/source.ts';
import type { createWorksBoard } from '../../src/entities/railway/works-board-state.ts';
import { roomWorks, WORKS_STEPS, type RoomWorks } from '../../src/sim/railway-queries-room.ts';
import * as giftReads from '../../src/sim/railway-queries-gift.ts';
import { LINE2_STATIONS } from '../../src/sim/railway-line2-layout.ts';
import { cart } from '../../src/sim/railway-rows.ts';

export async function observeWorks(
  read: unknown,
  confirmed: () => Parameters<typeof roomWorks>[0],
  paint?: ReturnType<typeof createWorksBoard>,
) {
  const sites: string[] = [];
  let thanks: string[] = [];
  const shells = Object.fromEntries(
    'createRailwayBreaker createRailwayWorks createRailwayRoundhouse createRailwayCrossing createRingSteel createLegView createRailwayFootings createRailwayRailhead createRailwayLeaf createRingMeet createRingFolk createStationGuides createBoilerInstall'
      .split(' ')
      .map((name) => [name, () => ({ points: [], update() {} })]),
  );
  const { createRailwayWorksLive } = sourceModule<{
    createRailwayWorksLive(
      adapter: unknown,
      owner: unknown,
      deps: unknown,
    ): Promise<{ update(dt: number): void; intakePennant(id: string): unknown }>;
  }>(
    fs
      .readFileSync('src/entities/railway/works-live.ts', 'utf8')
      .replace("import('../../render/part-geometry.ts')", 'Promise.resolve({})'),
    {
      ...shells,
      ...giftReads,
      LINE2_STATIONS,
      cart,
      roomWorks,
      WORKS_STEPS,
      railwayMirror: { confirmed },
      rules: { roster: { indexOf: (pid: string) => ['a', 'b'].indexOf(pid), nameOf: (i: number) => ['a', 'b'][i] } },
      islandGround: () => ({}),
      createDockPost: () => ({ retry() {} }),
      createRouteGuides: () => ({
        read: (w: ReturnType<typeof confirmed>, work: RoomWorks) => {
          assert.equal(w, confirmed());
          assert.equal(work.site, roomWorks(w).site);
        },
        update() {},
      }),
      createWorksBoard: () => (work: RoomWorks, names: string[], cargo?: [number, number, number?]) => {
        paint?.(work, names, cargo);
        sites.push(work.site);
        thanks = names;
      },
      createWorksSignal: () => (work: RoomWorks) => {
        sites.push(work.site);
        return { visible: !work.done, position: work.at };
      },
    },
  );
  const mounted = await createRailwayWorksLive({ read }, {}, {});
  return { update: () => mounted.update(0), intakePennant: mounted.intakePennant, sites, thanks: () => thanks };
}
