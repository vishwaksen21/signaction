'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { AlertCircle, Cloud, Download, Loader2, Mic, Smartphone, Square } from 'lucide-react';
import { PageFrame } from '../../components/page-frame';
import { SignPlayer } from '../../components/translator/sign-player';
import { SegmentedControl } from '../../components/ui/segmented-control';
import { Notice } from '../../components/ui/notice';
import { translateSpeechOnce } from '../../lib/api';
import { convertToWav16kHz } from '../../lib/audio-wav';
import {
  isOfflineSTTReady,
  downloadSTTModel,
  translateTextOffline,
} from '../../lib/offline-translate';
import type { ModelDownloadProgress } from '../../lib/offline-translate';
import { isNativeApk } from '../../lib/platform';
import { haptic } from '../../lib/haptics';
import { cn } from '../../lib/utils';

type Mode = 'online' | 'offline';

export default function RealtimePage() {
  const [mode, setMode] = useState<Mode>('online');
  const [running, setRunning] = useState(false);
  const [committedTranscript, setCommittedTranscript] = useState('');
  const [partialTranscript, setPartialTranscript] = useState('');
  const [tokens, setTokens] = useState<string[]>([]);
  const [gestures, setGestures] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isNative, setIsNative] = useState(false);

  // Offline model state
  const [modelReady, setModelReady] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const mediaRecorderRef = useRef<{ stop: () => void } | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const inFlightRef = useRef(false);

  const transcript = [committedTranscript, partialTranscript]
    .filter(Boolean)
    .join(' ')
    .trim();

  // Check if offline model is ready on mount, defaulting to offline if native or offline
  useEffect(() => {
    const native = isNativeApk();
    setIsNative(native);
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    if (native || isOffline) {
      setMode('offline');
      if (native) setModelReady(true);
    }
    isOfflineSTTReady().then((ready) => {
      setModelReady(ready || native);
      if ((ready || native) && (native || isOffline)) {
        setMode('offline');
      }
    }).catch(() => {});
  }, []);

  const stop = useCallback(() => {
    setRunning(false);
    setPartialTranscript('');
    inFlightRef.current = false;
    try {
      mediaRecorderRef.current?.stop();
    } catch {
      // ignore
    }
    mediaRecorderRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try {
        mediaRecorderRef.current?.stop();
      } catch {
        // ignore
      }
      mediaRecorderRef.current = null;
    };
  }, []);

  const handleModeChange = useCallback(
    (nextMode: Mode) => {
      if (running) {
        stop();
      }
      setError(null);
      setMode(nextMode);
    },
    [running, stop]
  );

  const handleDownloadModel = useCallback(async () => {
    if (running) {
      stop();
    }
    setDownloading(true);
    setDownloadProgress(0);
    setError(null);
    try {
      await downloadSTTModel((progress: ModelDownloadProgress) => {
        setDownloadProgress(progress.percent);
      });
      setModelReady(true);
      setMode('offline');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setDownloading(false);
    }
  }, [running, stop]);

  async function start() {
    setError(null);
    setCommittedTranscript('');
    setPartialTranscript('');
    setTokens([]);
    setGestures([]);

    const native = isNativeApk();
    if (mode === 'offline' && !modelReady && !native) {
      setError('Download the offline speech model first to transcribe on-device.');
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Microphone access is not available in this browser or context.');
      return;
    }

    try {
      if (mode === 'online') {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
        const mimeType =
          typeof MediaRecorder !== 'undefined'
            ? preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
            : '';
        const rec = new MediaRecorder(stream, mimeType ? { mimeType } : {});
        chunksRef.current = [];
        inFlightRef.current = false;

        rec.ondataavailable = async (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }

          if (inFlightRef.current) return;

          const actualMime = rec.mimeType || mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: actualMime });

          // Only send if blob is large enough to contain header + meaningful speech
          if (blob.size < 1500) return;

          inFlightRef.current = true;
          try {
            const ext = actualMime.includes('mp4')
              ? 'm4a'
              : actualMime.includes('ogg')
                ? 'ogg'
                : 'webm';
            const rawFile = new File([blob], `chunk.${ext}`, { type: actualMime });
            const wavFile = await convertToWav16kHz(rawFile);
            const res = await translateSpeechOnce(wavFile);

            const newTranscript = (res.transcript || '').trim();
            if (newTranscript) {
              setCommittedTranscript(newTranscript);
              setTokens(res.tokens);
              setGestures(res.gestures);
              setError(null);
            }
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            // Ignore empty silence chunks during live streaming
            if (!msg.toLowerCase().includes('no speech detected')) {
              setError(msg);
            }
          } finally {
            inFlightRef.current = false;
          }
        };

        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
        };

        mediaRecorderRef.current = {
          stop: () => {
            try {
              if (rec.state !== 'inactive') {
                rec.stop();
              }
            } catch {
              // ignore
            }
            stream.getTracks().forEach((t) => t.stop());
          },
        };

        rec.start(2500);
        setRunning(true);
      } else {
        // Offline mode: use Vosk WASM in browser (manages its own single mic stream)
        const { createVoskSTT } = await import('../../lib/vosk-stt');

        const stt = await createVoskSTT({
          onPartial: (text) => {
            setPartialTranscript(text);
          },
          onResult: (text) => {
            setPartialTranscript('');
            const clean = text.trim();
            if (!clean) return;
            setCommittedTranscript((prev) => (prev ? `${prev} ${clean}` : clean));
            const result = translateTextOffline(clean, { allowOnlineFallback: false });
            setTokens(result.tokens);
            setGestures(result.gestures);
          },
          onError: (err) => {
            setError(err.message);
          },
        });

        mediaRecorderRef.current = {
          stop: () => {
            stt.stop();
            stt.destroy();
          },
        };

        await stt.start();
        setRunning(true);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to access microphone'
      );
    }
  }

  const needsModel = mode === 'offline' && !modelReady && !isNative;

  return (
    <MotionConfig reducedMotion="user">
      <PageFrame title="Live" subtitle="Talk, and the signs follow as you speak.">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12">
          <div className="flex min-w-0 flex-col gap-4">
            {/* The app always listens on the device; the website can also use the server. */}
            {!isNative && (
              <SegmentedControl
                ariaLabel="Where speech is recognised"
                options={[
                  { value: 'online', label: 'Online' },
                  { value: 'offline', label: 'On this device' },
                ]}
                value={mode}
                onChange={(next) => {
                  if (next === 'offline' && !modelReady) handleDownloadModel();
                  else handleModeChange(next);
                }}
                className="self-start"
              />
            )}

            {(downloading || needsModel) && (
              <div className="rounded-xl bg-surface p-4 ring-1 ring-separator/15">
                <p className="text-headline text-label">Speech model</p>
                <p className="mt-1 text-footnote text-label-secondary">
                  Listening on this device needs a one-time download. It’s kept in this browser.
                </p>
                {downloading ? (
                  <div className="mt-3" aria-live="polite">
                    <div className="flex items-center justify-between text-footnote text-label-secondary">
                      <span>Downloading…</span>
                      <span className="tabular-nums">{downloadProgress}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-fill/[0.16]">
                      <motion.div
                        className="h-full rounded-full bg-accent-fill"
                        animate={{ width: `${downloadProgress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleDownloadModel}
                    className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-1 text-subhead font-semibold text-accent"
                  >
                    <Download size={16} strokeWidth={2} aria-hidden="true" />
                    Download
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-col items-center gap-4 rounded-xl bg-surface px-4 py-6 ring-1 ring-separator/15">
              <button
                type="button"
                onClick={() => {
                  haptic('tap');
                  if (running) stop();
                  else start();
                }}
                disabled={downloading || needsModel}
                aria-label={running ? 'Stop listening' : 'Start listening'}
                className={cn(
                  'relative flex h-20 w-20 items-center justify-center rounded-full transition-[transform,background-color] duration-150 active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                  running ? 'bg-danger text-white' : 'bg-accent-fill text-accent-on'
                )}
              >
                {running && (
                  <motion.span
                    className="absolute inset-0 rounded-full border-2 border-danger"
                    animate={{ scale: [1, 1.25], opacity: [0.6, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                    aria-hidden="true"
                  />
                )}
                {downloading ? (
                  <Loader2 size={28} className="animate-spin" />
                ) : running ? (
                  <Square size={24} className="fill-current" />
                ) : (
                  <Mic size={30} strokeWidth={1.75} />
                )}
              </button>
              <p className="text-subhead text-label-secondary" aria-live="polite">
                {running ? 'Listening. Tap to stop.' : 'Tap to start listening'}
              </p>
            </div>

            <div className="rounded-xl bg-surface p-4 ring-1 ring-separator/15">
              <p className="text-footnote font-medium text-label-secondary">Heard</p>
              <p className="mt-1 min-h-[3rem] text-body [overflow-wrap:anywhere]" aria-live="polite">
                {transcript ? (
                  <>
                    <span className="text-label">{committedTranscript}</span>
                    {partialTranscript && (
                      <span className="text-label-tertiary">{committedTranscript ? ' ' : ''}{partialTranscript}</span>
                    )}
                  </>
                ) : (
                  <span className="text-label-tertiary">{running ? 'Waiting for speech…' : 'Nothing yet'}</span>
                )}
              </p>
            </div>

            {error && (
              <Notice tone="danger" icon={<AlertCircle size={16} strokeWidth={1.75} />}>
                {error}
              </Notice>
            )}

            {mode === 'offline' ? (
              <Notice icon={<Smartphone size={16} strokeWidth={1.75} />}>
                Speech is recognised on this device. Nothing is sent to a server.
              </Notice>
            ) : (
              <Notice icon={<Cloud size={16} strokeWidth={1.75} />}>
                While listening, your speech is sent to the SignAction server every few seconds.
              </Notice>
            )}
          </div>

          <section aria-label="Signs" className="min-w-0">
            <SignPlayer
              gestures={gestures}
              tokens={tokens}
              sourceText={committedTranscript}
              emptyHint="Tap the microphone and start talking. Signs for what you say play here."
            />
          </section>
        </div>
      </PageFrame>
    </MotionConfig>
  );
}
