'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Download } from 'lucide-react';
import { useRef } from 'react';
import { Reveal, RevealWords } from './motion';
import { Screenshot } from './screenshot';
import { OFFICIAL_APK_DOWNLOAD_URL, OFFICIAL_APK_SIZE_LABEL } from '../../lib/platform';

const STEPS = [
  ['Download', `Tap the button. The APK is ${OFFICIAL_APK_SIZE_LABEL}.`],
  ['Allow the install', 'Your phone will ask you to allow installs from your browser.'],
  ['Open SignAction', 'It opens on Translate. No account, and no internet needed.'],
] as const;

export function AndroidBand() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yFront = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [90, -90]);
  const yBack = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-30, 60]);
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-2, 6]);

  return (
    <section ref={ref} id="android" className="px-3 py-3 sm:px-4 sm:py-4">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0A63FF] via-[#0757E8] to-[#032E86] text-white sm:rounded-[2.5rem]">
        <Rings />
        <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:px-10 lg:py-24">
          <div>
            <p className="text-footnote font-bold uppercase tracking-[0.14em] text-[#BFD4FF]">Android app</p>
            <RevealWords
              text={'Take every sign\nwith you.'}
              className="mt-3 text-[clamp(2.5rem,4.5vw+1rem,4.5rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
              lastLineClassName="italic font-medium text-[#BFD4FF]"
            />
            <Reveal delay={0.15}>
              <p className="mt-5 max-w-lg text-[1.125rem] leading-relaxed text-[#DCE7FF]">
                The whole dictionary and speech recognition are built in. It works with no connection, and what you type
                or say stays on your phone.
              </p>
            </Reveal>

            <ol className="mt-8 space-y-3">
              {STEPS.map(([title, body], i) => (
                <motion.li
                  key={title}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-start gap-4 rounded-2xl bg-white/[0.08] p-4 ring-1 ring-white/10 backdrop-blur-sm transition-colors hover:bg-white/[0.14]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-subhead font-bold text-[#0757E8]">
                      {i + 1}
                    </span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      <span className="block text-headline">{title}</span>
                      <span className="mt-0.5 block text-subhead text-[#DCE7FF]">{body}</span>
                    </span>
                </motion.li>
              ))}
            </ol>

            <Reveal delay={0.5}>
              <motion.a
                href={OFFICIAL_APK_DOWNLOAD_URL}
                download="signaction.apk"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group mt-8 inline-flex min-h-[3.5rem] max-w-full items-center gap-2.5 rounded-full bg-white px-5 py-2 sm:px-7 text-headline text-[#0757E8] shadow-[0_18px_40px_-14px_rgba(0,10,40,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0757E8]"
              >
                <motion.span
                  className="flex"
                  animate={reduce ? undefined : { y: [0, 3, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Download size={20} strokeWidth={2.25} aria-hidden="true" />
                </motion.span>
                Download for Android
              </motion.a>
              <p className="mt-4 max-w-lg text-footnote leading-relaxed text-[#BFD4FF]">
                Android 7.0 or newer. If an older version of SignAction is installed, uninstall it first.
              </p>
            </Reveal>
          </div>

          <div className="relative mx-auto flex w-full max-w-[26rem] items-start justify-center gap-4 pb-10 pt-6 lg:pb-0">
            <motion.div style={{ y: yBack }} className="w-1/2">
              <Screenshot
                name="dictionary"
                alt="The dictionary in the Android app."
                sizes="(min-width: 1024px) 13rem, 45vw"
                onBlue
              />
            </motion.div>
            <motion.div style={{ y: yFront, rotate }} className="mt-16 w-1/2">
              <Screenshot
                name="settings"
                alt="Android app settings: translating text and recognising speech both happen on the phone."
                sizes="(min-width: 1024px) 13rem, 45vw"
                onBlue
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Slow, soft rings spreading out, like a ripple. Decoration only. */
function Rings() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[44rem] w-[44rem]">
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="absolute inset-0 rounded-full border border-white/20"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={reduce ? { scale: 0.4 + i * 0.2, opacity: 0.5 } : { scale: [0.3, 1], opacity: [0.7, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 8, repeat: Infinity, delay: i * 2, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
