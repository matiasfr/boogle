// Production-bundle pilot. The deadline runs outside Chromium so a blocked graph builder cannot hang the test.
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import { chromium } from 'playwright';
import type { packageProbe } from '../test/helpers/becsy-probe.ts';
declare const Pilot: { packageProbe: typeof packageProbe };

const bundle = await build({
  mode: 'production',
  logLevel: 'warn',
  plugins: [
    {
      name: 'becsy-pilot-entry',
      resolveId(id) {
        if (id === 'virtual:becsy-pilot') return '\0becsy-pilot';
      },
      load(id) {
        if (id === '\0becsy-pilot')
          return "import { packageProbe } from '/test/helpers/becsy-probe.ts'; globalThis.Pilot = {packageProbe};";
      },
    },
  ],
  build: {
    write: false,
    rolldownOptions: { input: { pilot: 'virtual:becsy-pilot' } },
  },
});
const output = Array.isArray(bundle) ? bundle[0] : bundle;
if (!output || !('output' in output)) throw new Error('expected a production bundle');
const chunks = output.output.filter((file) => file.type === 'chunk');
const entry = chunks.find((chunk) => chunk.name === 'pilot' && chunk.isEntry);
if (!entry || !chunks.some((chunk) => Object.keys(chunk.modules).some((id) => id.endsWith('/src/main.ts'))))
  throw new Error('expected the game and pilot in one production build');
const browser = await chromium.launch();
const deadline = setTimeout(() => {
  void browser.close();
}, 10000);
try {
  const page = await browser.newPage();
  await page.route('https://pilot.invalid/**', (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (!name)
      return route.fulfill({
        contentType: 'text/html',
        body: '<script type="module" src="/' + entry.fileName + '"></script>',
      });
    const chunk = chunks.find((chunk) => chunk.fileName === name);
    return chunk ? route.fulfill({ contentType: 'text/javascript', body: chunk.code }) : route.abort();
  });
  await page.goto('https://pilot.invalid/');
  const report = await page.evaluate(() => Pilot.packageProbe());
  assert.deepEqual(report.values, [13, 29]);
  assert.equal(report.survivor, 29);
  assert.match(report.write, /didn't mark component .+ as writeable/);
  assert.match(report.cycle, /Precedence cycles detected/);
  console.log({
    ...report,
    bytes: Buffer.byteLength(entry.code),
    gzipBytes: gzipSync(entry.code).length,
    imports: entry.imports,
  });
} finally {
  clearTimeout(deadline);
  await browser.close();
}
