'use client';

import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RevealWords } from './motion';
import { Screenshot, type ScreenName } from './screenshot';
import { cn } from '../../lib/utils';

const SLIDES: { name: ScreenName; title: string; body: string; alt: string }[] = [
  {
    name: 'translate',
    title: 'Type it',
    body: 'Signs play in order. Words that were spelled are marked, so you know which ones had no sign.',
    alt: 'Translate in the app: “Hello, my name is Hari. Thank you” playing as signs, with Hari spelled H, A, R, I.',
  },
  {
    name: 'live',
    title: 'Say it',
    body: 'Speak, and the words you said are played as signs. In the app, speech is recognised on the phone.',
    alt: 'Live in the app: a button to start speaking, with the signs for what was said below it.',
  },
  {
    name: 'dictionary',
    title: 'Look it up',
    body: 'Search 347 signs, watch any of them at half speed, then use it in a sentence.',
    alt: 'The dictionary in the app, with the sign for HELLO open.',
  },
  {
    name: 'settings',
    title: 'Take it offline',
    body: 'Settings show what runs on your phone. In the app, nothing you type or say leaves it.',
    alt: 'Settings in the app: translating text and recognising speech both happen on the phone.',
  },
];

const GAP = 24;

export function AppSlider() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.4 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cardW, setCardW] = useState(260);

  useEffect(() => {
    if (reduce) setPaused(true);
  }, [reduce]);

  useLayoutEffect(() => {
    const measure = () => cardRef.current && setCardW(cardRef.current.offsetWidth);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Moves on by itself while it's on screen, unless the visitor paused it.
  useEffect(() => {
    if (paused || !inView) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), 4200);
    return () => window.clearTimeout(t);
  }, [index, paused, inView]);

  const go = (i: number) => setIndex((i + SLIDES.length) % SLIDES.length);
  const slide = SLIDES[index];

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-canvas py-20 lg:py-28"
      aria-roledescription="carousel"
      aria-label="The Android app, screen by screen"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="text-footnote font-bold uppercase tracking-[0.14em] text-accent">The Android app</p>
        <RevealWords
          text={'Four screens.\nThat’s the whole app.'}
          lastLineClassName="italic font-medium text-accent"
          className="mt-3 max-w-3xl text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em] text-label"
        />
      </div>

      {/* Phones on a track: drag, swipe, or use the buttons. */}
      <div className="relative mt-14 h-[calc(var(--card)*2.2+2rem)]" style={{ ['--card' as string]: `${cardW}px` }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[min(42rem,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-3xl"
        />
        <motion.div
          drag="x"
          dragSnapToOrigin
          dragElastic={0.18}
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50 || info.velocity.x < -400) go(index + 1);
            else if (info.offset.x > 50 || info.velocity.x > 400) go(index - 1);
          }}
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        >
          <motion.div
            className="absolute left-1/2 top-4 flex"
            style={{ gap: GAP }}
            animate={{ x: -(index * (cardW + GAP) + cardW / 2) }}
            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 26 }}
          >
            {SLIDES.map((s, i) => {
              const on = i === index;
              return (
                <motion.div
                  key={s.name}
                  ref={i === 0 ? cardRef : undefined}
                  className="w-[min(15rem,62vw)] shrink-0 sm:w-[16.5rem]"
                  animate={{ scale: on ? 1 : 0.86, opacity: on ? 1 : 0.5 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                  onClick={() => go(i)}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${SLIDES.length}: ${s.title}`}
                  aria-hidden={!on}
                >
                  <Screenshot name={s.name} alt={s.alt} sizes="(min-width: 640px) 16.5rem, 62vw" />
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      <div className="mx-auto mt-10 flex max-w-xl flex-col items-center px-4 text-center">
        <div className="min-h-[7.5rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.name}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-title-1 text-label">{slide.title}</h3>
              <p className="mt-2 text-body text-label-secondary">{slide.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <RoundButton label="Previous screen" onClick={() => go(index - 1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </RoundButton>
          <div className="flex items-center px-1">
            {SLIDES.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => go(i)}
                className="group flex h-11 w-7 items-center justify-center focus-ring rounded-full"
                aria-label={`Show ${s.title}`}
                aria-current={i === index}
              >
                <span
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    i === index ? 'w-6 bg-accent' : 'w-2 bg-accent/25 group-hover:bg-accent/50'
                  )}
                />
              </button>
            ))}
          </div>
          <RoundButton label="Next screen" onClick={() => go(index + 1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </RoundButton>
          <RoundButton label={paused ? 'Play the slideshow' : 'Pause the slideshow'} onClick={() => setPaused((p) => !p)}>
            {paused ? <Play size={16} className="fill-current" aria-hidden="true" /> : <Pause size={16} className="fill-current" aria-hidden="true" />}
          </RoundButton>
        </div>
      </div>
    </section>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-accent ring-1 ring-separator/15 transition-colors hover:bg-tint focus-ring"
      aria-label={label}
    >
      {children}
    </motion.button>
  );
}
