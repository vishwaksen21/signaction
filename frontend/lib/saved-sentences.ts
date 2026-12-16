'use client';

import { useSyncExternalStore } from 'react';

/**
 * Recent and saved (starred) sentences, kept in this browser or app only (localStorage).
 * Shared by every component that uses the hook, and kept in step across tabs.
 */

const RECENT_KEY = 'sa-recent';
const SAVED_KEY = 'sa-saved';
const MAX_RECENT = 20;
const MAX_SAVED = 50;

type Lists = { recent: string[]; saved: string[] };

const EMPTY: Lists = { recent: [], saved: [] };
let lists: Lists | null = null;
const listeners = new Set<() => void>();

function read(key: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function current(): Lists {
  if (!lists) lists = { recent: read(RECENT_KEY), saved: read(SAVED_KEY) };
  return lists;
}

function update(next: Lists): void {
  lists = next;
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next.recent));
    localStorage.setItem(SAVED_KEY, JSON.stringify(next.saved));
  } catch {
    // Storage full or blocked: the lists still work until the page is closed.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === RECENT_KEY || e.key === SAVED_KEY) {
      lists = null;
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
/** Puts `text` first, without an earlier copy that differs only in capitals. */
const putFirst = (list: string[], text: string, max: number) => [text, ...list.filter((s) => !same(s, text))].slice(0, max);

export function useSavedSentences() {
  const { recent, saved } = useSyncExternalStore(subscribe, current, () => EMPTY);
  return {
    recent,
    saved,
    isSaved: (text: string) => saved.some((s) => same(s, text)),
    addRecent: (text: string) => {
      const t = text.trim();
      if (t) update({ ...current(), recent: putFirst(current().recent, t, MAX_RECENT) });
    },
    toggleSaved: (text: string) => {
      const t = text.trim();
      if (!t) return;
      const now = current();
      update({
        ...now,
        saved: now.saved.some((s) => same(s, t)) ? now.saved.filter((s) => !same(s, t)) : putFirst(now.saved, t, MAX_SAVED),
      });
    },
    clearRecent: () => update({ ...current(), recent: [] }),
  };
}
