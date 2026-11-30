// Production-bundle pilot. The deadline runs outside Chromium so a blocked graph builder cannot hang the test.
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import { chromium } from 'playwright';
import type { packageProbe } from '../test/helpers/becsy-probe.ts';
declare const Pilot: { packageProbe: typeof packageProbe };

const bundle = await build({
  configFile: false,
  mode: 'production',
  build: {
    write: false,
    minify: true,
    lib: { entry: 'test/helpers/becsy-probe.ts', name: 'Pilot', formats: ['iife'] },
  },
});
const output = Array.isArray(bundle) ? bundle[0] : bundle;
if (!output || !('output' in output)) throw new Error('expected a production bundle');
const code = output.output[0].code;
const browser = await chromium.launch();
const deadline = setTimeout(() => {
  void browser.close();
}, 10000);
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: code });
  const report = await page.evaluate(() => Pilot.packageProbe());
  assert.deepEqual(report.values, [13, 29]);
  assert.equal(report.survivor, 29);
  assert.match(report.write, /didn't mark component .+ as writeable/);
  assert.match(report.cycle, /Precedence cycles detected/);
  console.log({ ...report, bytes: Buffer.byteLength(code), gzipBytes: gzipSync(code).length });
} finally {
  clearTimeout(deadline);
  await browser.close();
}
