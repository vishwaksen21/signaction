'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { AlertCircle, Check, ChevronLeft, ChevronRight, Copy, Globe, Layers, Search, X } from 'lucide-react';
import { useDictionary } from '../../hooks/use-dictionary';
import { SignViewer } from '../../components/sign-viewer';
import { PageFrame } from '../../components/page-frame';
import { SegmentedControl } from '../../components/ui/segmented-control';
import { SpeedKnob } from '../../components/ui/speed-knob';
import { Practice } from '../../components/dictionary/practice';
import { Notice } from '../../components/ui/notice';
import { Skeleton } from '../../components/ui/skeleton';
import type { DictionaryItem } from '../../lib/api';
import { formatToken, isOnlineGesture } from '../../lib/sign-sequence';
import { haptic } from '../../lib/haptics';
import { playTick } from '../../lib/sounds';
import { useBackToClose } from '../../lib/native';
import { spring } from '../../lib/motion';
import { cn } from '../../lib/utils';
import {
  WORST_CASE_ITEMS,
  SINGLE_ITEM,
  EMPTY_ITEMS,
  HUGE_ITEMS,
} from '../../lib/worst-case-dictionary';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const SHOW_BREAK_UI = process.env.NODE_ENV !== 'production';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'alpha', label: 'Letters' },
  { id: 'num', label: 'Numbers' },
  { id: 'greetings', label: 'Common' },
];

/** Section heading for a sign: its first letter, "0–9" for numbers, "#" for anything else. */
function sectionOf(token: string): string {
  const first = token.trim().charAt(0).toUpperCase();
  if (/[A-Z]/.test(first)) return first;
  if (/[0-9]/.test(first)) return '0–9';
  return '#';
}

const GREETINGS_KEYWORDS = [
  'HELLO', 'HI', 'NAMASTE', 'GOOD', 'GOOD_MORNING', 'GOOD_AFTERNOON', 'GOOD_NIGHT',
  'MORNING', 'AFTERNOON', 'NIGHT', 'THANK', 'THANK_YOU', 'PLEASE', 'WELCOME',
  'SORRY', 'EXCUSE_ME', 'MY_NAME_IS', 'I_UNDERSTAND', 'HELP', 'BYE', 'YES', 'NO',
  'FINE', 'HAPPY', 'LOVE', 'FRIEND', 'FOOD',
];

export default function DictionaryPage() {
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string>('');
  const [category, setCategory] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(36);

  // Dev-only Break-UI toggle: Demo / Worst Case / 1 Item / Empty / 1,284 Rows
  const [dataMode, setDataMode] = useState<'demo' | 'worst' | 'one' | 'empty' | 'huge'>('demo');

  // Selected sign for HD Detail Modal
  const [selectedSignIndex, setSelectedSignIndex] = useState<number | null>(null);
  const [modalSpeed, setModalSpeed] = useState<number>(1.0);
  const [copied, setCopied] = useState<boolean>(false);
  const [practising, setPractising] = useState(false);
  // A letter or digit pressed on the keyboard, waiting for the filters to clear before it opens.
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  // The keycap that is down right now, so typing a letter presses its key on screen too.
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const dictionary = useDictionary();
  const { data } = dictionary;
  // Fixture modes must not be affected by the real API's loading/error state
  const isFixture = dataMode !== 'demo';
  const isLoading = !isFixture && dictionary.isLoading;
  const error = isFixture ? null : dictionary.error;

  // Reset pagination when filter or search changes
  useEffect(() => {
    setVisibleCount(36);
  }, [query, letter, category, dataMode]);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    const normalizedQ = q.replace(/\s+/g, '_');
    const items: DictionaryItem[] =
      dataMode === 'worst'
        ? WORST_CASE_ITEMS
        : dataMode === 'one'
        ? SINGLE_ITEM
        : dataMode === 'empty'
        ? EMPTY_ITEMS
        : dataMode === 'huge'
        ? HUGE_ITEMS
        : data?.items ?? [];

    return items.filter((i) => {
      const tok = i.token.toUpperCase();
      const readableTok = tok.replace(/_/g, ' ');

      // Category filter
      if (category === 'alpha') {
        if (!/^[A-Z]$/.test(tok)) return false;
      } else if (category === 'num') {
        if (!/^[0-9]+$/.test(tok)) return false;
      } else if (category === 'greetings') {
        const matchesGreeting = GREETINGS_KEYWORDS.some(
          (kw) => tok === kw || tok.startsWith(`${kw}_`) || tok.endsWith(`_${kw}`)
        );
        if (!matchesGreeting) return false;
      }

      // Letter filter
      if (letter && !tok.startsWith(letter)) return false;

      // Search query (supports spaces or underscores, e.g. "THANK YOU" or "THANK_YOU")
      if (!q) return true;
      return tok.includes(q) || tok.includes(normalizedQ) || readableTok.includes(q);
    });
  }, [data, query, letter, category, dataMode]);

  const visibleItems = useMemo(() => {
    return filtered.slice(0, visibleCount);
  }, [filtered, visibleCount]);

  const selectedSign = selectedSignIndex !== null && filtered[selectedSignIndex]
    ? filtered[selectedSignIndex]
    : null;

  const handlePrevSign = useCallback(() => {
    setSelectedSignIndex((prev) => {
      if (prev === null || filtered.length === 0) return null;
      return prev > 0 ? prev - 1 : filtered.length - 1;
    });
  }, [filtered.length]);

  const handleNextSign = useCallback(() => {
    setSelectedSignIndex((prev) => {
      if (prev === null || filtered.length === 0) return null;
      return prev < filtered.length - 1 ? prev + 1 : 0;
    });
  }, [filtered.length]);

  // Android back button closes the sheet.
  useBackToClose(selectedSignIndex !== null, () => setSelectedSignIndex(null));

  // Keyboard navigation + body scroll lock for modal
  useEffect(() => {
    if (selectedSignIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSignIndex(null);
      if (e.key === 'ArrowLeft') handlePrevSign();
      if (e.key === 'ArrowRight') handleNextSign();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedSignIndex, handlePrevSign, handleNextSign]);

  // Press a letter or number key to see its sign (computers). Typing in the search box is left alone.
  useEffect(() => {
    if (practising) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || !/[a-z0-9]/i.test(e.key)) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      e.preventDefault();
      const key = e.key.toUpperCase();
      setPressedKey(key);
      window.setTimeout(() => setPressedKey((k) => (k === key ? null : k)), 160);
      playTick();
      setQuery('');
      setLetter('');
      setCategory('all');
      setPendingKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [practising]);

  useEffect(() => {
    if (!pendingKey) return;
    const i = filtered.findIndex((item) => item.token.toUpperCase() === pendingKey);
    if (i >= 0) {
      haptic('select');
      setSelectedSignIndex(i);
      setPendingKey(null);
    } else if (!query && !letter && category === 'all') {
      setPendingKey(null); // no sign for that key
    }
  }, [pendingKey, filtered, query, letter, category]);

  const handleCopyToken = () => {
    if (!selectedSign) return;
    navigator.clipboard?.writeText(selectedSign.token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const total = data?.items?.length ?? 0;

  // Group the visible rows under letter headings, keeping each row's index into `filtered`.
  const sections = useMemo(() => {
    const groups = new Map<string, { item: DictionaryItem; index: number }[]>();
    visibleItems.forEach((item, index) => {
      const key = sectionOf(item.token);
      const rows = groups.get(key);
      if (rows) rows.push({ item, index });
      else groups.set(key, [{ item, index }]);
    });
    return Array.from(groups, ([key, rows]) => ({ key, rows }));
  }, [visibleItems]);

  const clearFilters = () => {
    setQuery('');
    setLetter('');
    setCategory('all');
  };

  return (
    <MotionConfig reducedMotion="user">
      <PageFrame
        title="Dictionary"
        subtitle={total > 0 && !isFixture ? `${new Intl.NumberFormat().format(total)} Indian Sign Language signs` : 'Indian Sign Language signs'}
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              strokeWidth={2}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-label-tertiary"
              aria-hidden="true"
            />
            <input
              type="search"
              enterKeyHint="search"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search signs"
              aria-label="Search signs"
              className="h-12 w-full rounded-2xl bg-surface pl-10 pr-11 text-body text-label shadow-card ring-1 ring-separator/[0.08] transition-shadow placeholder:text-label-tertiary focus:outline-none focus-visible:shadow-[0_0_0_4px_rgb(var(--c-accent)/0.14)] focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-label-tertiary"
                aria-label="Clear search"
              >
                <X size={16} strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl
              ariaLabel="Kind of sign"
              options={CATEGORIES.map((c) => ({ value: c.id, label: c.label }))}
              value={category}
              onChange={(id) => {
                setCategory(id);
                if (id !== 'all') setLetter('');
              }}
              size="compact"
            />
            <button
              type="button"
              onClick={() => {
                haptic('tap');
                setPractising(true);
              }}
              disabled={filtered.length === 0}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-accent/10 px-4 text-subhead font-semibold text-accent transition-colors hover:bg-accent/15 disabled:opacity-40 focus-ring"
            >
              <Layers size={16} strokeWidth={2} aria-hidden="true" />
              Practice
            </button>
          </div>

          {/* First letter */}
          <div className="-mx-4 -my-1 flex gap-1.5 overflow-x-auto px-4 py-2 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="First letter">
            <LetterChip active={letter === ''} onClick={() => setLetter('')}>
              All
            </LetterChip>
            {ALPHABET.map((l) => (
              <LetterChip
                key={l}
                active={letter === l}
                pressed={pressedKey === l}
                onClick={() => {
                  playTick();
                  setLetter(letter === l ? '' : l);
                }}
                ariaLabel={`Signs starting with ${l}`}
              >
                {l}
              </LetterChip>
            ))}
          </div>

          <p className="hidden px-1 text-footnote text-label-tertiary [@media(hover:hover)]:block">
            Tip: press any letter or number key to see its sign.
          </p>

          {error && (
            <Notice tone="danger" icon={<AlertCircle size={16} strokeWidth={1.75} />}>
              <span className="text-label">Couldn’t load the dictionary.</span>{' '}
              {(error as Error).message || 'Try again in a moment.'}
            </Notice>
          )}

          {isLoading ? (
            <div className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-separator/[0.08]" aria-busy="true" aria-label="Loading signs">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex h-[52px] items-center border-b border-separator/15 px-4 last:border-b-0">
                  <div style={{ width: `${30 + ((i * 17) % 40)}%` }}>
                    <Skeleton className="h-4 w-full rounded bg-fill/[0.14]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <>
              <p className="px-1 text-footnote text-label-secondary">
                {filtered.length === 1 ? '1 sign' : `${new Intl.NumberFormat().format(filtered.length)} signs`}
                {query && <> matching “{query}”</>}
                {letter && <> starting with {letter}</>}
              </p>

              {sections.map((section) => (
                <motion.section
                  key={section.key}
                  aria-label={section.key}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2 className="px-1 pb-1.5 text-footnote font-bold text-accent">{section.key}</h2>
                  <ul className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-separator/[0.08]">
                    {section.rows.map(({ item, index }) => {
                      const label = formatToken(item.token).trim();
                      return (
                        <li key={item.token + item.url} className="border-b border-separator/15 last:border-b-0">
                          <button
                            type="button"
                            onClick={() => {
                              haptic('select');
                              setSelectedSignIndex(index);
                              setModalSpeed(1.0);
                            }}
                            className="flex min-h-[52px] w-full items-center gap-3 px-4 py-2 text-left transition-colors duration-100 hover:bg-fill/[0.05] active:bg-fill/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                          >
                            <span className="min-w-0 flex-1 truncate text-body text-label" title={label}>
                              {label || 'Untitled sign'}
                            </span>
                            {isOnlineGesture(item.url) && (
                              <Globe size={15} strokeWidth={1.75} className="shrink-0 text-label-tertiary" aria-label="Plays from YouTube" />
                            )}
                            <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-label-tertiary" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.section>
              ))}

              {filtered.length > visibleCount && (
                <div className="flex flex-col items-center gap-1 pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 36)}
                    className="min-h-[44px] w-full rounded-xl bg-fill/[0.12] px-4 text-subhead font-semibold text-accent active:bg-fill/[0.2]"
                  >
                    Show more
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filtered.length)}
                    className="min-h-[44px] px-4 text-footnote font-medium text-label-secondary"
                  >
                    Show all {new Intl.NumberFormat().format(filtered.length)}
                  </button>
                </div>
              )}
            </>
          ) : (
            !error && (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <Search size={28} strokeWidth={1.75} className="text-label-tertiary" aria-hidden="true" />
                <p className="mt-3 text-headline text-label">No signs found</p>
                <p className="mt-1 max-w-[18rem] text-footnote text-label-secondary">
                  {query ? `Nothing matches “${query}”.` : 'Nothing matches these filters.'} Words without a sign are
                  spelled letter by letter in Translate.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 min-h-[44px] px-3 text-subhead font-semibold text-accent"
                >
                  Clear search and filters
                </button>
              </div>
            )
          )}
        </div>
      </PageFrame>

      <AnimatePresence>
        {practising && <Practice key="practice" pool={filtered} onClose={() => setPractising(false)} />}
      </AnimatePresence>

      {/* Sign detail: a bottom sheet on phones, a dialog on wider screens. */}
      <AnimatePresence>
        {selectedSign && (
          <motion.div
            key="sheet"
            className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedSignIndex(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="sign-sheet-title"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={spring}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92dvh] w-full flex-col overflow-y-auto rounded-t-[1.75rem] bg-surface pb-[env(safe-area-inset-bottom,0px)] shadow-sheet sm:max-w-lg sm:rounded-[1.75rem]"
            >
              <div className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-fill/30 sm:hidden" aria-hidden="true" />

              <div className="flex items-start gap-3 px-4 pb-3 pt-3">
                <div className="min-w-0 flex-1">
                  <h2 id="sign-sheet-title" className="text-title-1 font-display font-semibold tracking-[-0.02em] text-label [overflow-wrap:anywhere]">
                    {formatToken(selectedSign.token).trim() || 'Untitled sign'}
                  </h2>
                  <p className="mt-0.5 text-footnote text-label-secondary">
                    {isOnlineGesture(selectedSign.url) ? 'Plays from YouTube · ' : ''}
                    {new Intl.NumberFormat().format((selectedSignIndex ?? 0) + 1)} of{' '}
                    {new Intl.NumberFormat().format(filtered.length)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSignIndex(null)}
                  aria-label="Close"
                  className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-label-secondary"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-fill/[0.12]">
                    <X size={16} strokeWidth={2.25} />
                  </span>
                </button>
              </div>

              <div className="relative aspect-video w-full shrink-0 bg-stage">
                <SignViewer
                  url={selectedSign.url}
                  playing={true}
                  loop={true}
                  controls={true}
                  preload="auto"
                  playbackRate={modalSpeed}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4">
                <div className="flex items-center gap-1">
                  <SheetIconButton label="Previous sign" onClick={() => { haptic('select'); handlePrevSign(); }}>
                    <ChevronLeft size={22} strokeWidth={2} />
                  </SheetIconButton>
                  <SheetIconButton label="Next sign" onClick={() => { haptic('select'); handleNextSign(); }}>
                    <ChevronRight size={22} strokeWidth={2} />
                  </SheetIconButton>
                </div>
                <SpeedKnob value={modalSpeed} onChange={setModalSpeed} />
              </div>

              <div className="flex flex-col gap-2 p-4">
                <Link
                  href={`/translator?text=${encodeURIComponent(selectedSign.token.replace(/_/g, ' '))}`}
                  onClick={() => setSelectedSignIndex(null)}
                  className="flex min-h-[52px] items-center justify-center rounded-2xl bg-gradient-to-b from-[#2B74FF] to-[#0757E8] px-4 text-headline text-white shadow-glow transition-transform active:scale-[0.97]"
                >
                  Use in Translator
                </Link>
                <button
                  type="button"
                  onClick={handleCopyToken}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 text-subhead font-semibold text-accent"
                >
                  {copied ? <Check size={16} strokeWidth={2.25} /> : <Copy size={16} strokeWidth={2} />}
                  {copied ? 'Copied' : 'Copy word'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dev-only Break-UI Segmented Control (Hard Rule 4: dev toggle) */}
      {SHOW_BREAK_UI && (
      <aside
        aria-label="Break-UI dataset switcher"
        className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] md:bottom-4 left-1/2 -translate-x-1/2 z-[40] bg-slate-900/95 dark:bg-black/95 text-white backdrop-blur-md px-2 py-1.5 rounded-full shadow-2xl border border-slate-700/80 flex items-center gap-1 font-sans text-xs select-none max-w-[95vw] overflow-x-auto no-scrollbar"
      >
        <span className="text-[10px] uppercase font-bold text-slate-400 px-2 tracking-wider shrink-0">
          Break-UI:
        </span>
        {(['demo', 'worst', 'one', 'empty', 'huge'] as const).map((m) => {
          const labels: Record<string, string> = {
            demo: 'Demo',
            worst: 'Worst Case',
            one: '1 Item',
            empty: 'Empty',
            huge: '1,284 Rows',
          };
          const isActive = dataMode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setDataMode(m);
                setSelectedSignIndex(null);
              }}
              className={`px-3 py-1 rounded-full text-xs transition-none shrink-0 ${
                isActive
                  ? 'bg-white text-slate-900 font-bold shadow-sm'
                  : 'text-slate-300 hover:text-white font-medium'
              }`}
            >
              {labels[m]}
            </button>
          );
        })}
      </aside>
      )}
    </MotionConfig>
  );
}

/** A letter as a keyboard key: it sits up on a little edge and goes down when pressed or chosen. */
function LetterChip({
  active,
  pressed,
  onClick,
  ariaLabel,
  children,
}: {
  active: boolean;
  pressed?: boolean;
  onClick: () => void;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={cn(
        'mb-[3px] flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-[0.7rem] px-3 text-subhead font-semibold transition-[color,background-color,transform,box-shadow] duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        active
          ? 'translate-y-[2px] bg-gradient-to-b from-[#2B74FF] to-[#0757E8] text-white shadow-[0_1px_0_#0441B0,0_4px_8px_-4px_rgba(7,87,232,0.6)]'
          : 'bg-surface text-label ring-1 ring-separator/[0.12] shadow-[0_3px_0_rgb(var(--c-separator)/0.35),0_4px_8px_-4px_rgba(10,22,46,0.2)] active:translate-y-[2px] active:shadow-[0_1px_0_rgb(var(--c-separator)/0.35)]',
        pressed && !active && 'translate-y-[2px] shadow-[0_1px_0_rgb(var(--c-separator)/0.35)]'
      )}
    >
      {children}
    </button>
  );
}

function SheetIconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-fill/[0.12] text-label active:bg-fill/[0.2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {children}
    </button>
  );
}
