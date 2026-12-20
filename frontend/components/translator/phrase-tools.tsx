'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, History, MessageSquareText, Siren, Star, X, type LucideIcon } from 'lucide-react';
import { SignPlayer } from './sign-player';
import { EMERGENCY_PHRASES, PHRASEBOOK } from '../../lib/phrasebook';
import { translateTextOffline } from '../../lib/offline-translate';
import { useBackToClose } from '../../lib/native';
import { useSavedSentences } from '../../lib/saved-sentences';
import { haptic } from '../../lib/haptics';
import { playFlip } from '../../lib/sounds';
import { cn } from '../../lib/utils';

type Sheet = 'phrasebook' | 'emergency';

/** Phrasebook and Emergency buttons under the Translate input, and the screens they open. */
export function PhraseTools({ onPick }: { onPick: (phrase: string) => void }) {
  const [open, setOpen] = useState<Sheet | null>(null);
  const close = () => setOpen(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Tile
          icon={MessageSquareText}
          title="Phrasebook"
          hint="Common sentences"
          onClick={() => {
            haptic('tap');
            setOpen('phrasebook');
          }}
        />
        <Tile
          icon={Siren}
          title="Emergency"
          hint="Urgent help"
          strong
          onClick={() => {
            haptic('tap');
            setOpen('emergency');
          }}
        />
      </div>

      <FullScreen open={open === 'phrasebook'} title="Phrasebook" onClose={close} cover>
        <Phrasebook
          onPick={(phrase) => {
            close();
            onPick(phrase);
          }}
        />
      </FullScreen>

      <FullScreen open={open === 'emergency'} title="Emergency" onClose={close}>
        <Emergency />
      </FullScreen>
    </>
  );
}

function Tile({
  icon: Icon,
  title,
  hint,
  strong,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
  strong?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={cn(
        'flex min-h-[64px] min-w-0 flex-col items-start gap-1.5 rounded-2xl px-3.5 py-3 text-left min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-3 transition-[transform,filter] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        strong
          ? 'bg-gradient-to-b from-[#2B74FF] to-[#0757E8] text-white shadow-glow hover:brightness-110'
          : 'bg-surface text-label shadow-card ring-1 ring-separator/[0.08] hover:text-accent'
      )}
    >
      <Icon size={22} strokeWidth={1.9} aria-hidden="true" className={cn('shrink-0', !strong && 'text-accent')} />
      <span className="min-w-0">
        <span className="block truncate text-headline">{title}</span>
        <span className={cn('block text-caption', strong ? 'text-white/80' : 'text-label-secondary')}>
          {hint}
        </span>
      </span>
    </button>
  );
}

/**
 * A screen that covers the app, closed with the X, Escape or Android's back button. Rendered into
 * <body> so the sticky input column it is opened from can't trap it under the rest of the page.
 */
function FullScreen({
  open,
  title,
  onClose,
  cover,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  /** Opens like a little book: a cover swings open over the content first. */
  cover?: boolean;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useBackToClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key={title}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-canvas"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ type: 'spring', stiffness: 340, damping: 32 }}
        >
          <div className="sticky top-0 z-10 border-b border-separator/15 bg-canvas/90 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl">
            <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
              <h2 className="text-title-2 font-display font-semibold tracking-[-0.02em] text-label">{title}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-label-secondary hover:text-label focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X size={22} strokeWidth={2} />
              </button>
            </div>
          </div>
          <div className="relative mx-auto max-w-2xl px-4 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)] pt-4 [perspective:1600px]">
            {children}
            {cover && !reduce && <BookCover title={title} />}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function Phrasebook({ onPick }: { onPick: (phrase: string) => void }) {
  const { saved, recent, toggleSaved, clearRecent } = useSavedSentences();
  // Your own sentences come first, when there are any.
  const topics = [
    ...(saved.length ? [{ id: 'saved', label: 'Saved', phrases: saved }] : []),
    ...(recent.length ? [{ id: 'recent', label: 'Recent', phrases: recent }] : []),
    ...PHRASEBOOK,
  ];
  const [topic, setTopic] = useState(topics[0].id);
  const current = topics.find((t) => t.id === topic) ?? topics[0];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-subhead text-label-secondary">Tap a sentence to see it in signs. You can edit it afterwards.</p>

      <div role="group" aria-label="Topic" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {topics.map((t) => {
          const active = t.id === current.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                haptic('select');
                setTopic(t.id);
              }}
              className={cn(
                'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-subhead font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active ? 'bg-accent-fill text-accent-on' : 'bg-surface text-label ring-1 ring-separator/[0.1] hover:text-accent'
              )}
            >
              {t.id === 'saved' && <Star size={15} strokeWidth={2} fill="currentColor" aria-hidden="true" />}
              {t.id === 'recent' && <History size={15} strokeWidth={2} aria-hidden="true" />}
              {t.label}
            </button>
          );
        })}
      </div>

      <ul className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-separator/[0.08]">
        {current.phrases.map((phrase) => (
          <li key={phrase} className="flex items-center border-b border-separator/10 last:border-b-0">
            <button
              type="button"
              onClick={() => {
                haptic('tap');
                onPick(phrase);
              }}
              className="flex min-h-[56px] min-w-0 flex-1 items-center justify-between gap-3 px-4 text-left text-body text-label transition-colors hover:bg-fill/[0.06] focus-visible:bg-fill/[0.08] focus-visible:outline-none"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{phrase}</span>
              {current.id !== 'saved' && (
                <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-label-tertiary" aria-hidden="true" />
              )}
            </button>
            {current.id === 'saved' && (
              <button
                type="button"
                onClick={() => {
                  haptic('select');
                  toggleSaved(phrase);
                }}
                aria-label={`Remove “${phrase}” from Saved`}
                className="mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-accent hover:bg-fill/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Star size={20} strokeWidth={2} fill="currentColor" />
              </button>
            )}
          </li>
        ))}
      </ul>

      {current.id === 'recent' && (
        <button
          type="button"
          onClick={() => {
            haptic('select');
            clearRecent();
            setTopic(saved.length ? 'saved' : PHRASEBOOK[0].id);
          }}
          className="self-start inline-flex min-h-[44px] items-center px-1 text-subhead font-semibold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Clear recent
        </button>
      )}
      {(current.id === 'saved' || current.id === 'recent') && (
        <p className="text-footnote text-label-secondary">Kept on this device only.</p>
      )}
    </div>
  );
}

/** Big sentences that sign at once, on the device, so they work with no internet. */
function Emergency() {
  // `n` restarts the signs when the same sentence is tapped again.
  const [pick, setPick] = useState<{ phrase: string; n: number } | null>(null);
  const phrase = pick?.phrase;
  const result = useMemo(() => (phrase ? translateTextOffline(phrase) : null), [phrase]);
  const topRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={topRef} className="flex scroll-mt-20 flex-col gap-5">
      {pick && result ? (
        <div className="flex flex-col gap-4">
          <p
            className="rounded-2xl bg-surface px-4 py-5 text-center text-large-title text-label shadow-card ring-1 ring-separator/[0.08] [overflow-wrap:anywhere]"
            aria-live="polite"
          >
            {pick.phrase}
          </p>
          <SignPlayer key={pick.n} gestures={result.gestures} tokens={result.tokens} sourceText={pick.phrase} />
        </div>
      ) : (
        <p className="text-subhead text-label-secondary">
          Tap a sentence. It shows in big letters and plays in signs straight away, even without internet. Turn the screen to the
          person you’re talking to.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        {EMERGENCY_PHRASES.map((phrase) => {
          const active = pick?.phrase === phrase;
          return (
            <button
              key={phrase}
              type="button"
              aria-pressed={active}
              onClick={() => {
                haptic('tap');
                setPick((p) => ({ phrase, n: (p?.n ?? 0) + 1 }));
                topRef.current?.scrollIntoView({ block: 'start' });
              }}
              className={cn(
                'flex min-h-[76px] items-center rounded-2xl px-4 py-3 text-left text-headline transition-[transform,colors] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
                active
                  ? 'bg-gradient-to-b from-[#2B74FF] to-[#0757E8] text-white shadow-glow'
                  : 'bg-surface text-label shadow-card ring-1 ring-separator/[0.08] hover:text-accent'
              )}
            >
              {phrase}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The booklet's cover: it sits over the first page, then swings open from its spine. */
function BookCover({ title }: { title: string }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(playFlip, 280);
    return () => window.clearTimeout(t);
  }, []);
  if (gone) return null;
  return (
    <motion.div
      aria-hidden="true"
      initial={{ rotateY: 0 }}
      animate={{ rotateY: -110, opacity: [1, 1, 0] }}
      transition={{ duration: 0.85, ease: [0.55, 0, 0.3, 1], delay: 0.25, opacity: { duration: 0.85, delay: 0.25, times: [0, 0.75, 1] } }}
      onAnimationComplete={() => setGone(true)}
      style={{ transformOrigin: '0% 50%' }}
      className="pointer-events-none absolute inset-x-4 top-4 flex h-[min(26rem,70dvh)] flex-col items-center justify-center rounded-r-3xl rounded-l-md bg-gradient-to-br from-[#0D58E0] to-[#0738A8] text-white shadow-[12px_18px_40px_-16px_rgba(0,20,70,0.6)]"
    >
      {/* spine */}
      <span className="absolute inset-y-0 left-0 w-4 rounded-l-md bg-black/20" />
      <span className="absolute inset-3 left-7 rounded-r-2xl border border-white/25" />
      <span className="font-display text-[2.25rem] font-semibold italic tracking-[-0.02em]">{title}</span>
      <span className="mt-2 text-footnote font-semibold uppercase tracking-[0.18em] text-white/70">Everyday sentences in signs</span>
    </motion.div>
  );
}
