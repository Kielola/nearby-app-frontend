import { useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageCircle, User, Compass, ShoppingBag } from 'lucide-react';
import { useNearbyRuntime } from '../context/NearbyRuntimeContext';
import { useGroupUnread } from '../../features/groups/hooks/useGroupUnread';
import { useOptionalAuth } from '../../features/authentication/context/AuthContext';

/**
 * The app's bottom navigation.
 *
 * It used to be a floating pill: 90% width, lifted 16px off the bottom, rounded
 * corners, backdrop blur and a drop shadow. That is a *web widget* sitting on
 * top of the app — it reads as a card you could drag away. Native social apps
 * put the bar flush against the bottom edge, full width, with a hairline
 * separator and no shadow, because the bar is part of the frame, not content.
 *
 * Four items were also four copies of the same 30 lines with different words in
 * them, so every future change meant four edits and three chances to forget
 * one. It is one array now.
 */

const TABS = [
  { id: 'discover', label: 'Discover', Icon: Compass,     beep: 395 },
  { id: 'chat',     label: 'Chat',     Icon: MessageCircle, beep: 380 },
  { id: 'market',   label: 'Market',   Icon: ShoppingBag, beep: 392 },
  { id: 'menu',     label: 'Profile',  Icon: User,        beep: 410 },
] as const;

/**
 * Which bottom-bar item lights up for a given screen.
 *
 * 'radar' and 'explore' are both the Discover tab (Map and Feed segments);
 * 'chat' and 'groups' are both Chat. The underlying ids stay exactly as they
 * were, so no screen needed rewriting — only this mapping knows they pair up.
 */
function isTabActive(tabId: string, activeTab: string | undefined) {
  if (tabId === 'discover') return activeTab === 'radar' || activeTab === 'explore';
  if (tabId === 'chat') return activeTab === 'chat' || activeTab === 'groups';
  return activeTab === tabId;
}

/** Where tapping the item should land, preserving the segment you were on. */
function landingTab(tabId: string, activeTab: string | undefined) {
  if (tabId === 'discover') return activeTab === 'explore' ? 'explore' : 'radar';
  if (tabId === 'chat') return activeTab === 'groups' ? 'groups' : 'chat';
  return tabId;
}

export default function BottomNav() {
  const {
    activeTab,
    // Total unread across every conversation — the badge on the Chat tab.
    totalUnreadMessages,
    setActiveTab,
    setSelectedNeighbor,
    appTheme,
    triggerBeep,
  } = useNearbyRuntime();

  const appUser = useOptionalAuth()?.appUser ?? null;

  // Unread group messages. Same idea as the Chat badge, different source: the
  // Chat count comes from the Firestore-era message store, groups live in
  // Postgres and report their own total.
  const { total: groupUnread, refresh: refreshGroupUnread } = useGroupUnread(
    Boolean(appUser),
  );

  // Opening or leaving a room marks it read server-side; polling alone would
  // leave the badge stale for up to 20 s afterwards.
  useEffect(() => {
    refreshGroupUnread();
  }, [activeTab, refreshGroupUnread]);

  // `totalUnreadMessages` is typed `unknown` on the runtime object, like most of
  // its payload. Coerce once here rather than casting at each use.
  const unreadTotal = Number(totalUnreadMessages) || 0;

  const dark = appTheme === 'dark';

  return (
    <nav
      id="premium-bottom-nav"
      aria-label="Primary"
      className={`fixed bottom-0 inset-x-0 z-30 border-t transition-colors duration-200 ${
        dark
          ? 'bg-[#1A1C1F] border-[#2A2D31] text-white'
          : 'bg-white border-[#ECECEC] text-[#161616]'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-stretch justify-around h-[60px]">
        {TABS.map(({ id, label, Icon, beep }) => {
          const active = isTabActive(id, activeTab);
          // Chat now means DMs *and* groups, so one badge carries both totals.
          const badge = id === 'chat' ? unreadTotal + groupUnread : 0;

          return (
            <button
              key={id}
              onClick={() => {
                setActiveTab(landingTab(id, activeTab));
                // Leaving the Chat tab means leaving any open thread, otherwise
                // the list is still hidden behind it when you come back.
                if (id === 'chat') setSelectedNeighbor(null);
                triggerBeep(beep, 0.08);
              }}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-1 flex-col items-center justify-center gap-1 cursor-pointer select-none"
            >
              <motion.span
                animate={{ scale: active ? 1.06 : 1, y: active ? -1 : 0 }}
                transition={{ duration: 0.18 }}
                className={active ? 'text-[#0F8A5F]' : 'text-[#6E6E73]'}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.4 : 2} />
              </motion.span>

              <span
                className={`text-xs leading-none ${
                  active ? 'text-[#0F8A5F] font-semibold' : 'text-[#6E6E73] font-medium'
                }`}
              >
                {label}
              </span>

              {badge > 0 && (
                <span
                  className="absolute top-1.5 right-1/2 translate-x-[14px] min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-xs font-semibold flex items-center justify-center"
                  aria-label={`${badge} unread messages`}
                >
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
