import { wildlifeAlarm } from '../render/wildlife-sfx.ts';

type Point = { x: number; z: number };

/** Each site tracks its own rising edge. All sites in the habitat share its audio cooldown. */
export function wildlifeSiteAlarms(habitat: string, kind: 'flock' | 'school' | 'scuttle') {
  const sites = new Map<string | number, { alarm: ReturnType<typeof wildlifeAlarm>; source?: Point }>();
  return {
    mark(site: string | number, animal: Point) {
      let state = sites.get(site);
      if (!state) {
        state = { alarm: wildlifeAlarm(habitat, kind) };
        sites.set(site, state);
      }
      state.source ??= animal;
    },
    finish() {
      for (const state of sites.values()) {
        state.alarm(state.source);
        state.source = undefined;
      }
    },
  };
}
