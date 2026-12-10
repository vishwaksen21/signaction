'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download } from 'lucide-react';
import { useBackToClose } from '../../lib/native';

/**
 * "New version available" prompt for the Android app.
 *
 * The app's own version is baked in at build time (public/app-version.json, see next.config.mjs).
 * When online, it reads the same file from the live website; if that number is higher, it offers
 * the new APK. "Later" hides it until an even newer version comes out. Offline or on any error it
 * stays silent.
 */
const SITE = 'https://signaction.vercel.app';
const INSTALLED = Number(process.env.NEXT_PUBLIC_APP_VERSION || 0);
const DISMISSED_KEY = 'sa-update-dismissed';

type Latest = { version: number; versionName?: string };

export function UpdatePrompt() {
  const [latest, setLatest] = useState<Latest | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!INSTALLED || !navigator.onLine) return;
    const controller = new AbortController();
    // Let the opening splash finish before asking anything.
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${SITE}/app-version.json`, { cache: 'no-store', signal: controller.signal });
        if (!res.ok) return;
        const data = (await res.json()) as Latest;
        const dismissed = Number(localStorage.getItem(DISMISSED_KEY) || 0);
        if (Number(data.version) > INSTALLED && Number(data.version) > dismissed) setLatest(data);
      } catch {
        // Offline, blocked or bad JSON: no prompt.
      }
    }, 2600);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const later = () => {
    if (latest) {
      try {
        localStorage.setItem(DISMISSED_KEY, String(latest.version));
      } catch {}
    }
    setLatest(null);
  };
  useBackToClose(Boolean(latest), later);

  return (
    <AnimatePresence>
      {latest && (
        <motion.div
          key="update"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-3 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={later}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="update-title"
            className="max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top,0px))] w-full max-w-sm overflow-y-auto overscroll-contain rounded-[1.75rem] bg-surface p-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] text-center shadow-sheet ring-1 ring-separator/10 sm:pb-6"
            initial={reduce ? { opacity: 0 } : { y: 60, scale: 0.96, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { y: 0, scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.span
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-white shadow-card ring-1 ring-separator/10"
              initial={reduce ? false : { scale: 0.5, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
            >
              <Image src="/logo.png" alt="" width={44} height={44} className="h-[70%] w-[70%]" />
            </motion.span>
            <h2 id="update-title" className="mt-4 text-title-3 font-semibold text-label">
              New version available
            </h2>
            <p className="mt-1.5 text-subhead text-label-secondary [overflow-wrap:anywhere]">
              {latest.versionName ? `SignAction ${latest.versionName} is ready. ` : 'A newer SignAction is ready. '}
              Download it and install it over this one.
            </p>
            <a
              href={`${SITE}/signaction.apk`}
              onClick={() => setLatest(null)}
              className="mt-5 flex min-h-[52px] w-full flex-wrap items-center justify-center gap-x-2 rounded-2xl py-2 bg-gradient-to-b from-[#2B74FF] to-[#0757E8] px-4 text-headline font-semibold text-white shadow-glow active:scale-[0.98]"
            >
              <Download size={18} strokeWidth={2.25} aria-hidden="true" />
              Update now
            </a>
            <button
              type="button"
              onClick={later}
              className="mt-2 min-h-[48px] w-full rounded-2xl text-headline font-medium text-label-secondary active:bg-fill/[0.10]"
            >
              Later
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
