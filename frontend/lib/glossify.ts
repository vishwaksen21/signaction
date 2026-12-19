/**
 * JavaScript port of signaction/nlp.py — glossify()
 * Converts English text into sign-language gloss tokens.
 * Pure regex/heuristics, no external NLP dependencies.
 */

import { COMMON_ALIASES, KNOWN_SIGN_TOKENS, PHRASE_WORDS, getYoutubeVideoUrl } from './asset-resolver';

// Nouns that end in -ing: not a verb form, so "building" doesn't become BUILD.
const ING_NOUNS = new Set(['building', 'clothing', 'ceiling', 'wedding', 'pudding', 'something', 'anything', 'everything', 'nothing', 'morning', 'evening', 'spring', 'string', 'king', 'ring', 'thing']);

/** A recorded sign, or an online one, exists for this word. */
function hasSign(word: string): boolean {
  return KNOWN_SIGN_TOKENS.has(word.toUpperCase()) || Boolean(getYoutubeVideoUrl(word));
}

/** The word has a sign itself, through an alias ("looked" → LOOK → SEE), or as part of a
 *  multi-word sign ("mornings" → MORNING, for GOOD MORNING). */
function canSign(word: string): boolean {
  const upper = word.toUpperCase();
  const alias = COMMON_ALIASES[upper];
  return hasSign(word) || (alias !== undefined && hasSign(alias)) || PHRASE_WORDS.has(upper);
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

/**
 * Simple lemmatizer using common English rules.
 * Not as accurate as spaCy but sufficient for sign glossing.
 */
function simpleLemma(word: string): string {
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
    return irregulars[lower];
  }

  // Progressive forms: use the base word only when it has a sign ("playing" → play,
  // "swimming" → swim, "making" → make). Otherwise keep the word: "morning", "thing", "king".
  if (lower.endsWith('ing') && lower.length > 4) {
    const stem = lower.slice(0, -3);
    if (hasSign(lower) || stem.length < 3 || ING_NOUNS.has(lower)) return lower;
    const bases = [stem, `${stem}e`, ...(/(.)\1$/.test(stem) ? [stem.slice(0, -1)] : [])];
    return bases.find(hasSign) ?? lower;
  }

  // Past tense: -ed
  if (lower.endsWith('ed') && lower.length > 3) {
    if (SILENT_E_PAST.has(lower)) {
      return lower.slice(0, -1);
    }
    // Handle -ied → -y (e.g., studied → study, cried → cry)
    if (lower.endsWith('ied') && lower.length > 4) {
      return lower.slice(0, -3) + 'y';
    }
    const base = lower.slice(0, -2);
    if (base.length >= 3) {
      // Handle doubled consonant: stopped → stop
      if (base.length >= 4 && base[base.length - 1] === base[base.length - 2]) {
        return base.slice(0, -1);
      }
      return base;
    }
    return base;
  }

  // Plural: -es
  if (lower.endsWith('ies') && lower.length > 4) {
    return lower.slice(0, -3) + 'y';
  }

  // Plural: -s (not -ss, -sh, -ch, -x)
  if (
    lower.endsWith('s') &&
    !lower.endsWith('ss') &&
    !lower.endsWith('sh') &&
    !lower.endsWith('ch') &&
    !lower.endsWith('x') &&
    lower.length > 3
  ) {
    return lower.slice(0, -1);
  }

  // Comparative/superlative: -er, -est with doubled consonant
  // bigger → big, tallest → tall, thinnest → thin
  // Does NOT strip: mother, father, teacher, water, butter
  if (lower.length > 4 && lower.endsWith('er')) {
    const beforeEr = lower.slice(0, -2);
    if (beforeEr.length >= 3 && beforeEr[beforeEr.length - 1] === beforeEr[beforeEr.length - 2]) {
      return beforeEr.slice(0, -1);
    }
  }
  if (lower.length > 5 && lower.endsWith('est')) {
    const beforeEst = lower.slice(0, -3);
    if (beforeEst.length >= 3 && beforeEst[beforeEst.length - 1] === beforeEst[beforeEst.length - 2]) {
      return beforeEst.slice(0, -1);
    }
  }

  // Adverbs: -ly
  if (lower.endsWith('ly') && lower.length > 4) {
    return lower.slice(0, -2);
  }

  return lower;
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
  } = {}
): GlossResult {
  const {
    removeStopwords = false,
    lemmatize = true,
    dropFillers = true,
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
    let out: string;
    // A word that is itself a sign ("always", "letter", "this") keeps its form: the rules below
    // would otherwise trim it to something with no sign ("alway", "let", "thi").
    if (lemmatize && !KNOWN_SIGN_TOKENS.has(lower.replace(/'/g, '').toUpperCase())) {
      out = simpleLemma(lower);
      // Shorten a word only when the short form has a sign. Otherwise keep it as typed, so
      // "summer" or "tennis" can still play its own sign, or at least is spelled correctly
      // (not S-U-M or T-E-N-N-I).
      if (out !== lower && !canSign(out)) out = lower;
    } else {
      out = lower;
    }

    out = out.replace(/'/g, '').toUpperCase();

    if (out && out !== '-PRON-') {
      tokens.push(out);
    }
  }

  const gloss = tokens.join(' ');

  return { originalText, normalizedText, tokens, gloss };
}
