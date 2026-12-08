/**
 * Guards the header against going back to being a dashboard toolbar.
 *
 * ## What was wrong
 *
 * The header carried five things competing on one line — wordmark, location,
 * invite, theme switch, kebab — plus a second status band beneath it that
 * printed "GPS LINK: CONNECTED" in bold caps on *every screen*.
 *
 * Three of those were not merely redundant, they were false:
 *
 *   · The invite button had a green dot with `animate-ping` on it, permanently.
 *     Nothing sets or clears it, because it was never wired to a count. A badge
 *     that is always lit is not a badge, it is decoration asking to be ignored.
 *   · "GPS Link: CONNECTED" was at one point hardcoded. Even after that was
 *     fixed, announcing that location works — on every screen, forever — spends
 *     attention on the boring default. Working should be silent; trouble should
 *     speak.
 *   · The menu offered "Linked devices", which responded with "Desktop sync is
 *     active." There is no device linking and no desktop sync. The item existed
 *     only to claim it existed.
 *
 * Run: npx tsx tests/app-header.test.ts
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Strip comments so the guard cannot pass on its own explanation. */
function code(relativePath: string): string {
  return readFileSync(join(root, relativePath), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

const header = code('src/app/components/AppHeaderAndBanners.tsx');

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') =>
  results.push({ name, pass, detail });

check(
  'the invite button has no permanent pulse',
  !header.includes('animate-ping'),
  'an indicator with nothing behind it trains the user to ignore indicators',
);

check(
  'the header no longer announces a healthy GPS link',
  !header.includes('CONNECTED'),
  'working is the default; only a problem needs a word',
);

check(
  'GPS trouble is still reported when it is real',
  header.includes('Location blocked') && header.includes('Location off'),
  'silence is only correct when location actually works',
);

check(
  'the theme switch is not an icon in the primary header',
  !header.includes('Switch to Dark Mode'),
  'appearance is a setting; it competed with the actions people actually take',
);

check(
  'the theme switch is still reachable, and labelled',
  header.includes("'Light mode'") && header.includes("'Dark mode'"),
  'moving a control is fine; losing it is not',
);

check(
  'no menu item claims a feature that does not exist',
  !header.includes('Linked devices') && !header.includes('Desktop sync is active'),
  'a menu entry whose only job is to confirm itself is a lie',
);

check(
  'no decorative status chip on a menu row',
  !/>ACTIVE</.test(header),
);

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  if (r.pass) console.log(`  \x1b[32m✓\x1b[0m ${r.name}`);
  else console.log(`  \x1b[31m✗\x1b[0m ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const passed = results.length - failed.length;
console.log(`\nRESULT: ${passed} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
