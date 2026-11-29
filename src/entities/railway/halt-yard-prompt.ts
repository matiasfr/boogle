import type { World } from '../../ecs/index.ts';
import { cartServing } from '../../sim/railway-queries.ts';
import { campMarked, campRoom } from '../../sim/railway-queries-gift.ts';
import { WORKS_LABELS } from './works-lines.ts';

export function campRackRows(w: World) {
  const job = cartServing(w);
  const room = campRoom(w, job);
  const queued = room && Math.min(room, campMarked(w, job));
  return queued ? [WORKS_LABELS.way, `${queued} ${queued === 1 ? 'log' : 'logs'} ${WORKS_LABELS.queued}`] : [];
}

/** A bin's kind addresses both the prompt and the single yard op sent on press. */
export function binPut(
  adapter: { haltPut(yard: number, kind: 0 | 1 | 2): boolean },
  yard: number,
  kind: 0 | 1 | 2,
  carried: readonly number[],
  gift: boolean,
) {
  return {
    note: `${carried[kind]} ${['logs', 'stone', 'rails'][kind]}`,
    verb: gift ? 'Give to works' : 'Leave it here',
    run: () => void adapter.haltPut(yard, kind),
  };
}
