/**
 * Guards against inventing a trust score.
 *
 * ## What was wrong
 *
 * A trust score is the number a user consults before agreeing to meet a
 * stranger in person. Five separate places defaulted it to a perfect value:
 *
 *   - the explore card:  `⭐ {(nb.trustScore ?? 5.0).toFixed(1)}`
 *   - the chat row header (removed in an earlier cycle)
 *   - the profile view:  `isOwnProfile ? 5.0 : (… ?? 5.0)`
 *   - the profile sheet: `?? 5.0` for both the stars and the number
 *   - the call screen:   `trustScore?.toFixed(1) || '5.0'`
 *   - the status viewer: `nb.trustScore || 4.5`
 *
 * So a user who had never been rated appeared to everyone as a flawless 5.0.
 * That is not a cosmetic default — it rewards exactly the accounts nobody has
 * vouched for, on the one screen where a fabricated number can get someone
 * hurt. "No rating yet" is the honest state, and it is now what the UI says.
 *
 * Run: npx tsx tests/no-fabricated-trust.test.ts
 */

import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync, statSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}

/** Strip comments: a test that matches its own explanatory comment is a false pass. */
function code(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

const files = walk(join(root, 'src'));

/** Patterns that fabricate a rating out of a missing value. */
const fabricated: Array<{ name: string; re: RegExp }> = [
  // Zero means "no rating yet" and is a legitimate fallback for a star row
  // that starts empty. Anything from 1 upward is an invented rating.
  { name: 'trustScore ?? <1-9>', re: /trustScore\s*\?\?\s*[1-9]/ },
  { name: 'trustScore || <1-9>', re: /trustScore\s*\|\|\s*[1-9]/ },
  {
    name: 'trustScore !== undefined ? … : <number>',
    re: /trustScore\s*!==\s*undefined\s*\?[^:]{0,80}:\s*\d/,
  },
  { name: "trustScore?… || '<number>'", re: /trustScore\?[^;]{0,60}\|\|\s*['"]\d/ },
];

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') =>
  results.push({ name, pass, detail });

for (const pattern of fabricated) {
  const offenders: string[] = [];
  for (const file of files) {
    const src = code(readFileSync(file, 'utf8'));
    for (const line of src.split('\n')) {
      if (pattern.re.test(line)) {
        offenders.push(`${relative(root, file)}: ${line.trim().slice(0, 90)}`);
      }
    }
  }
  check(
    `no fabricated rating via ${pattern.name}`,
    offenders.length === 0,
    offenders.join('\n      '),
  );
}

// ── The UI must have an honest empty state ─────────────────────────────────
// The profile sheet lives in its own file since SecondaryModals was split.
const profileSheet = code(
  readFileSync(join(root, 'src/app/components/modals/NeighborProfileModal.tsx'), 'utf8'),
);
check(
  'the profile sheet says "Not rated yet" when there is no score',
  profileSheet.includes('Not rated yet'),
  'silence would read as zero stars, which is a different lie',
);

const explore = code(readFileSync(join(root, 'src/features/explore/components/ExploreTab.tsx'), 'utf8'));
check(
  'the discovery card carries no trust score at all',
  !explore.includes('trustScore'),
  'the score belongs on the profile, next to the ratings it is calculated from',
);

// ── Report ─────────────────────────────────────────────────────────────────
const failed = results.filter((r) => !r.pass);
for (const r of results) {
  if (r.pass) console.log(`  \x1b[32m✓\x1b[0m ${r.name}`);
  else console.log(`  \x1b[31m✗\x1b[0m ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const passed = results.length - failed.length;
console.log(`\nRESULT: ${passed} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
