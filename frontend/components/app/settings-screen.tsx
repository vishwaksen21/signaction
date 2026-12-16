'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, Check, ChevronRight, Hand, Languages, Mic, Monitor, Moon, ShieldCheck, Sun, Type, WifiOff, type LucideIcon } from 'lucide-react';
import { PageFrame } from '../page-frame';
import { useTheme, type ThemePreference } from '../../lib/theme-context';
import { useDictionary } from '../../hooks/use-dictionary';
import { isOnlineGesture } from '../../lib/sign-sequence';
import { haptic } from '../../lib/haptics';

const APPEARANCE: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function SettingsScreen() {
  const { preference, setPreference } = useTheme();
  const { data } = useDictionary();
  const items = data?.items ?? [];
  const onYouTube = items.filter((i) => isOnlineGesture(i.url)).length;
  const onPhone = items.length - onYouTube;
  const format = (n: number) => new Intl.NumberFormat().format(n);

  return (
    <PageFrame title="Settings">
      <div className="mx-auto flex max-w-2xl flex-col gap-7">
        {/* Who we are, at a glance */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease }}
          className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#2B74FF] via-[#0757E8] to-[#0340B8] p-5 text-white shadow-glow"
        >
          <div aria-hidden="true" className="absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/15" />
          <div aria-hidden="true" className="absolute -right-2 -top-6 h-28 w-28 rounded-full border border-white/15" />
          <div className="relative flex flex-wrap items-center gap-4">
            <motion.span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.25rem] bg-white shadow-[0_12px_24px_-10px_rgba(0,10,40,0.6)]"
              initial={{ scale: 0.5, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 16, delay: 0.15 }}
            >
              <Image src="/logo.png" alt="" width={46} height={46} className="h-[72%] w-[72%]" />
            </motion.span>
            <div className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere]">
              <p className="text-title-2 text-white">SignAction</p>
              <p className="mt-0.5 text-subhead text-[#DCE7FF]">English to Indian Sign Language</p>
            </div>
          </div>
          <div className="relative mt-4 flex flex-wrap gap-2">
            {[
              [WifiOff, 'Works offline'],
              [ShieldCheck, 'Stays on this phone'],
            ].map(([Icon, label]) => {
              const I = Icon as LucideIcon;
              return (
                <span
                  key={label as string}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-footnote font-semibold text-white ring-1 ring-white/20"
                >
                  <I size={14} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
                  {label as string}
                </span>
              );
            })}
          </div>
        </motion.div>

        <Group index={0} title="Appearance" footer="System follows your phone’s light or dark setting.">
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
                  className="flex min-h-[52px] w-full items-center gap-3 border-b border-separator/10 px-4 py-2.5 text-left text-body text-label transition-colors last:border-b-0 active:bg-fill/[0.10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  <IconTile icon={option.icon} />
                  <span className="min-w-0 flex-1">{option.label}</span>
                  {selected && (
                    <motion.span
                      layoutId="appearance-check"
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-fill text-accent-on"
                      aria-hidden="true"
                    >
                      <Check size={15} strokeWidth={3} />
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>
        </Group>

        <Group
          index={1}
          title="Offline"
          footer={
            onYouTube > 0
              ? `${format(onYouTube)} ${onYouTube === 1 ? 'sign plays' : 'signs play'} from YouTube, so ${onYouTube === 1 ? 'it needs' : 'they need'} an internet connection. Everything else works without one.`
              : 'Everything works without an internet connection.'
          }
        >
          <Row icon={Type} label="Translating text" value="On this phone" />
          <Row icon={Mic} label="Recognising speech" value="On this phone" />
          <Row icon={Hand} label="Sign videos" value={items.length ? `${format(onPhone)} on this phone` : 'On this phone'} />
        </Group>

        <Group index={2} title="Privacy">
          <div className="flex items-start gap-3 px-4 py-3">
            <IconTile icon={ShieldCheck} />
            <p className="min-w-0 flex-1 pt-1 text-body text-label">
              What you type or say is translated on this phone. It isn’t sent to a server.
            </p>
          </div>
        </Group>

        <Group index={3} title="About">
          <Row icon={Languages} label="Sign language" value="Indian Sign Language" />
          {items.length > 0 && <Row icon={BookOpen} label="Signs in the dictionary" value={format(items.length)} />}
          <Link
            href="/privacy"
            className="flex min-h-[52px] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-fill/[0.06] focus-visible:bg-fill/[0.08] focus-visible:outline-none"
          >
            <IconTile icon={ShieldCheck} />
            <span className="min-w-0 flex-1 text-body text-label">Privacy policy</span>
            <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-label-tertiary" aria-hidden="true" />
          </Link>
        </Group>
      </div>
    </PageFrame>
  );
}

function Group({ index, title, footer, children }: { index: number; title: string; footer?: string; children: ReactNode }) {
  return (
    <motion.section
      aria-label={title}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease, delay: 0.12 + index * 0.07 }}
    >
      <h2 className="px-4 pb-1.5 text-footnote font-semibold text-label-secondary">{title}</h2>
      <div className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-separator/[0.08]">{children}</div>
      {footer && <p className="px-4 pt-1.5 text-footnote text-label-secondary">{footer}</p>}
    </motion.section>
  );
}

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] bg-tint text-accent" aria-hidden="true">
      <Icon size={17} strokeWidth={2} />
    </span>
  );
}

function Row({ icon, label, value }: { icon: LucideIcon; label: string; value: ReactNode }) {
  return (
    <div className="flex min-h-[52px] items-center gap-3 border-b border-separator/10 px-4 py-2.5 last:border-b-0">
      <IconTile icon={icon} />
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-0.5">
        <span className="min-w-0 text-body text-label [overflow-wrap:anywhere]">{label}</span>
        <span className="min-w-0 text-body text-label-secondary [overflow-wrap:anywhere]">{value}</span>
      </div>
    </div>
  );
}
