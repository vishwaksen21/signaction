'use client';

import { useEffect, useState } from 'react';
import { SignViewer } from '../sign-viewer';
import { cn } from '../../lib/utils';

/**
 * Plays a few sign videos one after another (a name spelled out, "4 0 4"), with the next one
 * loaded underneath so there is no pause between them. With `loop`, it starts again after a breath.
 */
export function SignRun({
  urls,
  playing = true,
  loop = false,
  onIndexChange,
  onDone,
  className,
}: {
  urls: string[];
  playing?: boolean;
  loop?: boolean;
  onIndexChange?: (index: number) => void;
  onDone?: () => void;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(0);
  const key = urls.join('|');

  useEffect(() => setIndex(0), [key]);
  useEffect(() => onIndexChange?.(index), [index, onIndexChange]);

  const next = () => {
    if (index + 1 < urls.length) {
      setIndex(index + 1);
      return;
    }
    onDone?.();
    if (loop) {
      window.setTimeout(() => {
        setIndex(0);
        setRound((r) => r + 1);
      }, 900);
    }
  };

  if (urls.length === 0) return null;

  return (
    <div className={cn('relative aspect-video w-full overflow-hidden bg-stage', className)}>
      {[index, index + 1]
        .filter((i) => i < urls.length)
        .map((i) => (
          <div
            key={`${key}-${round}-${i}`}
            className={cn('absolute inset-0', i !== index && 'pointer-events-none opacity-0')}
            aria-hidden={i !== index || undefined}
          >
            <SignViewer url={urls[i]} playing={playing && i === index} onEnded={i === index ? next : undefined} />
          </div>
        ))}
    </div>
  );
}
