'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHero } from '../../components/site/page-hero';
import { TranslatorInput } from '../../components/translator-input';
import { GestureSequencePlayer } from '../../components/gesture-sequence-player';
import { TokenChips } from '../../components/token-chips';
import { useTranslateText, useTranslateSpeech } from '../../hooks/use-translate';

export default function YoutubeTranslatorPage() {
  const [text, setText] = useState('');
  const [activeTokenIndex, setActiveTokenIndex] = useState(0);

  const translateText = useTranslateText();
  const translateSpeech = useTranslateSpeech();

  const handleTranslateText = () => {
    translateSpeech.reset();
    setActiveTokenIndex(0);
    translateText.mutate({ text });
  };

  const handleTranslateSpeech = (file: File) => {
    translateText.reset();
    setActiveTokenIndex(0);
    translateSpeech.mutate({ file });
  };

  const active = translateSpeech.data ?? translateText.data;
  const isLoading = translateText.isPending || translateSpeech.isPending;
  const error = (translateText.error ?? translateSpeech.error) as Error | null;

  return (
    <div className="bg-canvas text-label">
      <PageHero size="compact" eyebrow="Video signs" title="Signs from YouTube lessons">
        Type or speak a sentence. Words that aren’t among the 347 recorded signs are looked up in Indian Sign Language
        lessons on YouTube before being spelled. YouTube signs need an internet connection.
      </PageHero>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8"
      >
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <section className="space-y-4">
            <h2 className="text-title-2 text-label">Your sentence</h2>
            <TranslatorInput
              text={text}
              onTextChange={setText}
              onTranslateText={handleTranslateText}
              onTranslateSpeech={handleTranslateSpeech}
              loading={isLoading}
            />
          </section>

          <section className="space-y-4">
            <h2 className="text-title-2 text-label">Signs</h2>
            <div className="flex min-h-[460px] flex-col justify-between rounded-[1.75rem] bg-surface p-5 ring-1 ring-separator/10 sm:p-7">
              {error ? (
                <div role="alert" className="mb-4 rounded-2xl bg-red-50 p-4 text-subhead text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  Translation failed: {error.message || 'Unknown network error. Check backend server connection.'}
                </div>
              ) : (
                active && (
                  <div className="mb-4 space-y-2 border-b border-separator/15 pb-5">
                    <span className="block text-footnote font-semibold text-label-secondary">Signs in this sentence</span>
                    <TokenChips tokens={active.tokens} activeIndex={activeTokenIndex} />
                  </div>
                )
              )}

              <div className="flex flex-1 flex-col justify-center">
                <GestureSequencePlayer
                  gestures={active?.gestures ?? []}
                  tokens={active?.tokens}
                  onIndexChange={setActiveTokenIndex}
                  loading={isLoading}
                />
              </div>
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
}
