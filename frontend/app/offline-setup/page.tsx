'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Loader2, Check, Mic, Hand, ArrowRight, RefreshCw, Smartphone, type LucideIcon } from 'lucide-react';
import { PageHero } from '../../components/site/page-hero';
import { Reveal, RevealWords } from '../../components/site/motion';
import { cn } from '../../lib/utils';
import Link from 'next/link';
import {
  OFFICIAL_APK_DOWNLOAD_URL,
  OFFICIAL_APK_SIZE_LABEL,
  isNativeApk,
} from '@/lib/platform';
import {
  setupOffline,
  isFullyOfflineReady,
  type OfflineSetupProgress,
  type DownloadPhase,
} from '../../lib/offline-setup';

type SetupState = 'idle' | 'downloading' | 'complete' | 'error';

const PHASE_LABELS: Record<DownloadPhase, string> = {
  model: 'Speech model',
  assets: 'Sign videos',
  appshell: 'Offline app files',
  done: 'Done',
};

const ease = [0.22, 1, 0.36, 1] as const;

export default function OfflineSetupPage() {
  const [state, setState] = useState<SetupState>('idle');
  const [progress, setProgress] = useState<OfflineSetupProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [alreadyReady, setAlreadyReady] = useState(false);
  const [isNative, setIsNative] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const mountedRef = useRef(true);

  // Check if already set up (with cleanup)
  useEffect(() => {
    mountedRef.current = true;
    const native = isNativeApk();
    const locallyDone =
      typeof localStorage !== 'undefined' &&
      localStorage.getItem('signaction_offline_installed') === 'true';

    if (native || locallyDone) {
      setIsNative(native);
      setAlreadyReady(true);
      setIsChecking(false);
    }

    isFullyOfflineReady().then(({ ready, isNative: detectedNative }) => {
      if (mountedRef.current) {
        const isApk = detectedNative || native;
        setIsNative(isApk);
        if (ready || isApk || locallyDone) {
          setAlreadyReady(true);
        }
        setIsChecking(false);
      }
    });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleDownload = useCallback(async () => {
    setState('downloading');
    setError(null);

    try {
      const result = await setupOffline((p) => {
        if (mountedRef.current) setProgress(p);
      });

      if (mountedRef.current) {
        if (result.success) {
          setState('complete');
        } else {
          setState('error');
          setError(result.error || 'Download failed');
        }
      }
    } catch (err) {
      if (mountedRef.current) {
        setState('error');
        setError(err instanceof Error ? err.message : 'Unexpected error');
      }
    }
  }, []);

  const parts: { icon: LucideIcon; title: string; size: string; body: string }[] = [
    {
      icon: Mic,
      title: 'Speech model',
      size: isNative ? 'In the app' : 'About 70 MB',
      body: 'Turns what you say into text, inside your browser instead of on the server.',
    },
    {
      icon: Hand,
      title: 'Sign videos',
      size: isNative ? 'In the app' : 'About 10 MB',
      body: 'All 347 signs, including A to Z and 0 to 9 for spelling.',
    },
    {
      icon: RefreshCw,
      title: 'App files',
      size: isNative ? 'In the app' : 'Small',
      body: 'The pages themselves and the word lists, so SignAction opens with no connection.',
    },
  ];

  const percent = progress?.overallPercent ?? 0;

  return (
    <div className="bg-canvas text-label">
      <PageHero eyebrow="Offline" title={'Use SignAction\nwithout internet.'}>
        {isNative
          ? 'You’re using the Android app. Everything it needs is already inside it, so it works with no connection from the start.'
          : 'Download the speech model and sign videos to this browser once. After that, text and speech are translated here in the browser when you’re offline.'}
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          {/* What gets saved */}
          <div>
            <RevealWords
              text="What gets saved"
              className="text-[clamp(2.25rem,3.5vw+1.25rem,3.5rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
            />
            <ul className="mt-8 space-y-3">
              {parts.map((part, i) => (
                <motion.li
                  key={part.title}
                  initial={{ opacity: 0, x: -28 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease }}
                  className="group flex items-start gap-4 rounded-[1.5rem] bg-surface p-5 ring-1 ring-separator/10 transition-shadow hover:shadow-[0_20px_40px_-26px_rgba(7,87,232,0.6)]"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tint text-accent transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <part.icon size={22} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="text-headline text-label">{part.title}</span>
                      <span className="text-footnote font-semibold text-accent">{part.size}</span>
                    </span>
                    <span className="mt-1 block text-subhead text-label-secondary">{part.body}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Download, progress and result */}
          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-[2rem] bg-surface p-6 ring-1 ring-separator/10 shadow-[0_30px_60px_-36px_rgba(7,40,110,0.5)] sm:p-9">
              <AnimatePresence mode="wait">
                {isChecking ? (
                  <Panel key="checking">
                    <div className="flex flex-col items-center gap-3 py-10 text-label-secondary">
                      <Loader2 size={28} className="animate-spin text-accent" aria-hidden="true" />
                      <span className="text-subhead">Checking this browser…</span>
                    </div>
                  </Panel>
                ) : ((alreadyReady || isNative) && state === 'idle') || isNative ? (
                  <Panel key="ready">
                    <Done
                      title={isNative ? 'Ready offline' : 'This browser is ready offline'}
                      body={
                        isNative
                          ? 'The speech model and all 347 sign videos are inside the app. There’s nothing to download.'
                          : 'The speech model and sign videos are saved here. You can use SignAction without Wi-Fi or mobile data.'
                      }
                    />
                  </Panel>
                ) : state === 'idle' || state === 'error' ? (
                  <Panel key="idle">
                    <p className="text-footnote font-semibold text-label-secondary">About 80 MB, once</p>
                    <h2 className="mt-1 text-title-1 font-display font-semibold tracking-[-0.02em] text-label">Save SignAction to this browser</h2>
                    <p className="mt-2 text-body text-label-secondary">
                      Best done on Wi-Fi. It stays saved until you clear this site’s data.
                    </p>
                    <motion.button
                      type="button"
                      onClick={handleDownload}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      className="mt-7 inline-flex min-h-[3.5rem] w-full items-center justify-center gap-2.5 rounded-full bg-accent-fill px-6 py-2 text-headline text-accent-on shadow-[0_18px_36px_-16px_rgba(7,87,232,0.9)] transition-colors hover:bg-accent-fill-pressed focus-ring"
                    >
                      <Download size={20} className="shrink-0" aria-hidden="true" />
                      {state === 'error' ? 'Try again' : 'Download for offline use'}
                    </motion.button>
                    {error && (
                      <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 text-subhead text-red-700 dark:bg-red-950/30 dark:text-red-300">
                        {error}
                      </p>
                    )}
                    <div className="mt-7 border-t border-separator/15 pt-6">
                      <p className="text-subhead text-label-secondary">On Android, the app is simpler: everything is already inside it.</p>
                      <a
                        href={OFFICIAL_APK_DOWNLOAD_URL}
                        download="signaction.apk"
                        className="group mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg text-headline text-accent focus-ring"
                      >
                        <Smartphone size={18} className="shrink-0" aria-hidden="true" />
                        Download the Android app ({OFFICIAL_APK_SIZE_LABEL})
                      </a>
                    </div>
                  </Panel>
                ) : state === 'downloading' ? (
                  <Panel key="downloading">
                    <h2 className="text-title-2 font-display font-semibold tracking-[-0.02em] text-label">Saving to this browser…</h2>
                    <div className="mt-6 flex items-end justify-between">
                      <span className="text-[3.5rem] font-bold leading-none tracking-[-0.04em] text-accent" aria-live="polite">
                        {percent}%
                      </span>
                    </div>
                    <div
                      className="mt-3 h-3 w-full overflow-hidden rounded-full bg-tint"
                      role="progressbar"
                      aria-valuenow={percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Download progress"
                    >
                      <motion.div
                        className="relative h-full overflow-hidden rounded-full bg-accent-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.3 }}
                      >
                        <motion.span
                          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          animate={{ x: ['-100%', '300%'] }}
                          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                          aria-hidden="true"
                        />
                      </motion.div>
                    </div>
                    <ol className="mt-6 space-y-2">
                      {(['model', 'assets', 'appshell'] as DownloadPhase[]).map((phase, i) => {
                        const isCurrentPhase = progress?.phase === phase;
                        const isPhaseDone =
                          (phase === 'model' && percent >= 30) ||
                          (phase === 'assets' && percent >= 80) ||
                          (phase === 'appshell' && percent >= 95);
                        return (
                          <li
                            key={phase}
                            className={cn(
                              'flex items-center gap-3 rounded-2xl p-3 transition-colors',
                              isCurrentPhase ? 'bg-tint' : !isPhaseDone && 'opacity-50'
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-footnote font-bold',
                                isPhaseDone || isCurrentPhase ? 'bg-accent-fill text-accent-on' : 'bg-tint text-label-secondary'
                              )}
                            >
                              {isPhaseDone ? (
                                <Check size={16} aria-hidden="true" />
                              ) : isCurrentPhase ? (
                                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                              ) : (
                                i + 1
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-headline text-label">{PHASE_LABELS[phase]}</span>
                              {isCurrentPhase && progress && (
                                <span className="block text-footnote text-label-secondary">{progress.message}</span>
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </Panel>
                ) : state === 'complete' ? (
                  <Panel key="complete">
                    <Done
                      title="Saved. You’re ready offline."
                      body="The speech model and sign videos are saved in this browser. You can use SignAction anywhere, even with no connection."
                      celebrate
                    />
                  </Panel>
                ) : null}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealWords
            text="How it works"
            className="text-[clamp(2.25rem,3.5vw+1.25rem,3.5rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em]"
          />
          <ol className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))]">
            {[
              ['Download once', 'Press the button while you’re online. Wi-Fi is best, since it’s about 80 MB.'],
              ['Saved in this browser', 'Everything is kept in this browser on this device. Other browsers and devices need their own download.'],
              ['Use it offline', 'With no connection, text and speech are translated in your browser and the signs play from what you saved.'],
            ].map(([title, body], i) => (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.12, ease }}
                className="rounded-[1.75rem] bg-tint p-7"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-fill text-headline text-accent-on">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-title-3 text-label">{title}</h3>
                <p className="mt-2 text-body text-label-secondary">{body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease }}
    >
      {children}
    </motion.div>
  );
}

function Done({ title, body, celebrate }: { title: string; body: string; celebrate?: boolean }) {
  return (
    <div className="text-center">
      <span className="relative mx-auto flex h-20 w-20 items-center justify-center">
        {celebrate &&
          [0, 1].map((i) => (
            <motion.span
              key={i}
              className="absolute inset-0 rounded-full border-2 border-accent"
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1.4, delay: i * 0.4, repeat: 1, ease: 'easeOut' }}
              aria-hidden="true"
            />
          ))}
        <motion.span
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-accent-fill text-accent-on shadow-[0_18px_36px_-14px_rgba(7,87,232,0.9)]"
        >
          <Check size={36} strokeWidth={2.5} aria-hidden="true" />
        </motion.span>
      </span>
      <h2 className="mt-6 text-title-1 font-display font-semibold tracking-[-0.02em] text-label">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-body text-label-secondary">{body}</p>
      <Link
        href="/translator"
        className="group mt-7 inline-flex min-h-[3.25rem] items-center gap-2 rounded-full bg-accent-fill px-6 py-2 text-headline text-accent-on transition-colors hover:bg-accent-fill-pressed focus-ring"
      >
        Open the translator
        <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </div>
  );
}
