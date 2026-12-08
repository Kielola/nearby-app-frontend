import { useEffect } from 'react';
import { auth } from '../../firebase';
import { apiRequest } from '../../lib/api/httpClient';

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined;

/**
 * Register this browser for push, once per signed-in session.
 *
 * Deliberately quiet about every failure. Push is an extra; a browser that
 * refuses notifications, a missing VAPID key or an old Safari must not produce
 * an error the user has to dismiss. If registration does not happen, in-app
 * notifications still work — that is the fallback, and it is a real one.
 *
 * Requires two things that are configuration, not code:
 *   1. `VITE_FIREBASE_VAPID_KEY` (Firebase Console → Cloud Messaging → Web Push
 *      certificates).
 *   2. This browser must support service workers and messaging, which
 *      `isSupported()` checks rather than assuming.
 */
export function usePushRegistration(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !VAPID_KEY) return;
    let cancelled = false;

    void (async () => {
      try {
        // Loaded on demand: messaging is ~50 kB that a person who never enables
        // notifications should not download on a phone data plan.
        const { getMessaging, getToken, isSupported } = await import('firebase/messaging');
        if (!(await isSupported())) return;

        const registration = await navigator.serviceWorker.register(
          `/firebase-messaging-sw.js?${new URLSearchParams({
            apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
            authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
            projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
            storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
            messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
            appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
          }).toString()}`,
        );

        const token = await getToken(getMessaging(), {
          vapidKey: VAPID_KEY,
          serviceWorkerRegistration: registration,
        });
        if (!token || cancelled) return;

        await apiRequest('/notifications/device-tokens', {
          method: 'POST',
          body: { token, platform: 'web' },
        });
      } catch {
        // Not asked for, refused, or unsupported. In-app notifications remain.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled]);
}

/** True once a Firebase user exists — push needs a token to attach the row to. */
export function pushEnabled(user: unknown, signedIn: boolean): boolean {
  return Boolean(user) && signedIn && Boolean(auth.currentUser);
}
