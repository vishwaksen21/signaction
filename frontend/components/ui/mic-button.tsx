'use client';

import { motion, useReducedMotion, useTransform } from 'framer-motion';
import { Loader2, Mic, Square } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useMicLevel } from '../../hooks/use-mic-level';

/**
 * The big round microphone button. Idle, it breathes softly; while listening it turns red, and
 * on computers its rings grow and shrink with the voice it hears, so you can see it's picking you
 * up (elsewhere it ripples). The parent owns recording.
 */
export function MicButton({
  active,
  busy,
  disabled,
  onClick,
  label,
}: {
  /** Recording or listening right now. */
  active: boolean;
  /** Working (downloading, translating): shows a spinner. */
  busy?: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
}) {
  const reduce = useReducedMotion();
  const { level, measuring } = useMicLevel(active && !disabled);
  const inner = useTransform(level, [0, 1], [1.05, 1.65]);
  const outer = useTransform(level, [0, 1], [1.15, 2.05]);
  const outerOpacity = useTransform(level, [0, 0.05, 1], [0.3, 0.5, 0.85]);

  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      {!reduce && !disabled && !busy && (
        active && measuring ? (
          <>
            <motion.span aria-hidden="true" style={{ scale: outer, opacity: outerOpacity }} className="absolute h-20 w-20 rounded-full border-2 border-danger" />
            <motion.span aria-hidden="true" style={{ scale: inner }} className="absolute h-20 w-20 rounded-full bg-danger/25" />
          </>
        ) : active ? (
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="absolute h-20 w-20 rounded-full border-2 border-danger/70"
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: 1.75, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.6, ease: 'easeOut' }}
            />
          ))
        ) : (
          <motion.span
            aria-hidden="true"
            className="absolute h-20 w-20 rounded-full bg-accent/25"
            animate={{ scale: [1, 1.28, 1], opacity: [0.7, 0.15, 0.7] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        )
      )}
      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        whileTap={{ scale: 0.9 }}
        animate={{ scale: active ? 1.04 : 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        className={cn(
          'relative flex h-20 w-20 items-center justify-center rounded-full text-white transition-[background-color,box-shadow,opacity] duration-300 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          active
            ? 'bg-gradient-to-b from-[#FF5A52] to-[#D92A22] shadow-[0_14px_30px_-10px_rgba(217,42,34,0.75)]'
            : 'bg-gradient-to-b from-[#2B74FF] to-[#0757E8] shadow-glow'
        )}
      >
        {busy ? (
          <Loader2 size={28} className="animate-spin" />
        ) : active ? (
          <Square size={24} className="fill-current" />
        ) : (
          <Mic size={30} strokeWidth={1.9} />
        )}
      </motion.button>
    </div>
  );
}
