'use client';

import { useEffect, useRef } from 'react';
import { App } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';

/** True inside the Android app (Capacitor), false on the website. */
export const isNative = (): boolean => Capacitor.isNativePlatform();

// ---- Android back button ----------------------------------------------------------------
// Open sheets and dialogs register a "close me" callback here. The back button closes the
// most recently opened one before it does anything else (see NativeShell).
const closers: Array<{ current: () => void }> = [];

/** Closes the newest open sheet or dialog. Returns false when nothing was open. */
export function closeTopLayer(): boolean {
  const top = closers[closers.length - 1];
  if (!top) return false;
  top.current();
  return true;
}

/** While `open`, the Android back button calls `onClose` instead of leaving the screen. */
export function useBackToClose(open: boolean, onClose: () => void): void {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => {
    if (!open) return;
    const entry = { current: () => ref.current() };
    closers.push(entry);
    return () => {
      const i = closers.indexOf(entry);
      if (i >= 0) closers.splice(i, 1);
    };
  }, [open]);
}

/** Puts the app in the background, as Android's own back button does on a home screen. */
export function leaveApp(): void {
  App.minimizeApp().catch(() => App.exitApp());
}

export function onBackButton(handler: () => void): () => void {
  const sub = App.addListener('backButton', handler);
  return () => {
    sub.then((s) => s.remove()).catch(() => {});
  };
}

// ---- App going to the background --------------------------------------------------------
/** Calls `handler` when the app goes to the background or the screen locks (and when a website tab is hidden). */
export function useOnBackground(handler: () => void): void {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') ref.current();
    };
    document.addEventListener('visibilitychange', onVisibility);
    const sub = isNative() ? App.addListener('pause', () => ref.current()) : null;
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      sub?.then((s) => s.remove()).catch(() => {});
    };
  }, []);
}

// ---- Native helpers ---------------------------------------------------------------------
// Implemented in android/app/src/main/java/com/signaction/app/NativeShellPlugin.java.
const NativeShellPlugin = registerPlugin<{
  openAppSettings(): Promise<void>;
  setTheme(options: { dark: boolean }): Promise<void>;
}>('NativeShell');

/** Opens SignAction's page in Android Settings, where the microphone can be allowed. */
export function openAppSettings(): void {
  NativeShellPlugin.openAppSettings().catch(() => {});
}

/** Light or dark status bar and navigation bar icons, to match the theme the app is showing. */
export function setNativeTheme(dark: boolean): void {
  if (isNative()) NativeShellPlugin.setTheme({ dark }).catch(() => {});
}
