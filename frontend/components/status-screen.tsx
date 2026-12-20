'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { IS_APP_BUILD } from '../lib/app-build';
import { localSignUrl } from '../lib/asset-resolver';
import { SignRun } from './ui/sign-run';
import { cn } from '../lib/utils';

/** A whole-screen message (something went wrong, page not found) with a way back. */
export function StatusScreen({
  title,
  message,
  onRetry,
  signs,
}: {
  title: string;
  message: ReactNode;
  /** Shows "Try again" as the main button. */
  onRetry?: () => void;
  /** Signed in a loop above the title instead of the logo, such as ['4', '0', '4']. */
  signs?: string[];
}) {
  const [current, setCurrent] = useState(0);
  const urls = (signs ?? []).map((t) => localSignUrl(t)).filter((u): u is string => Boolean(u));
  const home = IS_APP_BUILD ? 'Go to Translate' : 'Go to the home page';
  const primary =
    'flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-b from-[#2B74FF] to-[#0757E8] px-5 text-headline font-semibold text-white shadow-glow active:scale-[0.98] focus-ring';
  const secondary =
    'flex min-h-[48px] w-full items-center justify-center rounded-2xl px-5 text-headline font-medium text-accent active:bg-fill/[0.10] focus-ring';

  return (
    <div
      className={cn(
        'flex flex-1 flex-col items-center justify-center bg-canvas px-6 text-center text-label',
        IS_APP_BUILD
          ? 'min-h-[100dvh] pb-[calc(env(safe-area-inset-bottom,0px)+104px)] pt-[env(safe-area-inset-top,0px)]'
          : 'min-h-[60dvh] py-20'
      )}
    >
      {signs && urls.length > 0 ? (
        <figure className="w-full max-w-xs">
          <SignRun urls={urls} loop onIndexChange={setCurrent} className="rounded-2xl shadow-card" />
          <figcaption className="mt-3 flex justify-center gap-1.5" aria-label={`${signs.join(' ')}, in signs`}>
            {signs.map((t, i) => (
              <span
                key={i}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xl text-subhead font-semibold transition-colors',
                  i === current ? 'bg-accent-fill text-accent-on' : 'bg-fill/[0.1] text-label-secondary'
                )}
              >
                {t}
              </span>
            ))}
          </figcaption>
        </figure>
      ) : (
        <span className="flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-white shadow-card ring-1 ring-separator/10">
          <Image src="/logo.png" alt="" width={44} height={44} className="h-[70%] w-[70%]" />
        </span>
      )}
      <h1 className="mt-5 text-title-1 font-display font-semibold tracking-[-0.02em] text-label">{title}</h1>
      <p className="mt-2 max-w-sm text-subhead text-label-secondary [overflow-wrap:anywhere]">{message}</p>
      <div className="mt-7 flex w-full max-w-xs flex-col gap-2">
        {onRetry ? (
          <>
            <button type="button" onClick={onRetry} className={primary}>
              Try again
            </button>
            <Link href="/" className={secondary}>
              {home}
            </Link>
          </>
        ) : (
          <Link href="/" className={primary}>
            {home}
          </Link>
        )}
      </div>
    </div>
  );
}
