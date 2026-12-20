'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { Check, RotateCcw, X } from 'lucide-react';
import { SignViewer } from '../sign-viewer';
import type { DictionaryItem } from '../../lib/api';
import { formatToken } from '../../lib/sign-sequence';
import { playFlip, playStamp } from '../../lib/sounds';
import { haptic } from '../../lib/haptics';
import { useBackToClose } from '../../lib/native';
import { spring } from '../../lib/motion';
import { cn } from '../../lib/utils';

const DECK_SIZE = 12;
const STREAK_KEY = 'signaction-practice-streak';

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Words first: single letters and digits only when the list is nothing else. */
function buildDeck(pool: DictionaryItem[]): DictionaryItem[] {
  const words = pool.filter((i) => i.token.length > 1);
  return shuffle(words.length >= 4 ? words : pool).slice(0, DECK_SIZE);
}

function dayKey(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function readStreak(): number {
  try {
    const s = JSON.parse(localStorage.getItem(STREAK_KEY) || 'null') as { last: string; count: number } | null;
    return s && (s.last === dayKey() || s.last === dayKey(-1)) ? s.count : 0;
  } catch {
    return 0;
  }
}

/** Counts a practice day: one more if you practised yesterday, kept if already today, else 1. */
function recordPracticeDay(): number {
  try {
    const s = JSON.parse(localStorage.getItem(STREAK_KEY) || 'null') as { last: string; count: number } | null;
    const count = s?.last === dayKey() ? s.count : s?.last === dayKey(-1) ? s.count + 1 : 1;
    localStorage.setItem(STREAK_KEY, JSON.stringify({ last: dayKey(), count }));
    return count;
  } catch {
    return 1;
  }
}

/**
 * Flash cards from the dictionary: the word on the front, the sign on the back. Tap to flip, then
 * say whether you knew it (buttons, a swipe, or the arrow keys). Cards you didn't know come back
 * once at the end.
 */
export function Practice({ pool, onClose }: { pool: DictionaryItem[]; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [deck, setDeck] = useState(() => buildDeck(pool));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [retried, setRetried] = useState<Set<string>>(() => new Set());
  const [leaving, setLeaving] = useState<1 | -1>(1);
  const [streak, setStreak] = useState(0);
  const done = pos >= deck.length;
  const card = deck[pos];

  useEffect(() => setStreak(readStreak()), []);
  useBackToClose(true, onClose);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const flip = useCallback(() => {
    if (done) return;
    playFlip();
    haptic('tap');
    setFlipped((f) => !f);
  }, [done]);

  const answer = useCallback(
    (knewIt: boolean) => {
      if (done || !card) return;
      haptic('select');
      setLeaving(knewIt ? 1 : -1);
      if (knewIt && !retried.has(card.token)) setKnown((k) => k + 1);
      else if (!retried.has(card.token)) {
        // Not this time: it comes back once, at the end.
        setRetried((r) => new Set(r).add(card.token));
        setDeck((d) => [...d, card]);
      }
      setFlipped(false);
      const next = pos + 1;
      setPos(next);
      if (next >= deck.length + (knewIt || retried.has(card.token) ? 0 : 1)) setStreak(recordPracticeDay());
    },
    [card, deck.length, done, pos, retried]
  );

  const restart = () => {
    setDeck(buildDeck(pool));
    setPos(0);
    setKnown(0);
    setRetried(new Set());
    setFlipped(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === ' ' || e.key === 'Enter') {
        if ((e.target as HTMLElement)?.tagName === 'BUTTON') return;
        e.preventDefault();
        flip();
      } else if (flipped && e.key === 'ArrowRight') answer(true);
      else if (flipped && e.key === 'ArrowLeft') answer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, flip, flipped, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (!flipped) return;
    if (info.offset.x > 110) answer(true);
    else if (info.offset.x < -110) answer(false);
  };

  const uniqueCount = new Set(deck.map((c) => c.token)).size;

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="practice-title"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={spring}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94dvh] w-full flex-col overflow-y-auto rounded-t-[1.75rem] bg-surface px-4 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] pt-3 shadow-sheet sm:max-w-md sm:rounded-[1.75rem] sm:pb-5"
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 id="practice-title" className="font-display text-title-2 font-semibold tracking-[-0.02em] text-label">
              Practice
            </h2>
            <p className="text-footnote text-label-secondary">
              {done ? 'All done' : `Card ${Math.min(pos + 1, deck.length)} of ${deck.length}`}
              {streak > 0 && <> · {streak === 1 ? 'Practised today' : `${streak}-day streak`}</>}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close practice"
            className="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-label-secondary"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-fill/[0.12]">
              <X size={16} strokeWidth={2.25} />
            </span>
          </button>
        </div>

        {/* progress */}
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-fill/[0.12]" aria-hidden="true">
          <motion.div className="h-full rounded-full bg-accent-fill" animate={{ width: `${(Math.min(pos, deck.length) / deck.length) * 100}%` }} transition={spring} />
        </div>

        {done ? (
          <div className="relative flex flex-col items-center px-4 py-10 text-center">
            <Stamp />
            <p className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-label">
              Nice <span className="font-medium italic text-accent">work.</span>
            </p>
            <p className="mt-2 text-body text-label-secondary">
              You knew {known} of {uniqueCount} signs straight away.
            </p>
            <div className="mt-6 flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={restart}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-accent-fill text-headline text-accent-on focus-ring"
              >
                <RotateCcw size={18} strokeWidth={2} aria-hidden="true" />
                Practise again
              </button>
              <button type="button" onClick={onClose} className="min-h-[44px] text-subhead font-semibold text-accent focus-ring">
                Back to the dictionary
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative mt-5 [perspective:1200px]">
              <AnimatePresence mode="popLayout" initial={false} custom={leaving}>
                <motion.div
                  key={`${pos}-${card.token}`}
                  custom={leaving}
                  variants={{
                    enter: reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 },
                    center: { opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 },
                    // The answered card flies off: right if you knew it, left if not.
                    leave: (dir: number) =>
                      reduce ? { opacity: 0 } : { x: dir * 380, rotate: dir * 14, opacity: 0, transition: { duration: 0.35 } },
                  }}
                  initial="enter"
                  animate="center"
                  exit="leave"
                  drag={flipped && !reduce ? 'x' : false}
                  dragSnapToOrigin
                  onDragEnd={onDragEnd}
                  className="relative aspect-[4/3] w-full"
                >
                  <motion.button
                    type="button"
                    // Focus starts on the card, so Space flips it and a screen reader reads the word.
                    autoFocus
                    onClick={flip}
                    aria-label={flipped ? `Showing the sign for ${formatToken(card.token)}. Flip back` : `${formatToken(card.token)}. Flip to see the sign`}
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26 }}
                    className="absolute inset-0 rounded-3xl [transform-style:preserve-3d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    {/* front: the word */}
                    <span className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-canvas px-6 text-center ring-1 ring-separator/15 [backface-visibility:hidden]">
                      <span className="font-display text-[clamp(2rem,8vw,2.75rem)] font-semibold leading-tight tracking-[-0.02em] text-label [overflow-wrap:anywhere]">
                        {formatToken(card.token).toLowerCase()}
                      </span>
                      <span className="mt-3 text-footnote text-label-secondary">Do you know the sign? Tap to check.</span>
                    </span>
                    {/* back: the sign */}
                    <span className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-stage ring-1 ring-separator/15 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      <span className="pointer-events-none relative flex-1">
                        {flipped && <SignViewer url={card.url} playing loop />}
                      </span>
                      <span className="bg-black/40 px-4 py-2 text-left text-subhead font-semibold text-white">
                        {formatToken(card.token)}
                      </span>
                    </span>
                  </motion.button>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => answer(false)}
                disabled={!flipped}
                className={cn(
                  'flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-fill/[0.1] text-headline text-label transition-opacity disabled:opacity-40 focus-ring'
                )}
              >
                <RotateCcw size={18} strokeWidth={2} aria-hidden="true" />
                Show again
              </button>
              <button
                type="button"
                onClick={() => answer(true)}
                disabled={!flipped}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-accent-fill text-headline text-accent-on transition-opacity disabled:opacity-40 focus-ring"
              >
                <Check size={18} strokeWidth={2.25} aria-hidden="true" />
                I knew it
              </button>
            </div>
            <p className="mt-3 hidden text-center text-footnote text-label-tertiary [@media(hover:hover)]:block">
              Space flips the card. ← show again, → I knew it.
            </p>
            <p className="mt-3 text-center text-footnote text-label-tertiary [@media(hover:hover)]:hidden">
              Flip the card, then swipe right if you knew it.
            </p>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

/** An ink stamp that thumps down on the finished round: PRACTISED, and today's date. */
function Stamp() {
  const reduce = useReducedMotion();
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
  useEffect(() => {
    const t = window.setTimeout(playStamp, reduce ? 0 : 380);
    return () => window.clearTimeout(t);
  }, [reduce]);
  return (
    <motion.div
      aria-label={`Practised, ${date}`}
      role="img"
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 2.4, rotate: -24 }}
      animate={{ opacity: 0.9, scale: 1, rotate: -9 }}
      transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 520, damping: 18, delay: 0.25 }}
      className="mb-6 rounded-xl border-[3px] border-accent px-4 py-2 text-accent [mask-image:radial-gradient(circle_at_30%_40%,black_55%,rgba(0,0,0,0.75)_75%,black_95%)]"
    >
      <span className="block rounded-md border border-accent/70 px-3 py-1">
        <span className="block text-[1.25rem] font-black uppercase tracking-[0.22em]">Practised</span>
        <span className="block text-[0.7rem] font-bold tracking-[0.2em]">{date}</span>
      </span>
    </motion.div>
  );
}
