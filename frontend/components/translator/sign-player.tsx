'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, Globe, Hand, MessageCircle, Mic, Pause, Play, RotateCcw, SkipBack, SkipForward, Type } from 'lucide-react';
import { SignViewer } from '../sign-viewer';
import { SegmentedControl } from '../ui/segmented-control';
import { Notice } from '../ui/notice';
import { buildSegments, findUnsignableWords, formatToken, type SignSegment } from '../../lib/sign-sequence';
import { normalizeCasualEnglish } from '../../lib/casual-english';
import { haptic } from '../../lib/haptics';
import { isNativeApk } from '../../lib/platform';
import { suggestWord } from '../../lib/suggest';
import { spring } from '../../lib/motion';
import { cn } from '../../lib/utils';

const SPEEDS = [
  { value: 0.5, label: '0.5×', ariaLabel: 'Half speed' },
  { value: 0.75, label: '0.75×', ariaLabel: 'Three-quarter speed' },
  { value: 1, label: '1×', ariaLabel: 'Normal speed' },
];

function quoteList(words: string[]): string {
  const quoted = words.map((w) => `“${w}”`);
  if (quoted.length <= 1) return quoted.join('');
  return `${quoted.slice(0, -1).join(', ')} and ${quoted[quoted.length - 1]}`;
}

export function SignPlayer({
  gestures,
  tokens,
  sourceText,
  heard,
  loading,
  autoPlay = true,
  emptyHint = 'Type or say a sentence, then tap Translate. Each word plays as an Indian Sign Language video.',
  onFixWord,
}: {
  gestures: string[];
  tokens: string[];
  /** The text that was translated: what the user typed, or the speech transcript. */
  sourceText: string;
  /** Speech transcript, shown so the user can check what was heard. */
  heard?: string;
  loading?: boolean;
  /** Start playing as soon as there are signs. Off when re-showing an earlier translation. */
  autoPlay?: boolean;
  /** What the empty state tells the user to do. */
  emptyHint?: string;
  /** Offered for a misspelt word ("Did you mean …?"): replace `from` with `to` and translate again. */
  onFixWord?: (from: string, to: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [speed, setSpeed] = useState(1);
  const stripRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const gesturesKey = gestures.join('|');

  // A new translation starts playing from its first sign.
  useEffect(() => {
    setIndex(0);
    setEnded(false);
    setPlaying(autoPlay && gestures.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new translation restarts playback
  }, [gesturesKey, gestures.length]);

  // Load the sentence's other sign videos while the first one plays, so the next sign starts
  // without a pause. The app has them on the phone already.
  useEffect(() => {
    if (isNativeApk()) return;
    const controller = new AbortController();
    for (const url of Array.from(new Set(gestures.slice(1))).filter((u) => u.startsWith('/assets/'))) {
      fetch(url, { signal: controller.signal }).catch(() => {});
    }
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- gesturesKey stands for gestures
  }, [gesturesKey]);

  const handleEnded = useCallback(() => {
    setIndex((prev) => {
      if (prev + 1 >= gestures.length) {
        setPlaying(false);
        setEnded(true);
        return prev;
      }
      return prev + 1;
    });
  }, [gestures.length]);

  // How casual words were read ("wassup" → "hello how are you"), so a redirect is never silent.
  const casual = useMemo(() => normalizeCasualEnglish(sourceText), [sourceText]);
  // Spelled words can come from the typed text or its plain reading ("sry" is spelled as "sorry").
  const segments = useMemo(
    () => buildSegments(tokens, gestures, `${sourceText} ${casual.text}`),
    [tokens, gestures, sourceText, casual.text]
  );
  const readings = casual.changes.filter((c) => c.to);
  const leftOut = casual.changes.filter((c) => !c.to).map((c) => c.from);
  const unsignable = useMemo(() => findUnsignableWords(sourceText), [sourceText]);
  const spelledWords = useMemo(
    () => Array.from(new Set(segments.flatMap((s) => (s.kind === 'spelled' ? [s.word] : [])))),
    [segments]
  );
  const fixes = useMemo(() => {
    if (!onFixWord) return [];
    const online = typeof navigator !== 'undefined' && navigator.onLine && !isNativeApk();
    return spelledWords.flatMap((w) => {
      const to = suggestWord(w, sourceText, online);
      return to ? [{ from: w, to }] : [];
    });
  }, [onFixWord, spelledWords, sourceText]);
  const onlineSigns = useMemo(
    () => Array.from(new Set(segments.flatMap((s) => (s.kind === 'sign' && s.online ? [s.label] : [])))),
    [segments]
  );

  // Keep the current sign visible in the scrolling strip without moving the page.
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!strip || !chip || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({
      left: chip.offsetLeft - strip.clientWidth / 2 + chip.offsetWidth / 2,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, [index, reduceMotion]);

  const jumpTo = (next: number) => {
    if (next < 0 || next >= gestures.length) return;
    haptic('select');
    setIndex(next);
    setReplayNonce((n) => n + 1);
    setEnded(false);
    setPlaying(true);
  };

  const replay = () => {
    haptic('select');
    setReplayNonce((n) => n + 1);
    setEnded(false);
    setPlaying(true);
  };

  const togglePlay = () => {
    haptic('tap');
    if (ended) {
      setIndex(0);
      setReplayNonce((n) => n + 1);
      setEnded(false);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  if (loading) return <PlayerSkeleton />;

  if (gestures.length === 0) {
    return (
      <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-tint to-surface p-6 text-center shadow-card ring-1 ring-separator/[0.08]">
        <motion.span
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-accent shadow-card"
          animate={reduceMotion ? undefined : { rotate: [0, 14, -8, 14, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
          style={{ transformOrigin: '70% 90%' }}
        >
          <Hand size={26} strokeWidth={1.75} />
        </motion.span>
        <p className="mt-4 text-headline text-label">Signs play here</p>
        <p className="mt-1 max-w-[18rem] text-footnote text-label-secondary">
          {emptyHint}
        </p>
      </div>
    );
  }

  const currentSegment = segments.find((s) =>
    s.kind === 'sign' ? s.index === index : s.letters.some((l) => l.index === index)
  );
  const currentLabel = formatToken(tokens[index] ?? '');

  return (
    <div className="flex flex-col gap-4">
      {heard && (
        <Notice icon={<Mic size={16} strokeWidth={1.75} />}>
          Heard: <span className="text-label">“{heard}”</span>
        </Notice>
      )}

      {/* Stage: always 16:9 with object-contain, so hands and face are never cropped. */}
      <div className="relative aspect-video w-full overflow-hidden rounded-[1.5rem] bg-stage shadow-[0_24px_48px_-24px_rgba(10,22,46,0.55)] ring-1 ring-black/5">
        {/* The next sign's video waits, loaded and hidden, under the current one, so it can start
            the moment the current sign ends instead of loading first. */}
        {[index, index + 1]
          .filter((i) => i === index || (i < gestures.length && gestures[i].toLowerCase().endsWith('.mp4')))
          .map((i) => (
            <div
              key={`${i}-${replayNonce}`}
              className={cn('absolute inset-0', i !== index && 'pointer-events-none opacity-0')}
              aria-hidden={i !== index || undefined}
            >
              <SignViewer
                url={gestures[i]}
                onEnded={i === index ? handleEnded : undefined}
                playing={i === index && playing}
                playbackRate={speed}
              />
            </div>
          ))}
      </div>

      {/* Current sign */}
      <div className="flex items-end justify-between gap-4" aria-live="polite">
        <div className="min-w-0">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={`${index}-${currentLabel}`}
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="text-title-1 tracking-[-0.025em] text-label [overflow-wrap:anywhere]"
              title={currentLabel}
            >
              {currentLabel}
            </motion.p>
          </AnimatePresence>
          <p className="mt-0.5 text-footnote text-label-secondary">
            {currentSegment?.kind === 'spelled'
              ? `Spelling “${currentSegment.word}”, letter ${currentSegment.letters.findIndex((l) => l.index === index) + 1} of ${currentSegment.letters.length}`
              : currentSegment?.kind === 'sign' && currentSegment.online
                ? 'Video from YouTube'
                : 'Sign'}
          </p>
        </div>
        <p className="shrink-0 pb-0.5 text-subhead tabular-nums text-label-secondary">
          {index + 1} of {gestures.length}
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="order-2 flex flex-wrap items-center justify-between gap-3 sm:order-1 sm:justify-start">
          <SegmentedControl
            ariaLabel="Playback speed"
            size="compact"
            options={SPEEDS}
            value={speed}
            onChange={(v) => {
              haptic('select');
              setSpeed(v);
            }}
          />
          <ReplayButton onClick={replay} className="sm:hidden" />
        </div>

        <div className="order-1 flex items-center justify-center gap-5 sm:order-2">
          <IconButton label="Previous sign" onClick={() => jumpTo(index - 1)} disabled={index === 0}>
            <SkipBack size={22} strokeWidth={1.75} />
          </IconButton>
          <motion.button
            type="button"
            onClick={togglePlay}
            whileTap={{ scale: 0.88 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            aria-label={ended ? 'Play all signs again' : playing ? 'Pause' : 'Play'}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-[#2B74FF] to-[#0757E8] text-white shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            {ended ? (
              <RotateCcw size={22} strokeWidth={2} />
            ) : playing ? (
              <Pause size={22} strokeWidth={2} className="fill-current" />
            ) : (
              <Play size={22} strokeWidth={2} className="ml-0.5 fill-current" />
            )}
          </motion.button>
          <IconButton label="Next sign" onClick={() => jumpTo(index + 1)} disabled={index >= gestures.length - 1}>
            <SkipForward size={22} strokeWidth={1.75} />
          </IconButton>
        </div>

        <div className="order-3 hidden justify-end sm:flex">
          <ReplayButton onClick={replay} />
        </div>
      </div>

      {/* Sequence: tap any word to jump to it. Scrolls on phones, wraps on desktop. */}
      <div>
        <h2 className="mb-2 text-footnote font-semibold text-label-secondary">Sequence</h2>
        <div
          ref={stripRef}
          className="no-scrollbar relative -mx-4 flex items-end gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
        >
          {segments.map((segment) =>
            segment.kind === 'sign' ? (
              <TokenChip
                key={segment.index}
                index={segment.index}
                label={segment.label}
                active={segment.index === index}
                played={segment.index < index}
                online={segment.online}
                onSelect={jumpTo}
              />
            ) : (
              <SpelledGroup key={segment.letters[0].index} segment={segment} activeIndex={index} onSelect={jumpTo} />
            )
          )}
        </div>
      </div>

      {(casual.changes.length > 0 || spelledWords.length > 0 || onlineSigns.length > 0 || unsignable.length > 0) && (
        <div className="flex flex-col gap-2 border-t border-separator/20 pt-4">
          {casual.changes.length > 0 && (
            <Notice icon={<MessageCircle size={16} strokeWidth={1.75} />}>
              {readings.length > 0 && (
                <>
                  Read{' '}
                  {readings.map((c, k) => (
                    <span key={k}>
                      {k > 0 && (k === readings.length - 1 ? ' and ' : ', ')}“{c.from}” as “{c.to}”
                    </span>
                  ))}
                  .{' '}
                </>
              )}
              {leftOut.length > 0 && (
                <>
                  {quoteList(leftOut)} {leftOut.length === 1 ? 'was' : 'were'} left out.
                </>
              )}
            </Notice>
          )}
          {spelledWords.length > 0 && (
            <Notice icon={<Type size={16} strokeWidth={1.75} />}>
              No sign for {quoteList(spelledWords)}, so {spelledWords.length === 1 ? 'it is' : 'they are'} spelled
              out letter by letter.
              {fixes.map((f) => (
                <span key={f.from} className="mt-1.5 flex flex-wrap items-center gap-x-2">
                  Did you mean
                  <button
                    type="button"
                    onClick={() => {
                      haptic('tap');
                      onFixWord?.(f.from, f.to);
                    }}
                    className="inline-flex min-h-[36px] items-center rounded-full bg-accent/10 px-3 font-semibold text-accent hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {f.to}
                  </button>
                  {spelledWords.length > 1 && <span className="text-label-tertiary">for “{f.from}”</span>}
                </span>
              ))}
            </Notice>
          )}
          {unsignable.length > 0 && (
            <Notice tone="warning" icon={<AlertCircle size={16} strokeWidth={1.75} />}>
              {quoteList(unsignable)} {unsignable.length === 1 ? 'contains' : 'contain'} characters that can’t be
              signed, so {unsignable.length === 1 ? 'it was' : 'they were'} skipped or shortened. Only English letters
              and numbers can be signed.
            </Notice>
          )}
          {onlineSigns.length > 0 && (
            <Notice icon={<Globe size={16} strokeWidth={1.75} />}>
              {quoteList(onlineSigns)} {onlineSigns.length === 1 ? 'plays' : 'play'} from YouTube and{' '}
              {onlineSigns.length === 1 ? 'needs' : 'need'} an internet connection.
            </Notice>
          )}
        </div>
      )}
    </div>
  );
}

function TokenChip({
  index,
  label,
  active,
  played,
  online,
  onSelect,
}: {
  index: number;
  label: string;
  active: boolean;
  played: boolean;
  online: boolean;
  onSelect: (index: number) => void;
}) {
  return (
    <button
      type="button"
      data-index={index}
      onClick={() => onSelect(index)}
      aria-current={active ? 'step' : undefined}
      aria-label={`Play sign ${label}${online ? ', video from YouTube' : ''}`}
      title={label}
      className={cn(
        'relative flex min-h-[44px] max-w-[12rem] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-subhead font-semibold transition-[color,background-color,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        active ? 'text-accent-on' : played ? 'bg-fill/[0.08] text-label-secondary' : 'bg-fill/[0.12] text-label'
      )}
    >
      {active && <motion.span layoutId="active-sign" transition={spring} className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#2B74FF] to-[#0757E8] shadow-glow" />}
      {online && <Globe size={14} strokeWidth={2} className="relative shrink-0" aria-hidden="true" />}
      <span className="relative truncate">{label}</span>
    </button>
  );
}

function SpelledGroup({
  segment,
  activeIndex,
  onSelect,
}: {
  segment: Extract<SignSegment, { kind: 'spelled' }>;
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="flex shrink-0 flex-col gap-1" role="group" aria-label={`“${segment.word}”, spelled letter by letter`}>
      <span className="max-w-[16rem] truncate px-1 text-caption text-label-secondary">
        “{segment.word}” · spelled
      </span>
      <div className="flex gap-1">
        {segment.letters.map((letter) => {
          const active = letter.index === activeIndex;
          return (
            <button
              key={letter.index}
              type="button"
              data-index={letter.index}
              onClick={() => onSelect(letter.index)}
              aria-current={active ? 'step' : undefined}
              aria-label={`Play letter ${letter.label}`}
              className={cn(
                'relative flex min-h-[44px] min-w-[40px] items-center justify-center rounded-xl border border-dashed text-subhead font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active
                  ? 'border-transparent text-accent-on'
                  : letter.index < activeIndex
                    ? 'border-separator/30 text-label-secondary'
                    : 'border-separator/50 text-label'
              )}
            >
              {active && <motion.span layoutId="active-sign" transition={spring} className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#2B74FF] to-[#0757E8] shadow-glow" />}
              <span className="relative">{letter.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full text-label transition-[transform,opacity] duration-150 hover:bg-fill/[0.12] active:scale-90 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {children}
    </button>
  );
}

function ReplayButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-subhead font-semibold text-accent transition-colors duration-150 hover:bg-accent/10 active:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className
      )}
    >
      <RotateCcw size={18} strokeWidth={2} aria-hidden="true" />
      Replay sign
    </button>
  );
}

function PlayerSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Translating">
      <div className="aspect-video w-full animate-pulse rounded-[1.5rem] bg-fill/[0.14]" />
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <div className="h-7 w-32 animate-pulse rounded-lg bg-fill/[0.14]" />
          <div className="h-3.5 w-16 animate-pulse rounded bg-fill/[0.1]" />
        </div>
        <div className="h-4 w-12 animate-pulse rounded bg-fill/[0.1]" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {[72, 56, 88, 64].map((w) => (
          <div key={w} className="h-11 shrink-0 animate-pulse rounded-xl bg-fill/[0.12]" style={{ width: w }} />
        ))}
      </div>
    </div>
  );
}
