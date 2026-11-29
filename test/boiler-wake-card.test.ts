import assert from 'node:assert/strict';
import test from 'node:test';
import { createWakeCard } from '../src/entities/railway/boiler-shot.ts';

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
