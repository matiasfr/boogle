/** The latest accepted press on each distinct ring, in seconds. */
export function createGorgeChain() {
  const last = [-Infinity, -Infinity, -Infinity];
  let finished = -Infinity;
  return (id: string, now: number) => {
    const i = id === 'gorge-0' ? 0 : id === 'gorge-1' ? 1 : id === 'gorge-2' ? 2 : -1;
    if (i < 0 || now - last[i]! < 0.5) return -1;
    last[i] = now;
    const beat = last.filter((t) => t > finished && now - t <= 10).length - 1;
    if (beat === 2) finished = now;
    return beat;
  };
}
