/**
 * Guards the chat row against going back to being a demo.
 *
 * ## What was wrong
 *
 * The conversation row is the most repeated element in the app, and it carried
 * three separate fictions:
 *
 *   1. `"Tap to chat and connect"` as the subtitle whenever a thread had no
 *      message. Every row said it. A list of strangers all claiming the same
 *      thing is a menu, not a conversation list.
 *   2. A hardcoded `'5:13 PM'` timestamp fallback, so someone you had never
 *      spoken to appeared to have messaged you at 5:13.
 *   3. Branches for `nb-1`, `nb-2`, `nb-3`, `nb-4` and `nb-myai` — personas from
 *      an older seeded demo (a waffle, a car, a palette, a mic, and an AI that
 *      gave farming advice). The seed arrays are empty now, so those branches
 *      could never fire. Dead code that reads like a feature is worse than no
 *      code: the next person maintains it, and it makes "is this real?" a
 *      question you have to answer by tracing imports.
 *
 * The row also carried a star rating for every person's trust score. A star next
 * to every name turns a friend list into a marketplace listing, where you are
 * graded before you have said anything. That moved to the profile.
 *
 * Run: npx tsx tests/chat-row.test.ts
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

/** Strip comments: a test that matches its own explanatory comment is a false
 *  pass, and that has happened here before. */
function code(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

const chatTab = code(read('src/app/components/ChatTab.tsx'));

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') =>
  results.push({ name, pass, detail });

// ── 1. no demo personas ─────────────────────────────────────────────────────
for (const id of ['nb-1', 'nb-2', 'nb-3', 'nb-4', 'nb-myai']) {
  check(
    `no demo persona id "${id}" in the chat row`,
    !chatTab.includes(`'${id}'`) && !chatTab.includes(`"${id}"`),
    'these belonged to seeded demo neighbours that no longer exist; the branches could never fire',
  );
}

// ── 2. no invented timestamp ────────────────────────────────────────────────
check(
  'no hardcoded timestamp fallback',
  !/['"]\d{1,2}:\d{2}\s?(AM|PM)['"]/i.test(chatTab),
  'a fixed clock time on a row reads as a message you never received',
);

// ── 3. the dead subtitle is gone ────────────────────────────────────────────
check(
  'no "Tap to chat and connect" placeholder',
  !chatTab.includes('Tap to chat and connect'),
  'every empty row said the same instruction instead of showing who the person is',
);

// ── 4. the empty row shows something real ───────────────────────────────────
check(
  'the empty row falls back to real profile data',
  chatTab.includes('nb.bio') && chatTab.includes('nb.distanceMeters'),
  'an empty thread should show their bio, shared interests or distance — all real fields',
);

// ── 5. presence comes from the server, not from an id ───────────────────────
check(
  'presence is read from onlineStatus',
  chatTab.includes('nb.onlineStatus'),
);

// ── 6. no star rating on a row ──────────────────────────────────────────────
check(
  'the trust star is not on the conversation row',
  !chatTab.includes('trustScore.toFixed'),
  'a rating next to every name makes a friend list look like a marketplace',
);

// ── 7. the list is a list, not a stack of floating cards ────────────────────
check(
  'conversation rows are full-width with a hairline, not rounded cards',
  !/key=\{nb\.id\}[^>]*rounded-3xl/.test(chatTab) &&
    /key=\{nb\.id\}[^>]*border-b/.test(chatTab),
  'cards with side margins read as six separate objects on a page',
);

// ── Report ──────────────────────────────────────────────────────────────────
const failed = results.filter((r) => !r.pass);
for (const r of results) {
  if (r.pass) console.log(`  \x1b[32m✓\x1b[0m ${r.name}`);
  else console.log(`  \x1b[31m✗\x1b[0m ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const passed = results.length - failed.length;
console.log(`\nRESULT: ${passed} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
