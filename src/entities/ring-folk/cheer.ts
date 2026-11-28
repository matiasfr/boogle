export function completedHangout(previous: number | null, current: number) {
  return previous !== null && (current & ~previous) !== 0;
}
