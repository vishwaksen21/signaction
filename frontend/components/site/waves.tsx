'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';

/** Slow-moving waves at the bottom of the hero. Decoration only. */
export function Waves({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const waves = [
    { d: 'M0 70 C 240 20 480 120 720 70 S 1200 20 1440 70 V160 H0Z', o: 0.1, dur: 14 },
    { d: 'M0 90 C 260 140 520 40 760 90 S 1220 140 1440 90 V160 H0Z', o: 0.08, dur: 18 },
    { d: 'M0 110 C 220 70 500 150 760 110 S 1240 70 1440 110 V160 H0Z', o: 0.06, dur: 22 },
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#5B9BFF] opacity-40 blur-3xl" />
      <div className="absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-[#033AA6] opacity-60 blur-3xl" />
      {waves.map((w, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 2880 160"
          preserveAspectRatio="none"
          className={cn('absolute left-0 h-40 w-[200%]', className)}
          animate={reduce ? undefined : { x: ['0%', '-50%'] }}
          transition={{ duration: w.dur, repeat: Infinity, ease: 'linear' }}
        >
          <path d={w.d} fill="white" fillOpacity={w.o} />
          <path d={w.d} fill="white" fillOpacity={w.o} transform="translate(1440 0)" />
        </motion.svg>
      ))}
    </div>
  );
}
