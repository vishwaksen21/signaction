# SignAction: Questions and Answers (IACIS 2026)

Questions reviewers may ask about the paper *SignAction: A Modular Pipeline for Translating Text and Speech into Indian Sign Language Gestures*, with short answers and the code each answer refers to.

All code below is copied from this repository. File paths are relative to the repository root.

## Contents

1. [The system in one picture](#1-the-system-in-one-picture)
2. [Algorithms and why we chose them](#2-algorithms-and-why-we-chose-them)
3. [Equations, with code](#3-equations-with-code)
4. [Phrase mapping algorithm (Fig. 3)](#4-phrase-mapping-algorithm-fig-3)
5. [Finding a video for each word](#5-finding-a-video-for-each-word)
6. [Machine learning models](#6-machine-learning-models)
7. [Validation and results](#7-validation-and-results)
8. [Speed](#8-speed)
9. [How offline mode works](#9-how-offline-mode-works)
10. [How the Android app is built](#10-how-the-android-app-is-built)
11. [Language and grammar](#11-language-and-grammar)
12. [Data, licences and ethics](#12-data-licences-and-ethics)
13. [Notes where the code differs from the paper](#13-notes-where-the-code-differs-from-the-paper)

---

## 1. The system in one picture

```
Text ─────────────────────────────┐
                                  ▼
Speech → 16 kHz mono → Vosk → English text
                                  ▼
                 Gloss rules (signaction/nlp.py)
                                  ▼
          Phrases + aliases (signaction/lexicon.py)
                                  ▼
   Video lookup → else fingerspelling (signaction/mapping.py,
                                       backend/routes/translator.py)
                                  ▼
             List of sign videos, played in order
```

**Q: Is this really translation?**
No. The output is signed English, word by word. It keeps English word order and does not reorder into ISL grammar. The paper says this in the abstract and the limitations.

**Q: What is new, if it is rule-based?**
We do not claim a new translation method. The contribution is a working, modular system: each stage can be tested on its own, the whole pipeline runs offline on a phone, and it is evaluated on public text.

---

## 2. Algorithms and why we chose them

| Step | Algorithm | Why |
|---|---|---|
| Speech to text | Vosk (built on Kaldi) | Small model, runs offline on a CPU |
| Audio preparation | Polyphase resampling to 16 kHz, 16-bit PCM | Vosk needs 16 kHz mono 16-bit audio |
| Sentence to sign words | Rules plus spaCy lemmatization | No training data needed, predictable, testable |
| Phrases | Greedy longest-match | Simple and fast; only 12 default phrases |
| Finding a video | Dictionary lookup with an in-memory index | Instant; a new sign needs only a new file |
| Word with no video | Fingerspelling | Every word is still shown |
| Stick-figure placeholder | Sine/cosine motion, MD5 mod 4 | Same word always gets the same motion |

**Q: Why not a neural model?**
ISL does not have enough paired video and text data to train a reliable model, training needs GPUs, and we wanted something that runs offline on an ordinary phone. A learned model is future work.

**Q: What other methods exist?**

| Method | Examples | Why we did not use it |
|---|---|---|
| Neural English-to-gloss translation | ISLTranslate, iSign | Needs large paired ISL data and GPUs |
| Generating sign poses or video | Progressive Transformers, Ham2Pose, sign.mt | Heavy models; signs can look unnatural |
| 3D avatars from sign notation | HamNoSys / SiGML, JASigning | Every sign must be written by hand in the notation |
| Other speech recognizers | Whisper, Google Speech | Whisper needs more computing power (it is an optional backend); Google needs internet |

---

## 3. Equations, with code

### Equation (1): the response

R = { tokens: [t₁ … tₖ], gestures: [u₁ … uₖ], gloss: G }

`backend/routes/translator.py`

```python
class TranslateResponse(BaseModel):
    tokens: list[str]
    gestures: list[str]
    gloss: str | None = None
```

- `tokens`: the sign words, for example `HELLO`, `WHAT`, `BE`.
- `gestures`: one video URL per token, so both lists have the same length *k*.
- `gloss`: the whole sign sentence.

**Q: Why do tokens and gestures have the same length?**
They are aligned one-to-one. A spelled word becomes one token per letter, so `PYTHON` adds 6 tokens and 6 URLs.

**Q: Why a list of URLs and not one joined video?**
The browser plays the clips in order, so the server never processes video. Clips can be cached, and the same list works offline.

### Equation (2): resampling to 16 kHz

p = 16000 / gcd(fₛ, 16000), q = fₛ / gcd(fₛ, 16000)

`signaction/audio.py`

```python
def ensure_sample_rate(audio: AudioData, target_sr: int) -> AudioData:
    if audio.sample_rate == target_sr:
        return audio

    # Rational resampling via polyphase filtering.
    gcd = np.gcd(audio.sample_rate, target_sr)
    up = target_sr // gcd          # p
    down = audio.sample_rate // gcd  # q
    resampled = resample_poly(audio.samples, up, down).astype(np.float32)
    return AudioData(samples=resampled, sample_rate=target_sr)
```

**Q: Prove the output is exactly 16 kHz.**
With g = gcd(fₛ, 16000): fₛ · p / q = fₛ · (16000 / g) / (fₛ / g) = 16000.

| Input rate | gcd | p | q |
|---|---|---|---|
| 48 kHz | 16000 | 1 | 3 |
| 44.1 kHz | 100 | 160 | 441 |
| 22.05 kHz | 50 | 320 | 441 |
| 8 kHz | 8000 | 2 | 1 |
| 16 kHz | – | not resampled (first `if`) | |

**Q: Why the gcd?** It gives the smallest whole-number factors, which keeps the filtering cheap.

**Q: What about aliasing?** `resample_poly` applies a low-pass filter that removes content above the new Nyquist frequency (8 kHz) before downsampling.

**Q: Why 16 kHz?** Vosk's model expects mono, 16 kHz, 16-bit PCM audio. 16 kHz keeps speech frequencies up to 8 kHz.

### Equation (3): converting to 16-bit integers

x_pcm = trunc( clip(x, −1, 1) × 32767 )

`signaction/audio.py`

```python
def to_pcm16_bytes(audio: AudioData) -> bytes:
    clipped = np.clip(audio.samples, -1.0, 1.0)
    pcm = (clipped * 32767.0).astype(np.int16)   # astype truncates toward zero
    return pcm.tobytes()
```

**Q: Why 32767 and not 32768?** A 16-bit integer runs from −32768 to 32767. Scaling by 32767 maps +1.0 to 32767 without overflow.

**Q: Why clip first?** Without clipping, a sample of 1.2 becomes 39320, which overflows 16 bits and wraps around to a large negative value: a loud click.

**Q: Why truncate and not round?** The error is under one step (about 0.003% of full scale). Rounding would halve it, but both are negligible for speech recognition.

### Equation (4): pronoun map

g(t) = PRONOUN_MAP[t] if t is in the table, otherwise t in capitals

`signaction/nlp.py`

```python
_PRONOUN_MAP = {
    "i": "ME", "me": "ME", "my": "MY", "mine": "MINE",
    "you": "YOU", "your": "YOUR", "yours": "YOURS",
    "we": "WE", "us": "US", "our": "OUR",
    "they": "THEY", "them": "THEM", "their": "THEIR",
}
...
        if lower in _PRONOUN_MAP:
            out = _PRONOUN_MAP[lower]
        else:
            ...
            out = out.upper()
```

**Q: Why map "I" to ME?** In ISL, "I" and "me" are the same sign, pointing to oneself.

**Q: What about he, she and it?** They are not in the table, so they are only upper-cased; each has its own recorded sign.

**Q: Does this model ISL pronouns?** No. ISL pronouns point to locations in space. Equation (4) only makes word forms match clip names.

### Equation (5): fingerspelling

fingerspell("PYTHON") = ["P", "Y", "T", "H", "O", "N"]

`backend/routes/translator.py` (end of the per-word loop)

```python
            else:
                # Word is not found locally (or offline_only is active).
                # Fingerspell it character by character!
                for char in item.token.upper():
                    if ("A" <= char <= "Z") or ("0" <= char <= "9"):
                        resolved_char = lex.resolve(char)
                        if resolved_char and resolved_char.media_path.exists():
                            tokens_out.append(char)
                            gestures.append(_asset_url_for(resolved_char.media_path,
                                                           assets_dir=settings.assets_dir))
```

The core library has the same rule in `signaction/translate.py`: a word is spelled only if it has no video, is all letters and is longer than one letter.

```python
        if fingerspell_unknown and ("_" not in token) and token.isalpha() and len(token) > 1:
            for letter in _fingerspell_tokens(token):
                ...
```

**Q: What does spelling cost?** One sign per letter. A news sentence needed 74.9 signs on average, against 33.5 for a caption.

### Equation (6): stick-figure wrist motion

w(t) = L_target + m(t), m(t) = [ Aₓ sin(ωₓ t), A_y cos(ω_y t) ]ᵀ, t ∈ [0, N−1], N = 24

`signaction/ai_fallback.py`

```python
def _osc(phase, amp, freq=1.0):
    return np.sin(phase * freq) * amp

def _cos(phase, amp, freq=1.0):
    return np.cos(phase * freq) * amp
...
def generate_ai_fallback_gif(token, out_path, *, size=(W, H),
                             frame_count: int = 24, duration_ms: int = 60) -> Path:
    ...
    for i in range(frame_count):
        ...
            # Smooth phase (ease-in-out via cosine)
            t = i / frame_count
            phase = 0.5 * (1 - math.cos(t * 2 * math.pi * speed_factor)) + phase_offset
            ...
            # Dominant wrist = target landmark + sign-specific oscillation
            r_wrist = target + r_motion_fn(phase)
```

- `target` is L_target: forehead, chin, cheek, chest or neutral space.
- `r_motion_fn` is m(t), built from `_osc` (sine) and `_cos` (cosine), where `amp` is A and `freq` is ω.
- 24 frames × 60 ms = 1.44 s per cycle, drawn on a 320 × 360 canvas.

**Q: What shape does the wrist trace?** A Lissajous curve: an ellipse when the two ω are equal. The code eases the phase (see section 13), so the wrist moves along part of that curve and back.

**Q: How were A and ω chosen?** By hand, for each sign. They have not been checked against real ISL timing.

### Equation (7): picking one of four motions

f = MD5(token) mod 4

`signaction/ai_fallback.py`

```python
def _get_sign(token: str) -> dict:
    t = token.upper().strip()
    if t in _TOKEN_TO_SIGN:
        return _TOKEN_TO_SIGN[t]
    ...
    # Hash-select fallback family so different words look different
    h = int(hashlib.md5(t.encode()).hexdigest(), 16)
    return _FALLBACK_SIGNS[h % 4]
```

The four families: (0) two-handed neutral wave, (1) chest-level arc, (2) forehead tap, (3) forward sweep.

**Q: Why MD5? It is insecure.** It is not used for security. We need a hash that is deterministic (the same word always gets the same motion) and evenly spread. Python's built-in `hash()` changes between runs, so it is not deterministic.

**Q: Is it misleading that many words share a motion?** Yes, which is why these are called placeholders. The REST API never returns them; the app spells unknown words instead.

---

## 4. Phrase mapping algorithm (Fig. 3)

`signaction/lexicon.py`

```python
def apply_phrase_mapping(tokens: list[str], phrases: dict[str, str]) -> list[str]:
    """Greedy longest-match phrase mapping over token list.

    Example: ["THANK", "YOU"] -> ["THANK_YOU"]
    """
    if not tokens:
        return []

    phrase_to_parts: list[tuple[list[str], str]] = []
    for phrase, out in phrases.items():
        parts = phrase.split()
        phrase_to_parts.append((parts, out.replace(" ", "_")))

    phrase_to_parts.sort(key=lambda x: len(x[0]), reverse=True)   # longest first

    i = 0
    out_tokens: list[str] = []
    while i < len(tokens):
        matched = False
        for parts, out in phrase_to_parts:
            n = len(parts)
            if n == 0 or i + n > len(tokens):
                continue
            if tokens[i : i + n] == parts:
                out_tokens.append(out)    # replace the phrase with one sign
                i += n                    # jump past it
                matched = True
                break
        if not matched:
            out_tokens.append(tokens[i])  # keep the word as it is
            i += 1

    return out_tokens
```

Worked example, `THANK YOU MY NAME IS RAVI`:

| Position | Match | Output so far |
|---|---|---|
| THANK | `THANK YOU` | THANK_YOU |
| MY | `MY NAME IS` | THANK_YOU, MY_NAME_IS |
| RAVI | none | THANK_YOU, MY_NAME_IS, RAVI |

**Q: Why "greedy"?** It takes the first, longest match and never goes back.

**Q: Why sort longest first?** So `MY NAME IS` wins over a shorter phrase starting at `MY`.

**Q: Is greedy optimal?** No. With overlapping phrases the first one wins: `EXCUSE ME UNDERSTAND` becomes `EXCUSE_ME UNDERSTAND`. With 12 hand-made phrases this is acceptable.

**Q: Complexity?** At worst n × |P| × m (words × phrases × phrase length). Negligible here.

**Q: Why run phrase mapping twice?** Aliases can create new phrases, so phrases are matched again after them.

`signaction/translate.py`

```python
    tokens = apply_phrase_mapping(tokens, lex_cfg.phrases)
    tokens = apply_aliases(tokens, lex_cfg.aliases)
    tokens = apply_phrase_mapping(tokens, lex_cfg.phrases)
```

---

## 5. Finding a video for each word

Three tiers, tried in order:

1. **Aliases and phrases**: `HI → HELLO`, `ARE → BE`, `DOING → DO`, `THANK YOU → THANK_YOU`.
2. **Video lookup**: is there a file with this word's name?
3. **Fingerspelling**: if not, spell it (equation 5).

**Q: Why does "are" become BE?**
"am", "is" and "are" are forms of one word, and we have one video named BE. `nlp.py` keeps the exact form (`ARE`), and the alias table in `signaction_assets/lexicon.json` maps it:

```json
"ARE": "BE", "IS": "BE", "AM": "BE", "DOING": "DO"
```

Example from the paper: `hello, what are you doing` → `HELLO WHAT BE YOU DO`.

**Q: How do file names match words?** `signaction/mapping.py`

```python
def _norm_key(s: str) -> str:
    s = s.upper().strip().replace(" ", "_")
    s = re.sub(r"[^A-Z0-9_]+", "", s)
    s = re.sub(r"_+", "_", s)
    return s
```

So matching ignores case and symbols. Single letters are searched in `alphabet/` first, longer words in `signs/` first.

**Q: What is the LRU cache keyed on modification time?**

```python
@lru_cache(maxsize=32)
def _build_asset_index(dir_path: str, mtime_ns: int) -> dict[str, Path]:
    ...

index = _build_asset_index(str(d), _dir_mtime_ns(d))
```

The folder index is built once and kept in memory. Because the folder's modification time is part of the cache key, the index is rebuilt automatically when a file is added.

**Q: How do you add a new sign?** Add the video file and, if needed, an alias in `lexicon.json`. No code changes, no retraining.

---

## 6. Machine learning models

We did not train a model. We use pre-trained models:

| Model | Use | Where |
|---|---|---|
| Vosk (Kaldi), `vosk-model-small-en-us-0.15` | Speech to text | Server and Android app, offline |
| spaCy `en_core_web_sm` | Base form of words (lemmatization) | Server |
| GPT-4o-mini, then Gemini 2.5 Flash (optional) | Motion settings for stick-figure placeholders | Only if an API key is set, 8 s timeout each |
| Whisper (optional) | Alternative speech backend | Only if selected |

On the phone, the app uses its own small rules for base forms instead of spaCy.

**Q: Where is the intelligence?** In the speech recognizer, the statistical language model used for lemmatization, and the optional AI suggestions. The translation itself is rule-based on purpose, so it runs offline.

**Q: Will the language model hallucinate motions?** Its values are clamped to fixed ranges before drawing (`_parse_llm_sign_params` in `ai_fallback.py`). They are still not real signs, which is why they are placeholders.

---

## 7. Validation and results

There is no trained model, so there is no training set, test set or accuracy score. We validated the software and measured coverage.

**Automated tests**: 22 tests in 7 modules, all passing, all offline.

| File | Covers |
|---|---|
| `tests/test_nlp.py` | Gloss rules |
| `tests/test_lexicon.py` | Phrase mapping and aliases |
| `tests/test_translate.py` | Fingerspelling unknown words |
| `tests/test_pipeline_smoke.py` | One full pipeline run |
| `tests/test_backend_api.py` | Health, dictionary, text translation, digits spelled offline, empty input, speech |
| `tests/test_llm_client.py` | LLM client with simulated network calls |
| `tests/test_kaggle_integration.py` | Dataset helper |

```bash
pytest -q
```

**Coverage on public text** (offline, no API keys):

| | COCO captions (50) | Wikinews (50) |
|---|---|---|
| Gloss tokens | 518 | 874 |
| Reached a recorded clip | **50.4%** | **32.6%** |
| Fingerspelled | 49.6% | 67.2% |
| Dropped | 0 | 2 words (0.2%) |
| With the online YouTube index | 68.7% | 50.7% |

COCO captions were sampled from the 2017 validation set with random seed 42.

**Q: What does 50.4% mean?** About half of the caption words got a real sign video without internet; almost all the rest were spelled. It measures coverage, not whether the sign is correct.

**Q: Why is news lower?** News has names and topic words (president, shuttle, police) that have no video. The most spelled word in both sets was "the".

**Q: Why not BLEU?** BLEU needs reference translations. There is no annotated reference set for this output; measuring quality needs Deaf signers and benchmarks such as iSign.

**Not measured:** translation accuracy, speech recognition error rate, speed, and testing with Deaf users.

---

## 8. Speed

We did not record hardware timings, so we give no numbers.

- Typed text needs only rules and a cached lookup.
- Speech also needs Vosk decoding on the CPU, which is the main cost.
- Offline, no network request is made, so there is no network delay.
- Clips are cut together; there is no smooth transition between signs.

---

## 9. How offline mode works

The app translates on the device in three cases: it is the Android app with no server configured, the device reports no internet, or a server request fails.

`frontend/lib/api.ts`

```ts
export async function translateText(req: TranslateTextRequest): Promise<TranslateResponse> {
  // Native Android app without a remote API, or the browser reports offline:
  // translate on the device.
  if ((isNativeApp() && !getApiBase()) || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    const { translateTextOffline } = await import('./offline-translate');
    const offlineRes = translateTextOffline(req.text, { allowOnlineFallback: false });
    return { tokens: offlineRes.tokens, gestures: offlineRes.gestures, gloss: offlineRes.gloss };
  }

  try {
    const data = await http<TranslateResponse>('/translate-text', { /* ... */ });
    return { ...data, gestures: (data.gestures || []).map(resolveApiUrl) };
  } catch {
    // Server unreachable: fall back to on-device translation
    const { translateTextOffline } = await import('./offline-translate');
    const offlineRes = translateTextOffline(req.text, { allowOnlineFallback: false });
    return { tokens: offlineRes.tokens, gestures: offlineRes.gestures, gloss: offlineRes.gloss };
  }
}
```

For speech, the same checks apply, and the fallback is Vosk running inside the app (`frontend/lib/vosk-stt.ts`).

**How the app knows it is the app** (`frontend/lib/platform.ts`): it checks for Capacitor's native platform, and the Android app adds `SignActionAPK` to its user agent (`MainActivity.java`):

```ts
if (/SignActionAPK/i.test(navigator.userAgent)) {
  return true;
}
```

**Q: Is anything sent over the network offline?** No. The 347 videos and the speech model are inside the app, and YouTube signs are never used in the app.

---

## 10. How the Android app is built

The app uses the same code as the website. `frontend/build-apk.sh` does the following:

1. Moves the server-only routes aside (they cannot be exported as static files).
2. Exports the Next.js site as static files: `NEXT_EXPORT=true npx next build`.
3. Copies the files into the Android project with Capacitor: `npx cap sync android`.
4. Patches the WebView server so videos can seek and play smoothly.
5. Builds and signs the APK with Gradle: `./gradlew assembleRelease`.
6. Copies the APK to `frontend/public/signaction.apk`, so it can be downloaded from the website.

`frontend/capacitor.config.ts`

```ts
const config: CapacitorConfig = {
  appId: 'com.signaction.app',
  appName: 'SignAction',
  webDir: 'out',
  server: { androidScheme: 'https' },
};
```

The app carries the 347 sign videos and the Vosk model (`vosk-model-small-en-us-0.15`). The current version is 1.4. `public/app-version.json` holds the latest version so the app can tell users when an update is available. There is no iPhone app; iPhone users can use the website.

---

## 11. Language and grammar

**Q: Other languages?** English input only, ISL output only. Vosk has a Hindi model, and the same ISL videos could be reused, so Hindi is possible future work. Dhanjal and Singh handle Hindi and Punjabi to ISL.

**Q: ISL word order?** We keep English subject-verb-object order. ISL commonly uses subject-object-verb and topic-comment structure. Reordering with spaCy's dependency parse is future work.

**Q: Facial expressions and questions?** Each clip shows its own sign's facial expression, but there are no sentence-level markers, such as raised eyebrows held across a question.

**Q: Why is stopword removal off?** Signed conversation needs question words and negations. When it is on, a protected list keeps them:

```python
        if remove_stopwords and t.is_stop:
            if lower in (_NEGATION_WORDS | _WH_WORDS | _PRONOUN_MAP.keys() | _AUXILIARIES | {"name"}):
                pass
            else:
                continue
```

**Q: What are 347, 344, 311 and 308?** 347 indexed files: 36 letters and digits plus 311 words. Three synonym pairs share a recording, so there are 344 distinct recordings, and the word files cover 308 concepts.

---

## 12. Data, licences and ethics

- The 347 clips were collected from public online ISL videos and tutorials. We did not record the source or licence of each file, and some clips show the publisher's logo (paper, limitation 6). Before any wide public release, they must be replaced with licensed recordings by native ISL signers, approved by the Deaf community.
- In online mode, YouTube videos are linked, not copied.
- This was a software-only study: no participants, recordings or personal data. A formal study with Deaf ISL signers is the next step.

---

## 13. Notes where the code differs from the paper

1. **Equation (6) phase easing.** The paper writes sin(ω·t). The code first eases the frame index: `phase = 0.5 * (1 - cos(2π·t·speed_factor)) + phase_offset`, so motion starts and stops smoothly.
2. **Fixed elbow.** Only the wrist follows equation (6). The elbow is a fixed offset from the shoulder for each sign (`r_elbow = R_SHOULDER + r_elbow_off`).
3. **Extra uses of MD5.** Besides `mod 4`, the hash also sets a speed factor (1.0 to 1.6) and a phase offset, so different words in the same family do not look identical:

   ```python
   h = int(hashlib.md5(token_upper.encode()).hexdigest(), 16)
   speed_factor = 1.0 + (h % 5) * 0.15
   phase_offset = (h % 100) / 100.0 * math.pi
   ```
4. **Changes after the paper.** The web and Android apps now also understand casual English and slang (`frontend/lib/casual-english.ts`), map similar words to existing signs (`frontend/lib/similar-words.ts`) and drop "a", "an" and "the". These were not part of the evaluated system.
