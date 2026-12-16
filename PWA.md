# Nearby as an installable app

Nearby ships as a Progressive Web App: it installs to a phone's home screen, opens
full screen with its own icon, receives push notifications, and opens when the
network does not.

This file is the map. The reasoning for each decision lives in comments next to
the code that makes it.

## What exists

| File | What it does |
|---|---|
| `public/manifest.webmanifest` | Name, icons, `display: standalone`, theme colour, start URL |
| `public/sw.js` | The single service worker: precache, offline shell, API and image caching, push |
| `scripts/pwa-precache.mjs` | Runs after `vite build`; hashes `dist/`, fills the worker's precache list |
| `scripts/generate-icons.py` | Draws the icon set into `public/icons/` (Pillow, no source image) |
| `src/pwa/registerServiceWorker.ts` | The one registration, shared by the app and by push |
| `src/pwa/useInstallPrompt.ts` | Install affordance, with dismissal remembered for 14 days |
| `src/pwa/InstallBanner.tsx` | "Keep Nearby on your phone" — button on Android, Share instructions on iOS |
| `src/pwa/UpdateBanner.tsx` | "A new version is ready" — the user decides when to reload |
| `src/pwa/OfflineBanner.tsx` | States the connection honestly instead of failing silently |
| `src/pwa/PwaLayer.tsx` | Mounts the three overlays and registers the worker, once |
| `index.html` | Title, manifest link, theme colour, Apple tags |
| `tests/pwa.test.ts` | 33 checks that fail the day any of this is undone |

## The rules this follows

**One worker per scope.** Caching and push used to be separate workers, both at
`/`. Whichever registered last won, and the other's handlers stopped running. There
is now one file, and `usePushRegistration` borrows its registration for `getToken()`.
`firebase-messaging-sw.js` is deleted and old registrations are unregistered on start.

**The cache is versioned by content, not by date.** `pwa-precache.mjs` hashes every
built file and derives `v<12 hex>` from the result. A deploy that changes one label
does not throw away every user's cache; a deploy that changes code invalidates it.

**Nothing private is ever written to disk.** `POST`/`PATCH`/`DELETE` are never
intercepted, and `/auth/`, `/notifications/`, `/admin/` responses are excluded by
path. Cached API responses expire after 24 hours.

**The worker does not update itself.** It waits. The app tells the user, and
reloads when they agree — otherwise someone writing a comment loses it mid-sentence.

**Nothing is queued for later.** Background sync is not implemented on iOS, and an
offline post that only appears on some phones is worse than an honest banner.

## Building

```bash
npm run build     # vite build && node scripts/pwa-precache.mjs
```

The precache step prints the file count, the total size and the cache version:

```
pwa-precache: 15 files, 1928.3 kB precached, cache vcf4b0b272e92
```

It **fails the build** if the manifest, the worker or any install-critical icon is
missing, and warns above 3 MB of precache — that is the point where a first visit
starts costing users real money on a metered plan.

Regenerating icons (only needed if the mark changes):

```bash
python3 scripts/generate-icons.py    # Windows: python scripts\generate-icons.py
```

## Hosting requirements

Checked in `tests/pwa.test.ts`, configured in `firebase.json` and `netlify.toml`:

- **`/sw.js` must be served with `Cache-Control: no-cache`.** A worker stuck in a
  year-long HTTP cache can never be updated, and every other file's freshness
  depends on it.
- **HTTPS is required.** `register()` throws on `http://`; `localhost` is the only
  exception, which is why LAN testing on `http://192.168.x.x` will not install.
- **The SPA fallback must return `index.html` for deep links** — both hosts already
  do this.

## Verifying a deploy

1. Open the site in Chrome on Android → ⋮ menu shows **Install app**.
2. Install, then turn on airplane mode and open it — the shell must load.
3. Chrome DevTools → Application → Manifest: no errors, icons all resolve.
4. Application → Service Workers: status *activated and is running*.
5. Deploy a change, reopen the app: **"A new version of Nearby is ready."**

## Known limits, stated plainly

- **No app store listing.** Google Play can be reached later by wrapping this same
  build with Bubblewrap (one-time $25). Apple rejects thin website wrappers, so an
  iOS App Store presence is a genuinely separate project.
- **iOS push only works after install**, and installing there is a manual
  Share → Add to Home Screen — no API can prompt for it.
- **Lightweight browsers common in Nigeria (Opera Mini, UC) support little of
  this.** Chrome on Android is the audience this layer genuinely serves.
- **No enforced updates.** A user who never reloads can stay on an old version
  until the next navigation they make.
