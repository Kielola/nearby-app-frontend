/**
 * The installable app: manifest, one worker, and the promises it makes.
 *
 * A PWA fails in ways nobody notices until a user does. The manifest can point
 * at an icon that was never generated; the service worker can cache a POST or an
 * auth response; a second worker can quietly take the scope and kill push. None
 * of that throws, none of it shows up in a build log — it shows up as "the app
 * is broken on my phone".
 *
 * These checks are static on purpose: they run in a second, with no browser, and
 * they fail the day someone reintroduces any of it.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const code = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const manifestRaw = read('public/manifest.webmanifest');
const manifest = JSON.parse(manifestRaw) as {
  name: string;
  short_name: string;
  start_url: string;
  scope: string;
  display: string;
  theme_color: string;
  background_color: string;
  icons: { src: string; sizes: string; purpose?: string }[];
};

const sw = code(read('public/sw.js'));
const indexHtml = read('index.html');
const main = code(read('src/main.tsx'));
const pushHook = code(read('src/features/notifications/usePushRegistration.ts'));
const registration = code(read('src/pwa/registerServiceWorker.ts'));
const installHook = code(read('src/pwa/useInstallPrompt.ts'));
const installBanner = code(read('src/pwa/InstallBanner.tsx'));
const updateBanner = code(read('src/pwa/UpdateBanner.tsx'));
const offlineBanner = code(read('src/pwa/OfflineBanner.tsx'));
const precacheScript = code(read('scripts/pwa-precache.mjs'));
const netlify = read('netlify.toml');
const firebaseHosting = JSON.parse(read('firebase.json')).hosting.headers as {
  source: string;
  headers: { key: string; value: string }[];
}[];

/** Width and height straight out of the PNG header — no image library needed. */
function pngSize(path: string): { width: number; height: number } | null {
  if (!existsSync(join(root, path))) return null;
  const bytes = readFileSync(join(root, path));
  if (bytes.length < 24 || bytes.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') => results.push({ name, pass, detail });

// ── manifest ────────────────────────────────────────────────────────────────
check(
  'the installed app is called Nearby, not the scaffold',
  manifest.name === 'Nearby' && manifest.short_name === 'Nearby',
  'a home-screen icon labelled with a project name is the first thing users see',
);
check(
  'it opens standalone, not as a browser tab',
  manifest.display === 'standalone',
  'display: browser makes "install" nothing more than a bookmark',
);
check(
  'start_url is inside the worker scope',
  manifest.start_url.startsWith('/') && manifest.scope === '/',
  'a start_url outside scope opens without the worker: no offline, no push',
);
check(
  'the theme colour is the brand green',
  manifest.theme_color.toUpperCase() === '#0F8A5F' && manifest.background_color.toUpperCase() === '#FFFFFF',
  'the splash screen flashes the background colour before React mounts',
);
check(
  'there is a maskable icon, not only "any"',
  manifest.icons.some((icon) => icon.purpose === 'maskable'),
  'Android crops non-maskable icons into a white blob inside its circle',
);
check(
  'every icon the manifest promises exists at the right size',
  manifest.icons.every((icon) => {
    const size = pngSize(icon.src.replace(/^\//, 'public/'));
    const [w, h] = icon.sizes.split('x').map(Number);
    return Boolean(size && size.width === w && size.height === h);
  }),
  'a 404 on an icon fails installability silently — the banner just never appears',
);

// ── index.html ──────────────────────────────────────────────────────────────
check(
  'the tab and title are Nearby',
  /<title>Nearby<\/title>/.test(indexHtml) && !/AI Studio/i.test(indexHtml),
  'shipping the scaffold title to users is the sort of thing nobody reports',
);
check(
  'the manifest and theme colour are declared',
  /rel="manifest"/.test(indexHtml) && /name="theme-color"/.test(indexHtml),
  'without the link tag nothing else in the manifest matters',
);
check(
  'iOS gets its own icon tags, because it ignores the manifest icons',
  /apple-touch-icon/.test(indexHtml) && /apple-mobile-web-app-capable/.test(indexHtml),
  'Safari installs nothing and screenshots the page instead',
);

// ── one worker ──────────────────────────────────────────────────────────────
check(
  'there is exactly one service worker in public/',
  !existsSync(join(root, 'public/firebase-messaging-sw.js')),
  'two workers at scope "/" fight; the loser is push or offline, never obviously',
);
check(
  'push borrows the app registration instead of registering its own',
  /getServiceWorkerRegistrationForPush/.test(pushHook) &&
    !/navigator\.serviceWorker\.register/.test(pushHook),
  'a second register() replaces the first registration for the same scope',
);
check(
  'old firebase-messaging-sw.js registrations are unregistered on start',
  /getRegistrations/.test(registration) && /unregister/.test(registration),
  'browsers that loaded the previous build keep the stale worker forever',
);
check(
  'the worker is registered with updateViaCache none',
  /updateViaCache:\s*'none'/.test(registration),
  'a cached sw.js means users stay on an old worker until their HTTP cache expires',
);
check(
  'registration is skipped outside a secure context',
  /isSecureContext/.test(registration),
  'serviceWorker.register() throws on http:// — which is how LAN testing looks',
);

// ── what the worker caches ──────────────────────────────────────────────────
check(
  'only GET requests are intercepted',
  /request\.method !== 'GET'[\s\S]{0,40}return/.test(sw),
  'a cached POST answers a write with someone else’s old result',
);
check(
  'auth, notifications and admin responses are never written to disk',
  /NEVER_CACHE/.test(sw) && /'\/auth\/'/.test(sw) && /'\/notifications\/'/.test(sw) && /'\/admin\/'/.test(sw),
  'a cached admin queue would survive a sign-out on a shared phone',
);
check(
  'the worker never caches itself',
  /sw\.js/.test(sw) && /isNeverCached/.test(sw),
  'a cached worker can never update itself again',
);
check(
  'a navigation that cannot reach the network is served the cached shell',
  /mode === 'navigate'/.test(sw) && /handleNavigation/.test(sw) && /caches\.match\(SHELL/.test(sw),
  'offline must open the app, not the browser’s dinosaur',
);
check(
  'there is a last-resort offline page when even the shell is missing',
  /You are offline/.test(sw),
  'first visit on a dead connection has nothing cached to fall back to',
);
check(
  'cached API responses expire',
  /API_MAX_AGE_MS/.test(sw),
  'an old price served forever is worse than an honest error',
);

// ── updates ─────────────────────────────────────────────────────────────────
check(
  'the worker does not skipWaiting on install',
  !/install'[\s\S]{0,700}self\.skipWaiting\(\)/.test(sw),
  'swapping the app out mid-comment loses what the user typed',
);
check(
  'the app asks the waiting worker to activate, then reloads',
  /SKIP_WAITING/.test(updateBanner) && /controllerchange/.test(updateBanner) && /reload/.test(updateBanner),
  'telling a user to refresh by hand is not an update mechanism',
);
check(
  'a first install is not announced as an update',
  /serviceWorker\.controller/.test(registration),
  '“new version available” on a brand-new install makes no sense',
);

// ── install prompt ──────────────────────────────────────────────────────────
check(
  'the install prompt waits instead of covering the first screen',
  /delayMs/.test(installHook) && /setTimeout/.test(installHook),
  'a banner over the first screen anyone sees is an advert',
);
check(
  'dismissal is remembered',
  /localStorage/.test(installHook) && /DISMISS_DAYS/.test(installHook),
  'a prompt that returns every visit is why people ignore prompts',
);
check(
  'the banner stays silent once installed',
  /isStandalone/.test(installHook) && /isInstalled/.test(installBanner),
  'asking an installed user to install is the surest sign nobody tested it',
);
check(
  'iOS gets Share-menu instructions, because it has no install event',
  /isIos/.test(installBanner) && /Add to Home Screen/.test(installBanner),
  'an Install button on iOS does nothing at all',
);
check(
  'offline is stated, not silently swallowed',
  /'offline'/.test(offlineBanner) && /'online'/.test(offlineBanner),
  'a post that fails with no explanation reads as a broken app',
);

// ── build integration ───────────────────────────────────────────────────────
check(
  'the build runs the precache step',
  /vite build && node scripts\/pwa-precache\.mjs/.test(read('package.json')),
  'sw.js without a precache list installs and then cannot open offline',
);
check(
  'the build fails when an install-critical file is missing',
  /REQUIRED/.test(precacheScript) && /process\.exit\(1\)/.test(precacheScript),
  'a PWA that cannot install should stop the deploy, not ship quietly',
);
check(
  'the worker is mounted once, for every entry point',
  /<PwaLayer \/>/.test(main) && /registerServiceWorker/.test(code(read('src/pwa/PwaLayer.tsx'))),
  'a deep link that skips registration never installs, never updates',
);

check(
  'each build placeholder appears exactly once, so injection cannot half-succeed',
  ['__NEARBY_PRECACHE__', '__NEARBY_CACHE_VERSION__'].every(
    (token) => (read('public/sw.js').split(token).length - 1) === 1,
  ),
  'a second occurrence stays undefined, the try/catch swallows the ReferenceError, and the worker installs with an EMPTY precache — offline silently stops working',
);
check(
  'the build refuses a worker with a surviving placeholder',
  /occurrences/.test(precacheScript) && /NEARBY_/.test(precacheScript),
  'an unfilled placeholder is not a warning; it is a worker that cannot open the app offline',
);

check(
  'both hosts serve sw.js with no-cache',
  /for = "\/sw\.js"[\s\S]{0,160}no-cache/.test(netlify) &&
    firebaseHosting.some(
      (rule) => rule.source === '/sw.js' && rule.headers.some((h) => h.value.includes('no-cache')),
    ),
  'a worker in a year-long HTTP cache can never be updated, and every other file’s freshness depends on it',
);

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  console.log(`${r.pass ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${r.name}`);
  if (!r.pass && r.detail) console.log(`    → ${r.detail}`);
}
console.log(`\nRESULT: ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
