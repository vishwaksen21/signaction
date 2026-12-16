import Link from 'next/link';
import Image from 'next/image';
import { OFFICIAL_APK_DOWNLOAD_URL, OFFICIAL_APK_SIZE_LABEL } from '../lib/platform';
import { Reveal } from './site/motion';

const COLUMNS: { title: string; links: { href: string; label: string; download?: boolean; external?: boolean }[] }[] = [
  {
    title: 'Use',
    links: [
      { href: '/translator', label: 'Translate' },
      { href: '/realtime', label: 'Live' },
      { href: '/dictionary', label: 'Dictionary' },
    ],
  },
  {
    title: 'More',
    links: [
      { href: '/about', label: 'About' },
      { href: '/offline-setup', label: 'Use offline in your browser' },
      { href: OFFICIAL_APK_DOWNLOAD_URL, label: `Android app (${OFFICIAL_APK_SIZE_LABEL})`, download: true },
      { href: '/api-status', label: 'Service status' },
      { href: '/privacy', label: 'Privacy' },
      { href: 'https://github.com/vishwaksen21/signaction', label: 'Source code', external: true },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-separator/15 bg-canvas">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-6 lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 rounded-lg focus-ring">
            <Image src="/logo.png" alt="" width={28} height={28} className="h-7 w-7" />
            <span className="text-headline text-label">SignAction</span>
          </Link>
          <p className="mt-3 max-w-xs text-footnote text-label-secondary">
            English text and speech, played as Indian Sign Language videos.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-footnote font-semibold text-label">{column.title}</h2>
            <ul className="mt-3 space-y-1">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.download || link.external ? (
                    <a
                      href={link.href}
                      {...(link.download ? { download: 'signaction.apk' } : { target: '_blank', rel: 'noopener noreferrer' })}
                      className="inline-flex min-h-[36px] items-center text-footnote text-label-secondary transition-colors hover:text-accent"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[36px] items-center text-footnote text-label-secondary transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="overflow-hidden" aria-hidden="true">
        <Reveal y={80} margin="0px">
          <p className="select-none bg-gradient-to-b from-accent to-accent/15 bg-clip-text pb-2 text-center text-[min(16.5vw,15rem)] font-bold leading-[0.8] tracking-[-0.06em] text-transparent">
            SignAction
          </p>
        </Reveal>
      </div>
    </footer>
  );
}
