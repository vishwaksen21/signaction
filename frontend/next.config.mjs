import { readFileSync } from 'fs';

// public/app-version.json is the one place to bump for a new app release. The app bakes its own
// number in at build time and compares it with the copy on the live website to offer updates.
const APP_VERSION = JSON.parse(readFileSync(new URL('./public/app-version.json', import.meta.url), 'utf8')).version;

const BACKEND_URL = process.env.SIGNACTION_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const isExport = process.env.NEXT_EXPORT === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The static export is what ships inside the Android app, so it gets the app's own frame
  // (tab bar, Settings) instead of the website's. NEXT_PUBLIC_APP_BUILD=1 previews it in dev.
  env: {
    NEXT_PUBLIC_APP_BUILD: isExport ? '1' : (process.env.NEXT_PUBLIC_APP_BUILD ?? ''),
    NEXT_PUBLIC_APP_VERSION: String(APP_VERSION),
  },
  ...(isExport ? { output: 'export', images: { unoptimized: true } } : {}),
  ...(isExport ? {} : {
    async headers() {
      return [
        {
          // Sign videos rarely change: let browsers and the CDN keep them for a day instead of
          // asking the server again before every sign.
          source: '/assets/:path*',
          headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
        },
        {
          source: '/sw.js',
          headers: [
            { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
            { key: 'Service-Worker-Allowed', value: '/' },
          ],
        },
        {
          // Read by installed apps (origin https://localhost) to see if a newer version exists.
          source: '/app-version.json',
          headers: [
            { key: 'Access-Control-Allow-Origin', value: '*' },
            { key: 'Cache-Control', value: 'no-cache' },
          ],
        },
        {
          source: '/manifest.json',
          headers: [
            { key: 'Content-Type', value: 'application/manifest+json' },
            { key: 'Cache-Control', value: 'no-cache' },
          ],
        },
      ];
    },
    rewrites: async () => {
      return [
        { source: '/api/translate/:path*', destination: `${BACKEND_URL}/api/translate/:path*` },
      ];
    },
  }),
};

export default nextConfig;
