/** A reward is picked at its stand. Its approach distance belongs to the provider, not its edge radius. */
export const chestTarget = <T>(id: string, at: T, run: () => void) => ({ id, verb: 'Open', at, run });
