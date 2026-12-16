#!/usr/bin/env node
/**
 * Fill in the service worker's precache list after `vite build`.
 *
 * ## Why this is a script and not a bundler plugin
 *
 * The precache list is the only thing in the PWA layer that has to know the
 * hashed filenames Vite just produced. Doing it here keeps the dependency count
 * at zero — no `workbox-build`, no `vite-plugin-pwa` — which matters because
 * this build has to stay reproducible on a Windows machine where a lockfile
 * conflict is a worse outcome than twenty lines of Node.
 *
 * ## What it does
 *
 *   1. Walks `dist/`, hashing every file's contents.
 *   2. Derives `CACHE_VERSION` from those hashes, so the cache is invalidated
 *      when the build changes and *only* then. A timestamp would throw away
 *      every user's cache on every deploy, including a deploy that changed one
 *      label.
 *   3. Rewrites the two placeholders in `dist/sw.js`.
 *   4. Refuses to finish quietly if a file the install promises is missing.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

/** Never precached: the worker itself, and maps nobody on a phone will fetch. */
const SKIP = [/^sw\.js$/, /\.map$/, /^\.well-known\//, /^robots\.txt$/];

/** If any of these is absent the install is broken, so the build fails. */
const REQUIRED = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon-180.png',
];

/** Above this, a first visit starts costing real money on a metered plan. */
const WARN_BYTES = 3 * 1024 * 1024;

function walk(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full, base));
    } else if (entry.isFile()) {
      out.push({ path: relative(base, full).split('\\').join('/'), full });
    }
  }
  return out;
}

function main() {
  let files;
  try {
    files = walk(dist);
  } catch {
    console.error('\n  pwa-precache: dist/ not found. Run `vite build` first.\n');
    process.exit(1);
  }

  const included = files.filter((f) => !SKIP.some((pattern) => pattern.test(f.path)));
  const missing = REQUIRED.filter((name) => !files.some((f) => f.path === name));

  if (missing.length > 0) {
    console.error(`\n  pwa-precache: build is missing ${missing.join(', ')}`);
    console.error('  Run `npm run icons` and rebuild. A PWA that cannot install is worse than none.\n');
    process.exit(1);
  }

  if (files.some((f) => f.path === 'firebase-messaging-sw.js')) {
    console.warn(
      '  pwa-precache: firebase-messaging-sw.js is still in dist/ — it must not ship.\n' +
        '  Two workers at scope "/" fight, and the loser is push.\n',
    );
  }

  const hash = createHash('sha256');
  const manifest = [];
  let totalBytes = 0;

  for (const file of included.sort((a, b) => a.path.localeCompare(b.path))) {
    const bytes = readFileSync(file.full);
    totalBytes += bytes.byteLength;
    hash.update(file.path);
    hash.update(createHash('sha256').update(bytes).digest());
    manifest.push(`/${file.path}`);
  }

  const version = hash.digest('hex').slice(0, 12);
  const swPath = join(dist, 'sw.js');
  const source = readFileSync(swPath, 'utf8');

  /**
   * Each placeholder must appear EXACTLY once.
   *
   * This is not pedantry. An earlier version guarded them with
   * `typeof __TOKEN__ !== 'undefined' ? __TOKEN__ : []`, and `String.replace`
   * rewrote only the first occurrence — leaving the second undefined. `typeof`
   * is fine with that, the ternary took the undefined branch, the ReferenceError
   * was swallowed by the surrounding try/catch, and the worker installed with an
   * empty precache list. The app looked like it worked, and could not open
   * offline. Counting the occurrences is what makes that impossible to repeat.
   */
  const tokens = { __NEARBY_PRECACHE__: JSON.stringify(manifest), __NEARBY_CACHE_VERSION__: `'v${version}'` };

  for (const [token, value] of Object.entries(tokens)) {
    const occurrences = source.split(token).length - 1;
    if (occurrences !== 1) {
      console.error(
        `\n  pwa-precache: ${token} appears ${occurrences} times in dist/sw.js, expected 1.` +
          '\n  An unfilled placeholder means an empty precache: the app will not open offline.\n',
      );
      process.exit(1);
    }
  }

  let rewritten = source;
  for (const [token, value] of Object.entries(tokens)) {
    rewritten = rewritten.replace(token, value);
  }

  if (rewritten.includes('__NEARBY_')) {
    console.error('\n  pwa-precache: a placeholder survived injection. Refusing to ship a broken worker.\n');
    process.exit(1);
  }

  writeFileSync(swPath, rewritten);

  const kb = (n) => `${(n / 1024).toFixed(1)} kB`;
  console.log(`\n  pwa-precache: ${manifest.length} files, ${kb(totalBytes)} precached, cache v${version}`);
  console.log(`  pwa-precache: sw.js ${kb(statSync(swPath).size)}\n`);

  if (totalBytes > WARN_BYTES) {
    console.warn(
      `  pwa-precache: ${kb(totalBytes)} is above the ${kb(WARN_BYTES)} budget.\n` +
        '  A first visit now costs the user real money. Check what grew before shipping.\n',
    );
  }
}

main();
