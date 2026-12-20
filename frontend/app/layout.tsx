import type { Metadata, Viewport } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import './globals.css';
import { Providers } from '../components/providers';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { ServiceWorkerRegister } from '../components/sw-register';
import { TabBar } from '../components/app/tab-bar';
import { UpdatePrompt } from '../components/app/update-prompt';
import { NativeShell } from '../components/app/native-shell';
import { Splash } from '../components/splash';
import { IS_APP_BUILD } from '../lib/app-build';

// Self-hosted at build time, so it also works offline inside the Android app.
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
// Warm, soft serif for the website's big headings (variable: any weight, plus the SOFT axis).
const display = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['SOFT', 'opsz'],
  display: 'swap',
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'SignAction - Sign Language Translator',
  description:
    'Translate text and speech into sign language gestures.',
  keywords: [
    'sign language',
    'ISL',
    'accessibility',
    'translation',
    'offline',
  ],
  authors: [{ name: 'SignAction' }],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'SignAction',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF9F6' },
    { media: '(prefers-color-scheme: dark)', color: '#050B14' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  colorScheme: 'light dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <body
        className={
          IS_APP_BUILD
            ? // `app` switches the colour tokens to the Android app's palette.
              'app min-h-[100dvh] flex flex-col bg-canvas text-label'
            : // `site` switches the colour tokens to the website's blue-only palette.
              'site min-h-[100dvh] flex flex-col bg-canvas text-label'
        }
      >
        <Splash />
        <Providers>
          {IS_APP_BUILD ? (
            // Android app: its own frame, with a tab bar and none of the website's chrome.
            <>
              <main className="flex-1 flex flex-col w-full overflow-x-clip">{children}</main>
              <TabBar />
              <UpdatePrompt />
              <NativeShell />
            </>
          ) : (
            <>
              {/* Top Navigation Bar */}
              <Navbar />

              {/* Main content */}
              <main className="flex-1 flex flex-col w-full overflow-x-clip">
                {children}
              </main>

              <Footer />
            </>
          )}

          {/* Register service worker for offline PWA */}
          <ServiceWorkerRegister />
        </Providers>
      </body>
    </html>
  );
}
