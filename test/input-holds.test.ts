import assert from 'node:assert/strict';
import test from 'node:test';
import { sourceFunction } from '../dev/level/source.ts';
import { inputState, releaseInput } from '../src/player/input-state.ts';

for (const holder of ['conversation', 'reward', 'fall', 'garage', 'ending-card']) {
  test(`closing a conversation while ${holder} holds movement`, () => {
    Object.assign(inputState, { held: true, holder });
    const padPress = () => {};
    let grab = holder === 'conversation' ? padPress : () => {};
    const conversation = { open: true };
    const close = sourceFunction<() => void>('src/player/conversation.ts', 'closeConversation', {
      inputState,
      conversation,
      cur: { choices: () => [] },
      document: { body: { classList: { remove() {} } } },
      releaseInput,
      padPress,
      padGrab: () => ({ fn: grab }),
      setPadGrab: (fn: typeof grab) => (grab = fn),
    });
    close();
    assert.equal(conversation.open, false);
    assert.equal(inputState.held, holder !== 'conversation');
    assert.equal(inputState.holder, holder === 'conversation' ? null : holder);
    assert.equal(grab === null, holder === 'conversation');
  });
}
