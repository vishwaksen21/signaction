export const OFFICIAL_APK_DOWNLOAD_URL = '/signaction.apk';
export const OFFICIAL_APK_SIZE_LABEL = '92 MB';

export function isNativeApk(): boolean {
  if (typeof window === 'undefined') return false;

  // 1. Explicit Capacitor Native Platform Check
  try {
    const cap = (window as any).Capacitor;
    if (cap?.isNativePlatform?.() || cap?.getPlatform?.() === 'android') {
      return true;
    }
  } catch {
    // ignore
  }

  // 2. Capacitor Scheme & Origin (androidScheme: 'https' -> https://localhost or capacitor://)
  try {
    if (
      (window.location.origin === 'https://localhost' && window.location.port === '') ||
      window.location.protocol === 'capacitor:'
    ) {
      return true;
    }
  } catch {
    // ignore
  }

  // 3. Custom SignActionAPK user-agent flag injected in Android MainActivity
  try {
    if (typeof navigator !== 'undefined' && navigator.userAgent) {
      if (/SignActionAPK/i.test(navigator.userAgent)) {
        return true;
      }
    }
  } catch {
    // ignore
  }

  // 4. Stored native flag check
  try {
    if (sessionStorage.getItem('signaction_is_native_apk') === 'true') {
      return true;
    }
  } catch {
    // ignore
  }

  return false;
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (window.navigator as any).standalone === true
    );
  } catch {
    return false;
  }
}
