'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Send, Share2 } from 'lucide-react';
import { haptic } from '../../lib/haptics';
import { playWhoosh } from '../../lib/sounds';

const SITE = 'https://signaction.vercel.app';

/** A link that opens the website's Translate page and plays `text` in signs. */
export function shareLink(text: string): string {
  return `${SITE}/translator?text=${encodeURIComponent(text)}`;
}

/**
 * Shares a sentence as a link: the phone's share sheet (WhatsApp and the rest) where there is
 * one, otherwise the link is copied. Once it's on its way, the icon folds into a paper plane and
 * flies off the button.
 */
export function ShareButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const [flying, setFlying] = useState(0);
  const reduce = useReducedMotion();

  const fly = () => {
    if (reduce) return;
    playWhoosh();
    setFlying((n) => n + 1);
  };

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const share = async () => {
    haptic('tap');
    const url = shareLink(text);
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'SignAction', text: `“${text}” in Indian Sign Language:`, url });
        fly();
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return; // closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      fly();
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 text-subhead font-semibold text-label-secondary transition-colors hover:bg-accent/10 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="relative inline-flex h-[18px] w-[18px]" aria-hidden="true">
        {copied ? <Check size={18} strokeWidth={2} /> : <Share2 size={18} strokeWidth={2} />}
        <AnimatePresence>
          {flying > 0 && (
            <motion.span
              key={flying}
              className="pointer-events-none absolute inset-0 text-accent"
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.9 }}
              animate={{ x: [0, -4, 34], y: [0, 3, -26], rotate: [0, -10, 14], opacity: [1, 1, 0], scale: [0.9, 1, 0.8] }}
              transition={{ duration: 0.75, ease: 'easeIn', times: [0, 0.25, 1] }}
              onAnimationComplete={() => setFlying(0)}
            >
              <Send size={18} strokeWidth={2} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
    </button>
  );
}
