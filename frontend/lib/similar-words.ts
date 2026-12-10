/**
 * Words with no sign of their own, mapped to a dictionary word with the same meaning.
 *
 * Every target is a sign that ships inside the app, so the mapping works offline too.
 * Plurals and simple verb endings are matched as well ("puppies", "crashed", "weeping").
 * A word that has its own online sign keeps it on the website; see normalizeCasualEnglish.
 *
 * Left out on purpose: words with a second, different meaning ("cap", "fine", "guy", "novel", "sack"),
 * and slang, which lives in casual-english.ts.
 */
export const SIMILAR_WORDS: Record<string, string> = {
  crash: 'accident', collision: 'accident',
  fearful: 'afraid', terrified: 'afraid',
  solo: 'alone',
  enraged: 'angry',
  reply: 'answer', respond: 'answer', response: 'answer',
  enquire: 'ask', inquire: 'ask',
  nasty: 'bad',
  backpack: 'bag', handbag: 'bag', purse: 'bag', luggage: 'bag',
  lavatory: 'bathroom',
  lovely: 'beautiful', stunning: 'beautiful', attractive: 'beautiful',
  finest: 'best',
  ship: 'boat', ferry: 'boat', canoe: 'boat',
  textbook: 'book',
  carton: 'box', crate: 'box',
  courageous: 'brave', fearless: 'brave', bold: 'brave',
  loaf: 'bread',
  farewell: 'bye',
  peaceful: 'calm', relaxed: 'calm',
  automobile: 'car', vehicle: 'car',
  cautious: 'careful',
  kitten: 'cat', kitty: 'cat',
  alter: 'change', modify: 'change',
  chitchat: 'chat',
  shut: 'close',
  chilly: 'cold', freezing: 'cold',
  university: 'college',
  cozy: 'comfortable', cosy: 'comfortable', comfy: 'comfortable',
  nation: 'country',
  weep: 'cry', sob: 'cry',
  supper: 'dinner',
  puppy: 'dog', pup: 'dog', doggy: 'dog', doggo: 'dog',
  sketch: 'draw',
  gown: 'dress', frock: 'dress',
  simple: 'easy',
  dine: 'eat',
  sufficient: 'enough',
  examination: 'exam',
  costly: 'expensive', pricey: 'expensive',
  quarrel: 'fight',
  meal: 'food',
  jungle: 'forest', woods: 'forest',
  receive: 'get', obtain: 'get',
  delighted: 'happy',
  difficult: 'hard', tough: 'hard',
  detest: 'hate',
  migraine: 'headache',
  listen: 'hear',
  assist: 'help',
  house: 'home',
  enormous: 'huge', massive: 'huge', gigantic: 'huge', giant: 'huge',
  wound: 'injury',
  occupation: 'job', profession: 'job',
  pond: 'lake',
  delayed: 'late',
  giggle: 'laugh', chuckle: 'laugh',
  lengthy: 'long',
  create: 'make',
  gentleman: 'man',
  tidy: 'neat',
  neighbour: 'neighbor',
  pleasant: 'nice',
  currently: 'now',
  frequently: 'often',
  ache: 'pain',
  secure: 'safe',
  nap: 'sleep',
  noise: 'sound',
  remain: 'stay',
  halt: 'stop',
  converse: 'talk',
  comprehend: 'understand',
  stroll: 'walk',
  incorrect: 'wrong',
};

/** Words that look like a form of a listed word but mean something else. */
const NOT_A_FORM = new Set(['shipping', 'shipped', 'housing', 'dining']);

/**
 * The dictionary word for `word` (lower case), also for plurals and simple verb endings,
 * with the form that matched. Null when the word is not in the list.
 */
export function findSimilarWord(word: string): { base: string; target: string } | null {
  if (NOT_A_FORM.has(word)) return null;
  const forms = [
    word,
    word.replace(/ies$/, 'y'), // puppies → puppy
    word.replace(/es$/, ''), // crashes → crash
    word.replace(/s$/, ''), // crates → crate
    word.replace(/(.)\1(ed|ing)$/, '$1'), // sobbed → sob
    word.replace(/ed$/, ''), // crashed → crash
    word.replace(/d$/, ''), // created → create
    word.replace(/ing$/, ''), // weeping → weep
    word.replace(/ing$/, 'e'), // creating → create
  ];
  for (const base of forms) {
    if (Object.prototype.hasOwnProperty.call(SIMILAR_WORDS, base)) return { base, target: SIMILAR_WORDS[base] };
  }
  return null;
}
