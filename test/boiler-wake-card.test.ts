import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sourceModule } from '../dev/level/source.ts';
import { createWakeCard } from '../src/entities/railway/boiler-shot.ts';

test('hard restore and soft resync discard Steam before the next camera handoff', () => {
  // Exercise the two view hooks without building the railway scene.
  const view = readFileSync(new URL('../src/entities/railway/boiler-view.ts', import.meta.url), 'utf8');
  const hooks = view.slice(view.indexOf('    restore() {'), view.indexOf('    drop,'));
  for (const reset of ['restore', 'resync'] as const) {
    for (const shot of ['queued', 'playing'] as const) {
      const events: string[] = [];
      const wakeCard = createWakeCard((state) => events.push(state));
      wakeCard.queue(0);
      wakeCard.update(0, shot);
      const update = () => wakeCard.update(1, 'none');
      const { lifecycle } = sourceModule<{ lifecycle: Record<typeof reset, () => void> }>(
        `let wasAwake = true, mote = 0; export const lifecycle = { ${hooks} };`,
        {
          wakeCard,
          update,
          line2Trains: () => false,
          read: { world: () => ({}) },
          claim: { cue() {} },
          boilerRow: () => ({ state: 'none' }),
          call: { restore() {} },
        },
      );
      lifecycle[reset]();
      update();
      assert.ok(events.includes('dropped') && !events.includes('owed'), `${reset} during ${shot}: ${events}`);
    }
  }
});

test('a cancelled wake releases the moment, and a later fit owes exactly one card at its deadline', () => {
  const events: string[] = [];
  const card = createWakeCard((state) => events.push(state));
  card.queue(3100);
  card.cancel();
  card.update(3100, 'none');
  assert.deepEqual(events, ['queued', 'dropped']);

  events.length = 0;
  card.queue(8100);
  card.update(8099, 'none');
  assert.deepEqual(events, ['queued']);
  card.update(8100, 'none');
  card.update(8200, 'none');
  card.cancel();
  assert.deepEqual(events, ['queued', 'owed', 'dropped']);
});

test('Steam waits through a late camera frame and a requeue, or releases after an unseen drop', () => {
  const events: string[] = [];
  const card = createWakeCard((state) => events.push(state));
  card.queue(0);
  card.update(0, 'queued');
  card.update(7100, 'playing');
  card.update(7200, 'queued');
  card.update(15000, 'playing');
  assert.deepEqual(events, ['queued', 'played']);
  card.update(15001, 'none');
  card.update(15002, 'none');
  assert.deepEqual(events, ['queued', 'played', 'owed']);

  events.length = 0;
  card.queue(16000);
  card.update(16000, 'queued');
  card.update(16001, 'none');
  assert.deepEqual(events, ['queued', 'owed', 'dropped']);
});
