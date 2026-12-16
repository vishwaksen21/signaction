/**
 * Casual English → plain English, before a sentence is turned into signs.
 *
 * People type "wassup", "heyyy", "thx", "idk", "omw", "bestie". None of those have a sign, so
 * they used to be spelled out letter by letter. This rewrites them into plain words that do
 * have a sign (or, for a few, the plain word itself). It never touches the sign datasets: every
 * target is ordinary English that the existing translator already understands.
 *
 * Kept deliberately safe:
 * - Only whole words and listed phrases change; anything else is returned exactly as typed.
 * - No guessing at typos (that would turn names like "Hari" into other words).
 * - Words with a literal meaning too ("fire", "sick", "lit", "bet", "tata"), and words that are
 *   also names or other-language words ("Nani", "maa"), are left alone.
 */

import { COMMON_ALIASES, KNOWN_SIGN_TOKENS, getYoutubeVideoUrl } from './asset-resolver';
import { isNativeApk } from './platform';
import { findSimilarWord } from './similar-words';

/** Keys: lower case, apostrophes removed, single spaces. Values: plain English ('' drops the word). */
export const CASUAL_ENGLISH: Record<string, string> = {
  // Greetings
  sup: 'hello how are you',
  wassup: 'hello how are you',
  wasup: 'hello how are you',
  wazzup: 'hello how are you',
  whatsup: 'hello how are you',
  'whats up': 'hello how are you',
  'what up': 'hello how are you',
  wsp: 'hello how are you',
  wsup: 'hello how are you',
  wsg: 'hello how are you',
  yo: 'hello',
  hiya: 'hello',
  heya: 'hello',
  howdy: 'hello',
  helo: 'hello',
  hallo: 'hello',
  hru: 'how are you',
  'how r u': 'how are you',
  'how ru': 'how are you',
  'how are u': 'how are you',
  'r u': 'are you',
  hbu: 'how are you',
  wbu: 'how are you',
  'how about you': 'how are you',
  'what about you': 'how are you',
  wyd: 'what are you doing',
  wya: 'where are you',
  gm: 'good morning',
  gud: 'good',
  'gud morning': 'good morning',
  gn: 'good night',
  gnite: 'good night',
  nite: 'night',

  // Goodbyes
  bai: 'bye',
  bbye: 'bye',
  byebye: 'bye',
  'bye bye': 'bye',
  cya: 'bye',
  'see ya': 'bye',
  'see you later': 'bye',
  'see you soon': 'bye',
  'peace out': 'bye',
  ttyl: 'talk to you later',
  gtg: 'I have to go',
  g2g: 'I have to go',
  'got to go': 'I have to go',
  'gotta go': 'I have to go',
  brb: 'I will come back',
  'be right back': 'I will come back',

  // Thanks, sorry, please, welcome
  thx: 'thank you',
  thnx: 'thank you',
  thanx: 'thank you',
  thnks: 'thank you',
  tq: 'thank you',
  ty: 'thank you',
  tysm: 'thank you',
  tyvm: 'thank you',
  'thank u': 'thank you',
  'thanks a lot': 'thank you',
  'thank you so much': 'thank you',
  'thanks so much': 'thank you',
  np: 'you are welcome',
  'no prob': 'you are welcome',
  'no problem': 'you are welcome',
  nw: 'you are welcome',
  'no worries': 'you are welcome',
  yw: 'you are welcome',
  pls: 'please',
  plz: 'please',
  plss: 'please',
  plis: 'please',
  pliz: 'please',
  sry: 'sorry',
  srry: 'sorry',
  soz: 'sorry',
  sowwy: 'sorry',

  // Yes, no, okay
  yea: 'yes',
  yeah: 'yes',
  yep: 'yes',
  yup: 'yes',
  yas: 'yes',
  yass: 'yes',
  nah: 'no',
  nope: 'no',
  naw: 'no',
  ok: 'okay',
  okie: 'okay',
  okey: 'okay',
  okk: 'okay',
  kk: 'okay',

  // Feelings and reactions
  lol: 'laugh',
  lmao: 'laugh',
  lmfao: 'laugh',
  rofl: 'laugh',
  haha: 'laugh',
  hehe: 'laugh',
  omg: 'oh my god',
  'oh my gosh': 'oh my god',
  ily: 'I love you',
  ilysm: 'I love you',
  luv: 'love',
  slay: 'great',
  bussin: 'great',
  goated: 'great',
  awesome: 'great',
  amazing: 'great',
  fantastic: 'great',
  excellent: 'great',
  superb: 'great',
  wonderful: 'great',
  gr8: 'great',
  terrible: 'bad',
  awful: 'bad',
  horrible: 'bad',
  glad: 'happy',
  joyful: 'happy',
  cheerful: 'happy',
  upset: 'sad',
  unhappy: 'sad',
  mad: 'angry',
  furious: 'angry',
  annoyed: 'angry',
  scared: 'afraid',
  frightened: 'afraid',
  chill: 'calm',
  relax: 'calm',
  cute: 'beautiful',
  gorgeous: 'beautiful',
  sleepy: 'sleep',
  starving: 'hungry',
  famished: 'hungry',

  // People
  bro: 'friend',
  bruh: 'friend',
  bestie: 'friend',
  bff: 'friend',
  homie: 'friend',
  fam: 'friend',
  dude: 'friend',
  buddy: 'friend',
  pal: 'friend',
  mom: 'mother',
  mum: 'mother',
  mommy: 'mother',
  mummy: 'mother',
  mama: 'mother',
  amma: 'mother',
  grandma: 'grandmother',
  granny: 'grandmother',
  dadi: 'grandmother',
  grandpa: 'grandfather',
  granddad: 'grandfather',
  hubby: 'husband',
  wifey: 'wife',
  sis: 'sister',
  yall: 'you all',
  ur: 'your',
  urs: 'yours',

  // Time
  rn: 'now',
  'right now': 'now',
  asap: 'now',
  b4: 'before',
  l8: 'late',
  l8r: 'later',
  '2day': 'today',
  tmrw: 'tomorrow',
  tmr: 'tomorrow',
  tmw: 'tomorrow',
  '2moro': 'tomorrow',
  '2mrw': 'tomorrow',

  // Everyday things
  toilet: 'bathroom',
  washroom: 'bathroom',
  restroom: 'bathroom',
  loo: 'bathroom',
  tv: 'television',
  telly: 'television',
  wifi: 'internet',
  mail: 'email',
  pc: 'computer',
  taxi: 'car',
  cab: 'car',
  uni: 'college',
  bday: 'birthday',
  hbd: 'happy birthday',
  congrats: 'congratulations',
  msg: 'message',
  pic: 'picture',

  // Shortcuts for whole phrases
  idk: 'I do not know',
  dunno: 'I do not know',
  idc: 'I do not care',
  ikr: 'I know right',
  omw: 'on my way',
  hmu: 'call me',
  lmk: 'let me know',
  wdym: 'what do you mean',
  btw: 'by the way',
  irl: 'in real life',
  ofc: 'of course',
  imma: 'I will',
  ima: 'I will',
  wanna: 'want to',
  gonna: 'going to',
  finna: 'going to',
  gotta: 'have to',
  tryna: 'trying to',
  gimme: 'give me',
  lemme: 'let me',
  aint: 'is not',
  cuz: 'because',
  coz: 'because',
  bc: 'because',
  tho: 'though',
  thru: 'through',

  // Fillers that carry no meaning to sign
  ngl: '',
  tbh: '',
  lowkey: '',
  highkey: '',
  fr: '',
  frfr: '',
  'for real': '',
  'no cap': '',
  deadass: '',
  periodt: '',
};

const MAX_PHRASE_WORDS = Math.max(...Object.keys(CASUAL_ENGLISH).map((k) => k.split(' ').length));

/** A word the translator already has a sign or shortcut for. */
function isKnown(word: string): boolean {
  const upper = word.toUpperCase();
  return KNOWN_SIGN_TOKENS.has(upper) || upper in COMMON_ALIASES || word in CASUAL_ENGLISH;
}

/**
 * Undo stretched spellings: "heyyy" → "hey", "goooood" → "good", "byee" → "bye".
 * Only when the result is a word the translator knows, so names are never changed.
 */
function unstretch(word: string): string {
  if (isKnown(word)) return word;
  if (/(.)\1\1/.test(word)) {
    const toTwo = word.replace(/(.)\1{2,}/g, '$1$1');
    if (isKnown(toTwo)) return toTwo;
    const toOne = word.replace(/(.)\1{2,}/g, '$1');
    if (isKnown(toOne) || getYoutubeVideoUrl(toOne)) return toOne;
    if (isKnown(toTwo.replace(/(.)\1$/, '$1'))) return toTwo.replace(/(.)\1$/, '$1');
    return word;
  }
  // A doubled last letter ("hii", "heyy", "okk"), only for words with a local sign or shortcut.
  if (/(.)\1$/.test(word)) {
    const shorter = word.slice(0, -1);
    if (isKnown(shorter)) return shorter;
  }
  return word;
}

export interface CasualChange {
  /** What was typed, e.g. "wassup". */
  from: string;
  /** What it was read as, e.g. "hello how are you"; empty when the word was left out. */
  to: string;
}

/**
 * Rewrites casual English into plain English. Text with nothing to change comes back unchanged.
 * A word with its own online sign ("glad", "taxi") is kept as typed whenever online signs can
 * play, so the exact sign wins; offline it is read as the nearest word with a local sign.
 */
export function normalizeCasualEnglish(
  text: string,
  options: { allowOnlineSigns?: boolean } = {}
): { text: string; changes: CasualChange[] } {
  const allowOnlineSigns =
    options.allowOnlineSigns ??
    (typeof navigator !== 'undefined' ? navigator.onLine && !isNativeApk() : false);
  const words = Array.from(text.matchAll(/[\p{L}\p{N}'’]+/gu)).map((m) => ({
    raw: m[0],
    start: m.index!,
    end: m.index! + m[0].length,
    key: unstretch(m[0].toLowerCase().replace(/['’]/g, '')),
  }));

  const changes: CasualChange[] = [];
  let out = '';
  let cursor = 0;
  let i = 0;

  while (i < words.length) {
    let matched = 0;
    let target = '';
    for (let n = Math.min(MAX_PHRASE_WORDS, words.length - i); n >= 1; n--) {
      const key = words.slice(i, i + n).map((w) => w.key).join(' ');
      if (key in CASUAL_ENGLISH && !(allowOnlineSigns && getYoutubeVideoUrl(key))) {
        matched = n;
        target = CASUAL_ENGLISH[key];
        break;
      }
    }

    const word = words[i];
    if (!matched) {
      // A plain word with no sign of its own: use a dictionary word with the same meaning,
      // unless the word (or its singular) has its own online sign that can play right now.
      const similar = findSimilarWord(word.key);
      if (similar && !(allowOnlineSigns && (getYoutubeVideoUrl(word.key) || getYoutubeVideoUrl(similar.base)))) {
        matched = 1;
        target = similar.target;
      }
    }
    if (matched) {
      const last = words[i + matched - 1];
      const from = text.slice(word.start, last.end);
      // Don't sign a meaning twice: "wassup, how r u" already reads as "hello how are you".
      if (target && changes.some((c) => ` ${c.to} `.includes(` ${target} `))) target = '';
      changes.push({ from, to: target });
      out += text.slice(cursor, word.start) + target;
      cursor = last.end;
      i += matched;
    } else if (word.key !== word.raw.toLowerCase().replace(/['’]/g, '')) {
      // A stretched word like "heyyy" with no shortcut of its own: use the plain spelling.
      changes.push({ from: word.raw, to: word.key });
      out += text.slice(cursor, word.start) + word.key;
      cursor = word.end;
      i += 1;
    } else {
      i += 1;
    }
  }

  if (!changes.length) return { text, changes };
  return { text: (out + text.slice(cursor)).replace(/\s+/g, ' ').trim(), changes };
}
