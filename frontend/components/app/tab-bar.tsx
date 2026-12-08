'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AudioLines, BookOpen, Languages, Settings, type LucideIcon } from 'lucide-react';
import { haptic } from '../../lib/haptics';
import { cn } from '../../lib/utils';

const TABS: { href: string; label: string; icon: LucideIcon; match: (path: string) => boolean }[] = [
  { href: '/', label: 'Translate', icon: Languages, match: (p) => p === '/' || p.startsWith('/translator') },
  { href: '/realtime', label: 'Live', icon: AudioLines, match: (p) => p.startsWith('/realtime') },
  { href: '/dictionary', label: 'Dictionary', icon: BookOpen, match: (p) => p.startsWith('/dictionary') },
  { href: '/settings', label: 'Settings', icon: Settings, match: (p) => p.startsWith('/settings') },
];

const TEXT_FIELD =
  'textarea, input:not([type=button]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=submit])';

/** The on-screen keyboard is up when a text field has focus on a touch device. */
function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    const isField = (el: Element | null) =>
      el instanceof HTMLElement && (el.matches(TEXT_FIELD) || el.isContentEditable);
    const onFocusIn = (e: FocusEvent) => setOpen(isField(e.target as Element));
    const onFocusOut = () => requestAnimationFrame(() => setOpen(isField(document.activeElement)));
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);
  return open;
}

export function TabBar() {
  const pathname = usePathname() ?? '/';
  // Like a native tab bar, step aside while typing instead of riding on top of the keyboard.
  const keyboardOpen = useKeyboardOpen();

  return (
    <nav
      aria-label="Tabs"
      className={cn(
        'glass-chrome fixed inset-x-0 bottom-0 z-40 border-t border-separator/20 bg-canvas/90 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-xl backdrop-saturate-150 transition-transform duration-200 ease-out',
        keyboardOpen && 'pointer-events-none translate-y-full'
      )}
    >
      <ul className="mx-auto flex h-14 max-w-xl">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex min-w-0 flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  if (!active) haptic('select');
                }}
                className={cn(
                  'flex w-full min-w-0 flex-col items-center justify-center gap-0.5 select-none touch-manipulation focus-ring',
                  active ? 'text-accent' : 'text-label-secondary'
                )}
              >
                <Icon size={24} strokeWidth={active ? 2.1 : 1.6} aria-hidden="true" />
                <span className={cn('max-w-full truncate px-0.5 text-[min(0.6875rem,13px)] leading-tight', active ? 'font-semibold' : 'font-medium')}>
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
