'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { RevealWords } from './motion';
import { Waves } from './waves';
import { cn } from '../../lib/utils';

const ease = [0.22, 1, 0.36, 1] as const;

/** The blue header panel used at the top of every website page except home. */
export function PageHero({
  eyebrow,
  title,
  children,
  size = 'large',
}: {
  eyebrow?: string;
  title: string;
  /** Text and buttons under the title. */
  children?: ReactNode;
  /** `compact` is for tool pages, where the tool should start near the top. */
  size?: 'large' | 'compact';
}) {
  const large = size === 'large';
  return (
    <section className="px-3 pt-2 sm:px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0A63FF] via-[#0757E8] to-[#0449C9] text-white"
      >
        <Waves className="-bottom-10" />
        <div
          className={cn(
            'relative mx-auto max-w-6xl px-5 sm:px-8 lg:px-10',
            large ? 'pb-16 pt-14 sm:pb-24 sm:pt-20' : 'pb-9 pt-8 sm:pb-12 sm:pt-11'
          )}
        >
          {eyebrow && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/[0.12] px-3 py-1.5 text-footnote font-semibold text-[#DCE7FF] ring-1 ring-white/15"
            >
              <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
              {eyebrow}
            </motion.p>
          )}
          <RevealWords
            as="h1"
            onLoad
            delay={0.05}
            text={title}
            className={cn(
              'max-w-4xl font-display font-semibold [overflow-wrap:anywhere]',
              large
                ? 'text-[clamp(2.5rem,4.5vw+1rem,4.75rem)] leading-[1] tracking-[-0.02em]'
                : 'text-[clamp(2.125rem,2.75vw+1.25rem,3.25rem)] leading-[1.05] tracking-[-0.02em]'
            )}
          />
          {children && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.3 }}
              className={cn('max-w-2xl text-[#DCE7FF]', large ? 'mt-6 text-[1.1875rem] leading-[1.55]' : 'mt-3 text-body')}
            >
              {children}
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
