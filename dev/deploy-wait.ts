// Deployment identity only: Pages supplies both its client commit and the server source commit.
const MINUTE_MS = 60_000;
const POLL_MS = 15000;
const FULL_SHA = /^[\da-f]{40}$/i;

export function supersededPagesNotice(
  expected: string,
  live: unknown,
  isNewerClientBuild: (ancestor: string, descendant: string) => boolean,
) {
  if (!FULL_SHA.test(expected) || typeof live !== 'string' || !FULL_SHA.test(live)) {
    throw new Error('Pages deployed commit: expected a full commit SHA for both builds');
  }
  const ancestor = expected.toLowerCase();
  const descendant = live.toLowerCase();
  if (ancestor === descendant) return;
  if (!isNewerClientBuild(ancestor, descendant)) {
    throw new Error(
      `Pages deployed commit: expected ${expected}, found ${live}; could not prove a newer client build on origin/main`,
    );
  }
  return `Smoke superseded: expected Pages build ${expected}; live Pages build ${live} is a strict descendant.`;
}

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
  const elapsed = (at: number) => `+${((at - started) / 1000).toFixed(3)}s`;
  let probedAt = started;
  let lastBuild = '<no response>';
  let lastProbe = 'no response';
  for (let probe = started; probe < until; probe = now()) {
    probedAt = probe;
    try {
      const build = await readBuild(Math.min(5000, until - probedAt));
      const observedAt = now();
      if (build) lastBuild = `${build} at ${elapsed(observedAt)}`;
      const actual = build || '<empty>';
      if (actual === expected && observedAt <= until) return actual;
      lastProbe = actual === expected ? 'matching commit arrived after the deadline' : `wrong commit ${actual}`;
    } catch (error) {
      lastProbe = `endpoint unavailable: ${String(error)}`;
    }
    const delay = Math.min(probedAt + POLL_MS, until) - now();
    if (delay > 0) await sleep(delay);
  }
  throw new Error(
    `server deployment did not converge within ${waitMs / 1000}s: expected source commit ${expected}; ` +
      `last reported commit ${lastBuild}; last probe at ${elapsed(probedAt)}: ${lastProbe}. ` +
      'Check deploy-server.yml for a failed, cancelled or superseded deploy before rerunning Smoke.',
  );
}
