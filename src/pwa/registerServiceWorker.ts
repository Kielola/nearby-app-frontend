/**
 * One registration, shared by the app and by push.
 *
 * ## Why this is a module and not three lines in `main.tsx`
 *
 * `getToken()` needs the *same* registration the app is using, and it needs it
 * to carry the Firebase config. Registering from two places produced a subtle
 * bug in an earlier version of this app: `usePushRegistration` registered
 * `/sw.js?apiKey=…` and the app registered `/sw.js`, and the second call
 * replaced the first's script URL. Push then depended on which code ran last.
 *
 * So the URL is built in exactly one function, the promise is memoised, and
 * everyone awaits it.
 */
const SW_PATH = '/sw.js';

let pending: Promise<ServiceWorkerRegistration | undefined> | null = null;

/** True when the app is running as an installed app rather than a browser tab. */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const iOSStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return window.matchMedia?.('(display-mode: standalone)').matches === true || iOSStandalone;
}

/**
 * The Firebase web config, as query parameters.
 *
 * A service worker cannot read `import.meta.env`, and hardcoding these into
 * `public/sw.js` would put them in the repo. They are not secrets — they ship in
 * every bundle anyway — but one source of truth beats two.
 */
export function serviceWorkerUrl(): string {
  const env = import.meta.env;
  const params = new URLSearchParams({
    apiKey: env.VITE_FIREBASE_API_KEY ?? '',
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
    projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
    appId: env.VITE_FIREBASE_APP_ID ?? '',
  });
  return `${SW_PATH}?${params.toString()}`;
}

/**
 * Remove workers from previous releases.
 *
 * `firebase-messaging-sw.js` still exists in browsers that loaded the old build.
 * If it stays registered it competes for scope `/` and can win, which is exactly
 * the failure this consolidation was meant to end.
 */
async function pruneOldWorkers(): Promise<void> {
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations.map((registration) => {
        const script = new URL(registration.active?.scriptURL ?? registration.installing?.scriptURL ?? registration.waiting?.scriptURL ?? self.location.href);
        if (script.pathname !== SW_PATH) return registration.unregister();
        return undefined;
      }),
    );
  } catch {
    /* Registration list is not available in every browser; registering still works. */
  }
}

/**
 * Register the worker and start watching for updates.
 *
 * Called once from `main.tsx`. Safe to call early: registration is queued behind
 * the current page load by the browser itself.
 */
export function registerServiceWorker(): Promise<ServiceWorkerRegistration | undefined> {
  if (pending) return pending;

  pending = (async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return undefined;
    if (!window.isSecureContext) return undefined; // http:// on a LAN IP cannot register

    try {
      await pruneOldWorkers();

      const registration = await navigator.serviceWorker.register(serviceWorkerUrl(), {
        scope: '/',
        updateViaCache: 'none', // the worker itself must never be served from HTTP cache
      });

      // Already waiting: a previous visit downloaded an update and never applied it.
      if (registration.waiting && navigator.serviceWorker.controller) {
        window.dispatchEvent(new Event('nearby:update-available'));
      }

      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          // `controller` is null on the very first install — that is not an
          // update, and telling a new user to "refresh for a new version" is
          // nonsense.
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            window.dispatchEvent(new Event('nearby:update-available'));
          }
        });
      });

      return registration;
    } catch {
      // Registration fails on http, in private modes, and in some embedded
      // webviews. None of those should stop the app from working.
      return undefined;
    }
  })();

  return pending;
}

/** The registration push should use, registering on demand if it has not run yet. */
export async function getServiceWorkerRegistrationForPush(): Promise<
  ServiceWorkerRegistration | undefined
> {
  return pending ?? registerServiceWorker();
}

