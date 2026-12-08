'use client';

import { createContext, useContext, useEffect, useLayoutEffect, useState, ReactNode } from 'react';

type ThemeType = 'dark' | 'light';
export type ThemePreference = 'system' | ThemeType;

interface ThemeContextType {
  /** The theme in effect right now. */
  theme: ThemeType;
  /** What the user chose: a fixed theme, or follow the system. */
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

function applyTheme(theme: ThemeType) {
  const html = document.documentElement;
  html.classList.remove('dark', 'light');
  html.classList.add(theme);
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [systemTheme, setSystemTheme] = useState<ThemeType>('dark');
  const theme: ThemeType = preference === 'system' ? systemTheme : preference;

  // Read the saved choice (none saved = follow the system) before the first paint.
  useLayoutEffect(() => {
    const saved = localStorage.getItem('theme');
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const system: ThemeType = media.matches ? 'dark' : 'light';
    const initial: ThemePreference = saved === 'dark' || saved === 'light' ? saved : 'system';
    setSystemTheme(system);
    setPreferenceState(initial);
    applyTheme(initial === 'system' ? system : initial);
  }, []);

  // Follow the system theme while it can change under us.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystemTheme(media.matches ? 'dark' : 'light');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setPreference = (next: ThemePreference) => {
    if (next === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', next);
    setPreferenceState(next);
  };

  const toggleTheme = () => setPreference(theme === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }

  return context;
}
