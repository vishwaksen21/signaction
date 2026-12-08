/** @type {import('next').NextConfig} */

const BACKEND_URL = process.env.SIGNACTION_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const isExport = process.env.NEXT_EXPORT === 'true';

const nextConfig = {
  reactStrictMode: true,
  // The static export is what ships inside the Android app, so it gets the app's own frame
  // (tab bar, Settings) instead of the website's. NEXT_PUBLIC_APP_BUILD=1 previews it in dev.
  env: {
    NEXT_PUBLIC_APP_BUILD: isExport ? '1' : (process.env.NEXT_PUBLIC_APP_BUILD ?? ''),
  },
  ...(isExport ? { output: 'export', images: { unoptimized: true } } : {}),
  ...(isExport ? {} : {
    async headers() {
      return [
        {
          source: '/sw.js',
          headers: [
            { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
            { key: 'Service-Worker-Allowed', value: '/' },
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
