'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Download, Github, Keyboard, Mic, Plus, type LucideIcon } from 'lucide-react';
import { PageHero } from '../../components/site/page-hero';
import { Reveal, RevealWords } from '../../components/site/motion';
import { SignWord } from '../../components/site/sign-word';
import { OFFICIAL_APK_DOWNLOAD_URL, OFFICIAL_APK_SIZE_LABEL, isNativeApk } from '@/lib/platform';
import { cn } from '@/lib/utils';

const USES: { icon: LucideIcon; title: string; body: string; href: string; cta: string }[] = [
  {
    icon: Keyboard,
    title: 'Translate',
    body: 'Type or paste English. The signs play one after another, and you can slow them down or replay any one.',
    href: '/translator',
    cta: 'Open Translate',
  },
  {
    icon: Mic,
    title: 'Live',
    body: 'Speak, and what you said is written out and then played as signs.',
    href: '/realtime',
    cta: 'Open Live',
  },
  {
    icon: BookOpen,
    title: 'Dictionary',
    body: 'Search all 347 signs, watch any of them at half speed, and use one in a sentence.',
    href: '/dictionary',
    cta: 'Open the dictionary',
  },
];

const STEPS = [
  {
    title: 'Speech becomes text',
    body: 'If you speak, your words are written out first: by the SignAction server on this website, or on your phone in the Android app.',
  },
  {
    title: 'Text becomes signs',
    body: 'Phrases with a sign of their own are matched first, then single words. Anything without a sign is spelled letter by letter.',
  },
  {
    title: 'Signs play as videos',
    body: 'Each sign is a short video of a person signing. They play in order, and the one playing is highlighted.',
  },
];

const LIMITS = [
  ['It keeps your word order.', 'Signs play in the order you wrote the words. It does not rearrange English into Indian Sign Language grammar.'],
  ['It knows 347 signs.', 'Common words and phrases have a sign. Names and everything else are spelled out, and it tells you which words it spelled.'],
  ['It only goes one way.', 'It turns English into signs. It does not watch a camera or read signing.'],
] as const;

const FAQ = [
  {
    q: 'Does it work without internet?',
    a: `The Android app does: all 347 sign videos and the speech model are inside it. On this website, set up offline use once (about 80 MB) and text and speech will work offline in that browser.`,
  },
  {
    q: 'Where does what I type or say go?',
    a: 'On this website, text and recordings are sent to the SignAction server to be translated. When you’re offline, text is translated in your browser instead. In the Android app, everything stays on your phone.',
  },
  {
    q: 'What happens to a word that has no sign?',
    a: 'It is spelled letter by letter, using the sign for each letter. Numbers are signed digit by digit.',
  },
  {
    q: 'Why do I have to uninstall an older version of the app?',
    a: 'The current app is signed with a different key from earlier versions, so Android won’t install it over the old one. Uninstall the old app first, then install the new one.',
  },
];

export default function AboutPage() {
  const [isNative, setIsNative] = useState(false);
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    setIsNative(isNativeApk());
  }, []);

  return (
    <div className="bg-canvas text-label">
      <PageHero eyebrow="About SignAction" title={'English, shown\nin signs.'}>
        SignAction turns <SignWord token="ENGLISH">English</SignWord> text and speech into Indian Sign Language videos,
        one sign at a time. It’s for showing someone what you <SignWord token="MEAN">mean</SignWord>, and for{' '}
        <SignWord token="LEARN">learning</SignWord> the signs for everyday <SignWord token="WORDS">words</SignWord>.
      </PageHero>

      {/* Three ways to use it */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <RevealWords
          text="Three ways to use it"
          className="text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
        />
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))]">
          {USES.map((use, i) => (
            <Reveal key={use.title} delay={i * 0.1}>
              <Link
                href={use.href}
                className="group flex h-full flex-col rounded-[1.75rem] bg-surface p-6 [overflow-wrap:anywhere] sm:p-7 ring-1 ring-separator/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-28px_rgba(7,87,232,0.55)] hover:ring-accent/30 focus-ring"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-tint text-accent transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-110 group-hover:bg-accent-fill group-hover:text-accent-on">
                  <use.icon size={26} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-title-2 text-label">{use.title}</h3>
                <p className="mt-2 flex-1 text-body text-label-secondary">{use.body}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-headline text-accent">
                  {use.cta}
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* From words to signs */}
      <section className="bg-surface py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealWords
            text="From words to signs"
            className="text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
          />
          <ol className="relative mt-14 grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[repeat(3,minmax(0,1fr))] md:gap-8">
            {/* The line that draws itself between the steps */}
            <motion.span
              aria-hidden="true"
              className="absolute left-6 top-6 hidden h-[2px] origin-left bg-accent/40 md:block"
              style={{ right: 'calc(33.333% - 1.5rem)' }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '0px 0px -20% 0px' }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
            {STEPS.map((step, i) => (
              <motion.li
                key={step.title}
                className="relative"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -20% 0px' }}
                transition={{ duration: 0.6, delay: 0.25 + i * 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-accent-fill text-headline text-accent-on shadow-[0_10px_24px_-10px_rgba(7,87,232,0.8)] ring-8 ring-surface">
                  {i + 1}
                </span>
                <h3 className="mt-6 text-title-2 text-label">{step.title}</h3>
                <p className="mt-2 max-w-sm text-body text-label-secondary">{step.body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* Honest limits */}
      <section className="mx-auto max-w-6xl overflow-hidden px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <RevealWords
              text="What it doesn’t do"
              className="text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
            />
            <Reveal delay={0.1}>
              <p className="mt-4 max-w-md text-body text-label-secondary">
                It’s worth knowing before you rely on it. A person who signs will always do better than this.
              </p>
            </Reveal>
          </div>
          <ul className="space-y-3">
            {LIMITS.map(([title, body], i) => (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-[1.5rem] bg-tint p-6"
              >
                <p className="text-headline text-label">{title}</p>
                <p className="mt-1 text-body text-label-secondary">{body}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* Questions */}
      <section id="faq" className="scroll-mt-24 bg-surface py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <RevealWords
            text="Questions"
            className="text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
          />
          <div className="mt-10 divide-y divide-separator/15 border-y border-separator/15">
            {FAQ.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-${i}`}
                      className="group flex min-h-[4rem] w-full items-center justify-between gap-4 py-4 text-left text-title-3 text-label focus-ring rounded-lg"
                    >
                      <span className="transition-colors group-hover:text-accent">{item.q}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors',
                          isOpen ? 'bg-accent-fill text-accent-on' : 'bg-tint text-accent'
                        )}
                        aria-hidden="true"
                      >
                        <Plus size={18} />
                      </motion.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 text-body text-label-secondary">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Try it */}
      <section className="px-3 py-3 sm:px-4 sm:py-4">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0A63FF] via-[#0757E8] to-[#032E86] px-5 py-16 text-white sm:px-8 lg:py-20">
          <div className="mx-auto max-w-6xl lg:px-2">
            <RevealWords
              text="Try a sentence."
              className="text-[clamp(2.5rem,4.5vw+1rem,4.5rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
            />
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap gap-3">
                <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="inline-flex max-w-full">
                  <Link
                    href="/translator"
                    className="group inline-flex min-h-[3.5rem] max-w-full items-center gap-2 rounded-full bg-white px-6 py-2 text-headline text-[#0757E8] shadow-[0_18px_40px_-14px_rgba(0,10,40,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0757E8]"
                  >
                    Open the translator
                    <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </motion.span>
                {!isNative && (
                  <a
                    href={OFFICIAL_APK_DOWNLOAD_URL}
                    download="signaction.apk"
                    className="inline-flex min-h-[3.5rem] max-w-full items-center gap-2 rounded-full px-6 py-2 text-headline text-white ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Download size={18} className="shrink-0" aria-hidden="true" />
                    Android app ({OFFICIAL_APK_SIZE_LABEL})
                  </a>
                )}
                <a
                  href="https://github.com/vishwaksen21/signaction"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[3.5rem] max-w-full items-center gap-2 rounded-full px-6 py-2 text-headline text-white ring-1 ring-inset ring-white/40 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Github size={18} className="shrink-0" aria-hidden="true" />
                  Source code
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
