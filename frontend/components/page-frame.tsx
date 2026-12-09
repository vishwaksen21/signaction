'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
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
    <div className="relative min-h-[100dvh] bg-canvas text-label">
      <Aurora />
      <div
        ref={barRef}
        className={cn(
          'sticky top-0 z-30 border-b pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color] duration-200',
          compact ? 'glass-chrome border-separator/15 bg-canvas/80 backdrop-blur-xl backdrop-saturate-150' : 'border-transparent bg-transparent'
        )}
      >
        <div className="flex h-11 items-center justify-center px-14">
          <span
            aria-hidden="true"
            className={cn('truncate text-headline font-semibold text-label transition-[opacity,transform] duration-200', compact ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0')}
          >
            {title}
          </span>
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-[calc(env(safe-area-inset-bottom,0px)+104px)] sm:px-6">
        <header className="flex items-start justify-between gap-4 pb-6">
          <div className="min-w-0">
            <motion.h1
              ref={titleRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="text-large-title tracking-[-0.03em] text-label"
              style={{ fontSize: 'min(2.25rem, 11vw)' }}
            >
              {title}
            </motion.h1>
            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                className="mt-1 text-subhead text-label-secondary"
              >
                {subtitle}
              </motion.p>
            )}
          </div>
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
            className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface shadow-card ring-1 ring-separator/10"
          >
            <Image src="/logo.png" alt="" width={30} height={30} className="h-[68%] w-[68%]" />
          </motion.span>
        </header>
        {/* Opacity only: a transform here would trap the dictionary's fixed-position sheet. */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45, delay: 0.12 }}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

/** Two soft blue glows drifting slowly behind the screen title. Decoration only. */
function Aurora() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] overflow-hidden">
      <motion.div
        className="absolute -left-24 -top-32 h-80 w-80 rounded-full bg-[#2F7BFF] opacity-[0.22] blur-3xl dark:opacity-[0.28]"
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 24, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#7DB2FF] opacity-[0.25] blur-3xl dark:bg-[#0757E8] dark:opacity-[0.3]"
        animate={reduce ? undefined : { x: [0, -36, 0], y: [0, 30, 0] }}
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-canvas" />
    </div>
  );
}
