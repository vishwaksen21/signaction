'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Square, Check, AlertCircle } from 'lucide-react';
import { useAudioRecorder } from '../hooks/use-audio-recorder';

export function SpeechRecorder({
  onRecorded,
  disabled,
}: {
  onRecorded: (file: File) => void;
  disabled?: boolean;
}) {
  const [last, setLast] = useState<File | null>(null);
  const { recording, error: recError, start, stop } = useAudioRecorder((wav) => {
    setLast(wav);
    onRecorded(wav);
  });

  const pulseVariants = {
    initial: { scale: 1, opacity: 1 },
    animate: {
      scale: [1, 1.2, 1],
      opacity: [1, 0.75, 1],
      transition: {
        duration: 1.2,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    },
  };

  return (
    <div className="space-y-3">
      {/* Buttons */}
      <div className="flex flex-wrap sm:flex-nowrap gap-2">
        {/* Start Button */}
        <button
          type="button"
          onClick={start}
          disabled={disabled || recording}
          className="btn-sign-primary flex-1 min-h-[48px] flex items-center justify-center gap-2 py-3 text-xs md:text-sm font-bold shadow-md shadow-sign-blue/20"
        >
          <Mic size={18} />
          Start Recording
        </button>

        {/* Stop Button */}
        <button
          type="button"
          onClick={stop}
          disabled={disabled || !recording}
          className="btn-sign-secondary min-h-[48px] flex items-center justify-center gap-2 py-3 px-5 text-xs md:text-sm font-bold"
        >
          <Square size={18} />
          Stop
        </button>
      </div>

      {/* Inline Recording Error */}
      {recError && (
        <div className="flex items-start gap-2 text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 px-3.5 py-2.5 rounded-xl">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{recError}</span>
        </div>
      )}

      {/* Recording Indicator */}
      {recording && (
        <motion.div
          className="flex items-center gap-2 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 px-3.5 py-2.5 rounded-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="relative flex items-center justify-center w-3 h-3 shrink-0">
            <motion.span
              className="absolute inset-0 rounded-full bg-red-500/40"
              animate={{ scale: [1, 2.2], opacity: [0.8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
            />
            <motion.div
              className="w-2.5 h-2.5 rounded-full bg-red-600 dark:bg-red-400 relative z-10"
              variants={pulseVariants}
              initial="initial"
              animate="animate"
            />
          </div>
          Recording speech in progress...
        </motion.div>
      )}

      {/* Last Recording Status */}
      {last && !recording && (
        <motion.div
          className="flex items-center gap-2 text-xs font-semibold text-sign-blue dark:text-sign-cyan bg-sign-verylight dark:bg-sign-navy/40 border border-sign-border/60 px-3.5 py-2 rounded-xl"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Check size={16} />
          <span>
            {last.name} • {(last.size / 1024).toFixed(1)} KB
          </span>
        </motion.div>
      )}
    </div>
  );
}

