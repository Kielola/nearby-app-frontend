/**
 * Guards that Nearby has ONE chat room.
 *
 * ## What was wrong
 *
 * `ChatRoomOverlay.tsx` was 1,152 lines. Only about 150 of them did anything:
 * a wrapper that rendered the real room, `<PremiumChatRoom>`.
 *
 * The other 971 lines were a complete second chat room — header, message list,
 * composer, voice notes, emoji picker — sitting inside a block beginning
 * `{false && selectedNeighbor && (`.
 *
 * Disabling something with `false &&` does not remove it. It compiles, it
 * ships, and every future change to the chat room raises the question of
 * whether it belongs in the dead copy too. Worse, it is *reassuring*: the file
 * looks like it has a fallback. It never had one.
 *
 * `false &&` is the shape this guard watches for, because that is how it got
 * in. Any disabled subtree larger than a few lines should be deleted or
 * feature-flagged with a real flag.
 *
 * Run: npx tsx tests/one-chat-room.test.ts
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function code(relativePath: string): string {
  return readFileSync(join(root, relativePath), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

const overlay = code('src/app/components/ChatRoomOverlay.tsx');
const room = code('src/features/chat/components/PremiumChatRoom.tsx');

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') =>
  results.push({ name, pass, detail });

check(
  'no dead chat room behind `false &&`',
  !/\{false\s*&&/.test(overlay),
  'a disabled subtree still compiles, still ships, and still has to be maintained',
);

check(
  'the overlay renders exactly one chat room',
  (overlay.match(/<PremiumChatRoom\b/g) || []).length === 1,
  'two rooms rendered from one wrapper is how the copies drift apart',
);

check(
  'the overlay is a wrapper, not a second implementation',
  overlay.split('\n').length < 250,
  'it was 1,152 lines for ~150 lines of work; a regression here means a copy is growing again',
);

check(
  'no fabricated trust rating in the chat header',
  !/trustScore[^\n]*:\s*5\.0/.test(room),
  'a missing score was displayed as a perfect 5.0 for every stranger',
);

check(
  'no demo persona ids in the chat header',
  !/'nb-(myai|1|2|3|4)'/.test(room.split('\n').slice(470, 510).join('\n')),
  'presence must come from the server, not from an id that no longer exists',
);

check(
  'there is one chat room component in the tree',
  readdirSync(join(root, 'src/features/chat/components')).filter((f) => /ChatRoom/.test(f)).length === 1,
);

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  if (r.pass) console.log(`  \x1b[32m✓\x1b[0m ${r.name}`);
  else console.log(`  \x1b[31m✗\x1b[0m ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const passed = results.length - failed.length;
console.log(`\nRESULT: ${passed} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
