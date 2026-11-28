/** A reward is picked at its stand. Its approach distance belongs to the provider, not its edge radius. */
export const chestTarget = <T>(id: string, displayAt: T, run: () => void, at = displayAt) => ({
  id,
  verb: 'Open',
  at,
  displayAt,
  run,
});
