# SignAction: Project Documentation

Last updated: 18 December 2026

## About the project

SignAction turns English, typed or spoken, into Indian Sign Language (ISL) videos that play one sign after another. It runs as a website ([signaction.vercel.app](https://signaction.vercel.app)) and as an Android app.

**The problem.** Many Deaf people in India use ISL as their first language. Most hearing people around them do not know ISL, so simple talks at a shop, a hospital or a bus stop become hard. Hiring an interpreter for every small talk is not possible.

**Who it helps.**

- Hearing people who want to say something to a Deaf person, like family, shop staff, doctors and teachers.
- Deaf people who want to show a hearing person a phrase, or check the sign for a word.
- Learners who want to see how a word is signed.

**What it does, in one line.** You type or say “Where is the hospital?” and the app shows the sign videos in order, with the word under each video. If a word has no sign, the app spells it with finger-spelling, letter by letter.

**Numbers to remember.**

- 347 signs are recorded and stored inside the app, so they work without internet.
- About 7,340 more words can play from online sign videos when the phone is online.
- Any other word is finger-spelled, so every sentence gets some output.

## Features

The app has four main screens: Translate, Live, Dictionary and Settings. The table lists what a user can do on each one.

| Feature | What the user does | Screen |
| --- | --- | --- |
| Text to signs | Types a sentence and presses Enter. The signs play one after another. | Translate |
| Voice to signs | Presses the mic, speaks, and the spoken words are turned into signs. | Translate (Voice) |
| Live mode | Speaks freely. The words appear as text and then play as signs. | Live |
| Speed and replay | Plays signs at 0.5×, 0.75× or 1×, skips back or forward, and replays one sign. | Translate |
| Finger-spelling | Nothing to do. A word without a sign is spelled letter by letter. | Translate |
| “Did you mean?” | Taps the suggested word when a typo was spelled out, for example “freind” becomes “friend”. | Translate |
| Phrasebook | Picks a ready sentence from topics: everyday, hospital, travel, shop. | Translate |
| Emergency | Taps one big button to show urgent phrases like “Call an ambulance” in full screen. | Translate |
| Saved and Recent | Stars a sentence to keep it. The last 20 sentences are kept as Recent. | Phrasebook |
| Share | Sends a link to a sentence. The link opens the website and plays the signs. | Translate |
| Dictionary | Searches all 347 signs and watches any of them, also at half speed. | Dictionary |
| Offline use | Saves the speech model and sign videos once, then uses the app without internet. | Offline setup |
| Light and dark mode | Picks System, Light or Dark. | Settings |

**Website and Android app.** Both use the same code. The Android app keeps everything on the phone, including speech, so it works with no internet. It also checks for a newer version and offers the update.

## How it works

Typed text goes straight into three translation steps. Speech is first turned into text, then follows the same path. For each word, the app uses a recorded sign if it has one, an online sign video next, and finger-spelling last.

```mermaid
flowchart TD
  A[Typed text] --> S1
  B[Voice] --> C["Speech to text<br/>Vosk, on the phone or the server"]
  C --> S1
  S1["1 · Casual words to plain English<br/>casual-english.ts"] --> S2["2 · English to sign words (gloss)<br/>glossify.ts"]
  S2 --> S3["3 · Find a video for each word<br/>asset-resolver.ts"]
  S3 -->|first| R["Recorded sign<br/>347 words, works with no internet"]
  S3 -->|if none, online| O["Online sign video<br/>about 7,340 more words, website only"]
  S3 -->|if neither| F["Finger-spelling<br/>letter signs A to Z"]
  R --> P["Sign player<br/>plays the videos in order, with the word under each"]
  O --> P
  F --> P
```

The three steps are one function, `translateTextOffline`, explained in the next sections. Only the speech step on the website may use the server.

## Technology used

The front end is a Next.js website that also runs as the Android app. A small Python server handles speech for the website.

| Part | Tool | Why it was picked |
| --- | --- | --- |
| Screens and logic | Next.js 14, React 18, TypeScript | One code base for the website and the app. TypeScript finds many mistakes before the code runs. |
| Styling | Tailwind CSS | Fast to style, and the look stays the same on every screen. |
| Animations | Framer Motion | Smooth movement between screens and sheets. |
| Icons | Lucide | Simple, clean icons that match the design. |
| Speech to text in the browser and app | Vosk (vosk-browser) | Works fully offline on the device. The small English model is about 70 MB. |
| Android app | Capacitor 8 | Wraps the built website into a real Android app (APK), with access to phone features like vibration and the back button. |
| Server | Python, FastAPI, Uvicorn | Quick to build APIs, and Python has good speech tools. |
| Speech to text on the server | Vosk (Python) | The same model as the app, so the results match. |
| Sign videos | MP4, H.264, 640×360, no sound | Plays on every phone and browser. Each clip is small, about 30 KB. |
| Website hosting | Vercel | Free, and it publishes the site again on every change to the main branch. |
| Server hosting | Render (free plan, Docker) | Free. The server sleeps when nobody uses it. |
| Code and versions | Git and GitHub | Every change goes on its own branch and is merged by pull request. |

The free server sleeps after some time with no visitors, so the first voice request after a long gap is slow. The app handles this by waking the server as soon as the user opens Voice or Live.

## Project structure

The code lives in one GitHub repository. The front end is in `frontend/`, the server in `backend/`, and the shared Python code in `signaction/`.

| Folder or file | What is inside |
| --- | --- |
| `frontend/app/` | One folder per page: `translator`, `realtime` (Live), `dictionary`, `settings`, `offline-setup`, `privacy`, `about`. |
| `frontend/components/` | Reusable screen parts. `translator/` holds the sign player, the text and voice box, the phrasebook, and the Share button. |
| `frontend/lib/` | The logic with no screens: translation, word rules, speech, caching, saved sentences. Most of the important code is here. |
| `frontend/public/assets/signs/` | The 347 recorded sign videos, one MP4 per word or letter. |
| `frontend/public/models/` | The Vosk speech model for the browser. |
| `frontend/android/` | The Android project made by Capacitor. |
| `frontend/build-apk.sh` | One script that builds the website and packs it into the APK. |
| `backend/` | The FastAPI server: `main.py` starts it, `routes/` holds the API endpoints. |
| `signaction/` | Python code used by the server: word rules (`nlp.py`), translation (`translate.py`) and speech (`stt/`). |
| `signaction_assets/` | The master copy of the sign videos (1280×720) and the list of signs. |
| `tests/` | Python tests for the word rules, the translator and the API. |
| `scripts/` | Helper scripts for preparing sign videos. |
| `Dockerfile`, `render.yaml` | How the server is packed and hosted on Render. |

## Important code explained

The heart of SignAction is one function, `translateTextOffline`, which turns a sentence into a list of video links in three steps. The parts below follow one sentence through the code: **“Thank you my friend, where is the bus?”**

### 1. The main translation function

File: `frontend/lib/offline-translate.ts`

```ts
export function translateTextOffline(text, options = {}) {
  const { assetsBaseUrl = '/assets/signs', allowOnlineFallback = false } = options;

  // Step 1: casual words to plain English.  Step 2: plain English to sign words.
  const glossResult = glossify(normalizeCasualEnglish(text).text, { removeStopwords: true });

  // Step 3: sign words to video links (or finger-spelling).
  const { tokens, gestures } = resolveTokensWithFingerspelling(
    glossResult.tokens, assetsBaseUrl, { allowOnlineFallback });

  return { tokens, gestures, gloss: tokens.join(' ') };
}
```

**In simple words:** this function is the whole pipeline. It calls three helpers, one after another, and gives back two lists. `tokens` are the words shown under the videos. `gestures` are the links to the videos. Everything runs inside the browser or phone, so there is no wait for a server.

### 2. Step 1: casual English to plain English

File: `frontend/lib/casual-english.ts`

```ts
export const CASUAL_ENGLISH = {
  wassup: 'hello how are you',
  thx: 'thank you',
  gm: 'good morning',
  // ... many more
};
```

**In simple words:** people type short forms like “wassup”, “thx” or “heyyy”. These have no sign, so earlier the app spelled them letter by letter. Now a lookup table changes them into plain words that have a sign. It also squeezes stretched words, so “heyyy” becomes “hey”.

Three safety rules keep it from changing what the user meant:

- Only whole words and listed phrases are changed. Everything else stays exactly as typed.
- Words with a real meaning too, like “fire” or “sick”, are left alone.
- If two short forms mean the same thing, like “wassup, how r u”, the meaning is signed only once.

A second table in `similar-words.ts` swaps a word that has no sign for one that does, with the same meaning. For example, “automobile” becomes “car” and “weep” becomes “cry”.

Our example sentence has no casual words, so it passes through unchanged.

### 3. Step 2: English to sign words (gloss)

File: `frontend/lib/glossify.ts`

Sign language does not follow English word for word. Small words like “the” are not signed, and “going” is signed as “go”. The list of sign words is called a **gloss**, written in capitals. `glossify` makes it with simple rules:

1. Split the sentence into words, and open short forms: “don’t” becomes “do not”, “I’m” becomes “I am”.
2. Drop filler words (“um”, “uh”) and the articles “a”, “an”, “the”.
3. Map pronouns to their sign: “I” becomes ME.
4. Turn each other word into its base form, for example “walked” to “walk”, “books” to “book”, “studied” to “study”.
5. Write the result in capitals.

```ts
// A word that is itself a sign keeps its form.
if (lemmatize && !KNOWN_SIGN_TOKENS.has(lower.toUpperCase())) {
  out = simpleLemma(lower);   // "walked" -> "walk"
} else {
  out = lower;                // "bus" stays "bus"
}
```

**In simple words:** before cutting a word down, the code first checks if the full word already has a sign. Without this check, “bus” would lose its “s” and become “bu”, and “always” would become “alway”. Neither has a sign.

The “-ing” rule is also careful. “Playing” becomes “play” only if “play” has a sign. “Morning”, “building” and “king” are kept as they are, because they are not verbs.

Our example becomes: `THANK YOU MY FRIEND WHERE IS BUS` (“the” was dropped).

### 4. Step 3: sign words to videos, or finger-spelling

File: `frontend/lib/asset-resolver.ts`

This step does three things.

**Join phrases.** Some phrases have one sign of their own. A short table joins them:

```ts
const PHRASE_MAPPINGS = [
  { parts: ['THANK', 'YOU'], target: 'THANK_YOU' },
  { parts: ['MY', 'NAME', 'IS'], target: 'MY_NAME_IS' },
  { parts: ['GOOD', 'MORNING'], target: 'GOOD_MORNING' },
  // ...
];
```

**Use one sign for word forms.** A table of aliases points different forms to one sign: IS, ARE and WAS all use BE; HI and HEY use HELLO.

**Find the video for each word,** in this order:

```ts
if (KNOWN_SIGN_TOKENS.has(word)) {
  // 1. A recorded sign inside the app.
  gestures.push(`/assets/signs/${word}.mp4`);
} else if (online && getYoutubeVideoUrl(word)) {
  // 2. An online sign video (website only, when online).
  gestures.push(getYoutubeVideoUrl(word));
} else {
  // 3. No sign: spell it, one letter video at a time.
  for (const letter of word) gestures.push(`/assets/signs/${letter}.mp4`);
}
```

**In simple words:** the app first looks in its own 347 recorded signs. If the word is not there and the user is online, it looks in a list of about 7,340 online sign videos. If both fail, it spells the word with the A to Z letter signs, so the user always sees something.

Our example ends as 6 signs: `THANK_YOU MY FRIEND WHERE BE BUS`. All six are recorded, so this sentence works with no internet. A word like “hospital” has no recorded sign, so offline it is spelled H-O-S-P-I-T-A-L.

### 5. The sign player

File: `frontend/components/translator/sign-player.tsx`

The player shows one video at a time. When a video ends, it moves to the next one:

```ts
const handleEnded = () => {
  setIndex((prev) => {
    if (prev + 1 >= gestures.length) {   // last sign: stop
      setPlaying(false);
      return prev;
    }
    return prev + 1;                     // otherwise: next sign
  });
};
```

**Smooth playback.** A short gap between signs makes a sentence hard to follow. So the player keeps two videos on screen at once: the current one, and the next one, already loaded but hidden. When the current sign ends, the hidden one becomes visible and starts at once:

```tsx
{[index, index + 1].map((i) => (
  <div className={i !== index ? 'opacity-0' : ''}>   {/* next one is hidden */}
    <SignViewer url={gestures[i]} playing={i === index && playing} />
  </div>
))}
```

The player also offers 0.5×, 0.75× and 1× speed, back and forward buttons, and a replay button. Under the video it shows the word, and a strip of all signs in the sentence. Spelled letters are drawn with a dashed border, so the user can tell them apart from real signs.

### 6. Voice to text

Files: `frontend/lib/vosk-stt.ts`, `frontend/lib/api.ts`

Speech is changed to text with **Vosk**, an offline speech tool. Once there is text, it goes through the same `translateTextOffline` as typed text.

```ts
// Use the phone or browser itself when:
const useDevice =
  (isNativeApp() && !serverAddress) ||   // the Android app
  !navigator.onLine ||                   // no internet
  (await isModelCached());               // this browser saved the model already

if (!useDevice) {
  // Website: send the recording to the server, which runs the same Vosk model.
  return await http('/translate-speech', { method: 'POST', body: recording });
}
// Otherwise: Vosk runs right here, in the browser or app.
const transcript = await transcribeAudioFile(recording);
return translateTextOffline(transcript);
```

**In simple words:**

- The Android app always listens on the phone, so it works with no internet.
- The website sends the recording to the server, unless the browser has saved the speech model. Then it works on the device, which is faster and more private.
- If the server fails, the website falls back to the device.
- The speech model is about 70 MB. It is saved once in the browser’s IndexedDB storage (`model-cache.ts`), so it does not download again.

### 7. “Did you mean?”

File: `frontend/lib/suggest.ts`

When a word is spelled out, it may just be a typo. “freind” has no sign, but “friend” does. The app counts how many letter changes turn one word into the other. This count is called the **edit distance**: adding, removing or changing a letter counts 1, and so does swapping two letters next to each other.

```ts
const max = word.length >= 7 ? 2 : 1;         // longer words may have 2 mistakes
for (const candidate of signWords) {
  if (candidate[0] !== word[0]) continue;     // typos rarely change the first letter
  const d = distance(word, candidate, max);
  if (d <= max && (!best || d < best.d)) best = { word: candidate, d };
}
```

**In simple words:** the app looks for the closest word that has a sign, starting with the same letter. It only suggests words that have a sign, so taking the suggestion always gives a real sign. To avoid wrong “fixes”:

- Words shorter than 4 letters are skipped.
- Real words that are in any of our word lists are skipped, like “pizza”.
- Names are skipped: a capitalised word that is not at the start of a sentence, like “Priya”.

Tapping the suggestion fixes the text and translates again.

### 8. Recent and Saved sentences

File: `frontend/lib/saved-sentences.ts`

```ts
const RECENT_KEY = 'sa-recent';   // last 20 sentences
const SAVED_KEY = 'sa-saved';     // up to 50 starred sentences

localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
```

**In simple words:** the lists are kept in `localStorage`, a small storage space inside the browser or app. Nothing is sent to a server. A new sentence goes to the top of the list, and an older copy of the same sentence is removed, even if its capital letters differ. Every screen that shows the lists uses React’s `useSyncExternalStore`. When one screen changes a list, the others update at once, even in another browser tab.

### 9. Share

File: `frontend/components/translator/share-button.tsx`

```ts
const link = `https://signaction.vercel.app/translator?text=${encodeURIComponent(text)}`;

if (navigator.share) await navigator.share({ title: 'SignAction', url: link });  // phone share sheet
else await navigator.clipboard.writeText(link);                                  // copy the link
```

**In simple words:** the button opens the phone’s share menu (WhatsApp and others) with a link. Where there is no share menu, it copies the link and shows “Link copied”. The Translate page reads `?text=` from the link and plays the sentence right away.

## Backend server

The server’s main job today is speech for the website: it takes a voice recording and returns the text and the signs. Typed text no longer goes to the server; it is translated on the device.

It is a Python **FastAPI** app. `backend/main.py` creates the app, allows the website to call it (CORS), serves the sign videos under `/assets`, and adds the routes.

| Endpoint | Method | What it does |
| --- | --- | --- |
| `/health` | GET | Returns `{"status": "ok"}`. The website calls it to wake the server before a voice request. |
| `/translate-speech` | POST | Takes an audio file, turns it into text with Vosk, then into signs. |
| `/translate-text` | POST | Takes text and returns signs. Kept for older clients. |
| `/dictionary` | GET | Lists all recorded signs with their video links. |
| `/assets/...` | GET | Serves the sign video files. |

**How `/translate-speech` works:**

1. Save the uploaded recording to a temporary file.
2. Convert it to WAV with **ffmpeg** if needed, because Vosk reads WAV.
3. Turn the audio into text with Vosk (`transcribe_file`).
4. Make the gloss with `glossify` in `signaction/nlp.py`. This is the Python version of the same rules, using the **spaCy** language library for base word forms.
5. Find a video for each word: a recorded sign, then an online sign, then finger-spelling.
6. Delete the temporary files and return the text, the words and the video links.

```python
@router.post("/translate-speech")
async def translate_speech(file: UploadFile = File(...)):
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty audio file")
    ...
    transcript = transcribe_file(audio_path, backend="vosk")   # speech -> text
    gloss = glossify(transcript)                               # text -> sign words
    ...
    return TranslateSpeechResponse(transcript=transcript, tokens=tokens_out, gestures=gestures)
```

**On the website, the path is:** browser, then a small Next.js route (`frontend/app/translate-speech/route.ts`), then the Python server. The Next.js route forwards the recording and stops waiting after 8 seconds, so the page never hangs.

**Hosting.** The `Dockerfile` builds the server on Python 3.11. It installs ffmpeg and downloads the Vosk model while building. `render.yaml` tells Render to run it on the free plan, with `/health` as the health check.

## Android app

The Android app is the same website, packed inside an Android shell by **Capacitor**. The app ID is `com.signaction.app`, and the current version is 1.6.

**How the APK is built** (`frontend/build-apk.sh`):

1. Move aside the server-only routes, like `translate-speech`. A phone cannot run server code.
2. Build the website as plain files (a “static export”) into the `out/` folder.
3. Put the server-only routes back.
4. Run `npx cap sync android` to copy the `out/` files into the Android project.
5. Fix the app’s local file server, so videos can be skipped to any point (range requests).
6. Run Gradle (`./gradlew assembleRelease`) to build and sign the APK.
7. Copy the APK to `public/signaction.apk`, so the website can offer it for download.

**What is different in the app:**

- The 347 sign videos and the speech model are packed inside the APK, so nothing needs to download.
- The app has no server address, so text and voice are both handled on the phone. It works in airplane mode.
- Online sign videos are not used in the app, so a word is either a recorded sign or finger-spelled. This keeps results the same with or without internet.
- It uses phone features: a short vibration on taps (haptics), and the Android back button to close sheets.
- A bottom tab bar holds Translate, Live, Dictionary and Settings.

**How updates work.** The app’s version number is built into it. When online, the app reads `app-version.json` from the website:

```ts
const res = await fetch('https://signaction.vercel.app/app-version.json');
const data = await res.json();             // { "version": 7, "versionName": "1.6" }
if (data.version > INSTALLED) setLatest(data);   // show "New version available"
```

If the website has a higher number, the app offers the new APK. “Later” hides the message until an even newer version comes out. With no internet, it stays silent.

## Privacy and data

SignAction has no accounts, no ads and no tracking, and typed text never leaves the device. The full policy is on the website at `/privacy`.

| Data | Where it goes | Kept? |
| --- | --- | --- |
| Typed text | Stays on the phone or computer. | No |
| Voice, in the Android app | Stays on the phone. | No |
| Voice, on the website | Sent to the SignAction server to be turned into text, unless the browser has the speech model saved. | No. The server deletes the recording when the text is ready. |
| Recent and saved sentences | Stored on the device only (`localStorage`). | Yes, until the user clears it or uninstalls. |
| Light or dark choice, offline setup | Stored on the device only. | Yes, until cleared. |
| Online sign videos (website only) | Played from YouTube in its privacy mode (`youtube-nocookie.com`). | YouTube’s own policy applies. |
| Update check (app) | Downloads a small version file. Nothing about the user is sent. | No |

The microphone is used only while recording, and only after the user allows it. Because no personal data is asked for or collected, the app can be used at any age.

## Testing

Every change was checked in four ways before it was merged: type checks, a full build, browser tests at phone size, and checks on the built APK.

| Check | Tool | What it proves |
| --- | --- | --- |
| Type check | `tsc` (TypeScript) | No wrong types or missing values in the code. |
| Lint | `next lint` | No common coding mistakes, and React rules are followed. |
| Build | `next build` | Every page builds without errors. |
| Browser tests | Playwright with headless Chrome at 360 to 390 px wide | The real pages work as a user would use them: typing, playing, sheets opening and closing, buttons. |
| APK checks | `aapt2` and `apksigner` | The APK has the right version and package name, and is signed with the project key. |
| Python tests | `pytest`, in the `tests/` folder | The Python word rules, translator and API give the expected output. |

**Sample test cases** (from the browser tests and the code):

| Input | Expected result |
| --- | --- |
| “Thank you my friend, where is the bus?” | 6 signs: THANK_YOU MY FRIEND WHERE BE BUS |
| “wassup” | Read as “hello how are you” and signed, with a note showing how it was read |
| “hospital” in the app, offline | Spelled H-O-S-P-I-T-A-L with letter signs |
| “see you tommorow my freind” | “Did you mean tomorrow” and “Did you mean friend” appear. Tapping one fixes the text. |
| “Priya”, “pizza”, “dinner” | No “Did you mean?”, because they are a name or real words |
| “bus”, “always” | Kept whole, not cut to “bu” or “alway” |
| “playing”, “morning” | “playing” becomes PLAY. “morning” stays as it is. |
| Open `/translator?text=Thank%20you` | The box fills in and the signs play |
| Press Emergency, then Escape or Back | The full-screen sheet opens over the page and closes again |
| Sign changes during playback | The next video is already loaded when it appears |

**Not tested yet:** the real share sheet on a phone, voice with a real microphone in every browser, and a range of Android phone models. These are checked by hand.

## Limitations and future work

The biggest limit is the number of recorded signs: 347 words work offline, and many common words, like “hospital” or “school”, are still finger-spelled.

**Limitations today**

- **Sign count.** Only 347 recorded signs. Online videos add about 7,340 words, but only on the website and only with internet.
- **Grammar.** ISL has its own word order and uses facial expression. SignAction follows the English word order and only drops or simplifies words, so the output is closer to “signed English” than to natural ISL.
- **One way only.** It turns English into signs. It cannot yet read signs from a camera and turn them into text.
- **English only.** Hindi, Telugu and other Indian languages are not supported yet.
- **Website voice needs the server** unless the speech model is saved in the browser, and the free server is slow to wake after a quiet period.
- **Online videos are not checked by us.** They come from public YouTube lessons, so their quality and signing style are not controlled by the project.

**Future work**

1. Add more recorded ISL signs from an openly licensed source, starting with the words people spell most often.
2. A Learn mode with flashcards and short quizzes built from the dictionary.
3. Hindi and Telugu input, starting with a word list for common words.
4. Grammar rules closer to ISL, such as time words first and questions at the end.
5. Sign to text with the camera, using hand and body tracking.
6. A Play Store release with a proper release key and store listing.
