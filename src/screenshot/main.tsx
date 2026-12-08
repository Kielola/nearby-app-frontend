/**
 * SCREENSHOT HARNESS — development only.
 *
 * Renders the real app shell with sample data, so screens can be inspected and
 * captured without signing in. Nothing here ships: `vite build` only takes
 * `index.html`, so the production bundle never includes this entry.
 *
 * Run:  npm run dev  →  http://localhost:5173/screenshot.html?tab=chat
 *                                  ?tab=explore | radar | menu
 *                                  &theme=light | dark  (default dark)
 *
 * The runtime is mocked with a Proxy. Rather than hand-writing the ~300 fields
 * `NearbyRuntime` exposes, anything a component asks for that is not explicitly
 * provided resolves to a harmless default of the right shape: setters are
 * no-ops, `is*`/`show*` flags are false, and plurals are empty arrays.
 */

import { createRoot } from 'react-dom/client';
import { NearbyRuntimeProvider } from '../app/context/NearbyRuntimeContext';
import AppHeaderAndBanners from '../app/components/AppHeaderAndBanners';
import MainTabContent from '../app/components/MainTabContent';
import MenuTab from '../app/components/MenuTab';
import RadarTab from '../app/components/RadarTab';
import ChatRoomOverlay from '../app/components/ChatRoomOverlay';
import SecondaryModals from '../app/components/SecondaryModals';
import GroupsTabView from '../app/components/GroupsTabView';
import MarketTabView from '../app/components/MarketTabView';
import ReportsQueue from '../features/admin/ReportsQueue';
import type { Report } from '../features/admin/AdminApp';
import ReferralHub from '../features/referrals/components/ReferralHub';
import MilestonesPanel from '../features/referrals/components/MilestonesPanel';
import ClaimInstructions from '../features/referrals/components/ClaimInstructions';
import BottomNav from '../app/components/BottomNav';
import { getAppTheme } from '../app/theme/getAppTheme';
import type { Neighbor, DirectMessage } from '../types';
import '../index.css';

const params = new URLSearchParams(location.search);
const activeTab = (params.get('tab') || 'chat') as 'chat' | 'radar' | 'explore' | 'menu';
const appTheme = (params.get('theme') || 'dark') as 'light' | 'dark';

// Canned rows for the admin screenshot. The desk itself is /admin, behind auth.
const MOCK_REPORTS: Report[] = [
  {
    id: 'r1', targetType: 'listing', targetId: 'l1',
    reason: 'Scam or fraud — asked for a transfer before showing the phone.',
    status: 'open', createdAt: new Date(Date.now() - 3600e3).toISOString(),
    resolvedAt: null, resolutionNote: null,
    reporterName: 'Bisi Okafor', targetName: 'Tunde Adebayo', targetIsBanned: false,
    targetPreview: 'Infinix Hot 30 — 8GB/128GB',
  },
  {
    id: 'r2', targetType: 'user', targetId: 'u9',
    reason: 'Harassment',
    status: 'open', createdAt: new Date(Date.now() - 7200e3).toISOString(),
    resolvedAt: null, resolutionNote: null,
    reporterName: 'Emeka Obi', targetName: 'Chidi Nwosu', targetIsBanned: true,
    targetPreview: null,
  },
  {
    id: 'r3', targetType: 'post', targetId: 'p2',
    reason: 'Wrong category or spam — repeated adverts for a page that no longer exists.',
    status: 'open', createdAt: new Date(Date.now() - 10800e3).toISOString(),
    resolvedAt: null, resolutionNote: null,
    reporterName: 'Mama Nkechi', targetName: 'Bisi Okafor', targetIsBanned: false,
    targetPreview: 'Ankara restock this weekend. Prices from ₦8,000.',
  },
];

const photo = (initials: string, bg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${bg}"/><text x="60" y="76" font-family="Inter,sans-serif" font-size="46" font-weight="600" fill="#fff" text-anchor="middle">${initials}</text></svg>`,
  )}`;

const base = {
  id: 'p1',
  username: 'p1',
  avatarColor: '#0F8A5F',
  avatarEmoji: '',
  streetName: 'Ring Road',
  bio: '',
  interests: [],
  publicSnaps: [],
  activeStory: [],
  onlineStatus: 'offline',
  latOffset: 0,
  lngOffset: 0,
  isFriend: true,
} as unknown as Neighbor;

const NEIGHBOURS: Neighbor[] = [
  {
    ...base, id: 'n1', name: 'Tunde Adebayo', username: 'tunde_a',
    bio: 'Sunday football at the field behind First Bank. Anyone?',
    customProfilePhoto: photo('TA', '#0F8A5F'), onlineStatus: 'active',
    distanceMeters: 180, interests: ['Football', 'Music'],
  },
  {
    ...base, id: 'n2', name: 'Chioma Nwosu', username: 'chioma_n',
    bio: 'Learning to bake. Will trade bread for conversation.',
    customProfilePhoto: photo('CN', '#7C5CFC'), onlineStatus: 'recently',
    distanceMeters: 400, interests: ['Food', 'Movies'],
  },
  {
    ...base, id: 'n3', name: 'Bayo Ogunleye', username: 'bayo_o',
    bio: '', interests: ['Tech', 'Business', 'Gaming'],
    onlineStatus: 'offline', distanceMeters: 200,
    customProfilePhoto: photo('BO', '#C2410C'),
  },
  {
    ...base, id: 'n4', name: 'Amaka Eze', username: 'amaka_e',
    bio: '', interests: [], onlineStatus: 'active', distanceMeters: 1200,
    customProfilePhoto: photo('AE', '#0E7490'),
  },
  {
    ...base, id: 'n5', name: 'Ibrahim Yusuf', username: 'ib_yusuf',
    bio: 'Runs a small book club in Oke-Fia.',
    customProfilePhoto: photo('IY', '#B45309'), onlineStatus: 'away',
    distanceMeters: 950, interests: ['Books'],
  },
  {
    ...base, id: 'n6', name: 'Funke Adeleke', username: 'funke_a',
    bio: '', interests: [], onlineStatus: 'offline', lastSeen: new Date(Date.now() - 3600_000).toISOString(),
    customProfilePhoto: photo('FA', '#0F8A5F'),
  },
];

const message = (over: Partial<DirectMessage>): DirectMessage =>
  ({ id: 'm', senderId: 'n1', receiverId: 'user', timestamp: new Date().toISOString(), type: 'text', ...over } as DirectMessage);

const CHAT_MESSAGES: Record<string, DirectMessage[]> = {
  n1: [message({ id: 'm1', senderId: 'n1', text: 'We still on for 6?', isUnread: true, timestamp: new Date(Date.now() - 4 * 60_000).toISOString() })],
  n5: [message({ id: 'm2', senderId: 'user', text: 'Send the book list when you can', timestamp: new Date(Date.now() - 26 * 60 * 60_000).toISOString() })],
};

const MOCK: Record<string, unknown> = {
  appTheme,
  theme: getAppTheme(appTheme),
  activeTab,
  neighbors: NEIGHBOURS,
  sortedChatList: NEIGHBOURS,
  chatMessages: CHAT_MESSAGES,
  chatUnreadCounts: { n1: 1, n5: 3 },
  totalUnreadMessages: 4,
  pendingFriendRequests: [],
  selectedNeighbor: params.get('chatroom') === '1' ? NEIGHBOURS[0] : null,
  blockedNeighborIds: [],
  mutedNeighborIds: [],
  archivedNeighborIds: [],
  showArchivedOnly: false,
  chatFilter: 'all',
  simulatedTypingMap: {},
  currentUser: {
    uid: 'u1', id: 'u1', name: 'Ada Obi', username: 'ada_o', email: 'ada@example.com',
    customProfilePhoto: photo('AO', '#0F8A5F'), avatarEmoji: '', avatarColor: '#0F8A5F',
    bio: '', interests: ['Music'], publicSnaps: [], activeStory: [],
    onlineStatus: 'active', latOffset: 0, lngOffset: 0, streetName: 'Ring Road',
  },
  locationStatus: { state: 'ready' },
  selectedPreset: { city: 'Osogbo', name: 'Oke-Fia', latitude: 7.76, longitude: 4.56 },
  locationNeedsUserAction: false,
  locationFailureMessage: '',
  searchQuery: '',
  isSplashActive: false,
  showInstagramProfile: params.get('profile') === '1',
  // `&modal=neighbor` renders the profile pop-up that used to be 610 lines
  // inside SecondaryModals — proves the extracted component still paints.
  viewingNeighborProfile: params.get('modal') === 'neighbor' ? NEIGHBOURS[0] : null,
  showStateSearchModal: params.get('modal') === 'states',
  // `&sub=notifications|privacy|appearance|about|chats|radar|meetups` opens a
  // settings sub-view directly; the mock's setters are no-ops, so clicks cannot.
  settingsSubView: params.get('sub') || 'main',
  userCoords: { lat: 7.7649, lng: 4.5595 },
  // `&badcoords=1` hands the map the exact value that used to kill Radar:
  // a stored coordinate pair with no usable numbers. The component must render
  // its fallback centre instead of throwing setCenter.
  activeCoords:
    params.get('badcoords') === '1'
      ? ({ lat: null, lng: undefined } as unknown as { lat: number; lng: number })
      : { lat: 7.7649, lng: 4.5595 },
  hasValidGoogleMapsKey: false,
  usingGoogleMaps: false,
  radarRadius: 1500,
  showRadarDrawer: false,
  friendIds: [],
  isUserVisibleOnRadar: true,
  radarVisibilityMode: 'everyone',
  userRadarEmoji: '',
  notifications: [],
  sentFriendRequestIds: [],
  profileFileRef: { current: null },
  postFileRef: { current: null },
  currentUserProfile: { id: 'u1', name: 'Ada Obi', username: 'ada_o' },
  userDisplayName: 'Ada Obi', userUsername: 'ada_o', userBio: 'Lagos → Osogbo. Music, football, small talk.', userWebsite: '', userAgeRange: '25-34', userGender: 'Female', userInterests: ['Music', 'Football'], customProfilePhoto: photo('AO', '#0F8A5F'),
  authLoading: false,
  chatSearchInputRef: { current: null },
  messagesEndRef: { current: null },
  scrollRef: { current: null },
};

const noop = () => {};

function runtime(): never {
  return new Proxy(MOCK, {
    get(target, key: string | symbol) {
      if (typeof key !== 'string') return undefined;
      if (key in target) return target[key];
      if (/^(set|handle|toggle|trigger|open|close|start|stop|load|fetch|mark|clear|reset|update|send|add|remove)/.test(key)) return noop;
      if (/^(is|show|has|can|should)[A-Z_]/.test(key)) return false;
      if (/(Ids|List|Messages|Requests|Neighbors)$/.test(key) || key.endsWith('s')) return [];
      if (/Ref$/.test(key)) return { current: null };
      if (/(Count|Total)$/.test(key)) return 0;
      return '';
    },
  }) as unknown as never;
}

// The reward tiers as the server generates them: cumulative totals, not steps.
const FAKE_MILESTONES = [10, 20, 30, 40, 50].map((n, i) => ({
  key: `block-${n}`,
  invitesRequired: n,
  rewardTitle: `Block ${i + 1} of ₦2,000`,
  rewardDescription: 'Paid automatically when this block completes.',
  rewardType: 'cash' as const,
  valueKobo: 200000,
  badgeName: null,
  limitTotal: null,
  claimedGlobalCount: 0,
  claimed: false,
  soldOut: false,
  eligible: n <= 23,
}));


// `&mockGroups=1` answers the Groups API with canned rows so the screen can be
// screenshotted without a database. Only the harness installs this.
if (params.get('mockGroups') === '1') {
  const group = (over: Record<string, unknown>) => ({
    id: 'g1', slug: 'osogbo-area', name: 'Osogbo Area', description: null,
    kind: 'town', town: 'Osogbo', interest: null, coverUrl: null, isOfficial: true,
    memberCount: 128, createdAt: new Date().toISOString(), myRole: 'member', ...over,
  });
  const GROUPS = [
    group({ id: 'g1', slug: 'osogbo-area', name: 'Osogbo Area', town: 'Osogbo', memberCount: 128, kind: 'town' }),
    group({ id: 'g2', slug: 'football', name: 'Football', town: null, interest: 'Football', kind: 'interest', memberCount: 64, isOfficial: true }),
    group({ id: 'g3', slug: 'ilesa-area', name: 'Ilesa Area', town: 'Ilesa', memberCount: 41, kind: 'town' }),
    group({ id: 'g4', slug: 'oke-fia-estate', name: 'Oke-Fia Estate', town: null, memberCount: 12, kind: 'custom', isOfficial: false }),
  ];
  const MESSAGES = [
    { id: 'm1', body: 'Anyone going to the stadium on Saturday?', mediaUrl: null, mediaType: null, replyToMessageId: null, createdAt: new Date(Date.now() - 3600e3).toISOString(), editedAt: null, senderId: 'n1', senderName: 'Tunde Adebayo', senderAvatarUrl: null },
    { id: 'm2', body: 'I am. Meeting at the roundabout by 4.', mediaUrl: null, mediaType: null, replyToMessageId: null, createdAt: new Date(Date.now() - 1800e3).toISOString(), editedAt: null, senderId: 'n2', senderName: 'Bisi Okafor', senderAvatarUrl: null },
  ];
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (url.includes('/groups/mine')) return json(GROUPS.slice(0, 2));
    // Real route is /groups/:id/messages — match it before the list fallback,
    // otherwise opening a room receives an array instead of a page.
    if (/\/groups\/[^/]+\/messages/.test(url) || url.includes('/groups/messages'))
      // Newest-first, exactly as the real API pages them — the room reverses
      // the page back into reading order.
      return json({ messages: [...MESSAGES].reverse(), hasMore: false, nextCursor: null });
    if (url.includes('/groups')) return json(GROUPS);
    return realFetch(input as RequestInfo, init);
  };
}


// `&mockMarket=1` answers the market API with canned listings for screenshots.
if (params.get('mockMarket') === '1') {
  const listing = (over: Record<string, unknown>) => ({
    id: 'l1', title: 'Infinix Hot 30 — 8GB/128GB', description: 'Barely used, comes with charger and box.',
    priceKobo: 9500000, isNegotiable: true, category: 'Phones', condition: 'used',
    town: 'Osogbo', status: 'active', commentCount: 2, saveCount: 4, createdAt: new Date().toISOString(),
    distanceKm: 0.4, coverUrl: null, vendorId: 'v1', vendorName: 'Tunde Adebayo',
    vendorAvatarUrl: null, vendorIsVerified: true, vendorRating: 4.6, ...over,
  });
  const listings = [
    listing({}),
    listing({ id: 'l2', title: 'Ankara fabric — 6 yards', priceKobo: 1200000, category: 'Fashion', distanceKm: 1.8, vendorName: 'Bisi Okafor', vendorRating: 5, coverUrl: null, condition: 'new', vendorIsVerified: false }),
    listing({ id: 'l3', title: 'Standing fan, working perfectly', priceKobo: 2500000, category: 'Home', distanceKm: 3.2, vendorName: 'Emeka Obi', vendorRating: null, vendorIsVerified: false }),
    listing({ id: 'l4', title: 'Jollof rice — party trays', priceKobo: null, category: 'Food', distanceKm: 0.9, vendorName: 'Mama Nkechi', vendorRating: 4.2, vendorIsVerified: true }),
  ];
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (url.includes('/market/posts') && url.includes('/comments')) return json([]);
    if (url.includes('/market/posts')) return json({ posts: [
      { id: 'p1', caption: 'New stock just landed — 3 pairs of these left. Come through Oke-Fia.', mediaUrl: null, mediaType: 'image', listingId: null, likeCount: 12, commentCount: 3, createdAt: new Date(Date.now() - 3600e3).toISOString(), liked: false, vendorId: 'v1', vendorName: 'Tunde Adebayo', vendorAvatarUrl: null, vendorIsVerified: true, vendorRating: 4.6 },
      { id: 'p2', caption: 'Ankara restock this weekend. Prices from ₦8,000.', mediaUrl: null, mediaType: 'image', listingId: null, likeCount: 5, commentCount: 1, createdAt: new Date(Date.now() - 7200e3).toISOString(), liked: true, vendorId: 'v2', vendorName: 'Bisi Okafor', vendorAvatarUrl: null, vendorIsVerified: false, vendorRating: 5 },
    ], hasMore: false, nextCursor: null });
    if (url.includes('/market/vendors/')) return json({ id: 'v1', userId: 'u1', whatsappPhone: '2348031234567', displayName: 'Tunde Adebayo', about: 'Phones and accessories in Oke-Fia. Open 9–7.', avatarUrl: null, town: 'Osogbo', isVerified: true, ratingAverage: 4.6, ratingCount: 12, listings: [listings[0], listings[1]], reviews: [ { id: 'r1', rating: 5, body: 'Phone was exactly as described.', createdAt: new Date().toISOString(), reviewerId: 'u3', reviewerName: 'Bisi Okafor', reviewerAvatarUrl: null } ], isFollowing: false });
    if (url.includes('/market/listings/') && url.includes('/comments')) return json({ comments: [
      { id: 'c1', body: 'Is the price negotiable?', createdAt: new Date().toISOString(), userId: 'u2', authorName: 'Bisi Okafor', authorAvatarUrl: null },
    ], hasMore: false, nextCursor: null });
    if (url.includes('/market/listings/')) return json({ ...listings[0], photos: [], isSaved: false, viewCount: 41, vendorUserId: 'u9', vendorAbout: null, vendorTown: 'Osogbo', vendorRatingCount: 12, vendorWhatsappPhone: '2348031234567', latitude: 7.76, longitude: 4.56 });
    // ?mine=1 is the seller's own shelf: sold and hidden rows come back too.
    if (url.includes('/market/saved'))
      return json({ listings: [listings[1], listings[3]], hasMore: false, nextCursor: null });
    if (url.includes('mine=1'))
      return json({
        listings: [listings[0], { ...listings[1], status: 'sold' }, { ...listings[2], status: 'hidden' }],
        hasMore: false,
        nextCursor: null,
      });
    if (url.includes('/market/listings')) return json({ listings: listings, hasMore: false, nextCursor: null });
    return realFetch(input as RequestInfo, init);
  };
}

// Reports and push registration are fire-and-forget from the UI; answer them so
// a screenshot never shows a network error that the real backend would not give.
if (params.get('mockMarket') === '1' || params.get('mockGroups') === '1') {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const json = (body: unknown) =>
      new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (url.includes('/reports')) return json({ report: { id: 'r1' }, reportCount: 1, banned: false });
    if (url.includes('/notifications/device-tokens')) return json({ registered: true });
    return realFetch(input as RequestInfo, init);
  };
}

function Harness() {
  return (
    <NearbyRuntimeProvider value={runtime() as never}>
      <div className={`h-screen w-full flex flex-col overflow-hidden ${appTheme === 'dark' ? 'bg-[#111315]' : 'bg-[#F7F8FA]'}`}>
        <AppHeaderAndBanners />
        {/* ?solo=menu renders one tab directly, bypassing AnimatePresence — used
            to tell "this tab renders nothing" apart from "the switcher hid it". */}
        {params.get('solo') === 'admin' ? (
          <div className="flex-1 overflow-y-auto bg-neutral-950 p-5 text-neutral-100">
            <div className="mx-auto max-w-3xl space-y-3">
              <h1 className="text-xl font-bold">Moderation queue</h1>
              <ReportsQueue reports={MOCK_REPORTS} busyId={null} onResolve={() => {}} />
            </div>
          </div>
        ) : params.get('solo') === 'claim' ? (
          <div className="flex-1 overflow-y-auto pb-20 p-4 space-y-4">
            <MilestonesPanel
              milestones={FAKE_MILESTONES}
              verifiedInvites={23}
              isDark={appTheme === 'dark'}
              onRefresh={() => {}}
            />
            <ClaimInstructions isDark={appTheme === 'dark'} />
          </div>
        ) : params.get('solo') === 'rewards' ? (
          <div className="flex-1 overflow-y-auto pb-20">
            <ReferralHub onBack={() => {}} theme={appTheme} />
          </div>
        ) : params.get('solo') === 'menu' ? (
          <div className="flex-1 overflow-y-auto pb-20"><MenuTab /></div>
        ) : params.get('solo') === 'radar' ? (
          <div className="flex-1 overflow-y-auto pb-20"><RadarTab /></div>
        ) : params.get('solo') === 'market' ? (
          <div className="flex-1 overflow-hidden"><MarketTabView /></div>
        ) : params.get('solo') === 'groups' ? (
          <div className="flex-1 overflow-hidden"><GroupsTabView /></div>
        ) : params.get('solo') === 'modals' ? (
          <div className="flex-1 relative overflow-hidden"><SecondaryModals /></div>
        ) : (
          <MainTabContent />
        )}
        <ChatRoomOverlay />
        <BottomNav />
      </div>
    </NearbyRuntimeProvider>
  );
}

// Tailwind's `dark:` variant is `.dark &` (see index.css), and the real app puts
// that class on <html>. Without it every `dark:` rule is dead and the shell
// renders light chrome around dark content.
document.documentElement.classList.toggle('dark', appTheme === 'dark');

createRoot(document.getElementById('root')!).render(<Harness />);
