// Regression from the independent accounts step-3 review: device sign-out must stop every old tab's visit writes,
// including a tab whose credential fell back to sessionStorage. Real account/reset/arrival code, isolated globals.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import type * as Account from '../../src/player/account.ts';
import type * as Arrival from '../../src/player/arrival.ts';

const compiled = await build({
  stdin: {
    contents: `export * from './src/player/account.ts'; export const arrival = () => import('./src/player/arrival.ts');`,
    resolveDir: fileURLToPath(new URL('../../', import.meta.url)),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'account',
  define: { 'import.meta.env.VITE_BOOGLE_SERVER': '"https://example.invalid"' },
  plugins: [
    {
      name: 'headless-arrival',
      setup(b) {
        b.onLoad({ filter: /src\/boot\/world-reset\.ts$/ }, () => ({
          contents: 'export const replacedStage="", worldWasReset=false;',
          loader: 'ts',
        }));
        b.onLoad({ filter: /src\/proto\/flags\.ts$/ }, () => ({ contents: 'export const PROTO="";', loader: 'ts' }));
      },
    },
  ],
});
const key = 'boogle.account';
const credentialA = { version: 1, token: 'a'.repeat(64), pid: 'aaaaaaaaaa', expiresAt: 9_000_000_000_000 };
const reply = (pid: string) => new Response(JSON.stringify({ pid, expiresAt: credentialA.expiresAt }));
for (const lostReply of [false, true]) {
  test(`Save PIN preserves another tab's sign-in before its storage event (lost reply: ${lostReply})`, async () => {
    const local = new Store();
    local.setItem(key, JSON.stringify(credentialA));
    const newer = JSON.stringify({ ...credentialA, token: 'b'.repeat(64), pid: 'bbbbbbbbbb' });
    let saving = false;
    const current = tab(local, undefined, async (input) => {
      if (!saving) return reply(credentialA.pid);
      if (lostReply && String(input).endsWith('/create')) throw new Error('lost reply');
      local.setItem(key, newer);
      return Response.json({ ...credentialA, accountId: 'c'.repeat(36), pin: '12345' });
    });
    await current.api.prepareAccount();
    saving = true;
    await assert.rejects(current.api.saveAccountPin(), /Sign-in changed\. Reload to check this account\./);
    assert.equal(local.getItem(key), newer);
    assert.equal(current.api.accountStatus().accountId, undefined);
  });
}
class Store {
  data = new Map<string, string>();
  denyRemoval = false;
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    if (this.denyRemoval) throw new Error('storage removal denied');
    this.data.delete(k);
  }
}

test('same-person renewal keeps a tab-only session and room running', async () => {
  const local = new Store(),
    session = new Store();
  local.setItem(key, JSON.stringify(credentialA));
  session.setItem(key, JSON.stringify(credentialA));
  const current = tab(local, session);
  await current.api.prepareAccount();
  local.setItem(key, JSON.stringify({ ...credentialA, expiresAt: credentialA.expiresAt + 1 }));
  current.changed();
  assert.equal(current.api.accountSwitching(), false);
  assert.equal(current.closes(), 0);
  assert.equal(current.reloads(), 0);
  assert.ok(session.getItem(key));
});

// The removable-fallback case is device sign-out's tab-only variant below; this is the fallback that cannot be removed.
test('removing the durable sign-in stops fallback visit writers even when the fallback cannot be removed', async () => {
  const local = new Store(),
    session = new Store();
  local.setItem(key, JSON.stringify(credentialA));
  session.setItem(key, JSON.stringify(credentialA));
  const current = tab(local, session);
  await current.api.prepareAccount();
  const arrival = await current.api.arrival();
  session.denyRemoval = true;
  local.removeItem(key);
  current.changed();
  arrival.rememberVisit('room', 12345);
  assert.equal(local.getItem('boogle.visit.room'), null);
  assert.equal(current.api.accountSwitching(), true);
  assert.equal(current.closes(), 1);
  assert.equal(current.reloads(), 0, 'never reload a fallback that could not be forgotten');
  assert.ok(session.getItem(key));
});
type CredentialChange = { key: string; newValue: string | null; storageArea: Store };
function tab(local: Store, session = new Store(), fetcher: typeof fetch = async () => reply(credentialA.pid)) {
  let changed = (_event: CredentialChange) => {};
  let reloads = 0,
    closes = 0;
  const context = vm.createContext({
    localStorage: local,
    sessionStorage: session,
    crypto,
    URL,
    URLSearchParams,
    Uint8Array,
    TextEncoder,
    AbortSignal,
    fetch: fetcher,
    console: { warn() {} },
    location: {
      reload() {
        reloads++;
      },
      assign() {
        reloads++;
      },
    },
    addEventListener: (name: string, fn: typeof changed) => {
      if (name === 'storage') changed = fn;
    },
  });
  vm.runInContext(compiled.outputFiles[0]!.text, context);
  const api = context.account as typeof Account & { arrival: () => Promise<typeof Arrival> };
  api.onAccountReload(() => {
    closes++;
  });
  return {
    api,
    session,
    changed: () => changed({ key, newValue: local.getItem(key), storageArea: local }),
    reloads: () => reloads,
    closes: () => closes,
  };
}

for (const fallback of [false, true]) {
  test(`device sign-out stops old visit writes (${fallback ? 'tab-only' : 'persistent'} credential, HTTP offline)`, async () => {
    const local = new Store();
    local.setItem(key, JSON.stringify(credentialA));
    const session = new Store();
    // The state after a previous localStorage quota failure: A has a private fallback, B has the durable record.
    if (fallback) session.setItem(key, JSON.stringify(credentialA));
    const old = tab(local, session);
    await old.api.prepareAccount();
    const oldArrival = await old.api.arrival();
    oldArrival.addWelcomeItem({ key: 'spot', save: () => ({ owner: 'person A', x: 123 }), since: () => null });
    const signingOut = tab(local, undefined, async (input) => {
      if (String(input).endsWith('/sign-out')) throw new Error('offline on this tab');
      return reply(credentialA.pid);
    });
    await signingOut.api.prepareAccount();
    await signingOut.api.signOutAccount();
    old.changed();
    const newPerson = tab(local, undefined, async () => reply('bbbbbbbbbb'));
    await newPerson.api.prepareAccount();
    oldArrival.rememberVisit('room', 12345);
    const reloaded = tab(local, undefined, async () => reply('bbbbbbbbbb'));
    await reloaded.api.prepareAccount();
    assert.equal(
      (await reloaded.api.arrival()).roomMemory('room'),
      null,
      "person B must not receive person A's saved visit/position",
    );
    assert.equal(old.api.accountSwitching(), true);
    assert.equal(old.closes(), 1, 'close the old room even though server-side revocation failed');
    assert.equal(old.reloads(), 1);
    assert.equal(session.getItem(key), null, 'the fallback must not restore the signed-out person on reload');
    const oldReloaded = tab(local, session, async () => reply('bbbbbbbbbb'));
    await oldReloaded.api.prepareAccount();
    assert.equal(oldReloaded.api.accountPid(), 'bbbbbbbbbb');
  });
}

// Review of Checkpoint A (transactions, client side): boot reads the credential, awaits the server, then saves what it
// read. If another tab signs in (or signs out) while that request is in flight, the late save puts the former person
// back over the newer record, so the sign-in silently reverts in every tab.
test('a tab still verifying its session never writes over a newer sign-in from another tab', async () => {
  const local = new Store();
  local.setItem(key, JSON.stringify(credentialA));
  let answer = (_response: Response) => {};
  const booting = tab(
    local,
    new Store(),
    () =>
      new Promise<Response>((resolve) => {
        answer = resolve;
      }),
  );
  const verifying = booting.api.prepareAccount();
  const signedIn = 'cccccccccc';
  const other = tab(local, new Store(), async (_input, init) =>
    String(new Headers(init?.headers).get('authorization')).endsWith(credentialA.token)
      ? reply(credentialA.pid)
      : reply(signedIn),
  );
  await other.api.prepareAccount();
  await other.api.signInAccount('12345');
  assert.equal(JSON.parse(local.getItem(key)!).pid, signedIn, 'the other tab installed its sign-in');
  booting.changed();
  assert.equal(booting.reloads(), 1, 'the verifying tab is switching to the new person');
  answer(reply(credentialA.pid));
  await verifying;
  assert.equal(
    JSON.parse(local.getItem(key)!).pid,
    signedIn,
    "the late boot save restored the former person's sign-in",
  );
});

test('a tab-only PIN save rejects a durable switch before its event arrives', async () => {
  const local = new Store();
  const session = new Store();
  for (const store of [local, session]) store.setItem(key, JSON.stringify(credentialA));
  const current = tab(local, session, async (input) => {
    if (!String(input).endsWith('/create')) return reply(credentialA.pid);
    local.setItem(key, JSON.stringify({ ...credentialA, token: 'b'.repeat(64), pid: 'bbbbbbbbbb' }));
    return Response.json({ ...credentialA, accountId: 'c'.repeat(36), pin: '12345' });
  });
  await current.api.prepareAccount();
  await assert.rejects(current.api.saveAccountPin(), /Sign-in changed/);
});

test('a durable switch between the PIN ownership read and write survives', async () => {
  const local = new Store();
  local.setItem(key, JSON.stringify(credentialA));
  const newer = JSON.stringify({ ...credentialA, token: 'b'.repeat(64), pid: 'bbbbbbbbbb' });
  const current = tab(local, undefined, async (input) => {
    if (!String(input).endsWith('/create')) return reply(credentialA.pid);
    const read = local.getItem.bind(local);
    local.getItem = (k) => {
      const value = read(k);
      local.getItem = read;
      local.setItem(key, newer);
      return value;
    };
    return Response.json({ ...credentialA, accountId: 'c'.repeat(36), pin: '12345' });
  });
  await current.api.prepareAccount();
  await current.api.saveAccountPin().catch(() => {});
  assert.equal(local.getItem(key), newer);
});

for (const removed of [false, true]) {
  test(`a tab-only PIN save with a ${removed ? 'removed' : 'never stored'} durable sign-in`, async () => {
    const local = new Store();
    const session = new Store();
    session.setItem(key, JSON.stringify(credentialA));
    if (removed) local.setItem(key, JSON.stringify(credentialA));
    const accountId = 'c'.repeat(36);
    const current = tab(local, session, async (input) =>
      String(input).endsWith('/create')
        ? Response.json({ ...credentialA, accountId, pin: '12345' })
        : reply(credentialA.pid),
    );
    await current.api.prepareAccount();
    local.removeItem(key);
    if (removed) await assert.rejects(current.api.saveAccountPin(), /Sign-in changed/);
    else {
      assert.equal(await current.api.saveAccountPin(), '12345');
      assert.equal(current.api.accountStatus().accountId, accountId);
    }
    assert.equal(local.getItem(key), null);
  });
}

test('a tab-only sign-in can replace its PIN after reload with the previous durable account still present', async () => {
  const local = new Store();
  const session = new Store();
  local.setItem(key, JSON.stringify(credentialA));
  const personB = { pid: 'bbbbbbbbbb', expiresAt: credentialA.expiresAt, accountId: 'c'.repeat(36) };
  const current = tab(local, session, async (_input, init) =>
    new Headers(init?.headers).get('authorization') === 'Bearer ' + credentialA.token
      ? reply(credentialA.pid)
      : Response.json(personB),
  );
  await current.api.prepareAccount();
  local.setItem = () => {
    throw new Error('quota exceeded');
  };
  await current.api.signInAccount('12345');
  const reloaded = tab(local, session, async (input) =>
    Response.json(String(input).endsWith('/rotate-pin') ? { ...personB, pin: '67890' } : personB),
  );
  await reloaded.api.prepareAccount();
  assert.equal(reloaded.api.accountPid(), personB.pid);
  assert.equal(await reloaded.api.saveAccountPin(true), '67890');
});
