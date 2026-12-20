'use client';

import { useEffect, useState } from 'react';
import { useMotionValue, type MotionValue } from 'framer-motion';
import { isNativeApk } from '../lib/platform';

/**
 * Phones are left out: a second microphone stream can silence the one doing the recognising
 * (iPhone and some Android phones), and the app records through its own path.
 */
function canMeasure(): boolean {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || isNativeApk()) return false;
  const ua = navigator.userAgent;
  const iPadAsMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  return !/Android|iPhone|iPad|iPod/i.test(ua) && !iPadAsMac;
}

/**
 * How loud the microphone is right now, 0 to 1, while `active`. Opens its own listening stream
 * (the page has already been given the microphone by then), so it never asks a second time.
 * `measuring` is false where it can't run, and the caller keeps its plain animation.
 */
export function useMicLevel(active: boolean): { level: MotionValue<number>; measuring: boolean } {
  const level = useMotionValue(0);
  const [measuring, setMeasuring] = useState(false);

  useEffect(() => {
    if (!active || !canMeasure()) return;
    let stopped = false;
    let raf = 0;
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (stopped) return;
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        ctx = new AC();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        let smooth = 0;
        const tick = () => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / data.length);
          const target = Math.min(1, rms * 5);
          // Rise quickly with the voice, fall back gently.
          smooth += (target - smooth) * (target > smooth ? 0.5 : 0.12);
          level.set(smooth);
          raf = requestAnimationFrame(tick);
        };
        setMeasuring(true);
        tick();
      } catch {
        // No level, no problem: the button keeps its usual ripple.
      }
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close().catch(() => {});
      level.set(0);
      setMeasuring(false);
    };
  }, [active, level]);

  return { level, measuring };
}
