'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { playTick } from '../../lib/sounds';
import { haptic } from '../../lib/haptics';
import { cn } from '../../lib/utils';

const STOPS = [
  { value: 0.5, label: '0.5×', name: 'Half speed', angle: -60 },
  { value: 0.75, label: '0.75×', name: 'Three-quarter speed', angle: 0 },
  { value: 1, label: '1×', name: 'Normal speed', angle: 60 },
];

/**
 * Playback speed as a small dial with three click-stops. Click to go to the next stop, drag it
 * round, or use the arrow keys. Each stop clicks softly.
 */
export function SpeedKnob({
  value,
  onChange,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}) {
  const index = Math.max(0, STOPS.findIndex((s) => s.value === value));
  const stop = STOPS[index];
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const go = (next: number) => {
    const clamped = Math.min(STOPS.length - 1, Math.max(0, next));
    if (clamped === index) return;
    playTick();
    haptic('select');
    onChange(STOPS[clamped].value);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    // Right or up turns it up; left or down turns it down. One stop per 24px.
    const delta = (e.clientX - d.x - (e.clientY - d.y)) / 24;
    if (Math.abs(delta) >= 1) {
      go(index + Math.sign(delta));
      drag.current = { x: e.clientX, y: e.clientY, moved: true };
    }
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    // A plain click steps to the next speed, round from 1× back to 0.5×.
    if (d && !d.moved) go(index === STOPS.length - 1 ? 0 : index + 1);
  };

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <button
        type="button"
        role="slider"
        aria-label="Playback speed"
        aria-valuemin={0.5}
        aria-valuemax={1}
        aria-valuenow={stop.value}
        aria-valuetext={stop.name}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') go(index + 1);
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') go(index - 1);
          else if (e.key === 'Home') go(0);
          else if (e.key === 'End') go(STOPS.length - 1);
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}
        className="relative h-12 w-12 shrink-0 touch-none select-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        {/* the three stops, as marks around the dial */}
        {STOPS.map((s) => (
          <span
            key={s.value}
            aria-hidden="true"
            className="absolute inset-0"
            style={{ transform: `rotate(${s.angle}deg)` }}
          >
            <span
              className={cn(
                'absolute left-1/2 top-0 h-1.5 w-[3px] -translate-x-1/2 rounded-full transition-colors',
                s.value === stop.value ? 'bg-accent' : 'bg-label-tertiary/50'
              )}
            />
          </span>
        ))}
        {/* the dial itself */}
        <motion.span
          aria-hidden="true"
          animate={{ rotate: stop.angle }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          className="absolute inset-[7px] rounded-full bg-gradient-to-b from-surface to-fill/20 shadow-[0_2px_6px_rgba(10,22,46,0.25),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-separator/25 dark:from-[#2A3547] dark:to-[#151C29] dark:shadow-[0_2px_6px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          <span className="absolute left-1/2 top-[3px] h-2.5 w-[3px] -translate-x-1/2 rounded-full bg-accent" />
        </motion.span>
      </button>
      <span className="min-w-[3.25rem] text-subhead font-semibold tabular-nums text-label" aria-hidden="true">
        {stop.label}
      </span>
    </div>
  );
}
