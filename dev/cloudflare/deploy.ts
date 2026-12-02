// Build the site as deploy.yml does and deploy dist/ to Cloudflare as an assets-only Worker (cloudflare.config.ts).
// One command, from any shell (the build env is set here, so Git Bash cannot rewrite BASE=/ into a Windows path):
//
//   npm run deploy:cloudflare                 build, add dev/cloudflare/_headers, `cf deploy dist`
//   npm run deploy:cloudflare -- --skip-build deploy the dist/ already built (still copies _headers)
//   npm run deploy:cloudflare -- --dry-run    build and check, upload nothing
//
// Signs in as whoever `cf auth whoami` names, or CLOUDFLARE_API_TOKEN (+ CLOUDFLARE_ACCOUNT_ID) in CI.
// VITE_BOOGLE_SERVER defaults to the production room server; set it to deploy a build that talks to another one.
// The server accepts only the origins in its ALLOWED_ORIGINS, so a test address (*.workers.dev) boots but cannot join
// a room until that origin is allowed (docs/hosting/cloudflare.md).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CF_VERSION = '1.0.0-rc.7';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const skipBuild = args.includes('--skip-build');
const dryRun = args.includes('--dry-run');

const run = (cmd: string, cmdArgs: string[], env: NodeJS.ProcessEnv = process.env) =>
  execFileSync(cmd, cmdArgs, { cwd: root, stdio: 'inherit', env, shell: process.platform === 'win32' });

if (!skipBuild) {
  const build = execFileSync(process.execPath, ['dev/client-build.ts'], { cwd: root, encoding: 'utf8' }).trim();
  if (build.length !== 40) throw new Error(`No client build commit: '${build}'`);
  run('npm', ['run', 'build'], {
    ...process.env,
    BASE: '/',
    VITE_BOOGLE_SERVER: process.env.VITE_BOOGLE_SERVER || 'https://boogle-server.fly.dev',
    VITE_BUILD: build,
  });
}

const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) throw new Error('dist/index.html is missing: build first');
copyFileSync(join(root, 'dev/cloudflare/_headers'), join(dist, '_headers'));

run('npx', ['--yes', `cf@${CF_VERSION}`, 'deploy', 'dist', ...(dryRun ? ['--dry-run'] : [])]);
