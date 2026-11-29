import fs from 'node:fs';
import path from 'node:path';
import { Game, launch, reportGfxErrors, scratchPage, startStack, sleep } from '../lib.ts';
import { acquireBotSlot, slotRecord, wasShared } from '../bot-queue.ts';
import { machineLoad } from '../machine-load.ts';
import { startCoopWarp } from '../coop-warp.ts';
import { writeRailSeed } from '../rail-seed.ts';

const [proof = 'camp', variant] = process.argv.slice(2);
const trainCases = [
  ['train', 'board'],
  ['train', 'clearance'],
  ['train', 'notch'],
] as const;
const cases: readonly (readonly [string, string?])[] =
  proof === 'route'
    ? [['walk', 'quay'], ['walk', 'canopy'], ...trainCases, ['shuffle']]
    : proof === 'route-trains'
      ? trainCases
      : [[proof, variant]];

class ClockFailure extends Error {}

const lease = await acquireBotSlot(undefined, console.log, false, { kind: 'exclusive' });
try {
  for (const [name, option] of cases) {
    try {
      try {
        await capture(name, option);
      } catch (error) {
        if (!(error instanceof ClockFailure) || process.argv.includes('--single-attempt')) throw error;
        console.error('CLOCK RETRY', name, option, error);
        await capture(name, option);
      }
    } catch (error) {
      if (cases.length === 1) throw error;
      process.exitCode = 1;
      console.error('CASE FAILED', name, option, error);
    }
  }
} finally {
  lease.release();
}

async function capture(proof: string, variant?: string) {
  const out = path.resolve('.look', variant && proof !== 'camp' ? proof + '-' + variant : proof);
  fs.mkdirSync(out, { recursive: true });
  const rows: { title: string; files: string[] }[] = [];
  const pages: Game[] = [];
  const room = 'owed-' + Date.now().toString(36);
  const stack = await startStack({ dataRoot: path.resolve('.look'), warp: true });
  const browser = await launch({ sharedLease: true }).catch(async (error: unknown) => {
    await stack.close();
    throw error;
  });
  const onBoth = (code: string) => Promise.all(pages.map((page) => page.eval(code)));
  async function until(code: string, limit = 30000) {
    const end = Date.now() + limit;
    while (Date.now() < end) {
      if ((await onBoth('return !!(' + code + ')')).every(Boolean)) return;
      await sleep(50);
    }
    throw new Error('Timed out waiting for ' + code);
  }
  async function pair(title: string, label: string, read = 'window.boogle.sync.world.tick') {
    const before = await onBoth('return ' + read);
    const files = await Promise.all(pages.map((page) => page.still(label)));
    const after = await onBoth('return ' + read);
    console.log('FRAME ' + JSON.stringify({ title, before, after, load: machineLoad() }));
    rows.push({ title, files });
  }
  async function sheet() {
    if (!rows.length) return;
    const data = rows.map(({ title, files }) => ({
      title,
      images: files.map((file) => 'data:image/png;base64,' + fs.readFileSync(file, 'base64')),
    }));
    const jpg = await scratchPage(pages[0]!, (page) =>
      page.evaluate(async (bands) => {
        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = bands.length * 424;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#202625';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = 'bold 17px system-ui';
        for (const [row, band] of bands.entries()) {
          const top = row * 424;
          ctx.fillStyle = '#fff4dd';
          ctx.fillText(band.title + '  /  Player 1 left · Player 2 right', 10, top + 22);
          for (const [col, uri] of band.images.entries()) {
            const img = new Image();
            img.src = uri;
            await img.decode();
            ctx.drawImage(img, col * 600, top + 32, 598, 390);
          }
        }
        return canvas.toDataURL('image/jpeg', 0.94).split(',')[1]!;
      }, data),
    );
    fs.writeFileSync(path.join(out, 'sheet.jpg'), Buffer.from(jpg, 'base64'));
  }
  let clock: Awaited<ReturnType<typeof startCoopWarp>> | undefined;
  let failure: { error: unknown } | undefined;
  try {
    console.log('START', proof, variant, 'LOAD', machineLoad(), 'SLOT', JSON.stringify(slotRecord()));
    const witness = (await import('./' + proof + '.ts')) as {
      run: (proof: Proof) => Promise<void>;
      prepare?: (dataDir: string, room: string, variant?: string) => Promise<void>;
    };
    if (witness.prepare) await witness.prepare(stack.dataDir!, room, variant);
    else if (proof === 'camp' && variant) await writeRailSeed(stack.dataDir!, room, variant);
    for (const i of [1, 2]) {
      pages.push(
        await Game.open(browser, stack, {
          size: [600, 390],
          hud: true,
          room,
          out,
          name: i === 1 ? 'Friend' : 'Guest',
          prefix: 'p' + i + '-',
          query:
            'shot=play&player=' + i + (proof === 'stacked' && variant?.startsWith('fall') && i === 2 ? '&intro=1' : ''),
        }),
      );
    }
    await until('window.boogle.remotes.size === 1');
    const record = path.join(out, 'clock.json');
    clock = await startCoopWarp(pages, stack.clockUrl, 1, record);
    await witness.run({ pages, onBoth, until, pair, variant });
    const checks = await Promise.all(pages.map((page) => page.fps()));
    reportGfxErrors(pages);
    const errors = pages.flatMap((page) => page.healthErrors());
    console.log('COMPLETED FRAMES/S', checks, 'FINAL LOAD', machineLoad(), 'SHARED', wasShared());
    if (errors.length || pages.some((page) => page.gfx !== 'webgpu') || checks.some((fps) => fps <= 0))
      throw new Error(JSON.stringify(errors));
  } catch (error) {
    failure = { error };
  }
  try {
    if (clock) {
      await clock.stop();
      console.log('HARNESS CLOCK PASS');
    }
  } catch (error) {
    failure = { error: new ClockFailure('Harness clock failed', { cause: error }) };
  } finally {
    try {
      await sheet();
    } finally {
      try {
        await browser.close();
      } finally {
        await stack.close();
      }
    }
  }
  if (failure) throw failure.error;
}

export type Proof = {
  pages: Game[];
  variant: string | undefined;
  onBoth: (code: string) => Promise<unknown[]>;
  until: (code: string, limit?: number) => Promise<void>;
  pair: (title: string, label: string, read?: string) => Promise<void>;
};
