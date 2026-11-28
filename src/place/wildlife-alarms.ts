import { wildlifeAlarm, wildlifeListenerDistance } from '../render/wildlife-sfx.ts';
import { me } from '../player/state.ts';

type Point = { x: number; z: number };

/** Each site tracks its own rising edge. All sites in the habitat share its audio cooldown. */
export function wildlifeSiteAlarms(habitat: string, kind: 'flock' | 'school' | 'scuttle', range = 18, pitchScale = 1) {
  const sites = new Map<string | number, { alarm: ReturnType<typeof wildlifeAlarm>; source?: Point }>();
  return {
    mark(site: string | number, animal: Point) {
      let state = sites.get(site);
      if (!state) {
        state = { alarm: wildlifeAlarm(habitat, kind, range, pitchScale) };
        sites.set(site, state);
      }
      if (!state.source || wildlifeListenerDistance(animal) < wildlifeListenerDistance(state.source))
        state.source = animal;
    },
    finish() {
      for (const state of sites.values()) {
        state.alarm(me.body ? state.source : undefined);
        state.source = undefined;
      }
    },
  };
}
