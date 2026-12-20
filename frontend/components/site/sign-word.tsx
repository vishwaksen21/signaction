'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SignViewer } from '../sign-viewer';
import { localSignUrl } from '../../lib/asset-resolver';
import { formatToken } from '../../lib/sign-sequence';

/**
 * A word in running text that has a sign: dotted underline, and its sign pops up above it on
 * hover, keyboard focus or tap. The video loads only when it opens.
 */
export function SignWord({ token, children }: { token: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const url = localSignUrl(token);

  // A tap elsewhere closes it (touch screens have no "mouse leaves").
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  if (!url) return <>{children}</>;

  return (
    <span
      ref={ref}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        aria-expanded={open}
        title={`See the sign for “${formatToken(token).toLowerCase()}”`}
        className="cursor-help rounded-sm underline decoration-current/45 decoration-dotted decoration-2 underline-offset-[5px] transition-[text-decoration-color] hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        {children}
      </button>
      <AnimatePresence>
        {open && (
          <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2.5 w-44 -translate-x-1/2" role="tooltip">
            <motion.span
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="block overflow-hidden rounded-2xl bg-surface shadow-[0_18px_40px_-16px_rgba(0,10,40,0.6)] ring-1 ring-black/10"
            >
              <span className="relative block aspect-video bg-stage">
                <SignViewer url={url} playing loop />
              </span>
              <span className="block px-3 py-1.5 text-left text-footnote font-semibold text-label">
                {formatToken(token).toLowerCase()} <span className="font-normal text-label-secondary">in signs</span>
              </span>
            </motion.span>
          </span>
        )}
      </AnimatePresence>
    </span>
  );
}
