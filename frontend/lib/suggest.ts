/**
 * "Did you mean?" for a word that would be spelled out letter by letter.
 *
 * Only suggests a word that has a sign (recorded, or online when online), so taking the
 * suggestion always turns letters into a sign. To leave real words alone, a word that is
 * already in any of our word lists gets no suggestion, and neither does a capitalised word
 * that isn't at the start of a sentence (most likely a name).
 */

import YOUTUBE_DICT from './youtube-dictionary.json';
import { KNOWN_SIGN_TOKENS } from './asset-resolver';
import { CASUAL_ENGLISH } from './casual-english';
import { SIMILAR_WORDS } from './similar-words';

const word = (s: string) => /^[a-z]{2,}$/.test(s);

const RECORDED = Array.from(KNOWN_SIGN_TOKENS, (t) => t.toLowerCase()).filter(word);
const ONLINE = Object.keys(YOUTUBE_DICT as Record<string, string>).map((k) => k.toLowerCase()).filter(word);

let known: Set<string> | null = null;
function knownWords(): Set<string> {
  if (!known) {
    known = new Set([...RECORDED, ...ONLINE, ...Object.keys(SIMILAR_WORDS), ...Object.keys(CASUAL_ENGLISH)]);
    // Words that are parts of online phrases ("maternal aunt") count as real words too.
    for (const k of Object.keys(YOUTUBE_DICT)) for (const w of k.toLowerCase().split(/[\s_,]+/)) if (word(w)) known.add(w);
  }
  return known;
}

/** Optimal string alignment distance (Levenshtein plus swapped neighbours), stopping above `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const rows: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    rows[i] = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      if (i === 0) {
        rows[0][j] = j;
        continue;
      }
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, rows[i - 2][j - 2] + 1);
      rows[i][j] = d;
      best = Math.min(best, d);
    }
    if (i > 0 && best > max) return max + 1;
  }
  return rows[a.length][b.length];
}

/** Looks like a name: capitalised, and not the first word of a sentence. */
function looksLikeName(raw: string, text: string): boolean {
  if (!/^[A-Z]/.test(raw)) return false;
  const re = new RegExp(`(^|[.!?]\\s*|\\s)${raw}\\b`, 'g');
  for (const m of text.matchAll(re)) {
    const before = text.slice(0, m.index! + m[1].length).trimEnd();
    if (before === '' || /[.!?]$/.test(before)) return false;
  }
  return true;
}

export function suggestWord(raw: string, text: string, online: boolean): string | null {
  const w = raw.toLowerCase();
  if (w.length < 4 || !word(w) || knownWords().has(w) || looksLikeName(raw, text)) return null;
  const max = w.length >= 7 ? 2 : 1;
  let best: { word: string; d: number } | null = null;
  // Recorded signs first, so they win a tie with an online one.
  for (const candidate of online ? [...RECORDED, ...ONLINE] : RECORDED) {
    if (candidate[0] !== w[0]) continue; // typos rarely change the first letter
    const d = distance(w, candidate, max);
    if (d <= max && (!best || d < best.d)) best = { word: candidate, d };
  }
  return best?.word ?? null;
}
