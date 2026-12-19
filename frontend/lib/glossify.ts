/**
 * JavaScript port of signaction/nlp.py — glossify()
 * Converts English text into sign-language gloss tokens.
 * Pure regex/heuristics, no external NLP dependencies.
 */

import { COMMON_ALIASES, KNOWN_SIGN_TOKENS, PHRASE_WORDS, getYoutubeVideoUrl } from './asset-resolver';

// Nouns that end in -ing: not a verb form, so "building" doesn't become BUILD.
const ING_NOUNS = new Set(['building', 'clothing', 'ceiling', 'wedding', 'pudding', 'boxing', 'something', 'anything', 'everything', 'nothing', 'morning', 'evening', 'spring', 'string', 'king', 'ring', 'thing']);

/** A recorded sign exists for this word, or an online one when online signs can play. */
function hasSign(word: string, online: boolean): boolean {
  return KNOWN_SIGN_TOKENS.has(word.toUpperCase()) || (online && Boolean(getYoutubeVideoUrl(word)));
}

/** The word has a sign itself, through an alias ("looked" → LOOK → SEE), or as part of a
 *  multi-word sign ("mornings" → MORNING, for GOOD MORNING). */
function canSign(word: string, online: boolean): boolean {
  const upper = word.toUpperCase();
  const alias = COMMON_ALIASES[upper];
  return hasSign(word, online) || (alias !== undefined && hasSign(alias, online)) || PHRASE_WORDS.has(upper);
}

export interface GlossResult {
  originalText: string;
  normalizedText: string;
  tokens: string[];
  gloss: string;
}

const PRONOUN_MAP: Record<string, string> = {
  i: 'ME',
  me: 'ME',
  my: 'MY',
  mine: 'MINE',
  you: 'YOU',
  your: 'YOUR',
  yours: 'YOURS',
  we: 'WE',
  us: 'US',
  our: 'OUR',
  they: 'THEY',
  them: 'THEM',
  their: 'THEIR',
};

const WH_WORDS = new Set(['who', 'what', 'where', 'when', 'why', 'how']);
const NEGATION_WORDS = new Set(['not', 'no', 'never']);
const AUXILIARIES = new Set([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did',
]);
const FILLERS = new Set(['um', 'uh']);

const CONTRACTIONS: Record<string, string[]> = {
  "don't": ['do', 'not'],
  dont: ['do', 'not'],
  "doesn't": ['does', 'not'],
  doesnt: ['does', 'not'],
  "didn't": ['did', 'not'],
  didnt: ['did', 'not'],
  "can't": ['cannot'],
  cant: ['cannot'],
  "won't": ['do', 'not'],
  wont: ['do', 'not'],
  "isn't": ['is', 'not'],
  isnt: ['is', 'not'],
  "aren't": ['are', 'not'],
  arent: ['are', 'not'],
  "wasn't": ['was', 'not'],
  wasnt: ['was', 'not'],
  "weren't": ['were', 'not'],
  werent: ['were', 'not'],
  "i'm": ['i', 'am'],
  im: ['i', 'am'],
  "i've": ['i', 'have'],
  "i'll": ['i', 'will'],
  "you're": ['you', 'are'],
  youre: ['you', 'are'],
  "you've": ['you', 'have'],
  "you'll": ['you', 'will'],
  "we're": ['we', 'are'],
  "we'll": ['we', 'will'],
  "they're": ['they', 'are'],
  "they'll": ['they', 'will'],
  "he's": ['he', 'is'],
  "she's": ['she', 'is'],
  "it's": ['it', 'is'],
  "that's": ['that', 'is'],
  "what's": ['what', 'is'],
  whats: ['what', 'is'],
  "where's": ['where', 'is'],
  wheres: ['where', 'is'],
  "who's": ['who', 'is'],
  whos: ['who', 'is'],
  "how's": ['how', 'is'],
  hows: ['how', 'is'],
  "let's": ['let', 'us'],
};

const SILENT_E_PAST = new Set([
  'agreed', 'baked', 'believed', 'cared', 'changed', 'closed', 'compared',
  'continued', 'created', 'danced', 'decided', 'disagreed', 'escaped',
  'excited', 'explained', 'hated', 'hoped', 'improved', 'included',
  'invited', 'liked', 'lived', 'loved', 'measured', 'moved', 'named',
  'noticed', 'opened', 'phoned', 'placed', 'prepared', 'promised',
  'received', 'refused', 'removed', 'saved', 'shared', 'smiled', 'solved',
  'stared', 'stated', 'survived', 'tasted', 'tired', 'typed', 'used',
  'voted', 'waved', 'wiped',
]);

// Words ending in -s that are not plurals, or whose singular means something else.
const NOT_PLURALS = new Set([
  'news', 'series', 'species', 'physics', 'politics', 'economics', 'mathematics', 'maths',
  'always', 'perhaps', 'sometimes', 'clothes', 'glasses', 'goods', 'scissors', 'trousers', 'pants',
]);

// Words ending in -ly that are not "adjective + ly", or whose short form means something else.
const NOT_ADVERBS = new Set([
  'early', 'apply', 'reply', 'supply', 'comply', 'imply', 'multiply', 'italy', 'belly', 'jelly',
  'bully', 'silly', 'jolly', 'rally', 'curly', 'butterfly', 'assembly', 'lovely', 'friendly',
  'likely', 'lonely', 'lively', 'elderly', 'costly', 'daily', 'weekly', 'monthly', 'yearly', 'hourly',
]);

// Short adjectives whose comparative doubles the last letter: big → bigger, biggest.
const DOUBLED_ADJECTIVES = new Set([
  'big', 'hot', 'thin', 'fat', 'wet', 'sad', 'mad', 'red', 'flat', 'slim', 'dim', 'fit', 'glad',
]);

/**
 * Possible base forms of a word using common English rules, most likely first. Empty when the
 * word looks like a base form already. Not as accurate as spaCy but sufficient for sign glossing.
 */
function lemmaCandidates(word: string): string[] {
  const lower = word.toLowerCase();

  // Irregular plurals / past tense
  const irregulars: Record<string, string> = {
    was: 'be',
    were: 'be',
    been: 'be',
    am: 'be',
    is: 'be',
    are: 'be',
    did: 'do',
    does: 'do',
    has: 'have',
    had: 'have',
    went: 'go',
    gone: 'go',
    going: 'go',
    came: 'come',
    coming: 'come',
    saw: 'see',
    seen: 'see',
    seeing: 'see',
    took: 'take',
    taken: 'take',
    taking: 'take',
    made: 'make',
    making: 'make',
    said: 'say',
    saying: 'say',
    got: 'get',
    gotten: 'get',
    getting: 'get',
    worse: 'bad',
    worst: 'bad',
    knew: 'know',
    known: 'know',
    knowing: 'know',
    thought: 'think',
    thinking: 'think',
    told: 'tell',
    telling: 'tell',
    gave: 'give',
    given: 'give',
    giving: 'give',
    found: 'find',
    finding: 'find',
    left: 'leave',
    leaving: 'leave',
    felt: 'feel',
    feeling: 'feel',
    put: 'put',
    let: 'let',
    kept: 'keep',
    keeping: 'keep',
    held: 'hold',
    holding: 'hold',
    wrote: 'write',
    written: 'write',
    writing: 'write',
    ran: 'run',
    running: 'run',
    sat: 'sit',
    sitting: 'sit',
    stood: 'stand',
    standing: 'stand',
    lost: 'lose',
    losing: 'lose',
    paid: 'pay',
    paying: 'pay',
    met: 'meet',
    meeting: 'meet',
    read: 'read',
    spoke: 'speak',
    spoken: 'speak',
    speaking: 'speak',
    broke: 'break',
    broken: 'break',
    breaking: 'break',
    drove: 'drive',
    driven: 'drive',
    driving: 'drive',
    ate: 'eat',
    eaten: 'eat',
    eating: 'eat',
    fell: 'fall',
    fallen: 'fall',
    falling: 'fall',
    grew: 'grow',
    grown: 'grow',
    growing: 'grow',
    wore: 'wear',
    worn: 'wear',
    wearing: 'wear',
    drew: 'draw',
    drawn: 'draw',
    drawing: 'draw',
    sang: 'sing',
    sung: 'sing',
    singing: 'sing',
    swam: 'swim',
    swum: 'swim',
    swimming: 'swim',
    drank: 'drink',
    drunk: 'drink',
    drinking: 'drink',
    began: 'begin',
    begun: 'begin',
    beginning: 'begin',
    rang: 'ring',
    rung: 'ring',
    ringing: 'ring',
    woke: 'wake',
    woken: 'wake',
    waking: 'wake',
    blew: 'blow',
    blown: 'blow',
    blowing: 'blow',
    flew: 'fly',
    flown: 'fly',
    flying: 'fly',
    threw: 'throw',
    thrown: 'throw',
    throwing: 'throw',
    chose: 'choose',
    chosen: 'choose',
    choosing: 'choose',
    froze: 'freeze',
    frozen: 'freeze',
    freezing: 'freeze',
    shook: 'shake',
    shaken: 'shake',
    shaking: 'shake',
    // Words that end in -ed but are NOT past tense
    need: 'need',
    seed: 'seed',
    greed: 'greed',
    speed: 'speed',
    bleed: 'bleed',
    feed: 'feed',
    breed: 'breed',
    proceed: 'proceed',
    exceed: 'exceed',
    precede: 'precede',
    succeed: 'succeed',
  };

  if (irregulars[lower]) {
    return [irregulars[lower]];
  }

  // Progressive forms: "playing" → play, "swimming" → swim, "making" → make. Nouns like
  // "morning" or "thing" are kept.
  if (lower.endsWith('ing') && lower.length > 4) {
    const stem = lower.slice(0, -3);
    if (stem.length < 3 || ING_NOUNS.has(lower)) return [];
    return stemBases(stem);
  }

  // Past tense: -ed
  if (lower.endsWith('ed') && lower.length > 3) {
    if (SILENT_E_PAST.has(lower)) return [lower.slice(0, -1)];
    // studied → study, cried → cry
    if (lower.endsWith('ied') && lower.length > 4) return [lower.slice(0, -3) + 'y'];
    const stem = lower.slice(0, -2);
    return stem.length < 3 ? [] : stemBases(stem);
  }

  if (NOT_PLURALS.has(lower)) return [];
  // studies → study, movies → movie
  if (lower.endsWith('ies') && lower.length > 4) return [lower.slice(0, -3) + 'y', lower.slice(0, -1)];
  // watches → watch, classes → class, boxes → box, but headaches → headache
  if (/(ch|sh|ss|x|z)es$/.test(lower)) return [lower.slice(0, -2), lower.slice(0, -1)];
  // Plural: -s (not -ss). goes → go, shoes → shoe.
  if (lower.endsWith('s') && !lower.endsWith('ss') && lower.length > 3) {
    return lower.endsWith('oes') ? [lower.slice(0, -1), lower.slice(0, -2)] : [lower.slice(0, -1)];
  }

  // Comparative/superlative with a doubled consonant: bigger → big, thinnest → thin.
  // Only for these adjectives, so "butter", "summer" or "manner" are not cut.
  const comparative = lower.match(/^(.+)(.)\2(er|est)$/);
  if (comparative && DOUBLED_ADJECTIVES.has(comparative[1] + comparative[2])) {
    return [comparative[1] + comparative[2]];
  }

  // Adverbs: quickly → quick, happily → happy. Not "early", "apply" or "lovely".
  if (lower.endsWith('ly') && lower.length > 4 && !NOT_ADVERBS.has(lower)) {
    return lower.endsWith('ily') ? [lower.slice(0, -3) + 'y'] : [lower.slice(0, -2)];
  }

  return [];
}

/**
 * Base forms for what is left after taking -ing or -ed off a word, most likely first.
 */
function stemBases(stem: string): string[] {
  // A one-syllable stem ending in one vowel and one consonant ("hat", "jok", "us") comes from a
  // word with a silent e: "hated" → hate. Without the e, the consonant would double ("hatted").
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(stem)) return [`${stem}e`];
  // Doubled consonant: stopped → stop, swimming → swim. But called → call, kissing → kiss, and
  // travelled → travel.
  if (stem.length >= 4 && /([^aeiou])\1$/.test(stem)) {
    if (stem.endsWith('ll')) return [stem, stem.slice(0, -1)];
    return /(ss|ff|zz)$/.test(stem) ? [stem] : [stem.slice(0, -1)];
  }
  return [stem, `${stem}e`];
}

/**
 * The form of a word to sign: the word itself if it has a sign ("news", "boxing"), otherwise a
 * base form with a sign ("books" → book), a recorded one before an online one. With no sign at
 * all, the word is kept as typed, so it is spelled correctly.
 */
function signForm(lower: string, online: boolean): string {
  if (canSign(lower.replace(/'/g, ''), online)) return lower;
  const bases = lemmaCandidates(lower);
  return bases.find((b) => canSign(b, false)) ?? (online ? bases.find((b) => canSign(b, true)) : undefined) ?? lower;
}

/**
 * Convert English text to sign-language gloss tokens.
 *
 * Rules (matching Python nlp.py):
 * - Normalize whitespace
 * - Drop fillers (um, uh, like)
 * - Map pronouns to uppercase gloss
 * - Keep auxiliaries as exact forms
 * - Lemmatize content words
 * - Output uppercase tokens
 */
export function glossify(
  text: string,
  options: {
    removeStopwords?: boolean;
    lemmatize?: boolean;
    dropFillers?: boolean;
    /** Online sign videos can play, so words with only an online sign count as signable. */
    allowOnlineSigns?: boolean;
  } = {}
): GlossResult {
  const {
    removeStopwords = false,
    lemmatize = true,
    dropFillers = true,
    allowOnlineSigns = typeof navigator !== 'undefined' ? navigator.onLine : false,
  } = options;

  const originalText = text;
  const normalizedText = text.trim().replace(/\s+/g, ' ');

  if (!normalizedText) {
    return { originalText, normalizedText, tokens: [], gloss: '' };
  }

  // Simple tokenizer: split on whitespace and expand common contractions
  const rawWords = normalizedText.split(/\s+/).filter(Boolean);
  const words: string[] = [];
  for (const rawWord of rawWords) {
    const stripped = rawWord.replace(/^[^\w']+|[^\w']+$/g, '');
    if (!stripped) continue;
    const lowerStripped = stripped.toLowerCase();
    if (CONTRACTIONS[lowerStripped]) {
      words.push(...CONTRACTIONS[lowerStripped]);
    } else if (lowerStripped.endsWith("'s") && lowerStripped.length > 2) {
      words.push(stripped.slice(0, -2));
    } else {
      words.push(stripped);
    }
  }
  const tokens: string[] = [];

  for (const [position, word] of words.entries()) {
    // Strip leading/trailing punctuation but keep the word
    const cleaned = word.replace(/^[^\w]+|[^\w]+$/g, '');
    if (!cleaned) continue;

    const lower = cleaned.toLowerCase();

    // Drop fillers
    if (dropFillers && FILLERS.has(lower)) continue;

    // Optional stopword filtering (matching Python nlp.py)
    if (removeStopwords && !NEGATION_WORDS.has(lower) && !WH_WORDS.has(lower) && !PRONOUN_MAP[lower] && !AUXILIARIES.has(lower) && lower !== 'name') {
      // A capital "A" after the first word is the letter ("Plan A", "Vitamin A"), not an article.
      if (['a', 'an', 'the'].includes(lower) && !(cleaned === 'A' && position > 0)) continue;
    }

    // Pronoun mapping
    if (PRONOUN_MAP[lower]) {
      tokens.push(PRONOUN_MAP[lower]);
      continue;
    }

    // Auxiliaries — keep exact uppercase form (IS, ARE, DO, etc.) for phrase matching;
    // asset-resolver aliases standalone auxiliaries to BE / DO.
    if (AUXILIARIES.has(lower)) {
      tokens.push(lower.toUpperCase());
      continue;
    }

    // Content words
    // A word is shortened only to a base form that has a sign. A word that is itself a sign
    // ("always", "letter") keeps its form, and a word with no sign is kept as typed, so it is
    // spelled correctly (not S-U-M or T-E-N-N-I).
    let out = lemmatize ? signForm(lower, allowOnlineSigns) : lower;

    out = out.replace(/'/g, '').toUpperCase();

    if (out && out !== '-PRON-') {
      tokens.push(out);
    }
  }

  const gloss = tokens.join(' ');

  return { originalText, normalizedText, tokens, gloss };
}
