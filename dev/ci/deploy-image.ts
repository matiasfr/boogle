// The test job enforces boot success and the main-branch token guard before this job starts.
import { appendFileSync } from 'node:fs';

export function deployImagePath(env: NodeJS.ProcessEnv, checkout: string | undefined) {
  const { APP, BUILD, GITHUB_SHA, IMAGE_APP, IMAGE_CHECKOUT, IMAGE_BUILD, IMAGE_DIGEST } = env;
  if (!APP || !BUILD || !checkout || checkout !== GITHUB_SHA) throw new Error('Invalid deploy checkout, app or build');
  for (const [field, actual, expected] of [
    ['app', IMAGE_APP, APP],
    ['checkout', IMAGE_CHECKOUT, checkout],
    ['build', IMAGE_BUILD, BUILD],
  ]) {
    if (actual && actual !== expected) throw new Error(`Image ${field} mismatch: expected ${expected}, got ${actual}`);
  }
  if (IMAGE_DIGEST && !/^sha256:[0-9a-f]{64}$/.test(IMAGE_DIGEST)) throw new Error('Invalid image manifest digest');

  const missing = Object.entries({ app: IMAGE_APP, checkout: IMAGE_CHECKOUT, build: IMAGE_BUILD, digest: IMAGE_DIGEST })
    .filter(([, value]) => !value)
    .map(([field]) => field);
  if (env.DISABLE_IMAGE_PROMOTION?.toLowerCase() === 'true')
    return { path: 'remote', notice: 'Selected the remote Fly build (promotion disabled).' };
  if (!missing.length) {
    if (env.PUBLICATION === 'success')
      return { path: 'promote', notice: `Selected the promoted CI image for build ${BUILD} (${IMAGE_DIGEST}).` };
    return {
      path: 'remote',
      notice: `Selected the remote Fly build (publication ${env.PUBLICATION || 'unavailable'}).`,
    };
  }
  const reason =
    env.GREEN_TREE === 'true' ? 'green CI tree, no local image' : `publication ${env.PUBLICATION || 'unavailable'}`;
  return { path: 'remote', notice: `Selected the remote Fly build (${reason}, missing ${missing.join(', ')}).` };
}

if (import.meta.main) {
  const { GITHUB_SHA, BUILD, IMAGE_DIGEST, GITHUB_OUTPUT } = process.env;
  console.log(`Event SHA=${GITHUB_SHA} serverBuild()=${BUILD} pushed digest=${IMAGE_DIGEST || '(none)'}`);
  const { path, notice } = deployImagePath(process.env, process.argv[2]);
  console.log(`::notice::${notice}`);
  appendFileSync(GITHUB_OUTPUT!, `path=${path}\n`);
}
