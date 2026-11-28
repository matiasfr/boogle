import type { OwnedView } from '../../render/owned-view.ts';
import { onHonk } from '../../features/honk.ts';
import { conversation } from '../../player/conversation.ts';
import { answerFor, localTownPulls } from './signal-state.ts';

export function townGreeting(
  owner: OwnedView,
  slot: number,
  at: { x: number; z: number },
  built: () => boolean,
  reply: () => void,
) {
  const answer = answerFor(slot);
  owner.cleanup(
    onHonk((p) => {
      if (built() && !conversation.open && Math.hypot(p.x - at.x, p.z - at.z) <= 260)
        answer.call(performance.now(), true);
    }),
  );
  owner.cleanup(() => answer.cancel(true));
  // Home's horn pads can occupy either purchased plot; only its active pavilion answers.
  if (slot === 0) {
    const hear = (source: number) => {
      if (source !== slot && built()) answer.call(performance.now());
    };
    localTownPulls.add(hear);
    owner.cleanup(() => localTownPulls.delete(hear));
  }
  return (now: number) => {
    if (built() && (answer.update(now, true) || (slot === 0 && answer.update(now))) && !conversation.open) reply();
  };
}
