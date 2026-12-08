'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { IS_APP_BUILD } from '../lib/app-build';
import { PageHero } from './site/page-hero';
import { cn } from '../lib/utils';

/**
 * The frame around a tool screen (Translate, Live, Dictionary, Settings).
 * Website: the blue page header under the site's navigation bar.
 * App: a native screen whose large title collapses into a small title bar as you scroll,
 * with room left for the tab bar.
 */
export function PageFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  if (IS_APP_BUILD) return <AppScreen title={title} subtitle={subtitle}>{children}</AppScreen>;

  return (
    <div className="min-h-[100dvh] bg-canvas text-label">
      <PageHero size="compact" title={title}>
        {subtitle}
      </PageHero>
      <motion.div
        // Opacity only: a transform here would trap the dictionary's fixed-position sheet.
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pb-20"
      >
        {children}
      </motion.div>
    </div>
  );
}

function AppScreen({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  const barRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [compact, setCompact] = useState(false);

  // Show the small title once the large one has scrolled under the bar.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bar = barRef.current?.getBoundingClientRect();
      const heading = titleRef.current?.getBoundingClientRect();
      if (bar && heading) setCompact(heading.bottom <= bar.bottom);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="min-h-[100dvh] bg-canvas text-label">
      <div
        ref={barRef}
        className={cn(
          'sticky top-0 z-30 border-b pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color] duration-200',
          compact ? 'glass-chrome border-separator/20 bg-canvas/90 backdrop-blur-xl backdrop-saturate-150' : 'border-transparent bg-canvas'
        )}
      >
        <div className="flex h-11 items-center justify-center px-14">
          <span
            aria-hidden="true"
            className={cn('truncate text-headline font-semibold text-label transition-opacity duration-200', compact ? 'opacity-100' : 'opacity-0')}
          >
            {title}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] sm:px-6">
        <header className="pb-5">
          <h1 ref={titleRef} className="text-large-title text-label" style={{ fontSize: 'min(2.125rem, 11vw)' }}>
            {title}
          </h1>
          {subtitle && <p className="mt-0.5 text-subhead text-label-secondary">{subtitle}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}
