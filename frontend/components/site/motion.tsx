'use client';

import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades and slides its children up the first time they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  margin = '0px 0px -12% 0px',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  /** How far inside the viewport it must be before it reveals. */
  margin?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin }}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Like Reveal, but it watches its own (unmoved) box rather than the moving content, so content
 * that starts below a clipped edge, such as the footer's big word at the very end of the page,
 * still rises into view.
 */
export function RiseIn({ children, y = 80, className }: { children: ReactNode; y?: number; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="shown" viewport={{ once: true }}>
      <motion.div variants={{ hidden: { opacity: 0, y }, shown: { opacity: 1, y: 0 } }} transition={{ duration: 0.7, ease }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** A heading whose words rise into place one after another. */
export function RevealWords({
  text,
  as: Tag = 'h2',
  className,
  delay = 0,
  onLoad = false,
  lastLineClassName,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
  /** Animate on mount (for the hero) instead of when scrolled into view. */
  onLoad?: boolean;
  /** Extra classes for the last line, e.g. the italic accent of a two-line heading. */
  lastLineClassName?: string;
}) {
  const lines = text.split('\n');
  let index = 0;
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      className={className}
      initial="hidden"
      {...(onLoad ? { animate: 'shown' } : { whileInView: 'shown', viewport: { once: true, margin: '0px 0px -10% 0px' } })}
      aria-label={text.replace(/\n/g, ' ')}
    >
      {lines.map((line, li) => (
        <span key={li} className={cn('block', li === lines.length - 1 && lines.length > 1 && lastLineClassName)} aria-hidden="true">
          {line.split(' ').map((word, wi) => {
            const i = index++;
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-top">
                <motion.span
                  className="inline-block"
                  variants={{
                    hidden: { y: '105%', opacity: 0 },
                    shown: { y: '0%', opacity: 1, transition: { duration: 0.75, ease, delay: delay + i * 0.06 } },
                  }}
                >
                  {word}
                  {wi < line.split(' ').length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </MotionTag>
  );
}

/** Counts up to `to` once it scrolls into view. */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setValue(to);
      return;
    }
    const controls = animate(0, to, { duration: 1.6, ease, onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{value}</span>
      <span className="sr-only">{to}</span>
    </span>
  );
}
