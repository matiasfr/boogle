import assert from 'node:assert/strict';
import test from 'node:test';
import { createWakeCard } from '../src/entities/railway/boiler-shot.ts';

test('a cancelled wake releases the moment, and a later fit owes exactly one card at its deadline', () => {
  const events: string[] = [];
  const card = createWakeCard((state) => events.push(state));
  card.queue(3100);
  card.cancel();
  card.update(3100);
  assert.deepEqual(events, ['queued', 'dropped']);

  events.length = 0;
  card.queue(8100);
  card.update(8099);
  assert.deepEqual(events, ['queued']);
  card.update(8100);
  card.update(8200);
  card.cancel();
  assert.deepEqual(events, ['queued', 'owed', 'dropped']);
});
