'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, MessageSquareText, Siren, X, type LucideIcon } from 'lucide-react';
import { SignPlayer } from './sign-player';
import { EMERGENCY_PHRASES, PHRASEBOOK } from '../../lib/phrasebook';
import { translateTextOffline } from '../../lib/offline-translate';
import { useBackToClose } from '../../lib/native';
import { haptic } from '../../lib/haptics';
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

      <FullScreen open={open === 'phrasebook'} title="Phrasebook" onClose={close}>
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
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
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
              <h2 className="text-title-3 text-label">{title}</h2>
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
          <div className="mx-auto max-w-2xl px-4 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)] pt-4">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function Phrasebook({ onPick }: { onPick: (phrase: string) => void }) {
  const [topic, setTopic] = useState(PHRASEBOOK[0].id);
  const current = PHRASEBOOK.find((t) => t.id === topic) ?? PHRASEBOOK[0];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-subhead text-label-secondary">Tap a sentence to see it in signs. You can edit it afterwards.</p>

      <div role="group" aria-label="Topic" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {PHRASEBOOK.map((t) => {
          const active = t.id === topic;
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
                'min-h-[44px] shrink-0 rounded-full px-4 text-subhead font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active ? 'bg-accent-fill text-accent-on' : 'bg-surface text-label ring-1 ring-separator/[0.1] hover:text-accent'
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <ul className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-separator/[0.08]">
        {current.phrases.map((phrase) => (
          <li key={phrase} className="border-b border-separator/10 last:border-b-0">
            <button
              type="button"
              onClick={() => {
                haptic('tap');
                onPick(phrase);
              }}
              className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 text-left text-body text-label transition-colors hover:bg-fill/[0.06] focus-visible:bg-fill/[0.08] focus-visible:outline-none"
            >
              {phrase}
              <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-label-tertiary" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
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
