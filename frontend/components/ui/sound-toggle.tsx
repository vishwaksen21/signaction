'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { setSoundsOn, useSoundsOn } from '../../lib/sounds';

/** Turns the site's small sounds (the bulb, the speed dial, the calendar, the cards) on or off. */
export function SoundToggle({ className }: { className?: string }) {
  const on = useSoundsOn();
  return (
    <button
      type="button"
      onClick={() => setSoundsOn(!on)}
      aria-pressed={on}
      className={className}
    >
      {on ? <Volume2 size={14} strokeWidth={2} aria-hidden="true" /> : <VolumeX size={14} strokeWidth={2} aria-hidden="true" />}
      {on ? 'Sounds on' : 'Sounds off'}
    </button>
  );
}
