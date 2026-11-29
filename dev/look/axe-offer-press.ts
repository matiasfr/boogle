// Fresh-room opening regression. Run with caffeinate -dimsu timeout 300 node dev/look/axe-offer-press.ts [--phone] [--edge].
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { Game, launch, startStack } from './lib.ts';

const phone = process.argv.includes('--phone');
const edge = process.argv.includes('--edge');
const out = '.look/axe-offer';
const name = (phone ? 'portrait' : 'desktop') + (edge ? '-edge' : '');
await mkdir(out, { recursive: true });
const stack = await startStack();
try {
  const browser = await launch();
  try {
    const g = await Game.open(browser, stack, {
      query: 'intro=1',
      warp: false,
      hud: true,
      touch: phone,
      size: phone ? [390, 844] : [1180, 820],
    });
    // Drive ordinary movement. Only the host presses, once, on the first visible label.
    await g.eval(`
      const { makeBot } = await import('/dev/look/bot.ts');
      const { fallArrival } = await import('/src/fall/arrival.ts');
      const { me } = await import('/src/player/player.ts');
      const { interactTarget } = await import('/src/player/hands.ts');
      const { watchPlayMarks } = await import('/src/proto/mark.ts');
      const { inspectRailway } = await import('/dev/look/rail-read.ts');
      const bot = makeBot();
      if (!fallArrival.active) throw Error('Expected a fresh first fall');
      watchPlayMarks((name, data) => {
        if (name === 'woke' && data.mine && data.authority === 'server') document.body.dataset.axeReceipt = 'yes';
      });
      const seek = () => {
        const chip = document.querySelector(${JSON.stringify(phone ? '#btn-grab' : '.speech-cue:not([hidden]):not(.unread) .prompt-chip:not([hidden])')});
        if (!chip?.textContent.includes('Take axe') || !chip.checkVisibility()) return;
        const {x,y,width,height} = chip.getBoundingClientRect();
        const target = interactTarget();
        window.axeOffer = { x:x+width/2, y:y+height/2, skip:document.body.classList.contains('shot-skip'),
          metres: target && Math.hypot(target.at.x-me.body.position.x, target.at.z-me.body.position.z) };
        observer.disconnect();
      };
      const observer = new MutationObserver(seek);
      observer.observe(document.body,{attributes:true,childList:true,subtree:true});
      (async () => {
        if (!await bot.until(() => !fallArrival.active && me.coyote > 0 && inspectRailway()?.ready, 30000)) return;
        if (${edge}) await bot.wait(5500);
        const {x,z} = inspectRailway().machine;
        await bot.walk(x,z,3);
        await bot.walk(x-2.8,z-0.85,0.12);
      })().catch(e=>console.error(e));
    `);
    const offer = await g.page.waitForFunction('window.axeOffer', undefined, { timeout: 45000 });
    const { x, y, skip, metres } = (await offer.jsonValue()) as { x: number; y: number; skip: boolean; metres: number };
    console.log(name, { skip, metres });
    if (phone) await g.page.touchscreen.tap(x, y);
    else await g.page.keyboard.press('KeyE');
    const accepted = await g.waitFor("document.body.dataset.axeReceipt === 'yes'", { timeout: 1800 });
    await g.page.screenshot({ path: out + '/' + name + (accepted < 0 ? '-miss' : '-accepted') + '.png' });
    assert.ok(accepted >= 0, 'First visible Take axe press must receive the server wake');
    assert.deepEqual(g.healthErrors(), []);
  } finally {
    await browser.close();
  }
} finally {
  await stack.close();
}
