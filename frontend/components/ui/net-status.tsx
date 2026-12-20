'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { playTick } from '../../lib/sounds';

/**
 * Shows when the internet drops: a plug slides out of its socket, with a note that text and saved
 * signs still work. When the connection comes back the plug clicks in, and the badge goes away.
 */
export function NetStatus() {
  const reduce = useReducedMotion();
  const [online, setOnline] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let hide = 0;
    const sync = (initial = false) => {
      const now = navigator.onLine;
      setOnline(now);
      window.clearTimeout(hide);
      if (!now) setVisible(true);
      else if (!initial) {
        playTick();
        hide = window.setTimeout(() => setVisible(false), 2600);
      }
    };
    sync(true);
    const on = () => sync();
    window.addEventListener('online', on);
    window.addEventListener('offline', on);
    return () => {
      window.clearTimeout(hide);
      window.removeEventListener('online', on);
      window.removeEventListener('offline', on);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="group relative inline-flex"
        >
          <span
            role="status"
            tabIndex={0}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-fill/[0.1] px-2 text-footnote sm:pr-3 font-semibold text-label focus-ring"
          >
            <Plug plugged={online} reduce={!!reduce} />
            {/* On phones the plug alone says it; the words would crowd the logo. */}
            <span className="sr-only sm:not-sr-only">{online ? 'Back online' : 'Offline'}</span>
          </span>
          {!online && (
            <span className="pointer-events-none absolute right-0 top-full z-10 mt-2 w-56 rounded-2xl bg-surface p-3 text-left text-footnote text-label-secondary opacity-0 shadow-card ring-1 ring-separator/15 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              You’re offline. Text and saved signs still work.
            </span>
          )}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/** A socket on the right and a plug on a cable that slides out of it, or back in. */
function Plug({ plugged, reduce }: { plugged: boolean; reduce: boolean }) {
  return (
    <svg width="30" height="16" viewBox="0 0 30 16" fill="none" aria-hidden="true" className="overflow-visible">
      {/* socket */}
      <rect x="22" y="2" width="7" height="12" rx="2" className="fill-label-tertiary/40" />
      <rect x="23.5" y="5" width="2" height="1.6" rx="0.5" className="fill-label/60" />
      <rect x="23.5" y="9.4" width="2" height="1.6" rx="0.5" className="fill-label/60" />
      <motion.g
        initial={false}
        animate={{ x: plugged ? 0 : -7, rotate: plugged ? 0 : -6 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 520, damping: plugged ? 16 : 22 }}
        style={{ originX: '0px', originY: '8px' }}
      >
        {/* cable, plug body, prongs */}
        <path d="M-6 8 H10" strokeWidth="2" strokeLinecap="round" className={plugged ? 'stroke-success' : 'stroke-danger'} />
        <rect x="10" y="3.5" width="8" height="9" rx="2" className={plugged ? 'fill-success' : 'fill-danger'} />
        <rect x="18" y="5" width="4" height="1.6" rx="0.5" className="fill-label/70" />
        <rect x="18" y="9.4" width="4" height="1.6" rx="0.5" className="fill-label/70" />
      </motion.g>
    </svg>
  );
}
