import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/webgpu';
import { sourceFunction } from '../dev/level/source.ts';
import { pickInteract } from '../src/sim/interact-pick.ts';
import { PLOT_KIND, TRADE } from '../src/sim/railway-trade-layout.ts';
import { PLOT_NAMES } from '../src/place/railway-names.ts';
import { RING_HANGOUT, ringAt } from '../src/sim/railway-ring-layout.ts';
import type { Interactable } from '../src/player/hands.ts';
import { advanceHold } from '../src/components/hold/view.ts';
import { FAR, ORIGIN } from '../src/place/layout.ts';
import { RING_CONES } from '../src/proto/greybox/ring-cones.ts';
import { createIslandGround } from '../src/entities/ring-island/ground.ts';
import { growingLines, paintBoard } from '../src/entities/town/plot-board.ts';

function boardView(money: number) {
  let ready = true;
  let fenceVisible = false;
  const ground = createIslandGround(RING_CONES, { x: FAR.x + ORIGIN.x, z: FAR.z + ORIGIN.z });
  const floor = RING_HANGOUT.floor / 100;
  function hangoutPoint(u: number, lat: number, y: number) {
    const p = ringAt(RING_HANGOUT.u + 100 * u, RING_HANGOUT.lat + 100 * lat);
    return new THREE.Vector3(p.x / 100, floor + y, p.z / 100);
  }
  const position = hangoutPoint(-0.12, 4, 0);
  position.y = ground.islandH(position.x, position.z) + 0.45;
  const bell = hangoutPoint(1.2, 4, 0);
  const ahead = bell.clone().sub(position).setY(0).normalize();
  const targets: Interactable[] = [];
  const pick = () => pickInteract(targets, position.x, position.z, ahead.x, ahead.z);
  let preview = 0,
    bought = 0;
  const plot = { at: -1, kind: 0 };
  const world = {
    lookup: () => 16,
    single: () => 0,
    get: (_: unknown, id: number) => (id === 16 ? plot : { boogles: money }),
  };
  const create = sourceFunction<
    (
      owner: unknown,
      terrain: unknown,
      slot: number,
      targets: Interactable[],
      cue: { board(): void },
    ) => { update(ctx: { dt: number }): void }
  >('src/entities/ring-island/town-plots.ts', 'createPlot', {
    THREE,
    PLOT_KIND,
    PLOT_NAMES,
    TRADE,
    floor,
    yaw: 0,
    RING_HANGOUT,
    ringAt,
    me: { body: { position } },
    Till: {},
    Plot: {},
    advanceHold,
    plotsStaked: () => [0],
    plotPrice: () => 150,
    railwayWorldRead: () => ({ ready: () => ready, world: () => world, tick: () => 100, trade: () => ({}) }),
    railwayCommands: () => ({
      buy: (_: number, kind: number) => {
        bought = kind;
      },
    }),
    interactTarget: pick,
    townGreeting: () => () => {},
    fixedTelescope: () => ({ stepBack() {} }),
    paintBoard() {},
    offerLines: () => [],
    createChoiceCues: () => (_offered: boolean, _ready: boolean, focus: number) => focus,
    plotFence: () => (visible: boolean) => {
      fenceVisible = visible;
    },
    createHangoutBuilding: (_owner: unknown, _ground: unknown, tower: boolean) => ({
      construction: () => false,
      preview(on: boolean) {
        if (on) preview = tower ? PLOT_KIND.lookout : PLOT_KIND.bell;
      },
    }),
    instantiate: (_key: string, _placement: unknown, opts: { handlers: Record<string, () => Interactable[]> }) => ({
      setEnabled() {},
      root: new THREE.Group(),
      relabel() {},
      targets: () => opts.handlers['town.plot-buy']!(),
    }),
  });
  const plotView = create({ add() {}, cleanup() {} }, ground, 16, targets, { board() {} });
  const view = {
    update(ctx: { dt: number }) {
      targets.length = 0;
      plotView.update(ctx);
    },
  };
  view.update({ dt: 0 });
  return {
    disconnect: () => {
      ready = false;
    },
    fenceVisible: () => fenceVisible,
    position,
    targets,
    pick,
    view,
    preview: () => preview,
    bought: () => bought,
  };
}

test('the building preview matches the permanent purchase when facing the other board', () => {
  const v = boardView(150);
  assert.equal(v.targets.length, 2);
  const preview = v.preview();
  v.pick()!.run!();
  for (let frame = 0; frame < 61; frame++) v.view.update({ dt: 1 / 60 });
  assert.equal(v.bought(), PLOT_KIND.bell);
  assert.equal(preview, v.bought());
});

test('an unaffordable Ring board yields Interact to a nearby runnable target', () => {
  const v = boardView(0);
  const talk = { at: v.position.clone().add(new THREE.Vector3(1.6, 0, 0)), id: 'talk', verb: 'Talk', run() {} };
  assert.ok(v.targets.every((t) => t.blocked));
  v.targets.push(talk);
  assert.equal(v.pick()?.id, talk.id);
});

test('Ring clears its offer fence when the room reader loses readiness', () => {
  const v = boardView(150);
  assert.equal(v.fenceVisible(), true);
  v.disconnect();
  v.view.update({ dt: 0 });
  assert.equal(v.fenceVisible(), false);
});

test('the half-staked Ring progress board fits the stone count on its face', () => {
  const ground = createIslandGround(RING_CONES, { x: FAR.x + ORIGIN.x, z: FAR.z + ORIGIN.z });
  const cw = 1024,
    ch = Math.round((cw * 0.65) / 1.2);
  let countPainted: boolean;
  let boardLines: string[] = [];
  const ink = {
    font: '',
    measureText(line: string) {
      // Advance of the shipped heading in Figtree Latin 900, in units of font size.
      const em = line === '[Placeholder: Stone 8 / 16]' ? 12.424 : line.length * 0.5;
      return { width: em * Number(this.font.match(/([\d.]+)px/)?.[1]) };
    },
    fillText(line: string, _x: number, _y: number, maxWidth = Infinity) {
      if (!line.includes('8 / 16')) return;
      countPainted = true;
      assert.ok(Math.min(this.measureText(line).width, maxWidth) <= cw, 'stake progress spills off the board');
    },
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    arc() {},
    fill() {},
  };
  const defaultPaint = sourceFunction<typeof paintBoard>('src/prefab/builders/greybox-label.ts', 'paint', {
    PAINT: { ground: '', ink: '', rim: '' },
  });
  const create = sourceFunction<(...args: unknown[]) => { update(w: unknown, visible: boolean): void }>(
    'src/entities/town/freight-stake.ts',
    'freightStake',
    {
      THREE,
      paintBoard,
      growingLines,
      TRADE,
      town: () => ({ stone: 8, steel: 8, copper: 8, giftStone: 0 }),
      accounts: () => [],
      createPrefabBatch: () => ({ mesh: { setColorAt() {} } }),
      instantiate: (_key: string, _placement: unknown, options: { paintLabel?: typeof paintBoard }) => ({
        setEnabled() {},
        relabel(_key: string, lines: string[]) {
          boardLines = lines;
          (options.paintLabel ?? defaultPaint)({ cw, ch, g: ink as unknown as CanvasRenderingContext2D }, lines);
        },
      }),
    },
  );
  for (const hub of [1, 2, 3]) {
    countPainted = false;
    create({}, ground, () => new THREE.Vector3(), 0, hub).update({}, true);
    assert.ok(countPainted);
    assert.ok(boardLines.includes(`[Placeholder: ${['Stone', 'Steel', 'Copper'][hub - 1]} 8 / 16]`));
    assert.match(boardLines.at(-1)!, [/Quarry trains/, /Ringworks trains/, /High Gorge trains bring copper/][hub - 1]!);
  }
});

test('every Ring stone count and three long donor names fit inside the rim', () => {
  const cw = 1024,
    ch = 555;
  const rows: string[] = [];
  const ink = {
    font: '',
    measureText(text: string) {
      return { width: text.length * Number(this.font.match(/([\d.]+)px/)![1]) };
    },
    fillText(text: string, x: number, y: number) {
      const half = this.measureText(text).width / 2;
      assert.ok(x - half >= cw * 0.04 && x + half <= cw * 0.96);
      assert.ok(y > ch * 0.04 && y < ch * 0.96);
      rows.push(text);
    },
    fillRect() {},
    strokeRect() {},
    arc: () => assert.fail('stone boards have no log glyph'),
  };
  for (let n = 0; n <= 16; n++) {
    const heading = `[Placeholder: Stone ${n} / 16]`;
    for (const thanks of ['', '[Placeholder: Thanks WWWWWWWWWWWWWWWW, MMMMMMMMMMMMMMMM, WWWWWWWWWWWWWWWW]']) {
      rows.length = 0;
      paintBoard({ cw, ch, g: ink as unknown as CanvasRenderingContext2D }, [heading, thanks], 'stone');
      assert.equal(rows[0], heading);
      assert.equal(rows.slice(1).join(' '), thanks);
      assert.ok(rows.every(Boolean));
    }
  }
});
