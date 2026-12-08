import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

// Fail the BUILD, not the browser.
//
// Every VITE_* value is inlined into the bundle at build time. If one is
// missing, Vite substitutes `undefined` and you only find out when a real
// user loads a white screen — the classic "it works locally but the deploy
// is broken" failure. We check up front instead, and name exactly which
// variable is missing.
const REQUIRED_BUILD_ENV = [
  'VITE_API_URL',
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
];

export default defineConfig(({command, mode}) => {
  if (command === 'build') {
    const env = loadEnv(mode, process.cwd(), '');
    const missing = REQUIRED_BUILD_ENV.filter((k) => !env[k]);
    if (missing.length > 0) {
      throw new Error(
        `\n\nMissing required build environment variables: ${missing.join(', ')}\n\n` +
          `Create a .env file in the frontend root (see .env.example), or set these\n` +
          `in your host's build settings, then rebuild. Vite bakes them in at build\n` +
          `time — redeploying alone will not pick them up.\n`,
      );
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    build: {
      // Split the bundle into chunks the browser can fetch in parallel and cache
      // independently, instead of one 1.6 MB file it must re-download in full on
      // every deploy.
      //
      // A note on what this does and does not buy, because it is easy to
      // oversell: splitting does NOT reduce the total bytes parsed, so it is not
      // by itself a fix for slow start-up. What it does is let the ~200 KB of
      // app code that changes on every deploy be cached separately from the
      // ~1.4 MB of dependencies that rarely change, so a returning visitor
      // re-downloads only the former. It also lets the network fetch the vendor
      // chunks concurrently rather than in one long stream.
      //
      // The real start-up win is lazy-loading screens nobody sees on first
      // paint, which is a change to render paths and is tracked separately.
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
            motion: ['motion/react'],
          },
        },
      },
    },
    define: {
      'process.env.GOOGLE_MAPS_PLATFORM_KEY': JSON.stringify(process.env.GOOGLE_MAPS_PLATFORM_KEY || '')
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // The screenshot harness is served from a hosted preview domain, not
      // localhost. Vite rejects unknown Host headers by default (it is a
      // DNS-rebinding guard). This only affects `vite dev` — the production
      // build is a static bundle and never consults this.
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
