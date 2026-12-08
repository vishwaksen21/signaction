'use client';

import { useMutation } from '@tanstack/react-query';
import { translateSpeechOnce, translateText, type TranslateResponse } from '../lib/api';

// networkMode 'always': React Query would otherwise pause these while the device reports
// offline, so the on-device fallback inside translateText / translateSpeechOnce never ran.
export function useTranslateText() {
  return useMutation<TranslateResponse, Error, { text: string }>({
    mutationFn: ({ text }: { text: string }) => translateText({ text }),
    networkMode: 'always',
  });
}

export function useTranslateSpeech() {
  return useMutation<TranslateResponse, Error, { file: File }>({
    mutationFn: ({ file }: { file: File }) => translateSpeechOnce(file),
    networkMode: 'always',
  });
}
