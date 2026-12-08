/**
 * Marketplace promises, checked against the code.
 *
 * The three that matter most: no payments in v1, a distance that is never
 * invented, and a rating that never appears without reviews behind it.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const code = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const schema = code(read('../nearby-backend/src/database/market-schema.ts'));
const service = code(read('../nearby-backend/src/market/market.service.ts'));
const dto = code(read('../nearby-backend/src/market/market.dto.ts'));
const migration = read('../nearby-backend/src/database/migrations/0015_market.sql');
const journal = read('../nearby-backend/src/database/migrations/meta/_journal.json');
const postsMigration = read('../nearby-backend/src/database/migrations/0016_vendor_posts.sql');
const appModule = read('../nearby-backend/src/app.module.ts');
const api = code(read('src/features/market/api.ts'));
const grid = code(read('src/features/market/components/MarketTab.tsx'));
const detail = code(read('src/features/market/components/ListingDetail.tsx'));
const sheet = code(read('src/features/market/components/CreateListingSheet.tsx'));
const nav = code(read('src/app/components/BottomNav.tsx'));
const controller = code(read('../nearby-backend/src/market/market.controller.ts'));
const mine = code(read('src/features/market/components/MyListings.tsx'));
const savedSheet = code(read('src/features/market/components/SavedListingsSheet.tsx'));

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') => results.push({ name, pass, detail });

// ── 1. v1 takes no money ────────────────────────────────────────────────────
check(
  'there is no order, payment or escrow table',
  !/orders|payments|escrow|payouts/i.test(schema),
  'a payments table is how "v1 has no payments" quietly stops being true',
);
check(
  'nothing in the market service charges anyone',
  !/charge|authorize|refund|capture/i.test(service),
  'the service must only connect buyer and seller',
);
check(
  'the seller is told payment is not taken in-app',
  /does not take\s*payments/i.test(sheet),
  'buyers and sellers should not learn that after trying to pay',
);

// ── 2. Distance is never invented ───────────────────────────────────────────
check(
  'distance comes from a real haversine over both coordinates',
  /acos\(/.test(service) && /radians\(/.test(service),
  'a made-up "500m away" sends people to the wrong place',
);
check(
  'no distance is produced when a coordinate is missing',
  /sql<number \| null>`null`/.test(service),
  'null, not a flattering default',
);
check(
  'the card renders nothing when the distance is unknown',
  /distance &&/.test(grid) && !/500m|1\.2km/.test(grid),
  'the UI must not fill the gap with a number',
);

// ── 3. Ratings are earned ───────────────────────────────────────────────────
check(
  'a rating average is null when there are no reviews',
  /ratingCount > 0/.test(service) && /: null/.test(service),
  'zero reviews is "New seller", not 0.0 stars',
);
check(
  'one review per buyer per seller, editable rather than stackable',
  /vendor_reviews_reviewer_uq/.test(migration) && /onConflictDoUpdate/.test(service),
  'otherwise a seller can be rated up by repetition',
);
check(
  'sellers cannot review themselves',
  /cannot review yourself/i.test(service),
  'self-reviews are the simplest way to fake a reputation',
);
check(
  'the UI prints "New seller" rather than a score',
  /New seller/.test(api),
  'an unrated seller must not look rated',
);

// ── 4. Money as integers ────────────────────────────────────────────────────
check(
  'prices are stored in kobo as integers',
  /priceKobo: z\.number\(\)\.int\(\)/.test(dto),
  'floats in a price column eventually show ₦12,000.000000001',
);
check(
  'naira is only produced at render time, in one place',
  /export function formatPrice/.test(api) && /\/ 100/.test(api),
  'one conversion site or none',
);

// ── 5. The social half of the marketplace ──────────────────────────────────
check(
  'listings accept comments with a paged read',
  /listingComments/.test(service) && /limit\(dto\.limit \+ 1\)/.test(
    service.slice(service.indexOf('async listComments')),
  ),
  'comments are the part that makes this different from a classifieds list',
);
check(
  'chat to seller reuses the existing direct conversation',
  /getOrCreateDirectConversation/.test(service + read('../nearby-backend/src/market/market.controller.ts')),
  'a second messaging surface would split unread counts',
);
check(
  'photos go to Cloudinary, the same service the profile picture uses',
  /uploadToStorage/.test(sheet) && /hasValidCloudinaryConfig/.test(sheet),
  'Firebase Storage needs a paid plan; Cloudinary is what is actually wired',
);
check(
  'a listing can be published even if a photo upload fails',
  /still publish without them/.test(sheet),
  'a slow connection must not destroy a typed advert',
);

// ── 6. Wiring ───────────────────────────────────────────────────────────────
check(
  'the market module is registered',
  /MarketModule/.test(appModule),
  'an unregistered module serves nothing',
);
check(
  'the migration is in the journal',
  /0015_market/.test(journal) &&
    /0016_vendor_posts/.test(journal) &&
    /CREATE TABLE IF NOT EXISTS "listings"/.test(migration) &&
    /CREATE TABLE IF NOT EXISTS "vendor_posts"/.test(postsMigration),
  'a migration missing from _journal.json never runs',
);
check(
  'the tab is reachable from the bottom nav',
  /id: 'market'/.test(nav),
  'no entry point, no feature',
);
check(
  'the seller profile is reachable from a listing',
  /onOpenVendor/.test(detail) || /onOpenVendor/.test(grid),
  'buyers need to check who they are dealing with',
);

// ── 7. Seller posts and profiles ───────────────────────────────────────────
const feed = code(read('src/features/market/components/VendorFeed.tsx'));
const vendorScreen = code(read('src/features/market/components/VendorProfile.tsx'));

check(
  'following is a real feed, not a label',
  /scope === 'following'/.test(service) && /follows\.length === 0/.test(service),
  'a following feed with no follows must be empty, not the whole market',
);
check(
  'one like per person per post',
  /vendor_post_likes_post_id_user_id_pk/.test(postsMigration),
  'a like button that can be pressed repeatedly is a vanity metric',
);
check(
  'a seller can only pin their own listing to a post',
  /You can only link to your own listings/.test(service),
  'otherwise a shopfront can advertise someone else\'s stock',
);
check(
  'the profile shows "no reviews" rather than inventing one',
  /No reviews yet/.test(vendorScreen),
  'an empty review list is information',
);
check(
  'comments open on the post itself',
  /addPostComment/.test(feed) && /postComments/.test(feed),
  'the comment thread is the reason this half exists',
);
check(
  'post photos use the same Cloudinary path as everything else',
  /uploadToStorage/.test(code(read('src/features/market/components/CreatePostSheet.tsx'))),
  'one upload mechanism, not three',
);

// ── the seller's own shelf ──────────────────────────────────────────────────
check(
  'the seller can list their own items, sold and hidden included',
  /mine: z\.enum\(\['1', 'true'\]\)/.test(dto) &&
    /inArray\(schema\.listings\.status, \['active', 'sold', 'hidden'\]\)/.test(service),
  'a sold item has to stay visible somewhere, or the seller cannot relist it',
);
check(
  'the shelf is scoped to the caller, never to everyone',
  /vendor\.id/.test(service) && /listListings\(query, me\.id\)/.test(controller),
  'an unscoped "mine" would quietly become a second public grid',
);
check(
  'someone who has never sold sees an empty shelf, not other people\'s items',
  /if \(!vendor\) return \{ listings: \[\], hasMore: false, nextCursor: null \}/.test(service),
  'the common case is not a seller, and must not fall through to the public query',
);
check(
  'the client only sends the flag when it is true',
  /mine: params\.mine \? '1' : undefined/.test(api),
  'mine=false still reads as true to a string query parser',
);
check(
  'edit, sold and relist are all reachable from the shelf',
  /updateListing/.test(mine) && /Relist/.test(mine) && /Mark sold/.test(mine),
  'the backend already had these routes; a seller with no button cannot use them',
);
check(
  'removing a listing asks first',
  /confirmRemove/.test(mine) && /Remove this listing for good\?/.test(mine),
  'a one-tap delete next to Edit is a support ticket waiting to happen',
);
check(
  'a blank price means "ask", not free',
  /priceKobo: price\.trim\(\) \? Math\.round\(digits \* 100\) : null/.test(mine),
  'saving ₦0 announces a giveaway',
);
check(
  'the shelf is its own place in the market tab',
  /'listings', 'posts', 'mine'/.test(grid) && /<MyListings/.test(grid),
  'a seller otherwise has no way back to a listing they already posted',
);

// ── saved listings ──────────────────────────────────────────────────────────
check(
  'saved items that are no longer for sale drop off the list',
  /listSaved/.test(service) && /eq\(schema\.listings\.status, 'active'\)/.test(service.slice(service.indexOf('listSaved'))),
  'a saved listing the seller withdrew must not look available',
);
check(
  'saved items come back newest-saved first',
  /orderBy\(desc\(schema\.savedListings\.createdAt\)\)/.test(service),
  'that is the order people remember saving them in',
);
check(
  'saved listings are someone\'s own, keyed on their user id',
  /eq\(schema\.savedListings\.userId, userId\)/.test(service),
  'an unscoped join would show every saved row in the database',
);
check(
  'removing a saved item updates the list without a refetch',
  /marketApi\.toggleSave/.test(savedSheet) && /filter\(\(l\) => l\.id !== listing\.id\)/.test(savedSheet),
  'the optimistic removal is the whole point of a bookmark icon',
);
check(
  'the saved list is reachable from the market header',
  /SavedListingsSheet/.test(grid) && /aria-label="Saved listings"/.test(grid),
  'a bookmark with nowhere to look is decoration',
);

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  console.log(`${r.pass ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${r.name}`);
  if (!r.pass && r.detail) console.log(`    → ${r.detail}`);
}
console.log(`\nRESULT: ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
