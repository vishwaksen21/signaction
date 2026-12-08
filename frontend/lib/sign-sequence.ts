/**
 * Presentation helpers for a translated sign sequence.
 *
 * These do NOT change translation. They read the existing `tokens` / `gestures`
 * output and the text the user entered, so the UI can say clearly when a word
 * had no sign of its own:
 *
 * - The translator replaces a word that has no sign with one token per letter
 *   (fingerspelling). `buildSegments` regroups those letters under the word.
 * - Characters outside A–Z / 0–9 are dropped by the translator.
 *   `findUnsignableWords` lists the words affected, so they are never skipped silently.
 */

export type SignSegment =
  | { kind: 'sign'; index: number; label: string; online: boolean }
  | { kind: 'spelled'; word: string; letters: { index: number; label: string }[] };

const SINGLE_CHAR = /^[A-Z0-9]$/;

export function isOnlineGesture(url: string | undefined): boolean {
  return !!url && /youtube\.com|youtu\.be/i.test(url);
}

/** GOOD_MORNING → GOOD MORNING */
export function formatToken(token: string): string {
  return token.replace(/_/g, ' ');
}

function normalize(word: string): string {
  return word.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function trimPunctuation(word: string): string {
  return word.replace(/^[\p{P}\p{Z}]+|[\p{P}\p{Z}]+$/gu, '');
}

export function buildSegments(tokens: string[], gestures: string[], sourceText: string): SignSegment[] {
  const sourceWords = sourceText
    .split(/\s+/)
    .map((raw) => ({ raw: trimPunctuation(raw), norm: normalize(raw) }))
    .filter((w) => w.norm.length > 0)
    // Longest first, so "HARI" wins over "H" when both could match.
    .sort((a, b) => b.norm.length - a.norm.length);

  const segments: SignSegment[] = [];
  let i = 0;

  while (i < tokens.length) {
    if (!SINGLE_CHAR.test(tokens[i])) {
      segments.push({ kind: 'sign', index: i, label: formatToken(tokens[i]), online: isOnlineGesture(gestures[i]) });
      i += 1;
      continue;
    }

    // A run of single letters/digits: split it back into the words it spells.
    let end = i;
    while (end < tokens.length && SINGLE_CHAR.test(tokens[end])) end += 1;
    const run = tokens.slice(i, end).join('');

    let pos = 0;
    while (pos < run.length) {
      const rest = run.slice(pos);
      const match = sourceWords.find((w) => rest.startsWith(w.norm));
      const length = match ? match.norm.length : rest.length;
      const start = i + pos;

      if (length === 1) {
        // A single letter the user actually typed (e.g. "Plan B") is a real sign.
        segments.push({ kind: 'sign', index: start, label: tokens[start], online: isOnlineGesture(gestures[start]) });
      } else {
        segments.push({
          kind: 'spelled',
          word: match ? match.raw : rest,
          letters: Array.from({ length }, (_, k) => ({ index: start + k, label: tokens[start + k] })),
        });
      }
      pos += length;
    }
    i = end;
  }

  return segments;
}

/** Words containing characters the translator cannot sign (non-English letters, emoji, symbols). */
export function findUnsignableWords(sourceText: string): string[] {
  const found = new Set<string>();
  for (const raw of sourceText.split(/\s+/)) {
    const word = trimPunctuation(raw);
    if (!word) continue;
    const withoutPunctuation = word.replace(/\p{P}/gu, '');
    if (/[^\x00-\x7F]/.test(withoutPunctuation) || /\p{S}/u.test(word)) found.add(word);
  }
  return Array.from(found);
}
