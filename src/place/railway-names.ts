import { PLOT_KIND } from '../sim/railway-trade-layout.ts';

// Placeholder building names, pending the owner's copy. Keys are the kinds stored on Plot rows.
export const PLOT_NAMES: Readonly<Record<number, string>> = {
  [PLOT_KIND.seeds]: 'Seed Shed',
  [PLOT_KIND.horns]: 'Horn Pavilion',
  [PLOT_KIND.disc]: 'Frisbee Boathouse',
  [PLOT_KIND.golf]: 'Caddy Shed',
  [PLOT_KIND.dunk]: 'Dunk Bakery',
  [PLOT_KIND.lookout]: 'Lookout Tower',
  [PLOT_KIND.bell]: 'Signal Bellhouse',
  [PLOT_KIND.echo]: 'Echo Horn House',
  [PLOT_KIND.perch]: 'Canyon Hook-Perch',
  [PLOT_KIND.net]: 'Canopy Bounce Net',
  [PLOT_KIND.chime]: 'Treetop Wind Chime',
  [PLOT_KIND.foghorn]: 'Harbour Foghorn House',
  [PLOT_KIND.skittles]: 'Quay Buoy-Alley',
  [PLOT_KIND.ringtoss]: 'Ring-Toss Pavilion',
  [PLOT_KIND.diving]: 'Canyon Splash-Board',
  [PLOT_KIND.crane]: 'Quay Bell-Crane',
  [PLOT_KIND.seesaw]: 'Canopy Teeter-Log',
};

export const WORKS_NAMES = {
  forge: 'The forge',
  kiln: 'The kiln',
  steel: "Ring Island's steel works",
} as const;
