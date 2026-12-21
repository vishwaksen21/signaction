import Image from 'next/image';
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import { cn } from '../../lib/utils';

export type ScreenName = 'translate' | 'live' | 'dictionary' | 'settings';

// Colour at the top of each screenshot, so the status bar runs on without a seam.
const TOP: Record<ScreenName, { light: string; dark: string }> = {
  translate: { light: '#F7F7F5', dark: '#0C0C0E' },
  live: { light: '#F7F7F5', dark: '#0B0B0D' },
  dictionary: { light: '#949494', dark: '#070707' },
  settings: { light: '#F7F7F5', dark: '#0B0B0D' },
};

const icon = 'h-[4.4cqw] w-[4.4cqw]';

/**
 * A real screenshot of the Android app, in the theme the visitor is using,
 * shown in a modern phone frame (Dynamic Island, thin bezels, metal edge).
 * Sizes use cqw, so the frame scales with whatever width it is given.
 */
export function Screenshot({
  name,
  alt,
  className,
  sizes,
  priority,
  onBlue,
  android,
}: {
  name: ScreenName;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
  onBlue?: boolean;
  /** An Android phone instead: flat dark frame, even bezels, punch-hole camera, buttons on the right. */
  android?: boolean;
}) {
  const top = TOP[name];
  return (
    <div className={cn('relative [container-type:inline-size]', className)}>
      {android ? (
        <>
          {/* volume, power */}
          <span aria-hidden="true" className="absolute -right-[0.8cqw] top-[18%] h-[12%] w-[1cqw] rounded-r-sm bg-[#3A3F47]" />
          <span aria-hidden="true" className="absolute -right-[0.8cqw] top-[34%] h-[6%] w-[1cqw] rounded-r-sm bg-[#3A3F47]" />
        </>
      ) : (
        <>
          {/* side buttons: action, volume up, volume down, power */}
          <span aria-hidden="true" className="absolute -left-[0.9cqw] top-[15%] h-[4.5%] w-[1.2cqw] rounded-l-full bg-[#8E949C]" />
          <span aria-hidden="true" className="absolute -left-[0.9cqw] top-[22%] h-[7.5%] w-[1.2cqw] rounded-l-full bg-[#8E949C]" />
          <span aria-hidden="true" className="absolute -left-[0.9cqw] top-[31%] h-[7.5%] w-[1.2cqw] rounded-l-full bg-[#8E949C]" />
          <span aria-hidden="true" className="absolute -right-[0.9cqw] top-[24%] h-[11%] w-[1.2cqw] rounded-r-full bg-[#8E949C]" />
        </>
      )}

      {/* metal edge */}
      <div
        className={cn(
          android
            ? 'relative rounded-[10cqw] bg-[#23272E] p-[0.8cqw] ring-1 ring-inset ring-white/10'
            : 'relative rounded-[16cqw] bg-gradient-to-br from-[#E4E7EC] via-[#A9AFB8] to-[#868C95] p-[1.1cqw]',
          onBlue ? 'shadow-[0_30px_60px_-24px_rgba(2,20,60,0.7)]' : 'shadow-[0_28px_60px_-28px_rgba(7,40,110,0.45)]'
        )}
      >
        {/* black bezel */}
        <div className={android ? 'rounded-[9.2cqw] bg-black p-[2.2cqw]' : 'rounded-[14.9cqw] bg-black p-[2.8cqw]'}>
          {/* screen */}
          <div className={cn('relative overflow-hidden', android ? 'rounded-[7cqw]' : 'rounded-[12.1cqw]')}>
            {(['light', 'dark'] as const).map((theme) => (
              <div
                key={theme}
                aria-hidden="true"
                style={{ backgroundColor: top[theme] }}
                className={cn(
                  'relative flex items-center justify-between font-semibold',
                  android ? 'h-[9cqw] px-[6cqw] text-[3.8cqw]' : 'h-[12.5cqw] pl-[9cqw] pr-[7cqw] text-[4.4cqw]',
                  theme === 'light' ? 'text-black dark:hidden' : 'hidden text-white dark:flex'
                )}
              >
                <span>9:41</span>
                <span className="flex items-center gap-[1.2cqw]">
                  <Signal className={icon} strokeWidth={2.75} />
                  <Wifi className={icon} strokeWidth={2.75} />
                  <BatteryFull className="h-[5.4cqw] w-[5.4cqw]" strokeWidth={2} />
                </span>
              </div>
            ))}
            {/* Android: a punch-hole camera. iPhone: the Dynamic Island. */}
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-1/2 -translate-x-1/2 rounded-full bg-black',
                android ? 'top-[2.2cqw] h-[4.6cqw] w-[4.6cqw]' : 'top-[2.3cqw] h-[8.4cqw] w-[30cqw]'
              )}
            />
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
        </div>
      </div>
    </div>
  );
}
