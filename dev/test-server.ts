import type { TestEvent } from 'node:test/reporters';

const SLOW_TEST_MS = 30_000;

/** Secondary local reporter. Keep the spec reporter and the runner's exit status. */
export default async function* slowServerTests(events: AsyncIterable<TestEvent>) {
  for await (const event of events) {
    if (process.env.CI || (event.type !== 'test:pass' && event.type !== 'test:fail')) continue;
    const { details, file, name } = event.data;
    if (details.type === 'suite' || details.duration_ms <= SLOW_TEST_MS) continue;
    const seconds = (details.duration_ms / 1000).toFixed(1);
    yield `Warning: slow server test took ${seconds}s (over 30s): ${name}${file ? ` (${file})` : ''}\n`;
  }
}
