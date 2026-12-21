'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { RevealWords } from './motion';
import { cn } from '../../lib/utils';

type Kind = 'phrase' | 'word' | 'spelled';

/** The translator's real output for “Hello, my name is Hari. Thank you”, piece by piece. */
const PARTS: { text: string; kind: Kind; signs: string[] }[] = [
  { text: 'Hello,', kind: 'word', signs: ['HELLO'] },
  { text: 'my name is', kind: 'phrase', signs: ['MY NAME IS'] },
  { text: 'Hari.', kind: 'spelled', signs: ['H', 'A', 'R', 'I'] },
  { text: 'Thank you', kind: 'phrase', signs: ['THANK YOU'] },
];

const RULES: { kind: Kind; sample: string; title: string; body: ReactNode }[] = [
  {
    kind: 'phrase',
    sample: 'THANK YOU',
    title: 'Phrases first',
    body: 'Common phrases such as “my name is” and “thank you” have a sign of their own, so they play as one.',
  },
  {
    kind: 'word',
    sample: 'HELLO',
    title: 'Then each word',
    body: 'Every other word plays its own sign. Some endings are simplified first, so “helped” plays the sign for HELP.',
  },
  {
    kind: 'spelled',
    sample: 'H',
    title: 'Spelling for the rest',
    body: 'Names and words with no sign are spelled letter by letter, and the translator tells you which ones it spelled.',
  },
];

/**
 * The example sentence drawn as a diagram: each piece of it, a line down, and the sign videos it
 * becomes. Below, the three rules double as the key; pointing at one picks out its pieces above.
 */
export function HowItWorks() {
  const reduce = useReducedMotion();
  const [focus, setFocus] = useState<Kind | null>(null);

  const piece = {
    hidden: reduce ? {} : { opacity: 0, y: 8 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  };
  const line = {
    hidden: reduce ? {} : { scaleY: 0 },
    shown: { scaleY: 1, transition: { duration: 0.3, ease: 'easeOut' } },
  };

  return (
    <section className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealWords
          text={'How a sentence\nbecomes signs'}
          lastLineClassName="italic font-medium text-accent"
          className="max-w-3xl text-[clamp(2rem,2.4vw+1.1rem,3rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1.05] tracking-[-0.02em] text-label"
        />

        <figure className="mt-10 rounded-[1.75rem] bg-canvas p-5 ring-1 ring-separator/[0.08] sm:p-8 lg:p-10">
          <p className="text-footnote font-semibold text-label-secondary">You type</p>
          <ol aria-label="Signs played, in order" className="mt-4 flex flex-wrap gap-x-6 gap-y-8 sm:gap-x-10">
            {PARTS.map((part, i) => (
              <motion.li
                key={part.text}
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                transition={{ staggerChildren: 0.15, delayChildren: reduce ? 0 : i * 0.3 }}
                className={cn(
                  'flex min-w-0 flex-col items-start transition-opacity duration-300',
                  focus && focus !== part.kind && 'opacity-30'
                )}
              >
                <motion.span
                  variants={piece}
                  className="font-display text-[1.625rem] font-medium leading-tight tracking-[-0.015em] text-label sm:text-[2.125rem]"
                >
                  {part.text}
                </motion.span>
                <motion.span
                  variants={line}
                  style={{ originY: 0 }}
                  aria-hidden="true"
                  className="my-2 ml-4 h-7 w-px bg-label-tertiary/70"
                />
                <motion.span variants={piece} className="flex flex-wrap gap-1">
                  {part.signs.map((sign) => (
                    <Chip key={sign} kind={part.kind} label={sign} />
                  ))}
                </motion.span>
              </motion.li>
            ))}
          </ol>
          <figcaption className="mt-8 border-t border-separator/[0.1] pt-4 text-footnote text-label-secondary">
            Seven videos: three signs and four letters. This is the translator’s real output.
          </figcaption>
        </figure>

        <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-10">
          {RULES.map((rule) => (
            <li
              key={rule.kind}
              onMouseEnter={() => setFocus(rule.kind)}
              onMouseLeave={() => setFocus(null)}
              className="min-w-0"
            >
              <span aria-hidden="true" className="inline-flex">
                <Chip kind={rule.kind} label={rule.sample} />
              </span>
              <h3 className="mt-4 text-headline font-semibold text-label">{rule.title}</h3>
              <p className="mt-1.5 text-subhead leading-relaxed text-label-secondary">{rule.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** A sign video: a phrase is solid, a word is outlined, a spelled letter is a dashed box. */
function Chip({ kind, label }: { kind: Kind; label: string }) {
  return (
    <span
      className={cn(
        'flex h-10 items-center justify-center rounded-xl text-footnote font-bold',
        kind === 'phrase' && 'bg-accent-fill px-3.5 text-accent-on',
        kind === 'word' && 'bg-surface px-3.5 text-accent ring-1 ring-inset ring-accent/40',
        kind === 'spelled' && 'w-9 border-2 border-dashed border-accent/50 text-accent'
      )}
    >
      {label}
    </span>
  );
}
