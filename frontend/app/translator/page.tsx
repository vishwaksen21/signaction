'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { AlertCircle, Star } from 'lucide-react';
import { TranslatorComposer } from '../../components/translator/translator-composer';
import { SignPlayer } from '../../components/translator/sign-player';
import { PhraseTools } from '../../components/translator/phrase-tools';
import { ShareButton } from '../../components/translator/share-button';
import { Notice } from '../../components/ui/notice';
import { useTranslateText, useTranslateSpeech } from '../../hooks/use-translate';
import { translateTextOffline, isOfflineSTTReady } from '../../lib/offline-translate';
import { translatesOnDevice } from '../../lib/api';
import { isModelCached } from '../../lib/model-cache';
import { isNativeApk } from '../../lib/platform';
import { fade } from '../../lib/motion';
import { PageFrame } from '../../components/page-frame';
import { IS_APP_BUILD } from '../../lib/app-build';
import { useSavedSentences } from '../../lib/saved-sentences';
import { haptic } from '../../lib/haptics';

type Saved = { text: string; sourceText: string; heard: string; tokens: string[]; gestures: string[] };
// The last sentence and its signs, kept while the app is open so switching tabs doesn't lose them.
let saved: Saved | null = null;

export default function TranslatorPage() {
  const [text, setText] = useState(() => saved?.text ?? '');
  // Signs from before a tab switch, shown paused until the next translation.
  const [restored, setRestored] = useState<Saved | null>(() => (saved?.gestures.length ? saved : null));
  const [submittedText, setSubmittedText] = useState('');
  const [offlineResult, setOfflineResult] = useState<any>(null);
  const [isOfflineNetwork, setIsOfflineNetwork] = useState(false);
  const [onDevice, setOnDevice] = useState(false);
  const [speechReadyOffline, setSpeechReadyOffline] = useState(false);
  const initialQueryHandledRef = useRef(false);
  const resultsRef = useRef<HTMLElement>(null);

  const translateText = useTranslateText();
  const translateSpeech = useTranslateSpeech();
  const { addRecent, isSaved, toggleSaved } = useSavedSentences();

  // On phones the signs sit below the input: bring them into view once a translation starts.
  const revealResults = useCallback(() => {
    if (typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() =>
      resultsRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    );
  }, []);

  const runTextTranslation = useCallback(
    (inputText: string) => {
      const trimmed = inputText.trim();
      if (!trimmed) return;
      translateSpeech.reset();
      setOfflineResult(null);
      setRestored(null);
      setSubmittedText(trimmed);
      addRecent(trimmed);
      translateText.mutate(
        { text: trimmed },
        {
          onError: () => {
            // Automatic offline fallback
            const result = translateTextOffline(trimmed);
            setOfflineResult(result);
          },
        }
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- addRecent only writes to storage
    [translateSpeech, translateText]
  );

  useEffect(() => {
    const native = isNativeApk();
    const syncNetwork = () => {
      setIsOfflineNetwork(!navigator.onLine);
      setOnDevice(translatesOnDevice());
      // Speech is also transcribed here once this browser has the speech model.
      isModelCached().then((cached) => cached && setOnDevice(true)).catch(() => {});
    };
    syncNetwork();
    window.addEventListener('online', syncNetwork);
    window.addEventListener('offline', syncNetwork);

    if (native) {
      setSpeechReadyOffline(true);
    } else {
      isOfflineSTTReady()
        .then((ready) => setSpeechReadyOffline(ready))
        .catch(() => {});
    }

    // Handle ?text=... deep link (e.g. from Dictionary "Use in Translator")
    if (!initialQueryHandledRef.current && typeof window !== 'undefined') {
      initialQueryHandledRef.current = true;
      const params = new URLSearchParams(window.location.search);
      const qText = params.get('text')?.trim();
      if (qText) {
        setText(qText);
        runTextTranslation(qText);
      }
    }

    return () => {
      window.removeEventListener('online', syncNetwork);
      window.removeEventListener('offline', syncNetwork);
    };
  }, [runTextTranslation]);

  const handleSubmitText = (value?: string) => {
    runTextTranslation(value ?? text);
    revealResults();
  };

  const handleTranslateSpeech = (file: File) => {
    translateText.reset();
    setOfflineResult(null);
    setRestored(null);
    setSubmittedText('');
    translateSpeech.mutate({ file });
    revealResults();
  };

  const active = translateSpeech.data ?? translateText.data;
  const isLoading = translateText.isPending || translateSpeech.isPending;
  const error = offlineResult ? null : ((translateText.error ?? translateSpeech.error) as Error | null);

  // Clear offline result when text changes
  const handleTextChange = useCallback((val: string) => {
    setText(val);
    setOfflineResult(null);
  }, []);

  const showRestored = Boolean(restored && !active && !offlineResult && !isLoading);
  const displayTokens: string[] = active?.tokens ?? offlineResult?.tokens ?? (showRestored ? restored!.tokens : []);
  const displayGestures: string[] = active?.gestures ?? offlineResult?.gestures ?? (showRestored ? restored!.gestures : []);
  const transcript = translateSpeech.data?.transcript?.trim() || (showRestored ? restored!.heard : '');
  const sourceText = transcript || (showRestored ? restored!.sourceText : submittedText);

  useEffect(() => {
    saved = { text, sourceText, heard: transcript, tokens: displayTokens, gestures: displayGestures };
  });
  // What was heard counts as a recent sentence too.
  const heardNow = translateSpeech.data?.transcript?.trim();
  useEffect(() => {
    if (heardNow) addRecent(heardNow);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- addRecent only writes to storage
  }, [heardNow]);
  const hasResult = Boolean(active || offlineResult);
  const emptyResult = hasResult && !isLoading && displayGestures.length === 0;

  return (
    <MotionConfig reducedMotion="user">
      <PageFrame title="Translate" subtitle="English to Indian Sign Language">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12">
            <div className={`flex min-w-0 flex-col gap-4 lg:sticky lg:self-start ${IS_APP_BUILD ? 'lg:top-16' : 'lg:top-28'}`}>
              <TranslatorComposer
                text={text}
                onTextChange={handleTextChange}
                onClear={() => {
                  // Clearing the sentence clears its signs too, so the stage curtains close.
                  translateText.reset();
                  translateSpeech.reset();
                  setRestored(null);
                  setSubmittedText('');
                }}
                onSubmitText={handleSubmitText}
                onSubmitAudio={handleTranslateSpeech}
                loading={isLoading}
                onDevice={onDevice}
                offline={isOfflineNetwork}
                voiceReadyOffline={speechReadyOffline}
              />
              <PhraseTools
                onPick={(phrase) => {
                  setText(phrase);
                  handleSubmitText(phrase);
                }}
              />
            </div>

            <section ref={resultsRef} aria-label="Signs" className="flex min-w-0 scroll-mt-24 flex-col gap-4">
              {error && !isLoading && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={fade}>
                  <Notice
                    tone="danger"
                    icon={<AlertCircle size={16} strokeWidth={1.75} />}
                    action={
                      translateText.error && submittedText ? (
                        <button
                          type="button"
                          onClick={() => runTextTranslation(submittedText)}
                          className="inline-flex min-h-[44px] items-center px-1 font-semibold text-accent"
                        >
                          Try again
                        </button>
                      ) : null
                    }
                  >
                    <span className="text-label">Couldn’t translate.</span> {error.message}
                  </Notice>
                </motion.div>
              )}

              {emptyResult ? (
                <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl bg-fill/[0.08] p-6 text-center">
                  <p className="text-headline text-label">Nothing to sign</p>
                  <p className="mt-1 max-w-[20rem] text-footnote text-label-secondary">
                    {sourceText
                      ? `No signs or letters were found in “${sourceText}”. Only English letters and numbers can be signed.`
                      : 'No speech was recognised in the recording. Try again closer to the microphone.'}
                  </p>
                </div>
              ) : (
                <>
                {sourceText && displayGestures.length > 0 && !isLoading && (
                  <div className="-mb-1 flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-subhead text-label-secondary">“{sourceText}”</p>
                    <div className="flex shrink-0 items-center">
                    <ShareButton text={sourceText} />
                    <button
                      type="button"
                      aria-pressed={isSaved(sourceText)}
                      onClick={() => {
                        haptic('select');
                        toggleSaved(sourceText);
                      }}
                      className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 text-subhead font-semibold transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${isSaved(sourceText) ? 'text-accent' : 'text-label-secondary'}`}
                    >
                      <Star size={18} strokeWidth={2} fill={isSaved(sourceText) ? 'currentColor' : 'none'} aria-hidden="true" />
                      {isSaved(sourceText) ? 'Saved' : 'Save'}
                    </button>
                    </div>
                  </div>
                )}
                <SignPlayer
                  gestures={displayGestures}
                  tokens={displayTokens}
                  sourceText={sourceText}
                  heard={transcript || undefined}
                  loading={isLoading}
                  autoPlay={!showRestored}
                  onFixWord={(from, to) => {
                    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const fixed = sourceText.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), to);
                    setText(fixed);
                    handleSubmitText(fixed);
                  }}
                />
                </>
              )}
            </section>
          </div>
      </PageFrame>
    </MotionConfig>
  );
}
