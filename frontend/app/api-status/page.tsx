'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Loader2, Smartphone, X } from 'lucide-react';
import { PageHero } from '../../components/site/page-hero';
import Link from 'next/link';
import { apiHealth } from '../../lib/api';
import { isNativeApk } from '../../lib/platform';

export default function ApiStatusPage() {
  const [status, setStatus] = useState<'loading' | 'ok' | 'standalone' | 'error'>('loading');
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isNative, setIsNative] = useState(false);

  useEffect(() => {
    let mounted = true;
    const native = isNativeApk();
    setIsNative(native);
    (async () => {
      const t0 = performance.now();
      try {
        const res = await apiHealth();
        const t1 = performance.now();
        if (!mounted) return;
        setLatencyMs(Math.round(t1 - t0));
        if (native || res.status === 'offline' || res.mode === 'offline-standalone') {
          setStatus('standalone');
        } else {
          setStatus('ok');
        }
      } catch (e) {
        if (!mounted) return;
        setStatus('error');
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="bg-canvas text-label">
      <PageHero size="compact" eyebrow="Status" title="Service status">
        Whether this website can reach the SignAction server right now.
      </PageHero>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-surface p-7 ring-1 ring-separator/10 shadow-[0_30px_60px_-36px_rgba(7,40,110,0.5)] sm:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={status}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {status === 'loading' && (
                <div className="flex flex-col items-center gap-3 py-10 text-label-secondary">
                  <Loader2 size={30} className="animate-spin text-accent" aria-hidden="true" />
                  <p className="text-subhead">Checking the SignAction server…</p>
                </div>
              )}

              {status === 'ok' && (
                <Result
                  tone="good"
                  title="The server is working"
                  body="Translate and Live on this website will send what you type or say to it, as usual."
                  detail={latencyMs !== null ? `It replied in ${latencyMs} ms.` : undefined}
                />
              )}

              {status === 'standalone' && (
                <Result
                  tone="good"
                  icon={isNative ? 'phone' : 'check'}
                  title={isNative ? 'The app doesn’t use a server' : 'Working without the server'}
                  body={
                    isNative
                      ? 'In the Android app, text and speech are translated on your phone.'
                      : 'The server isn’t being used right now, so text is translated in your browser instead.'
                  }
                />
              )}

              {status === 'error' && (
                <Result
                  tone="bad"
                  title="Can’t reach the server"
                  body="Text is still translated, in your browser instead. Recordings are too, once you’ve set up offline use."
                  detail={error ?? undefined}
                  mono
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link href="/translator" className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-headline text-accent focus-ring">
            Open the translator
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          {!isNative && (
            <Link href="/offline-setup" className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-headline text-accent focus-ring">
              Set up offline use
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

function Result({
  tone,
  icon = tone === 'good' ? 'check' : 'x',
  title,
  body,
  detail,
  mono,
}: {
  tone: 'good' | 'bad';
  icon?: 'check' | 'x' | 'phone';
  title: string;
  body: string;
  detail?: string;
  mono?: boolean;
}) {
  const Icon = icon === 'phone' ? Smartphone : icon === 'check' ? Check : X;
  const good = tone === 'good';
  return (
    <div className="flex flex-col items-center text-center">
      <span className="relative flex h-20 w-20 items-center justify-center">
        {good &&
          [0, 1].map((i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-2 border-accent"
              animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
              transition={{ duration: 2.2, delay: i * 1.1, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
        <motion.span
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          className={
            good
              ? 'flex h-20 w-20 items-center justify-center rounded-full bg-accent-fill text-accent-on shadow-[0_18px_36px_-14px_rgba(7,87,232,0.9)]'
              : 'flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300'
          }
        >
          <Icon size={34} strokeWidth={2.25} aria-hidden="true" />
        </motion.span>
      </span>
      <h2 className="mt-6 text-title-1 font-display font-semibold tracking-[-0.02em] text-label">{title}</h2>
      <p className="mt-2 max-w-md text-body text-label-secondary">{body}</p>
      {detail && (
        <p
          className={
            mono
              ? 'mt-5 max-w-full break-words rounded-2xl bg-red-50 px-4 py-3 font-mono text-footnote text-red-700 dark:bg-red-950/30 dark:text-red-300'
              : 'mt-5 rounded-full bg-tint px-4 py-2 text-subhead font-semibold text-accent'
          }
        >
          {detail}
        </p>
      )}
    </div>
  );
}
