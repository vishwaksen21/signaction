'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Globe, Server, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { RevealWords } from './motion';
import { OFFICIAL_APK_SIZE_LABEL } from '../../lib/platform';
import { cn } from '../../lib/utils';

type Mode = 'web' | 'app';

const POINTS: Record<Mode, string[]> = {
  web: [
    'Text and recordings are sent to the SignAction server to be translated.',
    'If you’re offline, text is translated in your browser instead.',
    'Nothing to install.',
  ],
  app: [
    'Text and speech are translated on your phone. Nothing is sent to a server.',
    'All 347 sign videos and the speech model are inside the app, so it works in airplane mode.',
    `A ${OFFICIAL_APK_SIZE_LABEL} download for Android 7.0 or newer.`,
  ],
};

export function WhereItRuns() {
  const [mode, setMode] = useState<Mode>('web');

  return (
    <section className="bg-surface py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealWords
          text={'Where your\nwords go'}
          lastLineClassName="italic font-medium text-accent"
          className="text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em] text-label"
        />
        <p className="mt-4 max-w-2xl text-body text-label-secondary">
          The website and the Android app work differently. Switch between them to see what each one does with what you
          type or say.
        </p>

        <div role="tablist" aria-label="Where SignAction runs" className="mt-8 inline-flex max-w-full flex-wrap rounded-[1.5rem] bg-tint p-1">
          {(
            [
              ['web', 'Website', Globe],
              ['app', 'Android app', Smartphone],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              role="tab"
              type="button"
              aria-selected={mode === value}
              aria-controls="where-panel"
              onClick={() => setMode(value)}
              className={cn(
                'relative flex min-h-[2.75rem] items-center gap-2 rounded-full px-4 py-1 text-subhead font-semibold transition-colors focus-ring sm:px-5',
                mode === value ? 'text-accent-on' : 'text-label-secondary hover:text-label'
              )}
            >
              {mode === value && (
                <motion.span
                  layoutId="where-pill"
                  className="absolute inset-0 rounded-full bg-accent-fill shadow-[0_8px_20px_-8px_rgba(7,87,232,0.8)]"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <Icon size={18} className="relative" aria-hidden="true" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>

        <div id="where-panel" role="tabpanel" className="mt-10 grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <Flow mode={mode} />
          <AnimatePresence mode="wait">
            <motion.ul
              key={mode}
              className="space-y-3"
              initial="hidden"
              animate="shown"
              exit="hidden"
              variants={{ shown: { transition: { staggerChildren: 0.08 } } }}
            >
              {POINTS[mode].map((point) => (
                <motion.li
                  key={point}
                  variants={{ hidden: { opacity: 0, x: 24 }, shown: { opacity: 1, x: 0 } }}
                  transition={{ duration: 0.35 }}
                  className="flex gap-3 rounded-2xl bg-tint p-4 text-body text-label"
                >
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {point}
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/** A small picture of the trip your words take: out to the server and back, or nowhere at all. */
function Flow({ mode }: { mode: Mode }) {
  const reduce = useReducedMotion();
  const web = mode === 'web';

  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#0757E8] to-[#033AA6] px-4 py-14 text-white sm:px-12 sm:py-16"
    >
      <Grid />
      <Node icon={web ? Globe : Smartphone} label={web ? 'Your browser' : 'Your phone'} pulse={!web && !reduce}>
        {!web && <span className="mt-1 block text-caption text-[#CFE0FF]">Translated here</span>}
      </Node>

      <div className="relative mx-2 h-16 flex-1 sm:mx-6">
        {/* Out */}
        <Lane top="30%" active={web} reverse={false} reduce={!!reduce} />
        {/* Back */}
        <Lane top="70%" active={web} reverse reduce={!!reduce} />
      </div>

      <AnimatePresence>
        {!web && (
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-caption font-bold text-[#0757E8]"
          >
            Nothing sent
          </motion.span>
        )}
      </AnimatePresence>

      <motion.div animate={{ opacity: web ? 1 : 0.35, scale: web ? 1 : 0.92 }} transition={{ duration: 0.4 }}>
        <Node icon={Server} label="SignAction server">
          {!web && <span className="mt-1 block text-caption text-[#CFE0FF]">Not used</span>}
        </Node>
      </motion.div>
    </div>
  );
}

function Node({
  icon: Icon,
  label,
  pulse,
  children,
}: {
  icon: typeof Globe;
  label: string;
  pulse?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative z-10 flex w-20 flex-col items-center text-center sm:w-28">
      <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#0757E8] shadow-[0_16px_30px_-12px_rgba(0,10,40,0.6)] sm:h-20 sm:w-20">
        {pulse && (
          <motion.span
            className="absolute inset-0 rounded-2xl ring-2 ring-white"
            animate={{ scale: [1, 1.45], opacity: [0.8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <Icon size={30} strokeWidth={1.75} />
      </span>
      <span className="mt-3 text-footnote font-semibold">{label}</span>
      {children}
    </div>
  );
}

function Lane({ top, active, reverse, reduce }: { top: string; active: boolean; reverse: boolean; reduce: boolean }) {
  return (
    <div className="absolute inset-x-0 h-0" style={{ top }}>
      <motion.div
        className="absolute inset-x-0 border-t-2 border-dashed border-white/40"
        animate={{ opacity: active ? 1 : 0.2 }}
      />
      {active &&
        !reduce &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute -top-[5px] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
            initial={{ left: reverse ? '100%' : '0%', opacity: 0 }}
            animate={{ left: reverse ? ['100%', '0%'] : ['0%', '100%'], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.6 + (reverse ? 0.3 : 0), ease: 'linear' }}
          />
        ))}
    </div>
  );
}

function Grid() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]" aria-hidden="true">
      <defs>
        <pattern id="where-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="white" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#where-grid)" />
    </svg>
  );
}
