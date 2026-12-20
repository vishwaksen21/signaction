'use client';

import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useTheme } from '@/lib/theme-context';
import { cn } from '@/lib/utils';
import { soundsOn } from '@/lib/sounds';

let audio: AudioContext | null = null;

/** A short pull-chain click, made in the browser (no sound file): two ticks and a small thump. */
function playClick() {
  if (!soundsOn()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    audio ??= new AC();
    const ctx = audio;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;

    const tick = (at: number, freq: number, volume: number) => {
      const len = Math.floor(ctx.sampleRate * 0.03);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 5);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = freq;
      band.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      src.connect(band).connect(gain).connect(ctx.destination);
      src.start(at);
    };
    tick(now, 3200, 0.8); // the switch catching
    tick(now + 0.075, 1900, 0.45); // the chain letting go

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.frequency.setValueAtTime(190, now);
    thump.frequency.exponentialRampToValueAtTime(80, now + 0.06);
    thumpGain.gain.setValueAtTime(0.18, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    thump.connect(thumpGain).connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.08);
  } catch {
    // no sound is fine
  }
}

/**
 * Light / dark switch drawn as a hanging bulb: lit in dark mode, an outline in light mode.
 * Clicking pulls the cord: the bulb dips and swings, the light flickers on (or goes out), and the
 * new theme spreads from the bulb across the page where the browser supports view transitions.
 * A click sound plays on each switch.
 */
export function BulbToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const swing = useAnimationControls();
  const flicker = useAnimationControls();
  const next = theme === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} mode`;

  const onClick = () => {
    playClick();
    if (!reduce) {
      swing.start({
        y: [0, 7, -1, 0],
        rotate: [0, 16, -11, 7, -4, 2, 0],
        transition: {
          y: { duration: 0.45, ease: 'easeOut' },
          rotate: { duration: 1.5, ease: 'easeOut', times: [0, 0.18, 0.38, 0.56, 0.72, 0.86, 1] },
        },
      });
      // Turning on: a short flicker before the light holds steady.
      if (next === 'dark') {
        flicker.start({ opacity: [0, 1, 0.25, 0.9, 0.5, 1], transition: { duration: 0.6, times: [0, 0.15, 0.3, 0.5, 0.7, 1] } });
      }
    }

    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    const btn = ref.current?.getBoundingClientRect();
    if (reduce || !doc.startViewTransition || !btn) {
      toggleTheme();
      return;
    }
    // The new theme grows as a circle from the bulb.
    const x = btn.left + btn.width / 2;
    const y = btn.top + btn.height * 0.75;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const t = doc.startViewTransition(() => flushSync(() => toggleTheme()));
    t.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      })
      .catch(() => {});
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn('group relative flex h-16 w-11 items-start justify-center rounded-b-full focus-ring', className)}
    >
      <motion.span animate={swing} className="block origin-top" style={{ transformOrigin: '50% 0%' }}>
        <svg width="30" height="60" viewBox="0 0 40 80" fill="none" aria-hidden="true" className="overflow-visible">
          <defs>
            <radialGradient id="bulb-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFD873" stopOpacity="0.55" />
              <stop offset="45%" stopColor="#FFC94D" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFC94D" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bulb-glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF8DC" />
              <stop offset="100%" stopColor="#FFE08A" />
            </linearGradient>
          </defs>

          {/* glow: only in dark mode */}
          <g className="opacity-0 transition-opacity duration-500 dark:opacity-100">
            <motion.g animate={flicker} initial={{ opacity: 1 }}>
              <circle cx="20" cy="58" r="30" fill="url(#bulb-glow)" />
            </motion.g>
          </g>

          {/* cord */}
          <line x1="20" y1="-2" x2="20" y2="31" strokeWidth="1.6" className="stroke-label-tertiary" />

          {/* socket */}
          <rect x="14.5" y="30" width="11" height="10" rx="1.5" className="fill-[#3A3F47] dark:fill-[#9AA1AB]" />
          <path d="M14.5 33.3h11M14.5 36.6h11" strokeWidth="1" className="stroke-[#6B7280] dark:stroke-[#C5CAD1]" />

          {/* glass */}
          <path
            d="M15.5 40c0 3.6-6.5 6.4-6.5 16 0 9 5 16 11 16s11-7 11-16c0-9.6-6.5-12.4-6.5-16z"
            strokeWidth="2"
            className="fill-canvas stroke-label transition-[fill,stroke] duration-500 dark:fill-[url(#bulb-glass)] dark:stroke-[#F3C04F]"
          />
          {/* filament */}
          <path
            d="M17.6 41v8.5c0 3 1.6 3 1.6.6 0-2.4 1.6-2.4 1.6 0s1.6 2.4 1.6-.6V41"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-label-secondary transition-[stroke] duration-500 dark:stroke-[#E0702A]"
          />
        </svg>
      </motion.span>
    </button>
  );
}
