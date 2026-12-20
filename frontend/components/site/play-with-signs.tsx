import { RevealWords, Reveal } from './motion';
import { NameSpeller } from './name-speller';
import { SignCalendar } from './sign-calendar';

/** Two small, personal ways in: your own name, and a sign a day. */
export function PlayWithSigns() {
  return (
    <section className="bg-canvas py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealWords
          text={'Start with\nyour own name'}
          lastLineClassName="italic font-medium text-accent"
          className="max-w-3xl text-[clamp(2.25rem,3.5vw+1.25rem,3.75rem)] font-display font-semibold [overflow-wrap:anywhere] leading-[1] tracking-[-0.02em] text-label"
        />
        <p className="mt-4 max-w-xl text-body text-label-secondary">
          Then learn one more sign every day. Tomorrow’s is one tear away.
        </p>
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
          <Reveal>
            <NameSpeller />
          </Reveal>
          <Reveal delay={0.1}>
            <SignCalendar />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
