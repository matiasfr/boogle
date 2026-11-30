// A seeded test room shows its origin and the way back to the shared island in Pause.
// The landing at the segment is the railway arrival's (src/entities/railway/arrival.ts). Local, DOM only.
import { productionRailway } from '../proto/flags.ts';
import { pausePages } from '../player/pause-pages.ts';
import { roomSeed } from '../netplay/room-seed.ts';
import { getRoomId } from '../netplay/net.ts';
import { railwayRoomId } from '../world/railway-namespace.ts';
import { jumpOf } from '../world/railway-jump.ts';
import type { RoomSeed } from '../world/railway-jump.ts';
import { notify } from '../ui/notify.ts';
import { me } from '../player/player.ts';
import { defineKind, despawn, spawn, type GameEntity } from '../entity/entity.ts';
import { background } from '../async.ts';

const SEEN = (room: string) => `boogle.jump.seen.v1:${railwayRoomId(room)}`;
const NOTE_DELAY_S = 4; // after entering, so the welcome card and the late-join flourishes go first
const NOTE_MS = 7000;

const labelOf = (seed: RoomSeed) => jumpOf(seed.stage)?.label ?? seed.stage;

function mount(parent: HTMLElement, seed: RoomSeed) {
  const head = document.createElement('p');
  head.className = 'pause-note';
  head.append('This room started at ', Object.assign(document.createElement('strong'), { textContent: labelOf(seed) }));
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'pause-btn';
  back.textContent = 'Back to the shared island';
  back.onclick = () => location.assign('/');
  parent.append(head, back);
  return () => {};
}

if (productionRailway) {
  background(
    roomSeed().then((seed) => {
      if (!seed) return;
      pausePages.push({ id: 'jump-in', label: 'Jump in', mount: (parent) => mount(parent, seed) });
      note(seed);
    }),
    'jump-in room seed',
  );
}

// The one arrival line per room, once you're in.
defineKind('jump-in-note', { lateUpdate: 45 });
function note(seed: RoomSeed) {
  const key = SEEN(getRoomId());
  try {
    if (localStorage.getItem(key)) return;
  } catch {
    // Without storage the line shows each visit, which is harmless.
  }
  let since = -1;
  const waiting: GameEntity = spawn({
    kind: 'jump-in-note',
    lateUpdate({ now }) {
      if (!me.entered) return;
      if (since < 0) since = now;
      if (now - since < NOTE_DELAY_S * 1000) return;
      notify(`A test room, started at ${labelOf(seed)}. The shared island is unchanged.`, {
        kind: 'info',
        ttl: NOTE_MS,
        key: 'jump-in',
      });
      try {
        localStorage.setItem(key, '1');
      } catch {
        // as above
      }
      despawn(waiting);
    },
  });
}
