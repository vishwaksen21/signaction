# SignAction: Viva Answer Sheet

Short, simple and easy to remember. Matches the project report and the slides.

> **The whole project in one line:**
> **English in → ISL signs out. Offline. No training. No GPU.**

---

## 1. Title

**SignAction: A Modular Pipeline for Translating Text and Speech into Indian Sign Language Gestures**

---

## 2. Abstract

SignAction changes English into Indian Sign Language (ISL).
The user can **type** or **speak**.
Speech is changed into text by **Vosk**.
Text is changed into **sign words (gloss)** by **spaCy** and simple rules.
Each sign word plays a **sign video**.
If there is no video, the word is **spelled letter by letter**.
It needs **no training data** and **no GPU**.
It runs as a **website** and an **Android app** that works **without internet**.
It has **347 sign videos**, and **all 22 tests pass**.

---

## 3. Objectives

**Remember: Text → Sign → Speech → API → Apps**

1. **Text:** change English into sign words.
2. **Sign:** play a sign video for each word, or spell it.
3. **Speech:** change speech into text, without internet.
4. **API:** make a FastAPI service any app can use.
5. **Apps:** make a website and an Android app that work offline.

---

## 4. Methodology

### 4.1 Flow diagram

**Remember: Input → Text → Sign words → Find sign → Play**

```mermaid
flowchart TD
    A[Type text] --> C[English text]
    B[Speak] --> B1[Vosk changes speech to text]
    B1 --> C
    C --> D[Make sign words<br/>spaCy + rules]
    D --> E{Find a sign<br/>for each word}
    E -- 1st --> F1[Recorded video]
    E -- 2nd --> F2[Online video]
    E -- 3rd --> F3[Spell letters]
    F1 --> G[List of videos]
    F2 --> G
    F3 --> G
    G --> H[App plays signs in order]
```

**Draw this in the exam:**

```
   [ Type ]        [ Speak ]
       │               │
       │               ▼
       │        [ Vosk: speech → text ]
       │               │
       └──────┬────────┘
              ▼
   [ Make sign words (spaCy + rules) ]
              │
              ▼
   [ Find sign: Video → Online → Spell ]
              │
              ▼
   [ FastAPI sends the video list ]
              │
              ▼
   [ App plays the signs ]
```

### 4.2 Algorithm 1: Make sign words (gloss)

**Remember: Clean → Me → Root → Keep → Join**

| Step | What it does | Example |
|---|---|---|
| 1. **Clean** | Remove punctuation and "um", "uh" | "hello," → hello |
| 2. **Me** | Change I / me to ME | I → ME |
| 3. **Root** | Use the root word (spaCy lemma) | walked → WALK |
| 4. **Keep** | Keep question words and "not" | WHAT, WHERE, NOT |
| 5. **Join** | Join phrases, use common names | thank you → THANK_YOU, hi → HELLO |

**Example:** "hello, what are you doing" → **HELLO WHAT BE YOU DO**

### 4.3 Algorithm 2: Find a sign for each word

**Remember: V-O-S = Video → Online → Spell**

1. **Video:** play our recorded sign video (311 words).
2. **Online:** if online, play an ISL video from the internet (7,340 words).
3. **Spell:** if nothing is found, spell it with letter videos (A–Z, 0–9).

**Example:** "vishwak" has no video → **V I S H W A K**

### 4.4 Software and tools

**Remember: back, voice, words, front, phone**

| Part | Tool |
|---|---|
| Back end | **Python 3.11 + FastAPI** |
| Voice | **Vosk + ffmpeg** |
| Words | **spaCy 3.7** |
| Front end | **Next.js + React + Tailwind CSS** |
| Phone | **Capacitor (Android app)** |
| Others | Pillow (stick figure), Docker, Render, Vercel, pytest |

**API endpoints (5):** `/translate-text`, `/translate-speech`, `/dictionary`, `/placeholder`, `/health`

---

## 5. Results

**Remember: 347 = 311 + 36, and 22 out of 22**

- **347 sign videos** = **311** word signs + **36** letters and numbers.
- **22 / 22 tests pass.**
- **Coverage test** (how many words got a recorded sign):

| Text | Got a sign | With online videos |
|---|---|---|
| 50 COCO captions | **50.4%** (about half) | 68.7% |
| 50 Wikinews sentences | **32.6%** (about one third) | 50.7% |

- Almost all other words were spelled.
- The Android app works **fully offline**.

**Remember: captions → half, news → one third.**

Say **"coverage"**, not "accuracy".

---

## 6. Conclusion

SignAction changes English into ISL signs **without training data, without a GPU and without internet**.

**Limitations** (**remember: Order, Face, Few, Users**):
- **Order:** uses English word order, not ISL order.
- **Face:** no facial expressions.
- **Few:** only 311 word signs.
- **Users:** not yet tested with Deaf users.

**Future scope** (**fix the limitations + two-way**):
- More sign videos.
- ISL word order.
- Facial expressions.
- Testing with Deaf users.
- Two-way: sign → text.

---

## Quick revision (read 2 minutes before the exam)

| Topic | Remember |
|---|---|
| One line | English in → ISL signs out, offline |
| Objectives | Text → Sign → Speech → API → Apps |
| Algorithm 1 | Clean → Me → Root → Keep → Join |
| Algorithm 2 | V-O-S: Video → Online → Spell |
| Tools | FastAPI, Vosk, spaCy, Next.js, Capacitor |
| Numbers | 347 = 311 + 36, 22/22 tests |
| Coverage | Captions about half, news about one third |
| Limits | Order, Face, Few, Users |
