'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Star } from 'lucide-react';

/** A star outline that fills with ink from the bottom up when saved, and drains when unsaved. */
export function InkStar({ filled, size = 18 }: { filled: boolean; size?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      <Star size={size} strokeWidth={2} className="absolute inset-0" />
      {/* The ink: a box anchored to the bottom that grows, showing the filled star inside it. */}
      <motion.span
        className="absolute inset-x-0 bottom-0 overflow-hidden"
        initial={false}
        animate={{ height: filled ? '100%' : '0%' }}
        transition={reduce ? { duration: 0 } : { duration: filled ? 0.55 : 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        <Star size={size} strokeWidth={2} fill="currentColor" className="absolute bottom-0 left-0" />
      </motion.span>
    </span>
  );
}
