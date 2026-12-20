'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BulbToggle } from '@/components/ui/bulb-toggle';
import { NetStatus } from '@/components/ui/net-status';
import { OFFICIAL_APK_DOWNLOAD_URL } from '../lib/platform';
import { cn } from '../lib/utils';

const links = [
  { href: '/translator', label: 'Translate' },
  { href: '/realtime', label: 'Live' },
  { href: '/dictionary', label: 'Dictionary' },
  { href: '/about', label: 'About' },
];

/** The website's header. On phones the links fold into a menu; the app has its own tab bar. */
export function Navbar() {
  const pathname = usePathname() ?? '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduce = useReducedMotion();
  const logo = useAnimationControls();

  // The logo waves hello: once on someone's first visit, and whenever the pointer comes to it.
  const wave = () => {
    if (reduce) return;
    void logo.start({ rotate: [0, 20, -10, 18, -6, 10, 0], transition: { duration: 1.2, ease: 'easeInOut' } });
  };
  useEffect(() => {
    try {
      if (localStorage.getItem('signaction-waved')) return;
      localStorage.setItem('signaction-waved', '1');
    } catch {
      return;
    }
    const t = window.setTimeout(wave, 900);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on the first visit
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the menu after navigating.
  useEffect(() => setMenuOpen(false), [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="pointer-events-none sticky top-0 z-50 w-full px-3 pt-[env(safe-area-inset-top,0px)] sm:px-4">
      <div className="mx-auto flex max-w-6xl items-start gap-1.5">
        <div
          className={cn(
            'pointer-events-auto mt-3 min-w-0 flex-1 rounded-[1.75rem] ring-1 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow] duration-300 glass-chrome',
            menuOpen
              ? 'bg-canvas/95 shadow-[0_12px_32px_-12px_rgba(0,20,60,0.28)] ring-separator/20 dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.7)]'
              : scrolled
              ? 'bg-canvas/80 shadow-[0_12px_32px_-12px_rgba(0,20,60,0.28)] ring-separator/20 dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.7)]'
              : 'bg-canvas/60 shadow-[0_6px_20px_-14px_rgba(0,20,60,0.2)] ring-separator/10'
          )}
        >
          <div className="flex h-14 items-center gap-6 pl-3 pr-2 sm:pl-4">
            <Link href="/" onMouseEnter={wave} className="flex min-w-0 items-center gap-2 rounded-full focus-ring">
              <motion.span animate={logo} style={{ originX: 0.7, originY: 0.85 }} className="shrink-0">
                <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8" priority />
              </motion.span>
              <span className="truncate text-[1.0625rem] font-semibold tracking-[-0.01em] text-label">SignAction</span>
            </Link>

            <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-subhead transition-colors focus-ring',
                    isActive(link.href)
                      ? 'bg-label/[0.07] font-semibold text-label'
                      : 'text-label-secondary hover:bg-label/[0.05] hover:text-label'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-1">
              <NetStatus />
              <a
                href={OFFICIAL_APK_DOWNLOAD_URL}
                download="signaction.apk"
                className="hidden h-10 items-center rounded-full bg-accent-fill px-4 text-footnote font-semibold text-accent-on shadow-[0_6px_16px_-8px_rgba(10,99,255,0.8)] transition-colors hover:bg-accent-fill-pressed focus-ring sm:inline-flex"
              >
                Get the Android app
              </a>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-label focus-ring md:hidden"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="site-menu"
              >
                {menuOpen ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <nav id="site-menu" aria-label="Main" className="border-t border-separator/15 px-5 pb-5 pt-1 md:hidden">
              <ul>
                {[{ href: '/', label: 'Home' }, ...links].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={pathname === link.href || (link.href !== '/' && isActive(link.href)) ? 'page' : undefined}
                      className="flex min-h-[48px] items-center border-b border-separator/10 text-body text-label aria-[current=page]:font-semibold aria-[current=page]:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <a
                href={OFFICIAL_APK_DOWNLOAD_URL}
                download="signaction.apk"
                className="mt-4 flex h-12 items-center justify-center rounded-full bg-accent-fill text-headline text-accent-on"
              >
                Get the Android app
              </a>
            </nav>
          )}
        </div>

        {/* The bulb hangs from the top of the screen, beside the floating bar. */}
        <BulbToggle className="pointer-events-auto shrink-0" />
      </div>
    </header>
  );
}
