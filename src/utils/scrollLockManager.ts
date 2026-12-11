/**
 * Reference-counted body scroll lock manager.
 *
 * Prevents nested/overlapping modals, drawers, and full-screen exam shells
 * from corrupting `document.body.style.overflow` and permanently locking
 * mobile page scrolling when overlays close out of order.
 */

let activeLockCount = 0;
let originalBodyOverflow = '';

export function acquireBodyScrollLock(): () => void {
  if (typeof document === 'undefined' || !document.body) {
    return () => {};
  }

  let released = false;
  if (activeLockCount === 0) {
    originalBodyOverflow = document.body.style.overflow || '';
    document.body.style.overflow = 'hidden';
  }
  activeLockCount += 1;

  return () => {
    if (released) return;
    released = true;
    activeLockCount = Math.max(0, activeLockCount - 1);
    if (activeLockCount === 0 && typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = originalBodyOverflow === 'hidden' ? '' : originalBodyOverflow;
      originalBodyOverflow = '';
    }
  };
}

export function forceResetBodyScrollLock(): void {
  activeLockCount = 0;
  originalBodyOverflow = '';
  if (typeof document !== 'undefined' && document.body) {
    document.body.style.overflow = '';
  }
}
