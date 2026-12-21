'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Download } from 'lucide-react';
import { Reveal, RevealWords } from './motion';
import { Screenshot } from './screenshot';
import { OFFICIAL_APK_DOWNLOAD_URL, OFFICIAL_APK_SIZE_LABEL } from '../../lib/platform';

const STEPS = [
  ['Download', `Tap the button. The APK is ${OFFICIAL_APK_SIZE_LABEL}.`],
  ['Allow the install', 'Your phone will ask you to allow installs from your browser.'],
  ['Open SignAction', 'It opens on Translate. No account, and no internet needed.'],
] as const;

export function AndroidBand() {
  const reduce = useReducedMotion();
  // The phones rise up from the bottom edge of the card once, when it comes into view.
  const rise = (delay: number) => ({
    initial: reduce ? false : { y: 80, opacity: 0 },
    whileInView: { y: 0, opacity: 1 },
    viewport: { once: true, margin: '0px 0px -15% 0px' },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section id="android" className="px-3 py-3 sm:px-4 sm:py-4">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0A63FF] via-[#0757E8] to-[#032E86] text-white sm:rounded-[2.5rem]">
        <Rings />
        <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-5 pt-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12 lg:px-10 lg:pt-0">
          <div className="lg:py-16">
            <p className="text-footnote font-bold uppercase tracking-[0.14em] text-[#BFD4FF]">Android app</p>
            <RevealWords
              text={'Take every sign\nwith you.'}
              className="mt-3 text-[clamp(2rem,2.4vw+1.1rem,3.25rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1.05] tracking-[-0.02em]"
              lastLineClassName="italic font-medium text-[#BFD4FF]"
            />
            <Reveal delay={0.15}>
              <p className="mt-4 max-w-md text-body leading-relaxed text-[#DCE7FF]">
                The whole dictionary and speech recognition are built in. It works with no connection, and what you type
                or say stays on your phone.
              </p>
            </Reveal>

            <ol className="mt-8 grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-3 sm:gap-6">
              {STEPS.map(([title, body], i) => (
                <motion.li
                  key={title}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                  transition={{ duration: 0.5, delay: 0.15 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-w-0 gap-3 sm:block"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-footnote font-bold text-[#0757E8]">
                    {i + 1}
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere] sm:mt-3 sm:block">
                    <span className="block text-subhead font-semibold">{title}</span>
                    <span className="mt-0.5 block text-footnote leading-snug text-[#DCE7FF]">{body}</span>
                  </span>
                </motion.li>
              ))}
            </ol>

            <Reveal delay={0.4}>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <motion.a
                  href={OFFICIAL_APK_DOWNLOAD_URL}
                  download="signaction.apk"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="group inline-flex min-h-[3.25rem] max-w-full items-center gap-2.5 rounded-full bg-white px-6 py-2 text-headline text-[#0757E8] shadow-[0_18px_40px_-14px_rgba(0,10,40,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0757E8]"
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
                <p className="max-w-[17rem] text-footnote leading-snug text-[#BFD4FF]">
                  Android 7.0 or newer. If an older version is installed, uninstall it first.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Two phones standing side by side, cut off by the bottom edge of the card. */}
          <div className="relative mx-auto h-[19rem] w-full max-w-[22rem] self-end sm:h-[22rem] lg:mt-16 lg:h-[26rem] lg:max-w-none">
            <motion.div {...rise(0.15)} className="absolute right-0 top-10 w-[46%]">
              <Screenshot
                name="settings"
                alt="Android app settings: translating text and recognising speech both happen on the phone."
                sizes="(min-width: 1024px) 11.5rem, 45vw"
                onBlue
              />
            </motion.div>
            <motion.div {...rise(0)} className="absolute left-0 top-0 w-[50%]">
              <Screenshot
                name="translate"
                alt="Translate in the Android app, playing a sentence in signs."
                sizes="(min-width: 1024px) 13rem, 50vw"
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
