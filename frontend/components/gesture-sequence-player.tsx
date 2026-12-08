'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, Hand } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { SignViewer } from './sign-viewer';

export interface GestureSequencePlayerProps {
  gestures: string[];
  tokens?: string[];
  onIndexChange?: (index: number) => void;
  loading?: boolean;
}

export function GestureSequencePlayer({
  gestures,
  tokens,
  onIndexChange,
  loading,
}: GestureSequencePlayerProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [direction, setDirection] = useState(1);
  const [sequenceEnded, setSequenceEnded] = useState(false);

  const current = useMemo(
    () => gestures[index] ?? null,
    [gestures, index]
  );

  // Notify parent component of current gesture/token index
  useEffect(() => {
    onIndexChange?.(index);
  }, [index, onIndexChange]);

  const gesturesKey = gestures.join('|');

  // Reset whenever a completely new gesture sequence arrives
  useEffect(() => {
    setIndex(0);
    setDirection(1);
    setSequenceEnded(false);
    setPlaying(gestures.length > 0);
  }, [gesturesKey, gestures.length]);

  /**
   * ONE function controls automatic sequence advancement.
   */
  const handleEnded = useCallback(() => {
    setIndex((prev) => {
      const next = prev + 1;

      if (next >= gestures.length) {
        // Sequence finished
        setPlaying(false);
        setSequenceEnded(true);
        setDirection(1);
        return prev;
      }

      setDirection(1);
      return next;
    });
  }, [gestures.length]);

  if (loading) {
    return (
      <Skeleton className="aspect-video w-full rounded-2xl bg-sign-border/30" />
    );
  }


  const progress =
    gestures.length > 0
      ? ((index + 1) / gestures.length) * 100
      : 0;

  const seekFromPercent = (pct: number) => {
    if (!gestures.length) return;

    const clamped = Math.max(0, Math.min(1, pct));

    const nextIndex = Math.max(
      0,
      Math.min(
        gestures.length - 1,
        Math.floor(clamped * gestures.length)
      )
    );

    setDirection(nextIndex > index ? 1 : -1);
    setIndex(nextIndex);
    setSequenceEnded(false);
    setPlaying(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Player Top Header matching specification */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <h3 className="font-heading text-base sm:text-lg font-bold text-[#062B5C] dark:text-white">
          Gesture Playback
        </h3>
        {gestures.length > 0 && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F0F4F8] dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-[#0757E8] dark:text-[#12CFF3]">
            Gesture {index + 1} of {gestures.length}
          </span>
        )}
      </div>

      {/* Playback Frame */}
      <div className="relative group aspect-video w-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-950 overflow-hidden shadow-xs">
        {current ? (
          <div className="absolute inset-0">
            <SignViewer
              key={`${index}-${current}`}
              url={current}
              onEnded={handleEnded}
              playing={playing}
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-6 bg-[#FAF9F6] dark:bg-slate-900">
            <div className="text-center space-y-3">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-slate-800 text-[#0757E8] dark:text-[#12CFF3] border border-slate-200/90 dark:border-slate-700 shadow-xs">
                <Hand size={24} />
              </div>
              <div className="space-y-1">
                <p className="font-heading text-base font-bold text-[#062B5C] dark:text-white">
                  No gestures queued
                </p>
                <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-xs mx-auto">
                  Enter text or speech above to generate animated sign gestures.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Floating Active Word Tag */}
        {tokens && tokens[index] && gestures.length > 0 && (
          <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700 shadow-xs z-10">
            <span className="text-xs font-mono font-bold text-[#0757E8] dark:text-[#12CFF3]">
              {tokens[index]}
            </span>
          </div>
        )}
      </div>

      {/* Solid Royal Blue Progress Bar with touch-friendly hit area */}
      {gestures.length > 0 && (
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            seekFromPercent(pct);
          }}
          className="h-4 w-full py-1 rounded-full cursor-pointer focus-ring flex items-center drag-surface select-none"
          aria-label="Playback timeline"
        >
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-[#0757E8]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            />
          </div>
        </button>
      )}

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Previous Button - 44x44px touch target */}
          <button
            onClick={() => {
              setDirection(-1);
              setIndex((i) => Math.max(0, i - 1));
              setSequenceEnded(false);
              setPlaying(false);
            }}
            disabled={!gestures.length || index === 0}
            className="w-11 h-11 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-[transform,background-color,border-color] duration-160 ease-apple text-[#062B5C] dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 flex items-center justify-center focus-ring shadow-xs active:scale-[0.95]"
            aria-label="Previous gesture"
          >
            <SkipBack size={17} />
          </button>

          {/* Play / Pause Primary Button - 48x48px touch target */}
          <button
            onClick={() => {
              if (!playing && sequenceEnded) {
                setSequenceEnded(false);
                setDirection(1);
                setIndex(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            disabled={!gestures.length}
            className="w-12 h-12 rounded-full bg-[#0757E8] hover:bg-[#064BD1] disabled:opacity-40 disabled:cursor-not-allowed transition-[transform,background-color,box-shadow] duration-160 ease-apple text-white flex items-center justify-center shadow-[0_4px_14px_rgba(7,87,232,0.25)] hover:shadow-[0_6px_18px_rgba(7,87,232,0.35)] active:scale-[0.95] focus-ring"
            aria-label={playing ? 'Pause playback' : 'Play gestures'}
          >
            {playing ? (
              <Pause size={19} className="fill-current" />
            ) : (
              <Play size={19} className="fill-current ml-0.5" />
            )}
          </button>

          {/* Next Button - 44x44px touch target */}
          <button
            onClick={() => {
              if (index >= gestures.length - 1) return;
              setDirection(1);
              setIndex((i) => Math.min(gestures.length - 1, i + 1));
              setSequenceEnded(false);
              setPlaying(false);
            }}
            disabled={!gestures.length || index >= gestures.length - 1}
            className="w-11 h-11 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-[transform,background-color,border-color] duration-160 ease-apple text-[#062B5C] dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 flex items-center justify-center focus-ring shadow-xs active:scale-[0.95]"
            aria-label="Next gesture"
          >
            <SkipForward size={17} />
          </button>
        </div>

        {/* Counter Summary */}
        {gestures.length > 0 && (
          <div className="text-xs font-semibold text-[#0757E8] dark:text-[#12CFF3] px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-900/50">
            {gestures.length === 1 ? '1 gesture' : `${gestures.length} gestures`}
          </div>
        )}
      </div>
    </div>
  );
}