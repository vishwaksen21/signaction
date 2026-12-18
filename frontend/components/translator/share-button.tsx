'use client';

import { useEffect, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { haptic } from '../../lib/haptics';

const SITE = 'https://signaction.vercel.app';

/** A link that opens the website's Translate page and plays `text` in signs. */
export function shareLink(text: string): string {
  return `${SITE}/translator?text=${encodeURIComponent(text)}`;
}

/**
 * Shares a sentence as a link: the phone's share sheet (WhatsApp and the rest) where there is
 * one, otherwise the link is copied.
 */
export function ShareButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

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
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return; // closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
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
      {copied ? <Check size={18} strokeWidth={2} aria-hidden="true" /> : <Share2 size={18} strokeWidth={2} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
    </button>
  );
}
