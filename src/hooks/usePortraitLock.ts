import { useEffect } from 'react';

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'portrait' | 'portrait-primary') => Promise<void>;
};

/**
 * Best-effort Web/PWA Screen Orientation lock to portrait on touch/mobile devices.
 * Native Android & iOS portrait lock is also enforced in AndroidManifest.xml, MainActivity.java, and Info.plist.
 */
export function usePortraitLock(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isTouchDevice =
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(hover: none)').matches;
    if (!isTouchDevice) return;

    const orientation = window.screen?.orientation as LockableOrientation | undefined;
    if (orientation && typeof orientation.lock === 'function') {
      void orientation.lock('portrait').catch(() => {
        // Browsers outside fullscreen/PWA may reject orientation.lock — ignore cleanly
      });
    }
  }, []);
}
