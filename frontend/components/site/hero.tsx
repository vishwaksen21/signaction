'use client';

import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';
import { useRef } from 'react';
import { HeroDemo } from './hero-demo';
import { Waves } from './waves';
import { RevealWords } from './motion';
import { SignWord } from './sign-word';
import { OFFICIAL_APK_DOWNLOAD_URL } from '../../lib/platform';

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // As the hero scrolls away, the panel eases back a little.
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 0.94]);
  const radius = useTransform(scrollYProgress, [0, 1], reduce ? [32, 32] : [32, 56]);

  return (
    <section ref={ref} className="px-3 pt-2 sm:px-4">
      <motion.div
        style={{ scale, borderRadius: radius }}
        className="relative overflow-hidden bg-gradient-to-b from-[#0A63FF] via-[#0757E8] to-[#0449C9] text-white"
      >
        <Waves className="bottom-0" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-10 pt-12 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-14 lg:px-10 lg:pb-14">
          <div className="min-w-0">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="text-subhead font-semibold text-[#DCE7FF]"
            >
              Indian Sign Language
            </motion.p>
            <RevealWords
              as="h1"
              onLoad
              delay={0.1}
              text={'Type a sentence.\nWatch it signed.'}
              className="mt-4 text-[clamp(2.25rem,2.4vw+1.25rem,3.5rem)] font-display font-semibold leading-[1] tracking-[-0.02em] [overflow-wrap:anywhere]"
              lastLineClassName="italic font-medium text-[#BFD4FF]"
            />
            {/* A div, not a p: a word's sign pops up inside it. */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.45 }}
              className="mt-5 max-w-lg text-[1.0625rem] leading-[1.55] text-[#DCE7FF]"
            >
              SignAction plays <SignWord token="ENGLISH">English</SignWord> text and speech as Indian{' '}
              <SignWord token="SIGN">Sign</SignWord> <SignWord token="LANGUAGE">Language</SignWord> videos, one sign at
              a time. <SignWord token="WORDS">Words</SignWord> without a sign are spelled letter by letter, so nothing is
              skipped.
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.6 }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="inline-flex max-w-full">
                <Link
                  href="/translator"
                  className="group inline-flex min-h-[3.25rem] min-w-0 max-w-full items-center gap-2 rounded-full bg-white px-5 py-2 sm:px-6 text-headline text-[#0757E8] shadow-[0_18px_40px_-14px_rgba(0,10,40,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0757E8]"
                >
                  Open the translator
                  <ArrowRight size={18} strokeWidth={2.25} className="shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </motion.span>
              <a
                href={OFFICIAL_APK_DOWNLOAD_URL}
                download="signaction.apk"
                className="inline-flex min-h-[3.25rem] items-center gap-2 rounded-full px-5 py-2 text-headline text-white sm:px-6 ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Download size={18} strokeWidth={2.25} aria-hidden="true" />
                Android app
              </a>
            </motion.div>
          </div>

          <motion.div
            className="min-w-0"
            initial={{ opacity: 0, y: 40, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.3 }}
          >
            <HeroDemo />
            <p className="mt-3 text-center text-footnote text-[#BFD4FF]">
              Real sign videos and real translator output.
            </p>
          </motion.div>
        </div>

      </motion.div>
    </section>
  );
}
