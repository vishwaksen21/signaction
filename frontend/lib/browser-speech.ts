/**
 * Speech recognition built into the browser (Web Speech API: Chrome, Edge, Safari).
 * Words come back as you speak, and accuracy is far better than the small Vosk model.
 * The browser sends the audio to its own speech service (Google in Chrome, Apple in Safari).
 */

export interface BrowserSpeechOptions {
  onPartial?: (text: string) => void;
  onResult?: (text: string) => void;
  /** Recognition stopped for good. The error's name follows getUserMedia's where one fits. */
  onError?: (error: Error) => void;
}

export interface BrowserSpeech {
  start: () => void;
  stop: () => void;
}

function getCtor(): any {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function browserSpeechAvailable(): boolean {
  return Boolean(getCtor());
}

function speechError(code: string): Error {
  switch (code) {
    case 'not-allowed':
      return Object.assign(new Error('Microphone permission refused'), { name: 'NotAllowedError' });
    case 'audio-capture':
      return Object.assign(new Error('No microphone'), { name: 'NotFoundError' });
    case 'network':
      return new Error('Speech recognition needs an internet connection. Try “On this device” instead.');
    case 'service-not-allowed':
      return new Error('This browser’s speech recognition is turned off. Try “On this device” instead.');
    default:
      return new Error('Speech recognition stopped. Tap the microphone to try again.');
  }
}

export function createBrowserSpeech(opts: BrowserSpeechOptions): BrowserSpeech {
  const Ctor = getCtor();
  if (!Ctor) throw new Error('Speech recognition is not available in this browser.');

  // Chrome on Android repeats words in continuous mode, so there it listens one phrase at a time
  // and restarts.
  const continuous = typeof navigator === 'undefined' || !/Android/i.test(navigator.userAgent);
  let lang = 'en-IN'; // Indian English: better with Indian accents
  let wanted = false;
  let rec: any = null;

  const make = () => {
    const r = new Ctor();
    // Final results already passed on in this session. Some browsers send them again.
    const sent = new Set<number>();
    r.lang = lang;
    r.continuous = continuous;
    r.interimResults = true;
    r.maxAlternatives = 1;

    r.onresult = (e: any) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const text = String(res[0]?.transcript || '');
        if (res.isFinal) {
          if (!sent.has(i) && text.trim()) opts.onResult?.(text.trim());
          sent.add(i);
        } else {
          interim += text;
        }
      }
      opts.onPartial?.(interim.trim());
    };

    r.onerror = (e: any) => {
      const code = String(e?.error || '');
      if (code === 'no-speech' || code === 'aborted') return; // silence: onend restarts it
      if (code === 'language-not-supported' && lang !== 'en-US') {
        lang = 'en-US';
        return; // onend restarts it in US English
      }
      wanted = false;
      opts.onError?.(speechError(code));
    };

    // The browser ends a session after a pause or about a minute; keep listening until stopped.
    r.onend = () => {
      if (!wanted) return;
      rec = make();
      try {
        rec.start();
      } catch {
        wanted = false;
        opts.onError?.(speechError(''));
      }
    };
    return r;
  };

  return {
    start() {
      wanted = true;
      rec = make();
      rec.start();
    },
    stop() {
      // Detach first: after stop() the browser still sends a final result for the words the caller
      // has already kept, which would add them a second time.
      wanted = false;
      if (rec) {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try {
          rec.abort();
        } catch {
          // already stopped
        }
      }
      rec = null;
    },
  };
}
