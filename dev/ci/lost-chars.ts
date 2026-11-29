// A "?" standing where a typographic character was lost in prose. On 29 November 2026 three docs lines reached main
// that way from two branches ("Port Quay?s platforms", "390 ? 844", "2? warp"): a shell or tool that could not encode
// ’ or × wrote "?" instead, and nothing noticed until someone read the page. ship-check runs this over the lines a
// branch adds to Markdown files, so the builder sees it before a reviewer does.
const LOST: [RegExp, string][] = [
  [/�/, 'a replacement character (U+FFFD)'],
  // "Quay?s", "don?t", "we?re": a letter, "?", then a contraction or possessive ending. A URL query ("php?t=1") is not.
  [/[A-Za-z]\?(?:s|t|d|m|re|ll|ve)\b(?![=&])/, 'a "?" where an apostrophe stood'],
  // "390 ? 844": two numbers around a lone "?". A ternary in a code sample ("x > 0 ? 1 : 2") is not.
  [/\d \? \d[\d.]*(?![\d.]|\s*:)/, 'a "?" where a multiplication sign stood'],
  // "2? warp": a number, "?", then a lower-case word. A question ends its sentence, so a capital follows it.
  [/\d\? [a-z]/, 'a "?" where a multiplication sign stood'],
];

/** What looks lost in one line of prose, or undefined when nothing does. */
export function lostChar(line: string): string | undefined {
  return LOST.find(([pattern]) => pattern.test(line))?.[1];
}

/** The added lines of a unified diff (`git diff -U0`) that look as if they lost a character, as `file: reason: line`. */
export function lostCharsInDiff(diff: string): string[] {
  const found: string[] = [];
  let file = '';
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) file = line.slice(4).replace(/^b\//, '');
    else if (line.startsWith('+')) {
      const reason = lostChar(line.slice(1));
      if (reason) found.push(`${file}: ${reason}: ${line.slice(1).trim().slice(0, 160)}`);
    }
  }
  return found;
}
