import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { isNativeApk } from './platform';

/**
 * Subtle haptic feedback inside the Android app. No-op on the web.
 * - 'tap': primary actions (Translate, start/stop recording)
 * - 'select': moving between signs (token tap, previous/next)
 */
export function haptic(kind: 'tap' | 'select' = 'tap'): void {
  if (!isNativeApk()) return;
  Haptics.impact({ style: kind === 'tap' ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => {});
}
