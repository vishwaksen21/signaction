'use client';

import { AlertCircle } from 'lucide-react';
import { Notice } from './notice';
import { MIC_DENIED_APP } from '../../lib/mic-errors';
import { isNative, openAppSettings } from '../../lib/native';

/** An error under a microphone button. A refused permission gets a button to Android Settings in the app. */
export function MicErrorNotice({ message }: { message: string }) {
  const canFix = message === MIC_DENIED_APP && isNative();
  return (
    <Notice
      tone="danger"
      icon={<AlertCircle size={16} strokeWidth={1.75} />}
      action={
        canFix ? (
          <button
            type="button"
            onClick={openAppSettings}
            className="inline-flex min-h-[44px] items-center px-1 font-semibold text-accent"
          >
            Open settings
          </button>
        ) : null
      }
    >
      {message}
    </Notice>
  );
}
