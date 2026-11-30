// Step 7: ordinary rooms have no Jump in page. Seeded jump rooms show their origin and return button only.
//   npm run look -- --query dev=1 --eval dev/look/evals/jump-in-page.ts --until window.__pageDone --hud --name jump-page
const { openPause } = (await import('/src/features/pause.ts' as string)) as {
  openPause: (start?: string) => void;
};
const { roomSeed } = await import('/src/netplay/room-seed.ts' as string);
const { jumpOf } = await import('/src/world/railway-jump.ts' as string);
const seed = await roomSeed();
const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const shot = window as Window & { __pageDone?: boolean };
const until = performance.now() + 20000;
while (!document.querySelector('canvas') && performance.now() < until) await wait(100);
await wait(6000); // the room seed and the arrival line
openPause('options');
await wait();
document.querySelector<HTMLButtonElement>('[data-act="more"]')!.click();
await wait();
const buttons = [...document.querySelectorAll<HTMLButtonElement>('.pause-body button')];
const entry = buttons.find((b) => b.textContent?.trim() === 'Jump in');
console.log(`PAGE more: ${buttons.map((b) => b.textContent?.trim()).join(' | ')}`);
if (!seed) {
  if (entry) throw new Error('jump page: ordinary room lists Jump in');
} else {
  if (!entry) throw new Error('jump page: More has no Jump in');
  entry.click();
  await wait(800);
  const body = document.querySelector('.pause-body');
  if (!body || body.querySelector('.pause-note strong')?.textContent !== (jumpOf(seed.stage)?.label ?? seed.stage))
    throw new Error('jump page: missing seeded room header');
  const actions = body.querySelectorAll('button');
  if (actions.length !== 1 || actions[0]?.textContent !== 'Back to the shared island')
    throw new Error('jump page: expected only the way back to the shared island');
  console.log(`PAGE body: ${body?.textContent?.replace(/\s+/g, ' ').slice(0, 600)}`);
}
shot.__pageDone = true;
export {};
