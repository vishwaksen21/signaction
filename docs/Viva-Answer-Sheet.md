# SignAction: Viva Answer Sheet

Content for the written answer sheet. It matches the project report and the viva slides.
Sections: Title, Abstract, Objectives, Methodology, Results, Conclusion.

---

## 1. Title

**SignAction: A Modular Pipeline for Translating Text and Speech into Indian Sign Language Gestures**

---

## 2. Abstract

SignAction turns typed or spoken English into Indian Sign Language (ISL) sign videos.
Speech is first turned into text with Vosk, which works offline. The text is then turned
into ISL gloss words by spaCy and simple rules. Each word is matched to a recorded sign
video. If there is no video, the word is spelled letter by letter (fingerspelling).
No training data and no GPU are needed. The system has a FastAPI backend, a Next.js web app,
and an Android app that works fully offline. It uses 347 sign videos, and all 22 tests pass.

---

## 3. Objectives

1. Turn English text into ISL gloss words using spaCy and rules.
2. Find a recorded sign video for each word, or fingerspell it.
3. Turn speech into text offline using Vosk.
4. Provide a REST API (FastAPI) that any app can use.
5. Build a web app and an Android app that work offline on a normal phone.

---

## 4. Methodology

### 4.1 Flow diagram

```mermaid
flowchart TD
    A([User]) --> B{Input type?}
    B -- Text --> D[English text]
    B -- Speech --> C1[ffmpeg: convert to 16 kHz mono audio]
    C1 --> C2[Vosk: speech to text, offline]
    C2 --> D
    D --> E["Algorithm 1: Gloss generation<br/>spaCy + rules (nlp.py)"]
    E --> F[Gloss words<br/>e.g. HELLO WHAT BE YOU DO]
    F --> G{"Algorithm 2: for each word<br/>(mapping.py)"}
    G -- Recorded video found --> H1[Recorded sign video<br/>311 word signs]
    G -- Not found, online mode --> H2[Online ISL video<br/>7,340-word index]
    G -- Still not found --> H3[Fingerspell<br/>A to Z, 0 to 9 videos]
    H1 --> I[Ordered list of sign videos]
    H2 --> I
    H3 --> I
    I --> J[FastAPI sends JSON response]
    J --> K([App plays signs one by one])
```

**Simple version to draw by hand in the exam:**

```
        ┌──────────────┐        ┌──────────────┐
        │  Text input  │        │ Speech input │
        └──────┬───────┘        └──────┬───────┘
               │                       ▼
               │               ┌───────────────────┐
               │               │ ffmpeg (16 kHz)   │
               │               │ Vosk: speech→text │
               │               └─────────┬─────────┘
               ▼                         │
        ┌────────────────────────────────▼──┐
        │ Algorithm 1: Gloss generation     │
        │ spaCy + rules → HELLO WHAT BE ... │
        └─────────────────┬─────────────────┘
                          ▼
        ┌───────────────────────────────────┐
        │ Algorithm 2: Find sign per word   │
        │ 1. Recorded video                 │
        │ 2. Online ISL video (online mode) │
        │ 3. Fingerspell letters            │
        └─────────────────┬─────────────────┘
                          ▼
        ┌───────────────────────────────────┐
        │ FastAPI response (video list)     │
        └─────────────────┬─────────────────┘
                          ▼
        ┌───────────────────────────────────┐
        │ App plays the signs in order      │
        └───────────────────────────────────┘
```

### 4.2 Algorithm 1: Gloss generation (`nlp.py`)

1. Remove punctuation and fillers (um, uh).
2. Map pronouns (I, me → ME).
3. Lemmatize with spaCy (walked → WALK).
4. Keep question words and "not" (WHAT, WHERE, NOT).
5. Join phrases and apply aliases (THANK_YOU, HI → HELLO).

**Example:** "hello, what are you doing" → `HELLO WHAT BE YOU DO`

### 4.3 Algorithm 2: Asset resolution (`mapping.py`)

For each gloss word, try in this order:

1. **Recorded sign video:** 311 word signs.
2. **Online ISL video:** only in online mode (index of 7,340 words).
3. **Fingerspell:** spell the word with the A–Z and 0–9 letter videos.

**Example:** a name with no video, "vishwak" → `V I S H W A K` (spelled).

### 4.4 Software and tools

| Part | Tool |
|---|---|
| Language | Python 3.11 |
| Backend | FastAPI, Uvicorn |
| Speech to text | Vosk (small English model), ffmpeg |
| NLP | spaCy 3.7 |
| Placeholder animation | Pillow (stick-figure GIF) |
| Web app | Next.js 14.2, React, Tailwind CSS |
| Android app | Capacitor 8.5 |
| Deployment | Docker, Render, Vercel |
| Testing | pytest |

**API endpoints:** `POST /translate-text`, `POST /translate-speech`, `GET /dictionary`,
`GET /placeholder/{token}.gif`, `GET /health`.

---

## 5. Results

- **347 sign videos:** 311 word signs and 36 letter and digit signs.
- **22 / 22 tests pass** across 7 test modules.
- **Coverage test** (offline mode):

| Test text | Gloss words | Recorded sign | With online videos |
|---|---|---|---|
| 50 COCO image captions | 518 | 50.4% | 68.7% |
| 50 Wikinews sentences | 874 | 32.6% | 50.7% |

  Almost all other words were fingerspelled.
- The Android app runs fully offline: all sign videos and the speech model are on the phone.

Note: this measures **coverage** (how many words got a sign), not translation accuracy.

---

## 6. Conclusion

SignAction shows that English can be turned into ISL signs without training data or a GPU,
on a normal phone, offline.

**Limitations:** English word order (not ISL grammar), no facial expressions,
only 311 word signs, not yet tested with Deaf users.

**Future scope:** more licensed sign videos, ISL word order, facial expressions,
a study with Deaf signers, and two-way translation (sign to text).

---

## Tips for writing

- Underline each heading.
- Draw the flow diagram with boxes and arrows. Use the hand-drawn version above.
- If time is short, write Methodology and Results first.
- Say "coverage", not "accuracy".
