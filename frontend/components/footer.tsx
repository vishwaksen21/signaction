import Link from 'next/link';
import Image from 'next/image';
import { ArrowUp, ArrowUpRight, Download } from 'lucide-react';
import { OFFICIAL_APK_DOWNLOAD_URL, OFFICIAL_APK_SIZE_LABEL } from '../lib/platform';
import { RiseIn } from './site/motion';

const COLUMNS: { title: string; links: { href: string; label: string; external?: boolean }[] }[] = [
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
      { href: '/offline-setup', label: 'Use offline' },
      { href: '/api-status', label: 'Service status' },
      { href: '/privacy', label: 'Privacy' },
      { href: 'https://github.com/vishwaksen21/signaction', label: 'Source code', external: true },
    ],
  },
];

const FACTS = ['347 signs', 'A–Z spelling', 'Works offline'];

const linkClass =
  'group inline-flex min-h-[40px] items-center gap-1 rounded-md text-subhead text-white/65 transition-colors hover:text-white focus-ring';
const arrowClass =
  '-translate-x-1 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100';

/** The website's footer: a deep-blue card with the links, the Android download and the big word. */
export function Footer() {
  return (
    <footer className="bg-canvas px-3 pb-3 pt-10 sm:px-4 sm:pb-4">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#0A2156] via-[#071839] to-[#040D22] text-white ring-1 ring-white/10">
        {/* glows and a faint grid, decoration only */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-48 -top-48 h-[34rem] w-[34rem] bg-[radial-gradient(closest-side,rgba(10,99,255,0.5),transparent)]" />
          <div className="absolute -right-40 top-1/3 h-[30rem] w-[30rem] bg-[radial-gradient(closest-side,rgba(18,207,243,0.14),transparent)]" />
          <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_60%_at_30%_0%,black,transparent)]" />
        </div>

        <div className="mx-auto max-w-6xl px-6 pt-14 sm:px-10 lg:px-12 lg:pt-16">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.45fr_0.7fr_0.9fr_1.35fr] lg:gap-x-10">
            <div className="col-span-2 lg:col-span-1">
              <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg focus-ring">
                <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8" />
                <span className="text-headline text-white">SignAction</span>
              </Link>
              <p className="mt-6 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.02em]">
                English,
                <br />
                <span className="font-medium italic text-[#A9C8FF]">shown in signs.</span>
              </p>
              <p className="mt-3 max-w-xs text-footnote text-white/60">
                Type or say a sentence and watch it played as Indian Sign Language videos.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="At a glance">
                {FACTS.map((fact) => (
                  <li
                    key={fact}
                    className="rounded-full bg-white/[0.07] px-3 py-1 text-[0.75rem] font-medium text-white/80 ring-1 ring-white/10"
                  >
                    {fact}
                  </li>
                ))}
              </ul>
            </div>

            {COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/45">{column.title}</h2>
                <ul className="mt-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      {link.external ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          {link.label}
                          <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" className={arrowClass} />
                        </a>
                      ) : (
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                          <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" className={arrowClass} />
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="col-span-2 self-start rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 lg:col-span-1">
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/45">Android app</p>
              <p className="mt-2 font-display text-[1.5rem] font-semibold leading-[1.1] tracking-[-0.02em]">
                Take every sign <span className="font-medium italic text-[#A9C8FF]">with you.</span>
              </p>
              <p className="mt-2 text-footnote text-white/60">All 347 signs and speech work with no connection.</p>
              <a
                href={OFFICIAL_APK_DOWNLOAD_URL}
                download="signaction.apk"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-footnote font-semibold text-[#0757E8] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6)] transition-transform hover:-translate-y-0.5 focus-ring"
              >
                <Download size={16} strokeWidth={2.25} aria-hidden="true" />
                Download ({OFFICIAL_APK_SIZE_LABEL})
              </a>
            </div>
          </div>

          <div className="mt-14 flex flex-col-reverse items-start gap-4 border-t border-white/10 py-6 text-footnote text-white/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} SignAction · Indian Sign Language, one sign at a time.</p>
            <a
              href="#"
              className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-white/70 ring-1 ring-white/15 transition-colors hover:bg-white/10 hover:text-white focus-ring"
            >
              Back to top
              <ArrowUp size={14} strokeWidth={2} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        <RiseIn className="overflow-hidden" y={80}>
          <p
            aria-hidden="true"
            className="-mb-[0.12em] select-none bg-gradient-to-b from-white via-[#86B2FF]/80 to-[#1E6BFF]/0 bg-clip-text pb-[0.2em] text-center font-display text-[min(17vw,15.5rem)] font-semibold leading-[0.9] tracking-[-0.03em] text-transparent"
          >
            Sign<span className="font-medium italic">Action</span>
          </p>
        </RiseIn>
      </div>
    </footer>
  );
}
