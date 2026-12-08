'use client';

import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { PageFrame } from '../page-frame';
import { useTheme, type ThemePreference } from '../../lib/theme-context';
import { useDictionary } from '../../hooks/use-dictionary';
import { isOnlineGesture } from '../../lib/sign-sequence';
import { haptic } from '../../lib/haptics';

const APPEARANCE: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function SettingsScreen() {
  const { preference, setPreference } = useTheme();
  const { data } = useDictionary();
  const items = data?.items ?? [];
  const onYouTube = items.filter((i) => isOnlineGesture(i.url)).length;
  const onPhone = items.length - onYouTube;
  const format = (n: number) => new Intl.NumberFormat().format(n);

  return (
    <PageFrame title="Settings">
      <div className="mx-auto flex max-w-2xl flex-col gap-8">
        <Group title="Appearance" footer="System follows your phone’s light or dark setting.">
          <div role="radiogroup" aria-label="Appearance">
            {APPEARANCE.map((option) => {
              const selected = option.value === preference;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    if (!selected) haptic('select');
                    setPreference(option.value);
                  }}
                  className="flex min-h-[48px] w-full items-center justify-between gap-4 border-b border-separator/15 px-4 py-2.5 text-left text-body text-label last:border-b-0 active:bg-fill/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  {option.label}
                  {selected && <Check size={20} strokeWidth={2.25} className="shrink-0 text-accent" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </Group>

        <Group
          title="Offline"
          footer={
            onYouTube > 0
              ? `${format(onYouTube)} ${onYouTube === 1 ? 'sign plays' : 'signs play'} from YouTube, so ${onYouTube === 1 ? 'it needs' : 'they need'} an internet connection. Everything else works without one.`
              : 'Everything works without an internet connection.'
          }
        >
          <Row label="Translating text" value="On this phone" />
          <Row label="Recognising speech" value="On this phone" />
          <Row label="Sign videos" value={items.length ? `${format(onPhone)} on this phone` : 'On this phone'} />
        </Group>

        <Group title="Privacy">
          <p className="px-4 py-3 text-body text-label">
            What you type or say is translated on this phone. It isn’t sent to a server.
          </p>
        </Group>

        <Group title="About">
          <Row label="Sign language" value="Indian Sign Language" />
          {items.length > 0 && <Row label="Signs in the dictionary" value={format(items.length)} />}
        </Group>
      </div>
    </PageFrame>
  );
}

function Group({ title, footer, children }: { title: string; footer?: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="px-4 pb-1.5 text-footnote font-semibold text-label-secondary">{title}</h2>
      <div className="overflow-hidden rounded-xl bg-surface ring-1 ring-separator/15">{children}</div>
      {footer && <p className="px-4 pt-1.5 text-footnote text-label-secondary">{footer}</p>}
    </section>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-h-[48px] flex-wrap items-center justify-between gap-x-4 gap-y-0.5 border-b border-separator/15 px-4 py-2.5 last:border-b-0">
      <span className="text-body text-label">{label}</span>
      <span className="text-body text-label-secondary">{value}</span>
    </div>
  );
}
