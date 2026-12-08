'use client';

import { useEffect, useRef, useState } from 'react';
import { convertToWav16kHz } from '../lib/audio-wav';

/**
 * Microphone recording → 16 kHz WAV File. Extracted unchanged from SpeechRecorder
 * so the old and new recorder UIs share one implementation.
 */
export function useAudioRecorder(onRecorded: (file: File) => void) {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const onRecordedRef = useRef(onRecorded);
  onRecordedRef.current = onRecorded;

  useEffect(() => {
    return () => {
      try {
        if (recRef.current && recRef.current.state !== 'inactive') {
          recRef.current.stop();
        }
      } catch {
        // ignore
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  async function start() {
    setError(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Microphone access is not available in this browser or context.');
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
    } catch (err: any) {
      const isDenied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
      setError(
        isDenied
          ? 'Microphone permission denied. Please enable microphone access in browser or Android settings.'
          : 'Unable to access microphone. Check that a microphone is connected and permitted.'
      );
      return;
    }

    try {
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
      const mimeType =
        typeof MediaRecorder !== 'undefined'
          ? preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
          : '';
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      recRef.current = rec;
      chunksRef.current = [];

      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      rec.onstop = async () => {
        try {
          const actualMime = rec.mimeType || mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: actualMime });
          if (blob.size === 0) {
            setError('No audio captured. Please hold record for at least a second and speak clearly.');
            return;
          }
          const ext = actualMime.includes('mp4')
            ? 'm4a'
            : actualMime.includes('ogg')
              ? 'ogg'
              : 'webm';
          const raw = new File([blob], `recording.${ext}`, {
            type: actualMime,
          });

          const wav = await convertToWav16kHz(raw);
          onRecordedRef.current(wav);
        } catch {
          setError('Failed to process recording. Please try recording again.');
        } finally {
          stream.getTracks().forEach((t) => t.stop());
          if (streamRef.current === stream) {
            streamRef.current = null;
          }
        }
      };

      rec.start();
      setRecording(true);
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setError('Audio recording is not supported on this device.');
    }
  }

  function stop() {
    try {
      if (recRef.current && recRef.current.state !== 'inactive') {
        recRef.current.stop();
      }
    } catch {
      // ignore
    }
    setRecording(false);
  }

  return { recording, error, start, stop };
}
