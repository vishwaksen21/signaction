'use client';

import { motion } from 'framer-motion';
import { useId } from 'react';
import { cn } from '../../lib/utils';
import { spring } from '../../lib/motion';

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
  /** Accessible label when `label` is terse, e.g. "0.5×" → "Half speed" */
  ariaLabel?: string;
}

/** iOS-style segmented control. 44px tall touch targets; the selection slides with a spring. */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'regular',
  className,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'regular' | 'compact';
  className?: string;
}) {
  const id = useId();

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      // At very large text sizes the options scroll sideways instead of spilling off the screen.
      className={cn('inline-flex max-w-full overflow-x-auto rounded-2xl bg-fill/[0.10] p-1 no-scrollbar', className)}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.ariaLabel}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative flex-1 min-h-[44px] whitespace-nowrap rounded-xl font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              size === 'regular' ? 'px-4 text-subhead' : 'px-[10px] text-footnote',
              selected ? 'text-label' : 'text-label-secondary hover:text-label'
            )}
          >
            {selected && (
              <motion.span
                layoutId={`segment-${id}`}
                transition={spring}
                className="absolute inset-0 rounded-xl bg-surface shadow-[0_2px_8px_-2px_rgba(10,22,46,0.18),0_0_0_0.5px_rgba(10,22,46,0.05)] dark:bg-fill/30"
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
