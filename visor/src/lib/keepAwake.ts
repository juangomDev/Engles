import { KeepAwake } from '@capacitor-community/keep-awake';
import { isNativePlatform } from './platform';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

let webWakeLock: WakeLockSentinelLike | null = null;

export async function setKeepAwakeEnabled(enabled: boolean): Promise<void> {
  if (isNativePlatform()) {
    try {
      if (enabled) {
        await KeepAwake.keepAwake();
      } else {
        await KeepAwake.allowSleep();
      }
    } catch {
      // Ignore unsupported hardware wake lock
    }
    return;
  }

  const nav = navigator as Navigator & {
    wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
  };

  if (!nav.wakeLock) return;

  try {
    if (enabled && !webWakeLock) {
      webWakeLock = await nav.wakeLock.request('screen');
    } else if (!enabled && webWakeLock) {
      await webWakeLock.release();
      webWakeLock = null;
    }
  } catch {
    webWakeLock = null;
  }
}
