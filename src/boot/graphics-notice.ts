import { playMark } from '../proto/mark.ts';

/** Called after the splash leaves. Two visible frames give the uncovered notice a paint opportunity. */
export function graphicsNoticePaint(
  rendererInit: boolean,
  hasGpu: boolean,
  visible: () => boolean,
  frame: (callback: () => void) => void,
) {
  let scheduled = false;
  return () => {
    if (scheduled) return;
    scheduled = true;
    frame(() => {
      if (visible())
        frame(() => {
          const reason = rendererInit ? (hasGpu ? 'init-failed' : 'no-api') : 'other';
          if (visible()) playMark('graphics_notice_shown', { reason });
        });
    });
  };
}
