'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { IS_APP_BUILD } from '../lib/app-build';
import { PageHero } from './site/page-hero';
import { Waves } from './site/waves';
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
        {/* The same blue header panel as the website's pages. */}
        <motion.header
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0A63FF] via-[#0757E8] to-[#0449C9] text-white shadow-glow"
        >
          <Waves className="-bottom-10" />
          <div className="relative flex items-start justify-between gap-4 px-5 pb-8 pt-7">
            <div className="min-w-0">
              <motion.h1
                ref={titleRef}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="text-large-title tracking-[-0.03em] text-white [overflow-wrap:anywhere]"
                style={{ fontSize: 'min(2.25rem, 11vw)' }}
              >
                {title}
              </motion.h1>
              {subtitle && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                  className="mt-1 text-subhead text-[#DCE7FF]"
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
              className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white shadow-card"
            >
              <Image src="/logo.png" alt="" width={30} height={30} className="h-[68%] w-[68%]" />
            </motion.span>
          </div>
        </motion.header>
        {/* Opacity only: a transform here would trap the dictionary's fixed-position sheet. */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45, delay: 0.12 }}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
