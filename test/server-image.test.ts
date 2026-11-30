// The server image carries only what server/Dockerfile copies. On 10 November a new shared import (src/net/rtc-wire.ts)
// built fine, passed every test from the full checkout and crash-looped on Fly with ERR_MODULE_NOT_FOUND. This walks the
// static imports the image runs (server/src/index.ts, and the seed prebuild the Dockerfile RUNs) and requires every file
// they reach to be in the three places that list the image's sources: the Dockerfile's COPY lines, the build identity
// in dev/server-build.ts and the deploy workflow's paths filter (server/README.md, "Continuous deploy").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { deployImagePath } from '../dev/ci/deploy-image.ts';
import { execFileSync, spawnSync } from 'node:child_process';
import { builtinModules } from 'node:module';
import { fileURLToPath } from 'node:url';
import { runtimeSpecifiers as specifiers } from '../dev/scan/parse.ts';
import { SERVER_IMAGE_PATHS } from '../dev/server-build.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
// The prepared Boogler land loader ships before the server starts calling it (players plan, step 3).
const ENTRIES = [
  'src/ecs/becsy-runtime.ts',
  'server/src/index.ts',
  'server/src/seeds/prebuild.ts',
  'server/src/host/land.ts',
  'src/world/boogler-brain.ts',
];
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const builtin = (spec: string) => spec.startsWith('node:') || builtinModules.includes(spec.split('/')[0]!);
const packageName = (spec: string) =>
  spec
    .split('/')
    .slice(0, spec.startsWith('@') ? 2 : 1)
    .join('/');

// Every repo file (relative, posix) the entries reach, plus bare package imports by the file that makes them.
function walk(): { files: Set<string>; bare: [string, string][] } {
  const files = new Set<string>();
  const bare: [string, string][] = [];
  const queue = [...ENTRIES];
  while (queue.length > 0) {
    const file = queue.pop()!;
    if (files.has(file)) continue;
    files.add(file);
    if (!file.endsWith('.ts')) continue;
    for (const spec of specifiers(read(file))) {
      if (builtin(spec)) continue;
      if (!spec.startsWith('.')) {
        bare.push([file, spec]);
        continue;
      }
      if (spec.endsWith('/')) continue; // a directory the code reads (server/seeds), not a module
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), spec));
      assert.ok(fs.existsSync(path.join(ROOT, target)), `${file} imports ${spec}, which does not exist`);
      queue.push(target);
    }
  }
  return { files, bare };
}

// A path entry covers a file when it names it or a directory above it (`dir/**` in a workflow filter).
const covers = (entry: string, file: string) => {
  const dir = entry.replace(/\/\*\*$/, '').replace(/\/$/, '');
  return file === dir || file.startsWith(`${dir}/`);
};

function dockerCopies(): string[] {
  const sources: string[] = [];
  for (const line of read('server/Dockerfile').split('\n')) {
    const words = line.trim().split(/\s+/);
    if (words[0] !== 'COPY' || words.some((w) => w.startsWith('--from'))) continue;
    sources.push(...words.slice(1, -1).filter((w) => !w.startsWith('--')));
  }
  return sources;
}

function dockerIgnored(): string[] {
  return read('.dockerignore')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('**/'));
}

function deployPaths(): string[] {
  const block = /\n {4}paths:\n((?: {6}- .*\n)+)/.exec(read('.github/workflows/deploy-server.yml'))?.[1] ?? '';
  return [...block.matchAll(/- '([^']+)'/g)].map((m) => m[1]!);
}

test('every file the server image runs is copied, in the build identity and in the deploy filter', () => {
  const { files } = walk();
  assert.ok(files.has('src/world/server-ops.ts'), 'the command boundary must be in the image import closure');
  assert.ok(files.has('src/world/boogler-land.json'), 'the Boogler bake must be in the server image import closure');
  assert.ok(files.has('src/world/heights.ts'), 'the shared height sampler must be in the server image import closure');
  assert.ok(files.has('src/math-pure.ts'), 'the height sampler math must be in the server image import closure');
  const lists = {
    'server/Dockerfile COPY': dockerCopies(),
    'dev/server-build.ts': [...SERVER_IMAGE_PATHS],
    'deploy-server.yml paths': deployPaths(),
  };
  for (const [name, entries] of Object.entries(lists)) assert.ok(entries.length > 3, `could not parse ${name}`);
  assert.ok([...files].filter((f) => !f.startsWith('server/')).length > 20, 'the walk reached too few shared files');
  const ignored = dockerIgnored();
  const missing: string[] = [];
  for (const file of [...files].sort()) {
    for (const [name, entries] of Object.entries(lists)) {
      if (!entries.some((e) => covers(e, file))) missing.push(`${file}: not in ${name}`);
    }
    const hidden = ignored.find((e) => covers(e, file));
    if (hidden) missing.push(`${file}: excluded by .dockerignore (${hidden})`);
  }
  assert.deepEqual(missing, [], 'add these to all three lists (server/README.md, "Continuous deploy")');
});

test('the build identity and deploy filter track the production inputs', () => {
  const inputs = [...dockerCopies(), 'server/Dockerfile', 'server/Dockerfile.dockerignore', 'server/fly.toml',
    '.dockerignore', '.nvmrc', '.github/workflows/deploy-server.yml', 'dev/server-build.ts',
    'dev/ci/docs-path.ts', 'dev/ci/deploy-image.ts', 'scripts/server-boot-check.sh'];
  assert.deepEqual([...SERVER_IMAGE_PATHS].sort(), inputs.sort());
  const patterns = inputs.map((file) =>
    fs.statSync(path.join(ROOT, file), { throwIfNoEntry: false })?.isDirectory() ? file + '/**' : file);
  const paths = deployPaths();
  assert.match(paths.pop() ?? '', /^!\*\*\/\*\.md$/);
  assert.deepEqual(paths.sort(), patterns.sort());
});

test('deploy boots the release image and publishes only from a successful, credentialed main run', () => {
  const [buildJob, deployJob] = read('.github/workflows/deploy-server.yml').split(/\r?\n {2}deploy:\r?\n/);
  assert.ok(buildJob && deployJob);
  const greenGatedSteps = buildJob.split('\n      - ').filter((step) => /\n {8}if: .*steps\.green/.test(step));
  assert.deepEqual(greenGatedSteps.map((step) => step.split('\n')[0]), ['run: npm ci', 'run: npm test']);
  for (const step of greenGatedSteps) assert.match(step, /^ {8}if: steps\.green\.outputs\.found != 'true'$/m);
  assert.match(buildJob, /fetch-depth: 0[\s\S]+console\.log\(serverBuild\(\)\)[\s\S]+empty serverBuild[\s\S]+docker build --platform linux\/amd64[^\n]+BOOGLE_BUILD=\$BUILD/);
  assert.doesNotMatch(buildJob, /ci-boot/);
  assert.match(buildJob, /scripts\/server-boot-check\.sh "\$image_id" "\$BUILD"/);
  assert.match(buildJob, /id: token\s+if: github\.ref == 'refs\/heads\/main'[\s\S]+if \[ -n "\$FLY_API_TOKEN" \]; then\s+echo "deploy=true"/);
  assert.match(buildJob, /id: registry\s+if: steps\.boot\.outcome == 'success' && steps\.token\.outputs\.deploy == 'true'/);
  assert.match(buildJob, /id: publish\s+if: github\.ref == 'refs\/heads\/main' && steps\.token\.outputs\.deploy == 'true' && steps\.registry\.outcome == 'success'\s+continue-on-error: true/);
  assert.match(buildJob, /flyctl auth docker[\s\S]+docker tag "\$BOOTED_ID"[\s\S]+time docker push --platform linux\/amd64[\s\S]+imagetools inspect --raw[\s\S]+!= "\$published"/);
  assert.match(buildJob, /- name: Reject contradictory registry evidence\s+if: steps\.publish\.outputs\.contradiction != ''\s+env:[\s\S]+?echo "::error::\$REASON"\s+exit 1(?:\n|$)/);
  assert.match(deployJob, /needs: test\s+if: needs\.test\.outputs\.deploy == 'true'/);
  assert.match(deployJob, /fetch-depth: 0[\s\S]+run: \*identify-build[\s\S]+run: \*pick-app/);
  for (const field of ['app', 'checkout', 'build', 'digest']) {
    assert.ok(buildJob.includes(field + ': ${{ steps.publish.outputs.' + field + ' }}'));
    assert.ok(deployJob.includes('IMAGE_' + field.toUpperCase() + ': ${{ needs.test.outputs.' + field + ' }}'));
  }
  assert.match(deployJob, /node dev\/ci\/deploy-image\.ts "\$\(git rev-parse HEAD\)"/);
  const [beforeRemote, remote] = deployJob.split('      - name: Build remotely and deploy');
  assert.ok(beforeRemote && remote);
  assert.match(beforeRemote, /path == 'promote'[\s\S]+flyctl deploy [^\n]+--image "registry.fly.io\/\$APP@\$DIGEST"/);
  assert.doesNotMatch(beforeRemote, /--build-arg|BOOGLE_BUILD/);
  assert.match(beforeRemote, /image_ref\.digest[\s\S]+\[\[ "\$actual" == "\$DIGEST" \]\]/);
  assert.match(remote, /!cancelled\(\) && \(steps\.promote\.outputs\.rolled_out == 'true' \|\| steps\.remote\.outcome == 'success'\)/);
  assert.match(remote, /steps\.promote\.outcome == 'failure'\s+run: flyctl deploy [^\n]+--remote-only --ha=false [^\n]+BOOGLE_BUILD=\$BUILD/);
});

test('a failed promotion gets a remote rollout and health check while a digest mismatch stays red', () => {
  const workflow = read('.github/workflows/deploy-server.yml');
  const step = (name: string) => workflow.split('      - name: ' + name + '\n')[1]?.split('\n      - ')[0] ?? '';
  const promote = step('Deploy the booted image');
  assert.match(promote, /continue-on-error: true/);
  assert.match(promote, /timeout-minutes: 6\s/);
  assert.match(promote, /flyctl deploy [^\n]+--image [^\n]+\s+echo "rolled_out=true"/);
  assert.doesNotMatch(promote, /machines list/);
  const verify = step('Check the deployed digest');
  assert.match(verify, /if: steps\.promote\.outcome == 'success'\s/);
  assert.match(verify, /flyctl machines list[\s\S]+\[\[ "\$actual" == "\$DIGEST" \]\]/);
  assert.doesNotMatch(verify, /continue-on-error/);
  assert.match(step('Build remotely and deploy'), /if: steps\.select\.outputs\.path == 'remote' \|\| steps\.promote\.outcome == 'failure'\s/);
  assert.match(step('Wait for /healthz'), /!cancelled\(\) && \(steps\.promote\.outputs\.rolled_out == 'true' \|\| steps\.remote\.outcome == 'success'\)/);
});

test('the deploy selector rejects partial contradictions and falls back on every missing output', () => {
  const inputs = {
    APP: 'test-app', BUILD: 'source', GITHUB_SHA: 'event', IMAGE_APP: 'test-app',
    IMAGE_CHECKOUT: 'event', IMAGE_BUILD: 'source', IMAGE_DIGEST: 'sha256:' + '1'.repeat(64),
    PUBLICATION: 'success',
  };
  const choose = (overrides: Record<string, string>) => deployImagePath({ ...inputs, ...overrides }, 'event');
    assert.deepEqual(choose({}), {
      path: 'promote',
      notice: `Selected the promoted CI image for build source (${inputs.IMAGE_DIGEST}).`,
    });
  for (const outcome of ['', 'skipped', 'cancelled']) assert.equal(choose({ PUBLICATION: outcome }).path, 'remote');
  for (const key of ['IMAGE_APP', 'IMAGE_CHECKOUT', 'IMAGE_BUILD', 'IMAGE_DIGEST']) {
    assert.equal(choose({ [key]: '' }).path, 'remote');
  }
  const absent = { IMAGE_APP: '', IMAGE_CHECKOUT: '', IMAGE_BUILD: '', IMAGE_DIGEST: '' };
    assert.match(choose({ ...absent, PUBLICATION: 'failure' }).notice!, /remote Fly build .*publication failure/);
  for (const key of ['IMAGE_APP', 'IMAGE_CHECKOUT', 'IMAGE_BUILD']) {
    assert.throws(() => choose({ [key]: 'stale', IMAGE_DIGEST: '' }), /mismatch/);
  }
  for (const invalid of ['latest', 'sha256:12']) {
    assert.throws(() => choose({ IMAGE_DIGEST: invalid, IMAGE_APP: '' }), /Invalid image manifest digest/);
  }
});

test('a failed publication cannot promote even when its outputs were already written', () => {
  const selection = deployImagePath({
    APP: 'game', IMAGE_APP: 'game', GITHUB_SHA: 'event', IMAGE_CHECKOUT: 'event',
    BUILD: 'source', IMAGE_BUILD: 'source', IMAGE_DIGEST: 'sha256:' + 'a'.repeat(64),
    PUBLICATION: 'failure',
  }, 'event');
  assert.equal(selection.path, 'remote');
});

test('the disable switch selects a remote build when only the deploy job is retried', () => {
  const selectorStep = read('.github/workflows/deploy-server.yml')
    .split('        id: select\n')[1]?.split('\n      - ')[0] ?? '';
  const switchName = selectorStep.match(/(\w+): \$\{\{ vars\.DISABLE_IMAGE_PROMOTION \}\}/)?.[1];
  const selection = deployImagePath({
    APP: 'game', IMAGE_APP: 'game', GITHUB_SHA: 'event', IMAGE_CHECKOUT: 'event',
    BUILD: 'source', IMAGE_BUILD: 'source', IMAGE_DIGEST: 'sha256:' + 'a'.repeat(64),
    PUBLICATION: 'success', ...(switchName ? { [switchName]: 'true' } : {}),
  }, 'event');
  assert.equal(selection.path, 'remote');
});

test('a deploy-only retry honors the same mixed-case disable value as the Actions publication gate', () => {
  const selection = deployImagePath({
    APP: 'game', IMAGE_APP: 'game', GITHUB_SHA: 'event', IMAGE_CHECKOUT: 'event',
    BUILD: 'source', IMAGE_BUILD: 'source', IMAGE_DIGEST: 'sha256:' + 'a'.repeat(64),
    PUBLICATION: 'success', DISABLE_IMAGE_PROMOTION: 'True',
  }, 'event');
  assert.equal(selection.path, 'remote');
});

// Exercise the two shell bodies with local command doubles. Docker 29's containerd
// store returns the manifest target from image inspect .Id even for just one platform.
function publishFixture(store: 'containerd' | 'classic' | 'different' | 'failed boot' | 'unreadable' | 'local index' | 'unresolvable' | 'unknown' | 'different config') {
  const workflow = read('.github/workflows/deploy-server.yml');
  const body = (id: string) => {
    const step = workflow.split('        id: ' + id + '\n')[1]?.split('\n      - ')[0];
    const script = step?.split('        run: |\n')[1];
    assert.ok(script, 'expected shell body for ' + id);
    return script.replace(/^ {10}/gm, '');
  };
  const config = 'sha256:' + '2'.repeat(64);
  const raw = JSON.stringify({ config: { digest: config } }) + '\n';
  const manifest = 'sha256:' + createHash('sha256').update(raw).digest('hex');
  // Docker can identify a local image by its index. A platform-only push publishes the child.
  const index = JSON.stringify({
    schemaVersion: 2, mediaType: 'application/vnd.oci.image.index.v1+json',
    manifests: [{ mediaType: 'application/vnd.oci.image.manifest.v1+json', size: Buffer.byteLength(raw),
      digest: manifest, platform: { os: 'linux', architecture: 'amd64' } }],
  });
  const booted = {
    classic: config, containerd: manifest, different: 'sha256:' + '3'.repeat(64),
    unresolvable: manifest, unknown: manifest, 'different config': 'sha256:' + '4'.repeat(64),
    'failed boot': manifest, unreadable: manifest, 'local index': 'sha256:' + createHash('sha256').update(index).digest('hex'),
  }[store];
  const target = store === 'classic' || store === 'different config' ? 'config'
    : store === 'local index' ? 'application/vnd.oci.image.index.v1+json@' + booted
    : 'application/vnd.oci.image.manifest.v1+json@' + booted;
  const bash = process.platform === 'win32'
    ? path.resolve(execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim(), '../../../bin/bash.exe')
    : 'bash';
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'boogle-review-image-'));
  try {
    // Git Bash on a busy Windows machine can need over 10 s here (28 November: killed at 12.4 s in a ship check).
    const result = spawnSync(bash, ['-e', '-s'], {
      cwd: dir, encoding: 'utf8', timeout: 60_000,
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, GITHUB_OUTPUT: 'outputs', RUNNER_TEMP: '.',
        APP: 'game', BUILD: 'source', BOOT_ID: booted, FIXTURE_CONFIG: config, STORE: store, TARGET: target, MANIFEST: manifest },
      input: [
        'docker() { case "$1 $2" in',
        "  'image inspect') if [[ \"$4\" == *'.Descriptor'* ]]; then [[ \"$STORE\" != unknown ]] || return 1; echo \"$TARGET\"; else echo \"$BOOT_ID\"; fi ;;",
        "  'tag '*) [[ \"$2\" == \"$BOOT_ID\" ]] ;;",
        "  'push '*) echo \"push complete\" ;;",
        "  'buildx imagetools') [[ \"$STORE\" != unreadable ]] || return 1; if [[ \"$5\" == *@* ]]; then [[ \"$5\" == \"registry.fly.io/game@$MANIFEST\" && \"$STORE\" != unresolvable ]] || return 1; fi; printf '{\"config\":{\"digest\":\"%s\"}}\\n' \"$FIXTURE_CONFIG\" ;;",
        '  *) return 2 ;; esac; }',
        'flyctl() { [[ "$*" == "auth docker" ]]; }',
        'scripts/server-boot-check.sh() { [[ "$1" == "$BOOT_ID" && "$2" == "$BUILD" && "$STORE" != "failed boot" ]]; }',
        'jq() { sed -n \'s/^{"config":{"digest":"\\([^"]*\\)"}}$/\\1/p\'; }',
        'git() { echo event; }',
        body('boot'), 'BOOTED_ID=$(sed -n "s/^image_id=//p" outputs)', 'BOOTED_TARGET=$(sed -n "s/^target=//p" outputs)', body('publish'),
      ].join('\n'),
    });
    const file = path.join(dir, 'outputs');
    return { result, manifest, outputs: fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '' };
  } finally {
    for (const name of ['outputs', 'platform-manifest.json']) {
      const file = path.join(dir, name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    fs.rmdirSync(dir);
  }
}

for (const [store, name] of [
  ['containerd', 'the booted single-platform Docker 29 image passes publication on the containerd store'],
  ['classic', 'the booted config ID passes publication on the classic store'],
] as const) {
  test(name, () => {
    const { result, outputs, manifest } = publishFixture(store);
    assert.equal(result.status, 0, outputs + result.stderr);
    assert.ok(outputs.includes('digest=' + manifest));
  });
}

test('a different registry image emits contradictory evidence and no deployable digest', () => {
  const { result, outputs } = publishFixture('different');
  assert.equal(result.status, 1);
  assert.match(outputs, /^contradiction=/m);
  assert.doesNotMatch(outputs, /^digest=/m);
});

test('publishing the amd64 child of the booted local index does not report a contradiction', () => {
  const { result, outputs, manifest } = publishFixture('local index');
  assert.doesNotMatch(outputs, /^contradiction=/m);
  if (result.status === 0) assert.ok(outputs.includes('digest=' + manifest));
  else {
    assert.equal(result.status, 1);
    assert.doesNotMatch(outputs, /^digest=/m);
  }
});

test('a failed boot stops before publication', () => {
  const { result, outputs } = publishFixture('failed boot');
  assert.equal(result.status, 1);
  assert.equal(outputs, '');
});

for (const store of ['unknown', 'unresolvable', 'local index'] as const) {
  test(store + ' evidence warns and selects remote fallback', () => {
    const { result, outputs } = publishFixture(store);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /::warning::.+building remotely/);
    assert.doesNotMatch(outputs, /^(digest|contradiction)=/m);
  });
}

test('a different classic-store config stops publication', () => {
  const { result, outputs } = publishFixture('different config');
  assert.equal(result.status, 1);
  assert.match(outputs, /^contradiction=/m);
  assert.doesNotMatch(outputs, /^digest=/m);
});

test('unavailable registry evidence leaves promotion empty for remote fallback', () => {
  const { result, outputs } = publishFixture('unreadable');
  assert.equal(result.status, 1);
  assert.doesNotMatch(outputs, /^(digest|contradiction)=/m);
});

// Parser cases the old regex walk got wrong: a glob string swallowed the imports after it (a silent miss).
test('a glob string containing /* does not hide the imports after it', () => {
  const src =
    "const SEEDS = 'seeds/*.json';\nimport { a } from './hidden.ts';\n/** a doc comment */\nexport const b = a;\n";
  assert.deepEqual(specifiers(src), ['./hidden.ts']);
});

test('a template-literal dynamic import is found', () => {
  assert.deepEqual(specifiers('const m = await import(`./late.ts`);\n'), ['./late.ts']);
});

test('a trailing line comment is not read as an import', () => {
  assert.deepEqual(specifiers("run(); // was: import old from './gone.ts'\n"), []);
});

// automerge.yml once kept its own regex of these paths and missed src/net/rtc-wire.ts, so a change to it alone never
// redeployed the server. It now asks dev/server-build.ts; no second list.
test('automerge decides a server deploy from SERVER_IMAGE_PATHS, not a copy', () => {
  const step = read('.github/workflows/automerge.yml');
  assert.match(step, /node dev\/server-build\.ts --touches <<<"\$files"; then\n\s+gh workflow run deploy-server\.yml/);
  // gh pr diff refuses PRs over 300 files (HTTP 406): #1992 merged without a server deploy that way.
  assert.doesNotMatch(step, /gh pr diff[^\n]*server-build/, 'the deploy check is back on gh pr diff');
  assert.match(step, /pulls\/\$PR\/files[\s\S]{0,200}deploying the server to be safe[\s\S]{0,80}gh workflow run deploy-server\.yml/,
    'a failed file listing must still deploy the server');
  assert.doesNotMatch(step, /src\/net\/ws-wire\\\.ts/, 'an inline copy of the image paths is back');
  const touches = (input: string) => {
    try {
      execFileSync(process.execPath, ['dev/server-build.ts', '--touches'], { cwd: ROOT, input, stdio: 'pipe' });
      return true;
    } catch {
      return false;
    }
  };
  assert.equal(touches('src/net/rtc-wire.ts\n'), true);
  assert.equal(touches('src/world/server-ops.ts\n'), true);
  assert.equal(touches('server/src/server.ts\n'), true);
  assert.equal(touches('src/features/x.ts\nsrc/network.ts\n'), false);
  assert.equal(touches('server/README.md\nsrc/world/AGENTS.md\n'), false);
  for (const file of ['server/Dockerfile', 'server/fly.toml', 'server/package.json', 'server/package-lock.json']) {
    assert.equal(touches(file), true, file);
  }
  for (const file of ['server/test/foo.ts', 'server/test/fixtures/source.md', 'server/fly.staging.toml']) {
    assert.equal(touches(file), false, file);
  }
});

test('the server image resolves every package the server imports', () => {
  const deps = Object.keys((JSON.parse(read('server/package.json')) as { dependencies?: object }).dependencies ?? {});
  const problems: string[] = [];
  for (const [file, spec] of walk().bare) {
    // Node resolves a bare import from the importing file's folder up; only server/node_modules is in the image.
    if (file === 'src/ecs/becsy-runtime.ts' && spec === '@lastolivegames/becsy/lib/index.js') {
      assert.match(read('server/Dockerfile'), /^RUN ln -s server\/node_modules \/app\/node_modules$/m);
      for (const prefix of ['', 'server/']) {
        assert.equal(JSON.parse(read(prefix + 'package.json')).dependencies[packageName(spec)], '0.16.1');
        assert.equal(JSON.parse(read(prefix + 'package-lock.json')).packages['node_modules/' + packageName(spec)].version, '0.16.1');
      }
    } else if (!file.startsWith('server/')) problems.push(`${file} imports ${spec}: only server/ files can use packages`);
    else if (!deps.includes(packageName(spec))) problems.push(`${file} imports ${spec}: not a server dependency`);
  }
  assert.deepEqual(problems, []);
});
