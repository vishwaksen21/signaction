'use client';

import { useSyncExternalStore } from 'react';

/**
 * Small interface sounds, made in the browser (no sound files): the speed knob's click, the
 * calendar page tearing, a flash card flipping, a stamp landing, a whoosh. One switch, kept on
 * this device, turns them all off.
 */

const KEY = 'signaction-sounds';
const listeners = new Set<() => void>();

export function soundsOn(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundsOn(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // private mode: the choice just isn't kept
  }
  listeners.forEach((l) => l());
}

export function useSoundsOn(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    soundsOn,
    () => true
  );
}

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (!soundsOn()) return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** A burst of filtered noise: the building block of clicks, tears and flips. */
function noise(c: AudioContext, at: number, length: number, freq: number, q: number, volume: number, decay = 5) {
  const len = Math.max(1, Math.floor(c.sampleRate * length));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  const src = c.createBufferSource();
  src.buffer = buf;
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = freq;
  band.Q.value = q;
  const gain = c.createGain();
  gain.gain.value = volume;
  src.connect(band).connect(gain).connect(c.destination);
  src.start(at);
}

function safely(play: (c: AudioContext) => void) {
  try {
    const c = audio();
    if (c) play(c);
  } catch {
    // no sound is fine
  }
}

/** One detent of a dial. */
export function playTick(): void {
  safely((c) => noise(c, c.currentTime, 0.012, 4200, 2.5, 0.35, 8));
}

/** Paper tearing along a perforated line: a run of small rips. */
export function playTear(): void {
  safely((c) => {
    const now = c.currentTime;
    for (let i = 0; i < 9; i++) noise(c, now + i * 0.028 + Math.random() * 0.01, 0.04, 1800 + Math.random() * 1600, 0.9, 0.22, 3);
  });
}

/** A card flipping over. */
export function playFlip(): void {
  safely((c) => {
    noise(c, c.currentTime, 0.09, 900, 0.7, 0.3, 2);
    noise(c, c.currentTime + 0.05, 0.03, 2600, 1.2, 0.18, 6);
  });
}

/** A rubber stamp landing: a low thump with a little paper in it. */
export function playStamp(): void {
  safely((c) => {
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.13);
    noise(c, now, 0.05, 1200, 0.8, 0.25, 4);
  });
}

/** A soft whoosh, for something flying off. */
export function playWhoosh(): void {
  safely((c) => {
    const now = c.currentTime;
    const len = Math.floor(c.sampleRate * 0.35);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 1.2;
    band.frequency.setValueAtTime(500, now);
    band.frequency.exponentialRampToValueAtTime(2600, now + 0.32);
    const gain = c.createGain();
    gain.gain.value = 0.16;
    src.connect(band).connect(gain).connect(c.destination);
    src.start(now);
  });
}
