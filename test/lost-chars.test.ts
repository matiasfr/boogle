import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lostChar, lostCharsInDiff } from '../dev/ci/lost-chars.ts';

test('a "?" where a typographic character was lost is named', () => {
  // The three lines that reached main on 29 November 2026.
  assert.match(lostChar('Port Quay?s platforms stand on made ground.') ?? '', /apostrophe/);
  assert.match(lostChar('From the same giving camera at 390 ? 844, both lines fit') ?? '', /multiplication/);
  assert.match(lostChar('Two pages at 2? warp for framing only.') ?? '', /multiplication/);
  assert.match(lostChar('above Friend?s head. They don?t and we?re') ?? '', /apostrophe/);
  assert.match(lostChar('a bad byte � here') ?? '', /U\+FFFD/);
});

test('ordinary prose, links and code samples pass', () => {
  for (const line of [
    'Port Quay’s platforms stand at 390 × 844 and 2× warp.',
    'Does the first landing move? Recommended: yes. Is it 2? Yes.',
    '[forum](https://forums.factorio.com/viewtopic.php?t=24916) and [manual](https://x.test/manual_en.pdf?t=1447#page=1)',
    'charge += Math.abs(steer) >= 0.7 ? 5 : 2;',
    '`const inner = side > 0 ? 3.8 : -7.8`, `carried(a) === 0 ? 1 : 0` and `pile?.kind`',
    'What is the room building, and what could you do to help?',
  ])
    assert.equal(lostChar(line), undefined, line);
});

test('only the lines a diff adds are read, each with its file', () => {
  const diff = [
    'diff --git a/docs/a.md b/docs/a.md',
    '--- a/docs/a.md',
    '+++ b/docs/a.md',
    '@@ -3 +3 @@',
    '-An old line with Quay?s in it leaves.',
    '+### Port Quay?s second plot',
    '+A fine line.',
    '+++ b/docs/b.md',
    '@@ -1 +1 @@',
    '+at 390 ? 844',
  ].join('\n');
  assert.deepEqual(lostCharsInDiff(diff), [
    'docs/a.md: a "?" where an apostrophe stood: ### Port Quay?s second plot',
    'docs/b.md: a "?" where a multiplication sign stood: at 390 ? 844',
  ]);
});
