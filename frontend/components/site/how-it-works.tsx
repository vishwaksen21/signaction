'use client';

import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { RevealWords } from './motion';
import { cn } from '../../lib/utils';

type Kind = 'phrase' | 'word' | 'spelled';

/** The translator's real output for “Hello, my name is Hari. Thank you”. */
const EXAMPLE: { label: string; kind: Kind; letters?: string[] }[] = [
  { label: 'HELLO', kind: 'word' },
  { label: 'MY NAME IS', kind: 'phrase' },
  { label: 'Hari', kind: 'spelled', letters: ['H', 'A', 'R', 'I'] },
  { label: 'THANK YOU', kind: 'phrase' },
];

const STEPS: { kind: Kind; title: string; body: ReactNode }[] = [
  {
    kind: 'phrase',
    title: 'Phrases first',
    body: 'Common phrases such as “my name is” and “thank you” have a sign of their own, so they play as one.',
  },
  {
    kind: 'word',
    title: 'Then each word',
    body: 'Every other word plays its own sign. Some endings are simplified first, so “helped” plays the sign for HELP.',
  },
  {
    kind: 'spelled',
    title: 'Spelling for the rest',
    body: 'Names and words with no sign are spelled letter by letter, and the translator tells you which ones it spelled.',
  },
];

export function HowItWorks() {
  const [active, setActive] = useState<Kind>('phrase');

  return (
    <section className="relative bg-surface">
      <div className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:px-8 lg:pt-28">
        <RevealWords
          text={'How a sentence\nbecomes signs'}
          lastLineClassName="italic font-medium text-accent"
          className="max-w-3xl text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em] text-label"
        />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-x-16 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:px-8 lg:pb-24">
        {/* The example stays in view while the steps scroll past it (unless large text makes it too tall). */}
        <div className="[@media(min-height:40em)]:sticky top-[4.5rem] z-10 -mx-4 bg-surface/95 px-4 pb-4 pt-6 backdrop-blur sm:mx-0 sm:px-0 lg:top-28 lg:self-start lg:bg-transparent lg:pt-12 lg:backdrop-blur-none">
          <figure className="rounded-[1.75rem] bg-tint p-5 sm:p-8">
            <p className="text-footnote font-semibold text-label-secondary">You type</p>
            <p className="mt-1 text-[1.25rem] font-semibold leading-snug tracking-[-0.015em] text-label sm:text-title-1">
              “Hello, my name is Hari. Thank you”
            </p>
            <ol className="mt-5 flex flex-wrap items-end gap-2" aria-label="Signs played, in order">
              {EXAMPLE.map((item) => {
                const on = item.kind === active;
                return item.kind === 'spelled' ? (
                  <li key={item.label} className="flex max-w-full flex-col gap-1">
                    <span className={cn('text-caption transition-colors', on ? 'text-accent' : 'text-label-tertiary')}>
                      “{item.label}”, spelled
                    </span>
                    <span className="flex flex-wrap gap-1">
                      {item.letters!.map((letter, i) => (
                        <motion.span
                          key={i}
                          animate={on ? { y: [16, 0], opacity: [0, 1], scale: [0.8, 1] } : { y: 0, opacity: 0.45, scale: 1 }}
                          transition={{ duration: 0.45, delay: on ? i * 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
                          className={cn(
                            'flex h-11 w-10 items-center justify-center rounded-xl border-2 border-dashed text-subhead font-bold',
                            on ? 'border-accent bg-surface text-accent' : 'border-accent/30 text-label-tertiary'
                          )}
                        >
                          {letter}
                        </motion.span>
                      ))}
                    </span>
                  </li>
                ) : (
                  <motion.li
                    key={item.label}
                    animate={{ scale: on ? 1.06 : 1, opacity: on ? 1 : 0.5 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                    className={cn(
                      'flex h-11 items-center rounded-xl px-4 text-subhead font-bold transition-colors duration-300',
                      on ? 'bg-accent-fill text-accent-on shadow-[0_10px_24px_-10px_rgba(7,87,232,0.8)]' : 'bg-surface text-label-secondary'
                    )}
                  >
                    {item.label}
                  </motion.li>
                );
              })}
            </ol>
            <figcaption className="mt-5 text-footnote text-label-secondary">
              Seven videos: three signs and four letters. This is the translator’s real output.
            </figcaption>
          </figure>
        </div>

        <ol className="relative">
          {STEPS.map((step, i) => (
            <Step key={step.kind} n={i + 1} title={step.title} active={active === step.kind} onEnter={() => setActive(step.kind)}>
              {step.body}
            </Step>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Step({
  n,
  title,
  active,
  onEnter,
  children,
}: {
  n: number;
  title: string;
  active: boolean;
  onEnter: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => {
    if (inView) onEnter();
  }, [inView, onEnter]);

  return (
    <li ref={ref} className="flex min-h-[38vh] items-center py-8 lg:min-h-[46vh]">
      <motion.div animate={{ opacity: active ? 1 : 0.35, x: active ? 0 : -6 }} transition={{ duration: 0.4 }}>
        <span
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-full text-subhead font-bold transition-colors duration-300',
            active ? 'bg-accent-fill text-accent-on' : 'bg-tint text-accent'
          )}
        >
          {n}
        </span>
        <h3 className="mt-4 text-[1.75rem] font-bold tracking-[-0.02em] text-label">{title}</h3>
        <p className="mt-2 max-w-md text-[1.0625rem] leading-relaxed text-label-secondary">{children}</p>
      </motion.div>
    </li>
  );
}
