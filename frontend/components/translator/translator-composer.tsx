'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Cloud, Loader2, Mic, Smartphone, Square, Upload, WifiOff, X } from 'lucide-react';
import { SegmentedControl } from '../ui/segmented-control';
import { Notice } from '../ui/notice';
import { useAudioRecorder } from '../../hooks/use-audio-recorder';
import { convertToWav16kHz } from '../../lib/audio-wav';
import { haptic } from '../../lib/haptics';
import { fade } from '../../lib/motion';
import { cn } from '../../lib/utils';
import { IS_APP_BUILD } from '../../lib/app-build';

type Mode = 'text' | 'voice';

const EXAMPLES = ['Hello', 'Thank you', 'How are you?', 'Good morning'];
/** The server rejects longer input; we warn as the user approaches it. */
const MAX_CHARS = 2000;

export function TranslatorComposer({
  text,
  onTextChange,
  onSubmitText,
  onSubmitAudio,
  loading,
  onDevice,
  offline,
  voiceReadyOffline,
}: {
  text: string;
  onTextChange: (value: string) => void;
  /** Translate `value` (defaults to the current text). */
  onSubmitText: (value?: string) => void;
  onSubmitAudio: (file: File) => void;
  loading: boolean;
  /** Input is processed on this device rather than sent to the server. */
  onDevice: boolean;
  offline: boolean;
  voiceReadyOffline: boolean;
}) {
  const [mode, setMode] = useState<Mode>('text');

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl<Mode>
        ariaLabel="Input"
        className="w-full"
        options={[
          { value: 'text', label: 'Text' },
          { value: 'voice', label: 'Voice' },
        ]}
        value={mode}
        onChange={(m) => {
          haptic('select');
          setMode(m);
        }}
      />

      {mode === 'text' ? (
        <TextInput text={text} onTextChange={onTextChange} onSubmit={onSubmitText} loading={loading} />
      ) : (
        <VoiceInput onSubmit={onSubmitAudio} loading={loading} />
      )}

      <PrivacyLine mode={mode} onDevice={onDevice} offline={offline} voiceReadyOffline={voiceReadyOffline} />
    </div>
  );
}

function TextInput({
  text,
  onTextChange,
  onSubmit,
  loading,
}: {
  text: string;
  onTextChange: (value: string) => void;
  onSubmit: (value?: string) => void;
  loading: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Grow with the text up to ~8 lines, then scroll inside the field.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 8 * 24 + 24)}px`;
  }, [text]);

  const submit = (value?: string) => {
    if (loading || !(value ?? text).trim()) return;
    haptic('tap');
    ref.current?.blur(); // close the keyboard so the signs are visible
    onSubmit(value);
  };

  const nearLimit = text.length > MAX_CHARS * 0.9;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-surface ring-1 ring-separator/15 transition-shadow focus-within:ring-2 focus-within:ring-accent">
        <label htmlFor="translate-text" className="sr-only">
          Text to translate
        </label>
        <textarea
          id="translate-text"
          ref={ref}
          rows={3}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Type a sentence"
          enterKeyHint="send"
          autoCapitalize="sentences"
          autoCorrect="on"
          spellCheck
          className="block w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-body text-label placeholder:text-label-tertiary focus:outline-none"
        />
        <div className="flex min-h-[44px] items-center justify-between px-2 pl-4">
          <span className={cn('text-caption tabular-nums', nearLimit ? 'text-warning' : 'text-transparent')} aria-live="polite">
            {nearLimit ? `${text.length.toLocaleString()} / ${MAX_CHARS.toLocaleString()}` : ''}
          </span>
          {text.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onTextChange('');
                ref.current?.focus();
              }}
              aria-label="Clear text"
              className="flex h-11 w-11 items-center justify-center rounded-full text-label-tertiary hover:text-label-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X size={18} strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {!text && (
        <div className="flex flex-col gap-2">
          <span className="text-footnote text-label-secondary">Try an example</span>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
            {EXAMPLES.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => {
                  onTextChange(phrase);
                  submit(phrase);
                }}
                className="min-h-[44px] shrink-0 rounded-xl bg-fill/[0.12] px-3.5 text-subhead font-medium text-label transition-colors hover:bg-fill/[0.18] active:bg-fill/[0.24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>
      )}

      <PrimaryButton onClick={() => submit()} disabled={loading || !text.trim()} loading={loading}>
        {loading ? 'Translating…' : 'Translate'}
      </PrimaryButton>
    </div>
  );
}

function VoiceInput({ onSubmit, loading }: { onSubmit: (file: File) => void; loading: boolean }) {
  const [seconds, setSeconds] = useState(0);
  const [converting, setConverting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const { recording, error, start, stop } = useAudioRecorder((wav) => onSubmit(wav));

  useEffect(() => {
    if (!recording) return;
    setSeconds(0);
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.files?.[0];
    e.target.value = '';
    if (!raw) return;
    setUploadError(null);
    setConverting(true);
    try {
      onSubmit(await convertToWav16kHz(raw));
    } catch {
      setUploadError('This audio file couldn’t be read. Try a WAV, MP3, M4A, OGG, FLAC or WEBM file.');
    } finally {
      setConverting(false);
    }
  }

  const busy = loading || converting;
  const status = recording
    ? `Recording ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
    : busy
      ? 'Translating…'
      : 'Tap to record';

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-surface px-4 py-6 ring-1 ring-separator/15">
      <button
        type="button"
        onClick={() => {
          haptic('tap');
          recording ? stop() : start();
        }}
        disabled={busy}
        aria-label={recording ? 'Stop recording and translate' : 'Start recording'}
        className={cn(
          'relative flex h-20 w-20 items-center justify-center rounded-full transition-[transform,background-color] duration-150 active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          recording ? 'bg-danger text-white' : 'bg-accent-fill text-accent-on'
        )}
      >
        {recording && (
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-danger"
            animate={{ scale: [1, 1.25], opacity: [0.6, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
            aria-hidden="true"
          />
        )}
        {busy ? (
          <Loader2 size={28} className="animate-spin" />
        ) : recording ? (
          <Square size={24} className="fill-current" />
        ) : (
          <Mic size={30} strokeWidth={1.75} />
        )}
      </button>
      <p className="text-subhead tabular-nums text-label-secondary" aria-live="polite">
        {status}
      </p>
      {!recording && (
        <label
          className={cn(
            'inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-3 text-subhead font-semibold text-accent hover:bg-accent/10 focus-within:ring-2 focus-within:ring-accent',
            busy && 'pointer-events-none opacity-40'
          )}
        >
          <Upload size={16} strokeWidth={2} aria-hidden="true" />
          Upload an audio file
          <input
            type="file"
            className="sr-only"
            accept="audio/wav,audio/flac,audio/ogg,audio/webm,audio/mp4,audio/mpeg,.wav,.flac,.ogg,.webm,.m4a,.mp3"
            onChange={handleFile}
            disabled={busy}
          />
        </label>
      )}
      <AnimatePresence>
        {(error || uploadError) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="w-full">
            <Notice tone="danger" icon={<AlertCircle size={16} strokeWidth={1.75} />}>
              {error || uploadError}
            </Notice>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PrivacyLine({
  mode,
  onDevice,
  offline,
  voiceReadyOffline,
}: {
  mode: Mode;
  onDevice: boolean;
  offline: boolean;
  voiceReadyOffline: boolean;
}) {
  const icon = (Icon: typeof Cloud) => <Icon size={16} strokeWidth={1.75} />;

  if (offline && mode === 'voice' && !voiceReadyOffline) {
    return (
      <Notice
        tone="warning"
        icon={icon(WifiOff)}
        action={
          <Link href="/offline-setup" className="inline-flex min-h-[44px] items-center px-1 font-semibold text-accent">
            Set up
          </Link>
        }
      >
        You’re offline. Voice needs the offline speech model (about 40 MB) on this device.
      </Notice>
    );
  }
  // The app always works on the device, so being offline is nothing to warn about there.
  if (offline && !IS_APP_BUILD) {
    return (
      <Notice tone="warning" icon={icon(WifiOff)}>
        You’re offline. {mode === 'text' ? 'Text is translated' : 'Your recording is transcribed'} on this device.
      </Notice>
    );
  }
  if (onDevice) {
    return (
      <Notice icon={icon(Smartphone)}>
        {mode === 'text' ? 'Text is translated' : 'Your recording is transcribed'} on this device. Nothing is sent
        to a server.
      </Notice>
    );
  }
  return (
    <Notice icon={icon(Cloud)}>
      {mode === 'text'
        ? 'Your text is sent to the SignAction server to be translated.'
        : 'Your recording is sent to the SignAction server to be transcribed. If the server can’t be reached, it’s transcribed on this device.'}
    </Notice>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
  loading,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-accent-fill px-5 text-headline text-accent-on transition-[transform,background-color,opacity] duration-150 hover:bg-accent-fill-pressed active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
    >
      {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
