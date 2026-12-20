'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from 'framer-motion';
import { SignViewer } from '../sign-viewer';
import { KNOWN_SIGN_TOKENS } from '../../lib/asset-resolver';
import { formatToken } from '../../lib/sign-sequence';
import { playTear } from '../../lib/sounds';
import { haptic } from '../../lib/haptics';

const WORDS = Array.from(KNOWN_SIGN_TOKENS)
  .filter((t) => t.length > 1 && /^[A-Z_]+$/.test(t))
  .sort();

const DAY_MS = 86_400_000;

/** Same sign for everyone on a given day; steps through the words in a scattered order. */
function signForDay(day: number): string {
  return WORDS[(((day * 97 + 13) % WORDS.length) + WORDS.length) % WORDS.length];
}

function localDayNumber(date: Date): number {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY_MS);
}

/**
 * A desk calendar with a sign a day. Pull the page down (or press the button) to tear it off and
 * see tomorrow's sign underneath.
 */
export function SignCalendar() {
  const reduce = useReducedMotion();
  const dragControls = useDragControls();
  // The date is only known in the browser, so the calendar appears after the page loads.
  const [today, setToday] = useState<number | null>(null);
  const [offset, setOffset] = useState(0);
  useEffect(() => setToday(localDayNumber(new Date())), []);

  const page = useMemo(() => {
    if (today === null) return null;
    const date = new Date((today + offset) * DAY_MS);
    return {
      key: today + offset,
      token: signForDay(today + offset),
      month: date.toLocaleDateString(undefined, { month: 'long', timeZone: 'UTC' }),
      day: date.getUTCDate(),
      weekday: date.toLocaleDateString(undefined, { weekday: 'long', timeZone: 'UTC' }),
    };
  }, [today, offset]);

  const tear = () => {
    playTear();
    haptic('select');
    setOffset((o) => o + 1);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 70 || info.velocity.y > 500) tear();
  };

  const label = offset === 0 ? 'Today’s sign' : offset === 1 ? 'Tomorrow’s sign' : `In ${offset} days`;

  return (
    <div className="flex flex-col">
      <div className="relative mx-auto w-full max-w-sm">
        {/* The binding and its two rings */}
        <div className="relative z-20 mx-3 h-6 rounded-t-2xl bg-accent-fill shadow-[inset_0_-2px_0_rgba(0,0,0,0.15)]">
          {[28, 72].map((left) => (
            <span
              key={left}
              aria-hidden="true"
              className="absolute -top-2.5 h-6 w-2.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#E6E9EF] to-[#8C94A3] shadow-sm"
              style={{ left: `${left}%` }}
            />
          ))}
        </div>

        {/* Pages below the top one, seen as edges */}
        <div aria-hidden="true" className="absolute inset-x-3 bottom-[-6px] top-6 rounded-b-2xl bg-surface shadow-card ring-1 ring-separator/10" />
        <div aria-hidden="true" className="absolute inset-x-5 bottom-[-11px] top-6 -z-10 rounded-b-2xl bg-surface/80 ring-1 ring-separator/10" />

        <div className="relative z-10 mx-3">
          <AnimatePresence initial={false} mode="popLayout">
            {page && (
              <motion.article
                key={page.key}
                drag={reduce ? false : 'y'}
                dragListener={false}
                dragControls={dragControls}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.35 }}
                onDragEnd={onDragEnd}
                initial={{ opacity: 1 }}
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.2 } }
                    : { y: 420, rotate: -9, opacity: [1, 1, 0], transition: { duration: 0.6, ease: [0.4, 0, 0.8, 0.6], opacity: { duration: 0.6, times: [0, 0.65, 1] } } }
                }
                // A torn page keeps its higher place, so it falls in front of the next one.
                style={{ transformOrigin: '20% 0%', zIndex: 1000 - (page.key - (today ?? 0)) }}
                className="relative flex flex-col rounded-b-2xl bg-surface px-5 pb-5 pt-4 shadow-card ring-1 ring-separator/10"
                aria-label={`${label}: ${formatToken(page.token)}`}
              >
                {/* perforation */}
                <div aria-hidden="true" className="-mx-5 -mt-4 mb-3 border-t-2 border-dotted border-separator/30" />
                {/* The top of the page is the part you pull; the rest scrolls the page as usual. */}
                <div
                  onPointerDown={(e) => !reduce && dragControls.start(e)}
                  className="-mx-5 -mt-3 cursor-grab touch-none select-none px-5 pt-3 active:cursor-grabbing"
                >
                  <div className="flex items-baseline justify-between">
                    <p className="text-footnote font-semibold uppercase tracking-[0.12em] text-accent">{page.month}</p>
                    <p className="text-footnote font-semibold text-label-secondary">{label}</p>
                  </div>
                  <div className="mt-1 flex items-end gap-3">
                    <p className="font-display text-[4rem] font-semibold leading-[0.9] tracking-[-0.03em] text-label">{page.day}</p>
                    <p className="pb-1.5 text-subhead text-label-secondary">{page.weekday}</p>
                  </div>
                </div>
                <p className="mt-4 font-display text-[1.75rem] font-semibold italic leading-tight tracking-[-0.01em] text-accent [overflow-wrap:anywhere]">
                  {formatToken(page.token).toLowerCase()}
                </p>
                <div className="pointer-events-none relative mt-3 aspect-video w-full overflow-hidden rounded-xl bg-stage">
                  <SignViewer url={`/assets/signs/${page.token}.mp4`} playing loop />
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <button
          type="button"
          onClick={tear}
          disabled={!page}
          className="min-h-[44px] rounded-full bg-fill/[0.1] px-5 text-subhead font-semibold text-accent transition-colors hover:bg-fill/[0.16] focus-ring"
        >
          Tear off the page
        </button>
        {offset > 0 && (
          <button
            type="button"
            onClick={() => setOffset(0)}
            className="min-h-[44px] px-2 text-subhead font-medium text-label-secondary hover:text-label focus-ring"
          >
            Back to today
          </button>
        )}
      </div>
      <p className="mt-1 text-center text-footnote text-label-tertiary">or pull the date down</p>
    </div>
  );
}
