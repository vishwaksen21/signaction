'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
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
        'pointer-events-none fixed inset-x-0 bottom-0 z-40 px-2 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] min-[360px]:px-3 transition-transform duration-300 ease-out',
        keyboardOpen && 'translate-y-[150%]'
      )}
    >
      <motion.ul
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.15 }}
        className={cn(
          'glass-chrome mx-auto flex h-[64px] max-w-md items-center gap-0 rounded-[28px] bg-surface/80 px-[4px] min-[360px]:gap-1 min-[360px]:px-[6px] ring-1 ring-separator/10 backdrop-blur-xl backdrop-saturate-150',
          'shadow-[0_18px_40px_-14px_rgba(10,22,46,0.35)] dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.85)]',
          keyboardOpen ? 'pointer-events-none' : 'pointer-events-auto'
        )}
      >
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex h-full min-w-0 flex-1 items-center">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  if (!active) haptic('select');
                }}
                className={cn(
                  'relative flex h-[52px] w-full min-w-0 flex-col items-center justify-center gap-[2px] rounded-[22px] select-none touch-manipulation transition-colors duration-200 focus-ring',
                  active ? 'text-accent' : 'text-label-secondary active:text-label'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-[22px] bg-accent/[0.12] dark:bg-accent/[0.16]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <motion.span
                  className="relative"
                  animate={active ? { y: [0, -3, 0], scale: [1, 1.12, 1] } : { y: 0, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  whileTap={{ scale: 0.85 }}
                >
                  <Icon size={23} strokeWidth={active ? 2.2 : 1.7} aria-hidden="true" />
                </motion.span>
                <span
                  className={cn(
                    'relative max-w-full truncate px-0.5 text-[min(0.6875rem,12px)] leading-tight min-[360px]:text-[min(0.6875rem,13px)]',
                    active ? 'font-semibold' : 'font-medium'
                  )}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </motion.ul>
    </nav>
  );
}
