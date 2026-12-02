// Is one commit later than another on origin/main's first-parent history? Smoke and the site gate (dev/site-gate.ts)
// use it to tell a superseded deploy from a wrong one.
import { spawnSync } from 'node:child_process';

export function isLaterOnMain(expected: string, live: string) {
  const main = 'refs/remotes/origin/main';
  const git = (...args: string[]) =>
    spawnSync('git', args, {
      encoding: 'utf8',
      timeout: 30_000,
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    });
  const inOrder = () => {
    const result = git('rev-list', '--first-parent', main);
    if (result.status !== 0) return false;
    const commits = result.stdout.trim().split(/\r?\n/);
    const liveIndex = commits.indexOf(live);
    return liveIndex >= 0 && liveIndex < commits.indexOf(expected);
  };
  // Fetch into the tracking ref even when both objects were already present locally.
  return inOrder() || (git('fetch', '--no-tags', 'origin', `+refs/heads/main:${main}`).status === 0 && inOrder());
}
