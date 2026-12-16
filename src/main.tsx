// Tailwind, the design-system theme tokens and the Inter webfont all live in
// index.css. This import is what pulls the stylesheet into the build.
//
// It is a SIDE-EFFECT import: it binds no names, so nothing references it and
// no tool can tell it is needed by looking at usage. Deleting it does not error
// — the app compiles perfectly and ships with no CSS at all, which is exactly
// what happened. `tests/styling-pipeline.test.ts` now guards it.
import './index.css';

import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import App from './app/App.tsx';
import { queryClient } from './lib/api/queryClient';
import { AuthProvider } from './features/authentication/context/AuthContext';
import PwaLayer from './pwa/PwaLayer';

// `/admin` is the moderation desk, not a screen of the app. It shares this
// bundle and this auth, but it is loaded on demand so the phone build never
// pays for a desk nobody opens from a handset.
const isAdminRoute =
  typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/admin';

const AdminApp = isAdminRoute ? lazy(() => import('./features/admin/AdminApp.tsx')) : null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {AdminApp ? (
      <Suspense fallback={<div style={{ padding: 24, fontFamily: 'Inter, sans-serif' }}>Loading…</div>}>
        <AdminApp />
      </Suspense>
    ) : (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PwaLayer />
          <App />
        </AuthProvider>
      </QueryClientProvider>
    )}
  </StrictMode>,
);
