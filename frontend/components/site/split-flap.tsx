'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { playTick } from '../../lib/sounds';

const DIGITS = '0123456789';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** What a tile flips through before it lands: digits for digits, letters for letters. */
function poolFor(ch: string): string | null {
  if (/[0-9]/.test(ch)) return DIGITS;
  if (/[A-Z]/.test(ch)) return LETTERS;
  return null; // spaces, dashes: shown as they are
}

/**
 * A value shown on split-flap tiles, like an old departures board: when it comes into view each
 * tile flips through a few characters and lands, left to right, with a soft click.
 */
export function SplitFlap({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const chars = value.split('');
  const [shown, setShown] = useState<string[]>(() => chars.map((c) => (poolFor(c) ? ' ' : c)));

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setShown(chars);
      return;
    }
    const timers: number[] = [];
    chars.forEach((target, i) => {
      const pool = poolFor(target);
      if (!pool) return;
      const flips = 5 + i * 2;
      for (let f = 0; f <= flips; f++) {
        timers.push(
          window.setTimeout(() => {
            const last = f === flips;
            setShown((prev) => {
              const next = [...prev];
              next[i] = last ? target : pool[Math.floor(Math.random() * pool.length)];
              return next;
            });
            if (last) playTick();
          }, 150 + f * 70)
        );
      }
    });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- value is fixed for a tile run
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex gap-[0.08em] [perspective:400px]">
        {shown.map((ch, i) =>
          poolFor(chars[i]) ? (
            <span
              key={i}
              className="relative inline-flex h-[1.2em] w-[0.78em] items-center justify-center overflow-hidden rounded-[0.12em] bg-black/20 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.25)]"
            >
              <motion.span
                key={ch}
                initial={reduce ? false : { rotateX: -80, opacity: 0.4 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ duration: 0.07, ease: 'easeOut' }}
                style={{ transformOrigin: '50% 0%' }}
                className="leading-none"
              >
                {ch}
              </motion.span>
              {/* the hinge across the middle of the tile */}
              <span className="absolute inset-x-0 top-1/2 h-px bg-black/35" />
            </span>
          ) : (
            <span key={i} className={chars[i] === ' ' ? 'w-[0.25em]' : 'inline-flex items-center'}>
              {chars[i] === ' ' ? '' : chars[i]}
            </span>
          )
        )}
      </span>
    </span>
  );
}
