'use client';

import { motion, useReducedMotion } from 'framer-motion';

const SHOWN = 28;

/**
 * What was heard, as a subtitle bar: white words on black, each new word sliding in. Words still
 * being recognised are dimmer until they settle. Screen readers get the settled text only.
 */
export function LiveCaptions({ committed, partial, running }: { committed: string; partial: string; running: boolean }) {
  const reduce = useReducedMotion();
  const done = committed.split(/\s+/).filter(Boolean);
  const pending = partial.split(/\s+/).filter(Boolean);
  const all = [...done.map((w) => ({ w, final: true })), ...pending.map((w) => ({ w, final: false }))];
  const start = Math.max(0, all.length - SHOWN);

  return (
    <div className="rounded-2xl bg-[#0B0F17] p-4 shadow-card ring-1 ring-black/20">
      <div className="flex items-center justify-between">
        <p className="text-footnote font-semibold text-white/60">Heard</p>
        {running && (
          <span className="inline-flex items-center gap-1.5 text-caption font-semibold uppercase tracking-[0.12em] text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-hidden="true" />
            Live
          </span>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {committed}
      </p>
      <p aria-hidden="true" className="mt-1.5 min-h-[3.25rem] text-[1.0625rem] font-medium leading-[1.55] [overflow-wrap:anywhere]">
        {all.length === 0 ? (
          <span className="text-white/45">{running ? 'Waiting for speech…' : 'Nothing yet'}</span>
        ) : (
          <>
            {start > 0 && <span className="text-white/40">… </span>}
            {all.slice(start).map(({ w, final }, k) => (
              <motion.span
                key={start + k}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className={final ? 'inline-block text-white' : 'inline-block text-white/55'}
              >
                {w}&nbsp;
              </motion.span>
            ))}
          </>
        )}
      </p>
    </div>
  );
}
