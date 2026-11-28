import { LINE2 } from '../../src/sim/railway-lines.ts';
import { ROW_LINE } from '../../src/sim/railway-route.ts';

/** Start capture when the engine is within this many centimetres of the halt. */
export const APPROACH_CM = 4400;

const approaches = {
  'train-port-quay': { stage: 'port-reached', line: ROW_LINE.cave, halt: 'Port Quay' },
  'train-lantern-notch': { stage: 'notch-reached', line: ROW_LINE.bay, halt: 'Lantern Notch' },
  'train-high-gorge': { stage: 'gorge-reached', line: LINE2, halt: 'High Gorge' },
  'train-bell-rock': { stage: 'bay-reached', line: ROW_LINE.bay, halt: 'Bell Rock' },
} as const;

export function trainApproach(stage: string) {
  return Object.hasOwn(approaches, stage) ? approaches[stage as keyof typeof approaches] : null;
}
