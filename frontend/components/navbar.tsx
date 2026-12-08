'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '@/lib/theme-context';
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
  const { toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color] duration-200',
        scrolled || menuOpen
          ? 'glass-chrome border-separator/15 bg-canvas/90 backdrop-blur-xl backdrop-saturate-150'
          : 'border-transparent bg-canvas'
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2 rounded-lg focus-ring">
          <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 shrink-0" priority />
          <span className="truncate text-[1.0625rem] font-semibold tracking-[-0.01em] text-label">SignAction</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={cn(
                'rounded-lg px-3 py-2 text-subhead transition-colors focus-ring',
                isActive(link.href) ? 'font-semibold text-label' : 'text-label-secondary hover:text-label'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <a
            href={OFFICIAL_APK_DOWNLOAD_URL}
            download="signaction.apk"
            className="mr-1 hidden h-9 items-center rounded-full bg-accent-fill px-4 text-footnote font-semibold text-accent-on transition-colors hover:bg-accent-fill-pressed focus-ring sm:inline-flex"
          >
            Get the Android app
          </a>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-full text-label-secondary transition-colors hover:text-label focus-ring"
            aria-label="Switch between light and dark"
          >
            <Sun size={19} strokeWidth={1.75} className="hidden dark:block" />
            <Moon size={19} strokeWidth={1.75} className="block dark:hidden" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-label focus-ring md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            {menuOpen ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="site-menu" aria-label="Main" className="border-t border-separator/15 px-4 pb-5 pt-2 md:hidden">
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
    </header>
  );
}
