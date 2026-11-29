import { playMark } from '../proto/mark.ts';

export function showRoomLink(sub: HTMLElement, href: string) {
  const link = sub.ownerDocument.createElement('input');
  link.readOnly = true;
  link.setAttribute('aria-label', 'Room link');
  link.value = href;
  link.onclick = () => link.select();
  sub.after(link);
}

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
    let previousVisible = false;
    const check = () => {
      const shown = visible();
      if (shown && previousVisible) {
        const reason = rendererInit ? (hasGpu ? 'init-failed' : 'no-api') : 'other';
        performance.mark('graphics_notice_shown', { detail: { reason } });
        playMark('graphics_notice_shown', { reason });
        return;
      }
      previousVisible = shown;
      frame(check);
    };
    frame(check);
  };
}
