// Deployment identity only: Pages supplies the server source commit, which can predate the Pages commit.
const MINUTE_MS = 60_000;
const POLL_MS = 15000;

export function smokeBudget(mode = 'short') {
  if (mode !== 'short' && mode !== 'long') throw new Error(`Unknown Smoke wait mode ${mode}`);
  const waitMinutes = mode === 'long' ? 100 : 24;
  return { waitMinutes, scriptMinutes: waitMinutes + 2 };
}

export async function waitForServerBuild(
  expected: string,
  {
    readBuild,
    waitMinutes,
    now = () => performance.now(),
    sleep = (ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  }: {
    readBuild: (timeoutMs: number) => Promise<string>;
    waitMinutes: number;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
  },
) {
  const started = now();
  const waitMs = waitMinutes * MINUTE_MS;
  const until = started + waitMs;
  let probedAt = started;
  let actual = '<no response>';
  let lastProbe = 'no response';
  for (let probe = started; probe < until; probe = now()) {
    probedAt = probe;
    try {
      actual = (await readBuild(Math.min(5000, until - probedAt))) || '<empty>';
      if (actual === expected && now() <= until) return actual;
      lastProbe = actual === expected ? 'matching commit arrived after the deadline' : `wrong commit ${actual}`;
    } catch (error) {
      lastProbe = `endpoint unavailable: ${String(error)}`;
    }
    const delay = Math.min(probedAt + POLL_MS, until) - now();
    if (delay > 0) await sleep(delay);
  }
  throw new Error(
    `server deployment did not converge within ${waitMs / 1000}s: expected source commit ${expected}; ` +
      `last reported commit ${actual}; last probe at +${((probedAt - started) / 1000).toFixed(3)}s: ${lastProbe}. ` +
      'Check deploy-server.yml for a failed, cancelled or superseded deploy before rerunning Smoke.',
  );
}
