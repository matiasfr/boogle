import test from 'node:test';
import assert from 'node:assert/strict';
import { createBuoyAlley } from '../src/entities/route-greybox/buoy-alley.ts';
import { chimeCalls, townAnswer } from '../src/entities/town/signal-timing.ts';

test('two foghorn pulls a second apart finish both two-tone calls', () => {
  const calls = chimeCalls(2, 1250),
    notes: number[] = [];
  for (const t of [0, 1000, 1250, 2250]) {
    if (t < 1250) calls.pull(t, String(t));
    calls.update(t, (note) => notes.push(note));
  }
  assert.deepEqual(notes, [0, 0, 1, 1]);
});
test('each of five towns shares its four-second answer budget with passing trains', () => {
  for (const town of Array.from({ length: 5 }, () => townAnswer())) {
    town.call(0);
    assert.equal(town.update(800), true);
    town.call(1000, true);
    assert.equal(town.update(1400, true), false);
    town.call(4400, true);
    assert.equal(town.update(4800, true), true);
  }
});
for (const hz of [60, 120]) {
  test('ball and walking contacts, reset and late poses at ' + hz + ' FPS', () => {
    const alley = createBuoyAlley(),
      dt = 1 / hz;
    const move = (x: number, z: number) => alley.update(dt, new Map([['friend', { x, z }]]));
    // Kick once at walking speed, then leave before the roll reaches the pins.
    for (let i = 0; i < hz / 2; i++) move(0, -1 + 5 * i * dt);
    for (let i = 0; i < hz * 3; i++) alley.update(dt, new Map());
    assert.equal(alley.pins.filter((p) => p.down).length, 6);
    for (let i = 0; i < hz * 6 + 1; i++) alley.update(dt, new Map());
    assert.equal(alley.pins.filter((p) => !p.down).length, 6);
    // Fresh pose has no movement history. Walking through the rack scatters the centre pins.
    move(0, 9);
    for (let i = 1; i <= hz; i++) move(0, 9 + 4 * i * dt);
    assert.deepEqual(
      alley.pins.map((p) => p.down),
      [true, true, true, false, true, false],
    );
    alley.reset();
    assert.equal(alley.pins.filter((p) => !p.down).length, 6);
    assert.equal(alley.ball.z, 1);
  });
}
