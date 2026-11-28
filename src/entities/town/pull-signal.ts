import type { Vector3 } from 'three';
import type { OwnedView } from '../../render/owned-view.ts';
import type { Interactable } from '../../player/hands.ts';
import { net, onRoomReady } from '../../netplay/net.ts';
import { createLimiter } from '../../sim/social.ts';
import { townGreeting } from './greeting.ts';
import { localTownPulls, townHonks } from './signal-state.ts';
import type { chimeCalls } from './signal-timing.ts';

type Pull = {
  slot: number;
  event: string;
  id: string;
  verb: string;
  at: Vector3;
  calls: ReturnType<typeof chimeCalls>;
  built: () => boolean;
  near: () => boolean;
  note: (beat: number, soft?: boolean) => void;
  harmony: () => void;
  flash?: (now: number) => void;
};

/** Mounted signal houses hear their own pull immediately. Each other peer hears the host relay. */
export function createPullSignal(owner: OwnedView, s: Pull) {
  let lastPull = -Infinity,
    rang = -Infinity;
  function flash() {
    rang = performance.now();
    s.flash?.(rang);
  }
  function ring(from: string) {
    flash();
    s.calls.pull(rang, from);
  }
  const greet = townGreeting(owner, s.slot, s.at, s.built, () => {
    flash();
    s.note(1, true);
  });
  const harmony = (from: string, now: number) => {
    if (s.built() && s.calls.harmonizes(now, from)) s.harmony();
  };
  townHonks.add(harmony);
  owner.cleanup(() => townHonks.delete(harmony));
  const limiter = createLimiter(1, 1500);
  onRoomReady((room) => {
    if (!owner.alive) return;
    owner.cleanup(
      room.onMessage((raw, from) => {
        const m = raw as { t?: unknown; id?: unknown } | null;
        if (
          s.built() &&
          m?.t === s.event &&
          m.id === s.slot &&
          typeof from === 'string' &&
          limiter.allow(from, performance.now())
        )
          ring(from);
      }),
    );
  });
  const pull: Interactable = {
    id: s.id,
    verb: s.verb,
    at: s.at,
    run: () => {
      const now = performance.now();
      if (!s.built() || !s.near() || now - lastPull < 1500) return;
      lastPull = now;
      ring('me');
      for (const hear of localTownPulls) hear(s.slot);
      net.room?.send({ t: s.event, id: s.slot });
    },
  };
  return (targets: Interactable[]) => {
    const now = performance.now();
    greet(now);
    if (s.built() && s.near()) targets.push(pull);
    s.calls.update(now, s.note);
    return now - rang;
  };
}
