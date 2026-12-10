/** Shown when the microphone permission was refused. MicErrorNotice adds an "Open settings" button to it in the app. */
export const MIC_DENIED_APP = 'SignAction isn’t allowed to use the microphone. Allow it in Settings, then try again.';
export const MIC_DENIED_WEB = 'This site isn’t allowed to use the microphone. Allow it in your browser’s site settings, then try again.';

/** A plain-language message for a microphone failure; other errors keep their own message. */
export function micErrorMessage(err: unknown, inApp: boolean): string {
  const name = (err as { name?: string } | null)?.name;
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return inApp ? MIC_DENIED_APP : MIC_DENIED_WEB;
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'No microphone was found on this device.';
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'The microphone is busy. Close any app that is using it, then try again.';
  }
  return err instanceof Error && err.message ? err.message : 'The microphone couldn’t be started. Try again.';
}
