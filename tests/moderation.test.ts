/**
 * Moderation, admin access, push and vendor WhatsApp.
 *
 * These are the promises that matter if something goes wrong: a report has to
 * reach a person, the admin desk must not be reachable by asking nicely, a push
 * failure must never lose a notification, and a seller's number must only ever
 * be a button rather than public text.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const code = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const migration = read('../nearby-backend/src/database/migrations/0017_reports_admin_push_vendor.sql');
const journal = read('../nearby-backend/src/database/migrations/meta/_journal.json');
const reportsSchema = code(read('../nearby-backend/src/database/reports-schema.ts'));
const reportsService = code(read('../nearby-backend/src/reports/reports.service.ts'));
const reportsDto = code(read('../nearby-backend/src/reports/reports.dto.ts'));
const adminController = code(read('../nearby-backend/src/admin/admin.controller.ts'));
const adminModule = code(read('../nearby-backend/src/admin/admin.module.ts'));
const appModule = read('../nearby-backend/src/app.module.ts');
const pushService = code(read('../nearby-backend/src/notifications/push.service.ts'));
const notificationsService = code(read('../nearby-backend/src/notifications/notifications.service.ts'));
const marketService = code(read('../nearby-backend/src/market/market.service.ts'));
const groupsService = code(read('../nearby-backend/src/groups/groups.service.ts'));
const marketDto = code(read('../nearby-backend/src/market/market.dto.ts'));
const usersSchema = code(read('../nearby-backend/src/database/schema.ts'));

const reportSheet = code(read('src/features/reports/ReportSheet.tsx'));
const reportsApi = code(read('src/features/reports/api.ts'));
const listingDetail = code(read('src/features/market/components/ListingDetail.tsx'));
const vendorProfile = code(read('src/features/market/components/VendorProfile.tsx'));
const adminApp = code(read('src/features/admin/AdminApp.tsx'));
const mainEntry = code(read('src/main.tsx'));
const signupStore = code(read('src/features/authentication/signupProfile.ts'));
const saveSignup = code(read('src/features/authentication/services/saveSignupProfile.ts'));
const authGate = code(read('src/app/components/AuthGate.tsx'));
const pushHook = code(read('src/features/notifications/usePushRegistration.ts'));

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') => results.push({ name, pass, detail });

// ── reports ─────────────────────────────────────────────────────────────────
check(
  'a report can point at a listing, a post or a group message, not only a user',
  /target_type IN \('user', 'listing', 'post', 'group_message'\)/.test(migration),
  'a queue that only understands users cannot act on a bad advert',
);
check(
  'a report against a listing resolves its owner on the server',
  /resolveOwner/.test(reportsService) &&
    /targetType === 'listing'[\s\S]{0,400}schema\.vendors\.userId/.test(reportsService),
  'letting a client name the account would let it frame anyone',
);
check(
  'the auto-ban threshold counts distinct people, not reports',
  /countDistinct\(schema\.reports\.reporterId\)/.test(reportsService),
  'ten reports of one listing by one person is not ten people',
);
check(
  'you cannot report yourself',
  /Can't report yourself/.test(reportsService),
  'the cheapest way to poison a queue',
);
check(
  'the same target cannot be reported twice by the same person',
  /You have already reported this/.test(reportsService) &&
    /reports_reporter_target_uq/.test(migration),
  'a duplicate button tap should not become two queue entries',
);
check(
  'a report of something already deleted fails honestly',
  /NotFoundException\('That is no longer here'\)/.test(reportsService),
  'silently accepting it leaves a queue entry with nothing behind it',
);

// ── admin ───────────────────────────────────────────────────────────────────
check(
  'admin is a database column, not a client claim',
  /isAdmin: boolean\('is_admin'\)/.test(usersSchema) &&
    /is_admin boolean NOT NULL DEFAULT false/.test(migration),
  'if the app could grant it, it would be granted',
);
check(
  'every admin route re-checks the flag',
  (adminController.match(/requireAdmin\(firebaseUser\)/g) ?? []).length >= 3,
  'hiding a button is not authorisation',
);
check(
  'a non-admin is refused, not shown an empty desk',
  /ForbiddenException\('This account is not an admin'\)/.test(adminController),
  '403 is the honest answer',
);
check(
  'resolving a report records who did it and why',
  /resolvedBy: adminId/.test(reportsService) &&
    /resolutionNote: dto\.note/.test(reportsService),
  'an unexplained ban is impossible to defend later',
);
check(
  'the admin module is actually mounted',
  /AdminModule/.test(appModule) && /controllers: \[AdminController\]/.test(adminModule),
  'a controller that is not registered is not a route',
);
check(
  'the desk is its own page, loaded on demand',
  /pathname[\s\S]{0,60}'\/admin'/.test(mainEntry) && /lazy\(/.test(mainEntry),
  'the phone build should not download a desk nobody opens on a handset',
);
check(
  'the panel explains why a non-admin cannot get in',
  /Admin access is granted in the database/.test(adminApp),
  'a bare 403 screen looks like a bug',
);

// ── coverage of the report UI ───────────────────────────────────────────────
check(
  'a listing can be reported from the listing screen',
  /targetType="listing"/.test(listingDetail) && /Report listing/.test(listingDetail),
  'the advert is where a buyer first sees something wrong',
);
check(
  'a seller can be reported from their profile',
  /targetType="user"/.test(vendorProfile) && /Report seller/.test(vendorProfile),
  'a bad seller is not always caught by one listing',
);
check(
  'the report sheet never promises an outcome it cannot keep',
  /We will not tell the other account who reported them/.test(reportSheet),
  'over-promising a moderation result is how trust is lost',
);
check(
  'a report always sends a reason',
  /reason: detail\.trim\(\) \? \`\$\{reason\} — \$\{detail\.trim\(\)\}\` : reason/.test(reportSheet),
  'an empty report is unactionable',
);

// ── notifications + push ────────────────────────────────────────────────────
check(
  'a comment on a listing notifies the seller',
  /market_comment/.test(marketService) && /notifications[\s\S]{0,200}\.create\(/.test(marketService),
  'the seller is the one person who needs to know',
);
check(
  'a seller commenting on their own listing is not notified',
  /listing\.vendorUserId !== userId/.test(marketService),
  'notifying yourself is noise that trains people to ignore the bell',
);
check(
  'a review notifies the seller with the score',
  /market_review/.test(marketService),
  'reviews are the trust signal, and the seller should hear about them',
);
check(
  'only a person\'s own group notifies on a join',
  /kind === 'custom'/.test(groupsService),
  'a 400-member town group would notify on every join until everyone mutes us',
);
check(
  'push never throws into the request path',
  /catch[\s\S]{0,200}push skipped/.test(pushService) &&
    /void this\.push[\s\S]{0,400}\.catch\(\(\) => undefined\)/.test(notificationsService),
  'a notification must still be saved when FCM is unreachable',
);
check(
  'no Firebase credentials means no push attempt',
  /!process\.env\.FIREBASE_PROJECT_ID/.test(pushService),
  'a free-tier host with no messaging config must not crash-loop',
);
check(
  'dead push tokens are deleted, live ones are kept',
  /registration-token-not-registered/.test(pushService) &&
    /invalid-registration-token/.test(pushService),
  'keeping a dead token repeats the same failure forever',
);
check(
  'registering the same device twice updates one row',
  /onConflictDoUpdate/.test(pushService),
  'otherwise every login pushes twice',
);
check(
  'the client registers quietly and degrades to in-app',
  /if \(!enabled \|\| !VAPID_KEY\) return;/.test(pushHook) && /isSupported\(\)/.test(pushHook),
  'a browser with notifications blocked is not an error screen',
);

// ── vendor registration + WhatsApp ──────────────────────────────────────────
check(
  'registration asks what kind of account this is',
  /accountType/.test(signupStore) && /Sell things/.test(authGate),
  'a seller should not have to discover the market tab on their own',
);
check(
  'a vendor signup collects a WhatsApp number at registration',
  /whatsappPhone/.test(signupStore) && /WhatsApp number/.test(authGate),
  'asking later means most sellers never give one',
);
check(
  'choosing vendor actually creates the shop',
  /accountType === 'vendor'/.test(saveSignup) && /createVendor/.test(saveSignup),
  'a toggle that only changes a value is a lie',
);
check(
  'the number is normalised to an international format',
  /234\$\{digits\.slice\(1\)\}/.test(marketDto),
  '"0803…" and "+234 803…" must reach the same person',
);
check(
  'the WhatsApp button only exists when there is a number',
  /whatsappLink/.test(reportsApi) && /if \(!phone\) return null/.test(reportsApi),
  'a button that opens nothing is worse than no button',
);
check(
  'a listing offers WhatsApp, and falls back to in-app chat without a number',
  /whatsappLink\([\s\S]{0,200}vendorWhatsappPhone/.test(listingDetail) &&
    /messageSeller/.test(listingDetail),
  'not every seller will give a number',
);
check(
  'the pre-filled message names the listing',
  /I saw "\\$\{listing\.title\}" on Nearby|I saw \"\$\{listing\.title\}\" on Nearby/.test(listingDetail) ||
    /on Nearby\. Is it still available/.test(listingDetail),
  'a blank WhatsApp message leaves the seller guessing',
);
check(
  'the number is never rendered as visible text',
  !/>\s*\{?vendor\.whatsappPhone/.test(vendorProfile),
  'a phone number on a public page is a number that gets scraped',
);

// ── migration hygiene ───────────────────────────────────────────────────────
check(
  'the migration is in the journal, not just on disk',
  /0017_reports_admin_push_vendor/.test(journal),
  'Drizzle only runs what the journal lists',
);
check(
  'new constraints are guarded so a re-run does not fail',
  /EXCEPTION WHEN duplicate_object/.test(migration),
  'migrations get run twice by accident more often than anyone admits',
);
check(
  'the old per-user unique constraint is replaced, not left behind',
  /DROP CONSTRAINT/.test(migration) && /reports_reporter_target_uq/.test(migration),
  'a leftover index would block reporting a second listing by the same seller',
);
check(
  'existing user reports are backfilled with a target id',
  /UPDATE reports SET target_id = reported_user_id/.test(migration),
  'a null target cannot be shown in the queue',
);

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  console.log(`${r.pass ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${r.name}`);
  if (!r.pass && r.detail) console.log(`    → ${r.detail}`);
}
console.log(`\nRESULT: ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
