import path from 'node:path';
import type { TestEvent } from 'node:test/reporters';

const SLOW_FILE_SECONDS = 30;

/** Secondary local reporter. Keep the spec reporter and the runner's exit status. */
export default async function* slowServerTests(events: AsyncIterable<TestEvent>) {
  for await (const { type, data } of events) {
    if (process.env.CI || type !== 'test:complete' || !data.file || path.resolve(data.name) !== data.file) continue;
    // The file-process event includes imports and setup as well as every test case.
    const seconds = data.details.duration_ms / 1000;
    if (seconds > SLOW_FILE_SECONDS)
      yield `Warning: slow server test file ${data.name} took ${seconds.toFixed(1)}s (over ${SLOW_FILE_SECONDS}s). Check for expensive setup or uncached seed builds.\n`;
  }
}
