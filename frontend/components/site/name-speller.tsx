'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Share2 } from 'lucide-react';
import { SignRun } from '../ui/sign-run';
import { localSignUrl } from '../../lib/asset-resolver';
import { spring } from '../../lib/motion';
import { cn } from '../../lib/utils';

const MAX = 16;

/** Letters and digits that have a sign, in order. Spaces and other characters are dropped. */
function lettersOf(name: string): string[] {
  return name
    .toUpperCase()
    .split('')
    .filter((ch) => localSignUrl(ch));
}

/** "What's your name?": spells a name with the A to Z sign videos, and makes a link to share it. */
export function NameSpeller() {
  const [draft, setDraft] = useState('');
  const [name, setName] = useState('');
  const [current, setCurrent] = useState(0);
  const [nonce, setNonce] = useState(0);
  const [shared, setShared] = useState(false);

  // A shared link (/?name=Asha#your-name) opens with that name already spelling.
  useEffect(() => {
    const fromLink = new URLSearchParams(window.location.search).get('name')?.slice(0, MAX) ?? '';
    if (lettersOf(fromLink).length > 0) {
      setDraft(fromLink);
      setName(fromLink);
    }
  }, []);

  const letters = useMemo(() => lettersOf(name), [name]);
  const urls = useMemo(() => letters.map((l) => localSignUrl(l)!), [letters]);
  const onIndex = useCallback((i: number) => setCurrent(i), []);

  const spell = (e: React.FormEvent) => {
    e.preventDefault();
    if (lettersOf(draft).length === 0) return;
    setName(draft.trim());
    setCurrent(0);
    setNonce((n) => n + 1);
    setShared(false);
  };

  const share = async () => {
    const url = `${window.location.origin}/?name=${encodeURIComponent(name)}#your-name`;
    const text = `My name, ${name}, in Indian Sign Language`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'SignAction', text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      window.setTimeout(() => setShared(false), 2500);
    } catch {
      // closed the share sheet
    }
  };

  return (
    <div id="your-name" className="flex scroll-mt-28 flex-col rounded-[1.75rem] bg-surface p-5 shadow-card ring-1 ring-separator/[0.08] sm:p-6">
      <p className="text-footnote font-semibold text-accent">Your name</p>
      <h3 className="mt-1 font-display text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.02em] text-label">
        See your name <span className="font-medium italic text-accent">signed.</span>
      </h3>
      <p className="mt-2 text-subhead text-label-secondary">
        Names are signed letter by letter. Type yours and watch each letter.
      </p>

      <form onSubmit={spell} className="mt-5 flex gap-2">
        <label htmlFor="name-to-sign" className="sr-only">
          Your name
        </label>
        <input
          id="name-to-sign"
          value={draft}
          onChange={(e) => setDraft(e.target.value.slice(0, MAX))}
          placeholder="Your name"
          autoComplete="given-name"
          autoCapitalize="words"
          spellCheck={false}
          className="h-12 min-w-0 flex-1 rounded-2xl bg-canvas px-4 text-body text-label ring-1 ring-separator/20 placeholder:text-label-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        <button
          type="submit"
          disabled={lettersOf(draft).length === 0}
          className="h-12 shrink-0 rounded-2xl bg-accent-fill px-5 text-subhead font-semibold text-accent-on transition-[background-color,opacity] hover:bg-accent-fill-pressed disabled:opacity-40 focus-ring"
        >
          Sign it
        </button>
      </form>

      {urls.length > 0 && (
        <div className="mt-5">
          <SignRun key={nonce} urls={urls} loop onIndexChange={onIndex} className="rounded-2xl" />
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label={`${name}, letter by letter`} role="group">
            {letters.map((l, i) => (
              <span
                key={`${i}-${l}`}
                aria-current={i === current ? 'step' : undefined}
                className={cn(
                  'relative flex h-10 min-w-[2.25rem] items-center justify-center rounded-xl px-2 text-subhead font-semibold',
                  i === current ? 'text-accent-on' : 'bg-fill/[0.1] text-label-secondary'
                )}
              >
                {i === current && (
                  <motion.span layoutId={`name-letter-${nonce}`} transition={spring} className="absolute inset-0 rounded-xl bg-accent-fill" />
                )}
                <span className="relative">{l}</span>
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={share}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full px-1 text-subhead font-semibold text-accent focus-ring"
          >
            {shared ? <Check size={16} strokeWidth={2.25} aria-hidden="true" /> : <Share2 size={16} strokeWidth={2} aria-hidden="true" />}
            {shared ? 'Link copied' : 'Share your name in signs'}
          </button>
        </div>
      )}
    </div>
  );
}
