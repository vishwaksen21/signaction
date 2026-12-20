import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CountUp, Reveal } from './motion';
import { cn } from '../../lib/utils';

/** Real entries from public/dictionary.json. Each opens the translator already signing it. */
const ROWS = [
  ['Hello', 'Thank you', 'Good morning', 'Welcome', 'My name is', 'Friend', 'Mother', 'Home', 'Happy', 'Food', 'Help', 'Emergency', 'Library', 'Mango', 'Music', 'Laugh'],
  ['Excuse me', 'Good night', 'Where', 'Nurse', 'Milk', 'Book', 'Bus', 'Walk', 'Sleep', 'Learn', 'Dream', 'Garden', 'Elephant', 'Brave', 'Congratulations', 'Friday'],
];

export function WordMarquee() {
  return (
    <section className="relative overflow-hidden bg-tint py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-end gap-6 px-4 sm:px-6 lg:grid-cols-[auto_1fr] lg:gap-12 lg:px-8">
        <Reveal>
          <p className="text-[clamp(5rem,13vw,10rem)] font-display font-semibold italic [overflow-wrap:anywhere] leading-[0.85] tracking-[-0.02em] text-accent">
            <CountUp to={347} />
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-[clamp(1.875rem,2.5vw+1rem,2.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1.05] tracking-[-0.02em] text-label">
            signs to look up, and A to Z for everything else.
          </h2>
          <p className="mt-3 max-w-xl text-body text-label-secondary">
            Search the dictionary and watch any sign at half speed. Tap a word below to see it signed.
          </p>
          <Link
            href="/dictionary"
            className="group mt-5 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-headline text-accent focus-ring"
          >
            Browse the dictionary
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>

      <div className="marquee-mask mt-12 space-y-3">
        {ROWS.map((row, r) => (
          <div key={r} className="marquee-row group flex w-max">
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1 || undefined}
                aria-label={copy === 0 ? 'Some of the signs' : undefined}
                className={cn('marquee-track flex shrink-0 gap-3 pr-3', r === 1 && 'marquee-reverse')}
              >
                {row.map((word) => (
                  <li key={word}>
                    <Link
                      href={`/translator?text=${encodeURIComponent(word)}`}
                      tabIndex={copy === 1 ? -1 : undefined}
                      className="inline-flex h-14 items-center whitespace-nowrap rounded-full bg-surface px-6 text-headline text-label shadow-[0_6px_16px_-10px_rgba(7,40,110,0.4)] ring-1 ring-separator/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-fill hover:text-accent-on hover:ring-transparent focus-ring"
                    >
                      {word}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
