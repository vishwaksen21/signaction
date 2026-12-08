import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

const TONES = {
  neutral: 'text-label-secondary',
  warning: 'text-warning',
  danger: 'text-danger',
} as const;

/** One-line explanatory row: icon + text. No box, so it never reads as another card. */
export function Notice({
  icon,
  tone = 'neutral',
  children,
  action,
  className,
}: {
  icon: ReactNode;
  tone?: keyof typeof TONES;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-2.5 text-footnote', className)} role={tone === 'danger' ? 'alert' : undefined}>
      <span className={cn('mt-px shrink-0', TONES[tone])} aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0 flex-1 text-label-secondary">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
