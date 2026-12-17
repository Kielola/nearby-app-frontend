/**
 * Groups: the promises the feature makes in the UI, checked against the code.
 *
 * These are static checks, not integration tests — the point is to catch the
 * specific regressions that would be invisible until a real town group filled
 * up: a member cap creeping in, or message loading that pulls the whole history.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const code = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const schema = code(read('../nearby-backend/src/database/groups-schema.ts'));
const service = code(read('../nearby-backend/src/groups/groups.service.ts'));
const dto = code(read('../nearby-backend/src/groups/groups.dto.ts'));
const controller = code(read('../nearby-backend/src/groups/groups.controller.ts'));
const migration = read('../nearby-backend/src/database/migrations/0014_groups.sql');
const journal = read('../nearby-backend/src/database/migrations/meta/_journal.json');
const api = code(read('src/features/groups/api.ts'));
const tab = code(read('src/features/groups/components/GroupsTab.tsx'));
const room = code(read('src/features/groups/components/GroupRoom.tsx'));
const gateway = code(read('../nearby-backend/src/chat/chat.gateway.ts'));
const groupSocket = code(read('src/features/groups/hooks/useGroupSocket.ts'));

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') => results.push({ name, pass, detail });

// ── 1. No member cap ────────────────────────────────────────────────────────
check(
  'groups have no member limit in the schema',
  !/max_?members|member_?limit|capacity/i.test(schema),
  'a cap column is how "no limit" quietly becomes a limit',
);
check(
  'nothing in the service counts members before letting someone join',
  !/(>=|>)\s*(maxMembers|memberLimit|capacity)/.test(service),
  'a join path that checks a ceiling contradicts the feature',
);
check(
  'the UI says there is no member limit',
  /no member limit/i.test(tab),
  'the promise should be visible where people create a group',
);

// ── 2. Paged message loading ────────────────────────────────────────────────
check(
  'messages are read one page at a time with a cursor',
  /before/.test(service) && /limit\s*\+\s*1/.test(service),
  'fetching every message on open is the bug that bites the first busy group',
);
check(
  'the client walks the cursor instead of loading everything',
  /nextCursor/.test(api) && /before:\s*cursor/.test(room),
  'the room must page backwards from the oldest message it holds',
);
check(
  'page size is capped in the DTO',
  /limit:\s*z\.coerce\.number\(\)\.int\(\)\.min\(1\)\.max\(100\)/.test(dto),
  'an uncapped limit lets one client ask for the whole history',
);

// ── 3. Moderation from day one ──────────────────────────────────────────────
check(
  'a report can target a message or a person',
  /messageId/.test(dto) && /reportedUserId/.test(dto),
  'reporting must not be bolted on later',
);
check(
  'a reported message must belong to the group it was reported in',
  /groupMessages\.id, dto\.messageId/.test(service) &&
    /groupMessages\.groupId, groupId/.test(service),
  'otherwise a moderator reads the wrong thread',
);
check(
  'owners and admins can remove members, and owners are protected',
  /Only owners and admins can remove members/.test(service) &&
    /An owner cannot be removed/.test(service),
  'removal without protection lets a group be taken over',
);
check(
  'members can mute a group',
  /mutedUntil/.test(service) && /mute/.test(controller),
  'mute is the difference between a town group and a firehose',
);

// ── 4. Shareable invite links ───────────────────────────────────────────────
check(
  'invite tokens are separate from the group slug',
  /token/.test(schema) && /groupInvites/.test(service),
  'a revoked invite must not break the group URL',
);
check(
  'expired and revoked invites are refused',
  /expired/.test(service) && /revoked/.test(service),
  'a link that never dies is a link that leaks',
);
check(
  'a share link has exactly one construction site',
  /export function groupInviteLink/.test(api) && !/fashfos\.com\/g\//.test(tab),
  'hand-built links drift and break',
);

// ── 5. Wiring ───────────────────────────────────────────────────────────────
check(
  'the groups module is registered on the app',
  /GroupsModule/.test(read('../nearby-backend/src/app.module.ts')),
  'a module nobody imports is dead code',
);
check(
  'the migration is in the journal',
  /0014_groups/.test(journal),
  'a migration missing from _journal.json never runs',
);
check(
  'the groups table is created by a real migration',
  /CREATE TABLE IF NOT EXISTS "groups"/.test(migration),
  'schema without DDL is a table that does not exist in production',
);
check(
  'the tab is reachable from the bottom nav',
  // Groups is now the second segment of the Chat tab (four-item bar:
  // Discover | Chat | Market | Profile), so the entry point lives in the
  // segment control rather than in the bar itself. The invariant checked here
  // is the one that matters: there is still a visible control that selects it.
  /id: 'groups'/.test(code(read('src/app/components/BottomNav.tsx'))) ||
    /id: 'groups'/.test(code(read('src/app/components/TabSegmentBar.tsx'))),
  'a feature with no entry point is unreachable',
);

// ── 6. Invite links actually work ──────────────────────────────────────────
const inviteLink = read('src/features/groups/inviteLink.ts');
const inviteHook = read('src/features/groups/hooks/useGroupInvite.ts');
const appRoot = read('src/app/App.tsx');

check(
  'a /g/<token> link is understood',
  /\/g\/\[A-Za-z0-9_-\]\{8,64\}/.test(inviteLink) ||
    /pathname\.match\(\/\\\/g\\\//.test(inviteLink),
  'the share link we generate has to be a link we can read',
);
check(
  'the token survives sign-in',
  /localStorage/.test(inviteLink) && /readPendingGroupInvite/.test(inviteHook),
  'an invitee is usually signed out when they click, so the token must be stored',
);
check(
  'the invite path is cleaned out of the address bar',
  /replaceState/.test(inviteHook),
  'otherwise a reload or a forwarded address resends a spent token',
);
check(
  'the capture is mounted at the app root, not inside a signed-in screen',
  /<GroupInviteCapture \/>/.test(appRoot) &&
    appRoot.indexOf('<GroupInviteCapture />') < appRoot.indexOf('isSplashActive'),
  'mounting it below the auth branch means the token is gone before it is read',
);
check(
  'an expired invite tells the person instead of failing silently',
  /setGroupInviteError/.test(inviteHook) && /inviteMessage/.test(read('src/app/components/GroupsTabView.tsx')),
  'a dead link that does nothing looks like a broken app',
);
check(
  'the host rewrites unknown paths to the app',
  /"source": "\*\*"/.test(read('firebase.json')),
  'without a rewrite /g/<token> is a 404 before the app ever boots',
);


// ── realtime ────────────────────────────────────────────────────────────────
check(
  'the socket gateway handles group messages',
  /@SubscribeMessage\('send_group_message'\)/.test(gateway) &&
    /@SubscribeMessage\('join_group'\)/.test(gateway),
  'without these the room only updates on refresh',
);
check(
  'a socket is refused the room unless the person is a member',
  /join_group[\s\S]{0,700}groupsService\.isMember/.test(gateway) &&
    /send_group_message[\s\S]{0,1600}postMessage/.test(gateway),
  'postMessage re-checks membership too, so a stolen socket id cannot post',
);
check(
  'joining a group is scoped to that group room',
  /join\(`group:\$\{/.test(gateway) && /to\(`group:\$\{/.test(gateway),
  'a broadcast to the whole socket namespace would leak group messages',
);
check(
  'the sender gets its own message back with its client id',
  /clientId: data\.clientId/.test(gateway),
  'echoing clientId is what lets the optimistic bubble reconcile instead of duplicate',
);
check(
  'a refused or failed group send is reported back to the sender only',
  /client\.emit\('group:error'/.test(gateway),
  'a silent failure leaves a message that looks sent but never was',
);
check(
  'the client joins and leaves the group room around the screen',
  /emit\('join_group'/.test(groupSocket) && /emit\('leave_group'/.test(groupSocket),
  'leaving matters: otherwise a phone keeps receiving a room it is no longer looking at',
);
check(
  'the room re-joins after a reconnect',
  /socket\.on\('connect', join\)/.test(groupSocket),
  'mobile sockets drop constantly; without re-join the room goes quiet',
);
check(
  'an incoming message never renders twice',
  /prev\.some\(\(m\) => m\.id === incoming\.id\)/.test(room),
  'the HTTP send and the socket echo can both deliver the same row',
);
check(
  'sending falls back to HTTP when the socket is down',
  /sendOverSocket\(\{ clientId: tempId, body \}\)/.test(room) &&
    /groupsApi\.sendMessage\(group\.id, \{ body \}\)/.test(room),
  'a sleeping free-tier backend must not make the composer look broken',
);
check(
  'a failed send puts the text back in the composer',
  /setDraft\(\(d\) => \(d \? d : bubble\.body \?\? ''\)\)/.test(room),
  'losing what someone typed is the worst small failure in a chat',
);

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  console.log(`${r.pass ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${r.name}`);
  if (!r.pass && r.detail) console.log(`    → ${r.detail}`);
}
console.log(`\nRESULT: ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
