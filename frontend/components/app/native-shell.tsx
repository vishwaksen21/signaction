'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { closeTopLayer, isNative, leaveApp, onBackButton, setNativeTheme } from '../../lib/native';
import { useTheme } from '../../lib/theme-context';

const OTHER_TABS = ['/realtime', '/dictionary', '/settings'];

/**
 * Android back button, as in a native app with a tab bar:
 * close an open sheet or dialog → otherwise go back to Translate → on Translate, leave the app.
 * Also keeps the status bar icons readable when the app's theme differs from the phone's.
 */
export function NativeShell() {
  const router = useRouter();
  const { theme } = useTheme();
  const pathname = usePathname() ?? '/';
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  useEffect(() => {
    if (!isNative()) return;
    return onBackButton(() => {
      if (closeTopLayer()) return;
      const path = pathRef.current.replace(/\/+$/, '') || '/';
      if (path === '/') return leaveApp();
      if (OTHER_TABS.includes(path) || path === '/translator') return router.replace('/');
      // A screen opened from a tab goes back to that tab.
      if (window.history.length > 1) router.back();
      else router.replace('/');
    });
  }, [router]);

  useEffect(() => {
    setNativeTheme(theme === 'dark');
  }, [theme]);

  return null;
}
