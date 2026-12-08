'use client';

import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildSegments, formatToken } from '../../lib/sign-sequence';
import { cn } from '../../lib/utils';

/** Real output of the SignAction translator for these sentences (POST /translate-text). */
const DEMOS = [
  {
    text: 'Hello, my name is Hari. Thank you',
    tokens: ['HELLO', 'MY_NAME_IS', 'H', 'A', 'R', 'I', 'THANK_YOU'],
    gestures: ['HELLO', 'MY_NAME_IS', 'H', 'A', 'R', 'I', 'THANK_YOU'].map((t) => `/assets/signs/${t}.mp4`),
  },
  {
    text: 'Good morning, how are you?',
    tokens: ['GOOD_MORNING', 'HOW', 'BE', 'YOU'],
    gestures: ['GOOD_MORNING', 'HOW', 'BE', 'YOU'].map((t) => `/assets/signs/${t}.mp4`),
  },
  {
    text: 'Welcome home, friend',
    tokens: ['WELCOME', 'HOME', 'FRIEND'],
    gestures: ['WELCOME', 'HOME', 'FRIEND'].map((t) => `/assets/signs/${t}.mp4`),
  },
];

type Phase = 'typing' | 'signing' | 'done';

export function HeroDemo() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inView = useInView(rootRef, { amount: 0.25 });
  const [demo, setDemo] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>('typing');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = inView && !paused;
  const d = DEMOS[demo];

  // With reduced motion nothing moves until the visitor presses play.
  useEffect(() => {
    if (reduce) setPaused(true);
  }, [reduce]);

  // Warm the cache so each sign starts without a gap.
  useEffect(() => {
    d.gestures.forEach((url) => fetch(url).catch(() => {}));
  }, [d]);

  // Type the sentence out, then start signing.
  useEffect(() => {
    if (phase !== 'typing' || !running) return;
    if (reduce || typed >= d.text.length) {
      const t = window.setTimeout(() => {
        setTyped(d.text.length);
        setIndex(0);
        setPhase('signing');
      }, reduce ? 0 : 450);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setTyped((n) => n + 1), 35 + Math.random() * 45);
    return () => window.clearTimeout(t);
  }, [phase, typed, running, reduce, d.text.length]);

  // After the last sign, hold for a moment, then move on to the next sentence.
  useEffect(() => {
    if (phase !== 'done' || !running) return;
    const t = window.setTimeout(() => {
      setDemo((n) => (n + 1) % DEMOS.length);
      setTyped(0);
      setIndex(0);
      setPhase('typing');
    }, 1800);
    return () => window.clearTimeout(t);
  }, [phase, running]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (phase === 'signing' && running) v.play().catch(() => {});
    else v.pause();
  }, [phase, running, index, demo]);

  const next = () => {
    if (index + 1 < d.gestures.length) setIndex((i) => i + 1);
    else setPhase('done');
  };

  const segments = useMemo(() => buildSegments(d.tokens, d.gestures, d.text), [d]);
  const shownText = reduce ? d.text : d.text.slice(0, typed);
  const showSigns = phase !== 'typing';

  return (
    <div ref={rootRef} className="relative rounded-[1.75rem] bg-[#0647C2] p-3 ring-1 ring-white/15 shadow-[0_40px_80px_-30px_rgba(1,12,40,0.7)] sm:p-4">
      {/* What the visitor "typed" */}
      <div className="rounded-2xl bg-white px-4 py-3 text-[#091933] sm:px-5 sm:py-4">
        <p className="text-caption font-semibold text-[#485978]">You type</p>
        <p className="mt-0.5 min-h-[1.75rem] text-[1.0625rem] font-medium sm:text-title-3" aria-live="off">
          {shownText}
          {phase === 'typing' && !reduce && (
            <motion.span
              className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.15em] bg-[#0757E8]"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              aria-hidden="true"
            />
          )}
        </p>
      </div>

      {/* The sign being played */}
      <div className="relative mt-3 aspect-video overflow-hidden rounded-2xl bg-[#031A4A]">
        <video
          key={`${demo}-${index}`}
          ref={videoRef}
          src={d.gestures[index]}
          muted
          playsInline
          preload="auto"
          onEnded={next}
          onError={() => window.setTimeout(next, 600)}
          className={cn('h-full w-full object-contain transition-opacity duration-500', showSigns ? 'opacity-100' : 'opacity-40')}
          aria-label={`Sign video for ${formatToken(d.tokens[index])}`}
        />
        <AnimatePresence mode="wait">
          {showSigns && (
            <motion.span
              key={`${demo}-${index}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-footnote font-bold text-[#0757E8] shadow-md"
            >
              {formatToken(d.tokens[index])}
            </motion.span>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur transition-colors hover:bg-black/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label={paused ? 'Play the demo' : 'Pause the demo'}
        >
          {paused ? <Play size={18} className="fill-current" /> : <Pause size={18} className="fill-current" />}
        </button>
      </div>

      {/* The sequence, lighting up sign by sign */}
      <ol className="mt-3 flex min-h-[5.5rem] flex-wrap content-start items-end gap-1.5" aria-label="Signs in this sentence">
        <AnimatePresence mode="popLayout">
          {showSigns &&
            segments.map((segment, si) =>
              segment.kind === 'sign' ? (
                <motion.li
                  key={`${demo}-s${si}`}
                  initial={{ opacity: 0, y: 14, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30, delay: reduce ? 0 : si * 0.06 }}
                  className="relative"
                >
                  <SignChip label={segment.label} active={segment.index === index} />
                </motion.li>
              ) : (
                <motion.li
                  key={`${demo}-s${si}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30, delay: reduce ? 0 : si * 0.06 }}
                  className="flex flex-col gap-1"
                >
                  <span className="text-caption text-[#CFE0FF]">“{segment.word}”, spelled</span>
                  <span className="flex gap-1">
                    {segment.letters.map((letter) => (
                      <SignChip key={letter.index} label={letter.label} active={letter.index === index} spelled />
                    ))}
                  </span>
                </motion.li>
              )
            )}
        </AnimatePresence>
      </ol>
    </div>
  );
}

function SignChip({ label, active, spelled }: { label: string; active: boolean; spelled?: boolean }) {
  return (
    <span
      className={cn(
        'relative flex h-9 items-center justify-center rounded-xl px-3 text-footnote font-bold transition-colors duration-200',
        spelled ? 'min-w-[2.25rem] border border-dashed' : '',
        active
          ? 'border-transparent text-[#0757E8]'
          : spelled
            ? 'border-white/45 text-white'
            : 'bg-white/[0.12] text-white'
      )}
    >
      {active && (
        <motion.span
          layoutId="hero-active-sign"
          className="absolute inset-0 rounded-xl bg-white"
          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
        />
      )}
      <span className="relative">{label}</span>
    </span>
  );
}
