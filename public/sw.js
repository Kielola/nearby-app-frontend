/* eslint-disable no-undef */
/**
 * The one service worker for Nearby.
 *
 * ## Why there is only one
 *
 * A page is controlled by a single registration. There used to be a second
 * worker here, `firebase-messaging-sw.js`, registered separately for push. Both
 * wanted scope `/`, so whichever registered last won the page and the other's
 * listeners silently did nothing — the classic "push works but offline dies, or
 * the reverse" bug. Caching and push now live in this one file, and
 * `usePushRegistration` borrows *this* registration for `getToken()`.
 *
 * ## What it is allowed to promise
 *
 * Exactly three things, in order of how much they matter to a user in a town
 * with expensive data and unreliable signal:
 *
 *   1. The app opens. The shell is precached at install, and a navigation that
 *      cannot reach the network is served the cached shell.
 *   2. Screens that were already seen still show something. GET responses are
 *      served from cache when the network is unavailable, and replaced by the
 *      live answer the moment it arrives.
 *   3. Photos are not re-downloaded. Vendor images are cached on first view.
 *
 * It does not queue writes for later. Background sync is not implemented on iOS,
 * and a "posted while offline" message that only appears on some devices is
 * worse than an honest offline banner — which the app shows (`OfflineBanner`).
 *
 * ## Where the precache list comes from
 *
 * `scripts/pwa-precache.mjs` runs after `vite build`, hashes every file in
 * `dist/` and rewrites the two placeholders below. In dev they stay undeclared,
 * and the `typeof` guards mean the file still runs — just with nothing
 * precached, which is what you want while `vite` is reloading.
 */

const PRECACHE = (() => {
  try {
    // Replaced by scripts/pwa-precache.mjs with a JSON array. In dev the name is
    // undefined, the ReferenceError is caught, and nothing is precached.
    return __NEARBY_PRECACHE__;
  } catch {
    return [];
  }
})();

const CACHE_VERSION = (() => {
  try {
    // Replaced with a content hash. 'dev' means the build step never ran.
    return __NEARBY_CACHE_VERSION__;
  } catch {
    return 'dev';
  }
})();

const PRECACHE_CACHE = `nearby-precache-${CACHE_VERSION}`;
const API_CACHE = `nearby-api-${CACHE_VERSION}`;
const MEDIA_CACHE = `nearby-media-${CACHE_VERSION}`;

const SHELL = '/index.html';
const NAV_TIMEOUT_MS = 4000;
const API_TIMEOUT_MS = 6000;
const API_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const MEDIA_MAX_ENTRIES = 120;

/** Paths whose responses must never be written to disk. */
const NEVER_CACHE = [
  '/auth/',
  '/notifications/',
  '/admin/',
  'firebase',
  'googleapis.com/identitytoolkit',
  'securetoken',
];

// ── install / activate ──────────────────────────────────────────────────────

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE_CACHE);
      // Individually, not `addAll`: one 404 in the manifest must not fail the
      // whole install and leave the user with no worker at all.
      await Promise.all(
        PRECACHE.map(async (url) => {
          try {
            // `default`, not `reload`: install runs moments after the page has
            // already downloaded these exact files, and hashed filenames cannot
            // be stale. Forcing a revalidation here would double the data cost
            // of a first visit on a metered connection.
            await cache.add(new Request(url, { cache: 'default' }));
          } catch {
            /* a missing icon is not worth a broken install */
          }
        }),
      );
      // No skipWaiting() here on purpose: the waiting worker is what lets the
      // app offer "new version — refresh" instead of changing under the user's
      // feet mid-post. `UpdateBanner` sends SKIP_WAITING when they accept.
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PRECACHE_CACHE, API_CACHE, MEDIA_CACHE]);
      const names = await caches.keys();
      await Promise.all(names.map((name) => (keep.has(name) ? undefined : caches.delete(name))));
      await self.clients.claim();
    })(),
  );
});

// ── fetch ───────────────────────────────────────────────────────────────────

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Mutations are never intercepted: a cached POST is a wrong answer.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (isNeverCached(url)) return;

  if (isApiRequest(url)) {
    event.respondWith(handleApi(request));
    return;
  }

  if (isMedia(url)) {
    event.respondWith(cacheFirst(request, MEDIA_CACHE, { maxEntries: MEDIA_MAX_ENTRIES }));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request, PRECACHE_CACHE));
  }
});

function isNeverCached(url) {
  if (NEVER_CACHE.some((needle) => url.pathname.includes(needle) || url.href.includes(needle))) {
    return true;
  }
  // The push SDK and any range request are the network's business, not ours.
  return url.pathname.endsWith('/sw.js');
}

function isApiRequest(url) {
  if (url.origin === self.location.origin) {
    return /^\/(api|v1|graphql)\b/.test(url.pathname);
  }
  // Cross-origin GETs that are not image CDNs are the API host: the backend is
  // deployed separately from the frontend, so "not us" is the honest test.
  return !isMedia(url);
}

function isMedia(url) {
  return (
    /res\.cloudinary\.com$/.test(url.hostname) ||
    /\.(png|jpe?g|webp|gif|avif|svg|ico)$/i.test(url.pathname) ||
    url.hostname === 'fonts.gstatic.com' ||
    url.hostname === 'fonts.googleapis.com'
  );
}

async function handleNavigation(request) {
  try {
    const fresh = await fetchWithTimeout(request, NAV_TIMEOUT_MS);
    if (fresh && fresh.ok) {
      const cache = await caches.open(PRECACHE_CACHE);
      cache.put(SHELL, fresh.clone());
      return fresh;
    }
  } catch {
    /* offline, or slower than the user is willing to wait */
  }

  const cached = (await caches.match(SHELL, { cacheName: PRECACHE_CACHE })) || (await caches.match(SHELL));
  if (cached) return cached;

  return new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
     <title>Nearby</title>
     <body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#fff;color:#111315">
     <div style="padding:48px 24px;max-width:420px;margin:0 auto;text-align:center">
       <div style="width:56px;height:56px;border-radius:16px;background:#0F8A5F;margin:0 auto 20px"></div>
       <h1 style="font-size:20px;margin:0 0 8px">You are offline</h1>
       <p style="color:#5d6b64;font-size:15px;line-height:1.5;margin:0 0 24px">
         Nearby needs a connection the first time it opens on this device. Reconnect and try again.
       </p>
       <button onclick="location.reload()" style="background:#0F8A5F;color:#fff;border:0;border-radius:10px;padding:12px 20px;font-size:15px;font-weight:600">
         Try again
       </button>
     </div>`,
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

async function handleApi(request) {
  try {
    const fresh = await fetchWithTimeout(request, API_TIMEOUT_MS);
    if (fresh && fresh.ok) {
      const cache = await caches.open(API_CACHE);
      cache.put(request, fresh.clone());
      return fresh;
    }
    if (fresh && !fresh.ok && fresh.status < 500) return fresh;
  } catch {
    /* fall through to the cache */
  }

  const cached = await caches.match(request, { cacheName: API_CACHE });
  if (cached) {
    const age = Date.now() - Date.parse(cached.headers.get('date') || 0);
    // Stale is better than empty for a post someone already read; it is not
    // better than nothing for prices and availability, hence the 24h ceiling.
    if (!Number.isFinite(age) || age < API_MAX_AGE_MS) return cached;
  }

  return new Response(JSON.stringify({ message: 'You are offline.', offline: true }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function cacheFirst(request, cacheName, options) {
  const cached = await caches.match(request, { cacheName });
  if (cached) return cached;

  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    const cache = await caches.open(cacheName);
    cache.put(request, response.clone());
    if (options && options.maxEntries) trimCache(cacheName, options.maxEntries);
  }
  return response;
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

function fetchWithTimeout(request, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

// ── the app's side of the conversation ──────────────────────────────────────

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// ── push ────────────────────────────────────────────────────────────────────

/**
 * Firebase Messaging, loaded from the CDN rather than bundled.
 *
 * `importScripts` is network-bound, so the whole block is guarded: on a cold,
 * offline start the worker must still come up and serve the shell. The config
 * arrives in the registration query string (`registerServiceWorker.ts`) because
 * a worker cannot read `import.meta.env`, and hardcoding it in a public file is
 * how keys end up committed.
 *
 * This is the only place in the worker that is allowed to fail quietly: a
 * missing config means no push, which is a feature the app degrades out of
 * (in-app notifications keep working).
 */
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

  const params = new URL(self.location).searchParams;
  const firebaseConfig = {
    apiKey: params.get('apiKey'),
    authDomain: params.get('authDomain'),
    projectId: params.get('projectId'),
    storageBucket: params.get('storageBucket'),
    messagingSenderId: params.get('messagingSenderId'),
    appId: params.get('appId'),
  };

  if (firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId) {
    firebase.initializeApp(firebaseConfig);
    const messaging = firebase.messaging();

    // The backend already shapes the payload as { notification: { title, body } },
    // so there is nothing to rebuild here.
    messaging.onBackgroundMessage((payload) => {
      const title = (payload.notification && payload.notification.title) || 'Nearby';
      const body = (payload.notification && payload.notification.body) || '';
      const data = payload.data || {};

      self.registration.showNotification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/favicon-32.png',
        tag: data.tag || undefined,
        data: { ...data, url: data.url || '/' },
        vibrate: [80, 40, 80],
      });
    });
  }
} catch {
  /* offline cold start, or a browser without push: caching still works */
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientList) {
        const sameOrigin = new URL(client.url).origin === self.location.origin;
        if (sameOrigin && 'focus' in client) {
          // Focus rather than open a second copy of the app in a new tab.
          await client.focus();
          if ('navigate' in client && target !== '/') {
            try {
              await client.navigate(target);
            } catch {
              /* cross-document navigation is not guaranteed */
            }
          }
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});
