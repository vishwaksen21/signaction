import Image from 'next/image';
import { cn } from '../../lib/utils';

export type ScreenName = 'translate' | 'live' | 'dictionary' | 'settings';

/** A real screenshot of the Android app, in the theme the visitor is using. */
export function Screenshot({
  name,
  alt,
  className,
  sizes,
  priority,
  onBlue,
}: {
  name: ScreenName;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
  onBlue?: boolean;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[1.75rem] ring-1',
        onBlue
          ? 'ring-white/25 shadow-[0_30px_60px_-24px_rgba(2,20,60,0.7)]'
          : 'bg-surface ring-separator/15 shadow-[0_28px_60px_-28px_rgba(7,40,110,0.45)]',
        className
      )}
    >
      {(['light', 'dark'] as const).map((theme) => (
        <Image
          key={theme}
          src={`/site/app-${name}-${theme}.jpg`}
          alt={alt}
          width={780}
          height={1688}
          sizes={sizes}
          priority={priority}
          draggable={false}
          className={cn('block h-auto w-full select-none', theme === 'light' ? 'dark:hidden' : 'hidden dark:block')}
        />
      ))}
    </div>
  );
}
