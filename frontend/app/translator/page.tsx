'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { TranslatorComposer } from '../../components/translator/translator-composer';
import { SignPlayer } from '../../components/translator/sign-player';
import { Notice } from '../../components/ui/notice';
import { useTranslateText, useTranslateSpeech } from '../../hooks/use-translate';
import { translateTextOffline, isOfflineSTTReady } from '../../lib/offline-translate';
import { translatesOnDevice } from '../../lib/api';
import { isNativeApk } from '../../lib/platform';
import { fade } from '../../lib/motion';

export default function TranslatorPage() {
  const [text, setText] = useState('');
  const [submittedText, setSubmittedText] = useState('');
  const [offlineResult, setOfflineResult] = useState<any>(null);
  const [isOfflineNetwork, setIsOfflineNetwork] = useState(false);
  const [onDevice, setOnDevice] = useState(false);
  const [speechReadyOffline, setSpeechReadyOffline] = useState(false);
  const initialQueryHandledRef = useRef(false);
  const resultsRef = useRef<HTMLElement>(null);

  const translateText = useTranslateText();
  const translateSpeech = useTranslateSpeech();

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
      setSubmittedText(trimmed);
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
    [translateSpeech, translateText]
  );

  useEffect(() => {
    const native = isNativeApk();
    const syncNetwork = () => {
      setIsOfflineNetwork(!navigator.onLine);
      setOnDevice(translatesOnDevice());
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

  const displayTokens: string[] = active?.tokens ?? offlineResult?.tokens ?? [];
  const displayGestures: string[] = active?.gestures ?? offlineResult?.gestures ?? [];
  const transcript = translateSpeech.data?.transcript?.trim() || '';
  const sourceText = transcript || submittedText;
  const hasResult = Boolean(active || offlineResult);
  const emptyResult = hasResult && !isLoading && displayGestures.length === 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] bg-canvas text-label">
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 lg:px-8 lg:pb-20">
          <header className="mb-6 lg:mb-10">
            <h1 className="text-large-title text-label" style={{ fontSize: 'min(2.125rem, 13vw)' }}>
              Translate
            </h1>
            <p className="mt-1 text-subhead text-label-secondary">English to Indian Sign Language</p>
          </header>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12">
            <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
              <TranslatorComposer
                text={text}
                onTextChange={handleTextChange}
                onSubmitText={handleSubmitText}
                onSubmitAudio={handleTranslateSpeech}
                loading={isLoading}
                onDevice={onDevice}
                offline={isOfflineNetwork}
                voiceReadyOffline={speechReadyOffline}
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
                <SignPlayer
                  gestures={displayGestures}
                  tokens={displayTokens}
                  sourceText={sourceText}
                  heard={transcript || undefined}
                  loading={isLoading}
                />
              )}
            </section>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
