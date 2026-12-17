import { motion } from 'motion/react';
import { useNearbyRuntime } from '../context/NearbyRuntimeContext';

/**
 * The segmented control that lets four bottom-bar destinations stay four.
 *
 * Two tabs now hold a pair of screens each:
 *
 *   Discover -> Map  | Feed      (was: Radar + Explore)
 *   Chat     -> Chats | Groups   (was: Chat + Groups)
 *
 * The segments write the ORIGINAL tab ids into `activeTab` ('radar'/'explore',
 * 'chat'/'groups'), so every existing screen keeps working untouched — nothing
 * inside RadarTab, ExploreTabView, ChatTab or GroupsTabView had to learn about
 * a new state. This bar is the only thing that knows the ids are paired.
 *
 * It renders nothing on Market and Profile, so those screens are unchanged.
 */
type Segments = {
  value: 'map' | 'feed' | 'chats' | 'groups';
  options: { id: Segments['value']; label: string }[];
  onSelect: (id: Segments['value']) => void;
};

export default function TabSegmentBar() {
  const { activeTab, setActiveTab, appTheme, triggerBeep } = useNearbyRuntime();
  const dark = appTheme === 'dark';

  let segments: Segments | null = null;

  if (activeTab === 'radar' || activeTab === 'explore') {
    segments = {
      value: activeTab === 'explore' ? 'feed' : 'map',
      options: [
        { id: 'map', label: 'Map' },
        { id: 'feed', label: 'Feed' },
      ],
      onSelect: (id) => setActiveTab(id === 'feed' ? 'explore' : 'radar'),
    };
  } else if (activeTab === 'chat' || activeTab === 'groups') {
    segments = {
      value: activeTab === 'groups' ? 'groups' : 'chats',
      options: [
        { id: 'chats', label: 'Chats' },
        { id: 'groups', label: 'Groups' },
      ],
      onSelect: (id) => setActiveTab(id === 'groups' ? 'groups' : 'chat'),
    };
  }

  if (!segments) return null;

  return (
    <div className="shrink-0 px-5 py-2">
      <div
        role="tablist"
        aria-label="Section"
        className={`flex rounded-full p-1 ${
          dark ? 'bg-white/10' : 'bg-neutral-200/70'
        }`}
      >
        {segments.options.map((option) => {
          const active = segments!.value === option.id;
          return (
            <button
              key={option.id}
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (active) return;
                segments!.onSelect(option.id);
                triggerBeep(370, 0.05);
              }}
              className="relative flex-1 h-9 rounded-full text-xs font-semibold select-none"
            >
              {active && (
                <motion.span
                  layoutId="segment-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className={`absolute inset-0 rounded-full ${
                    dark ? 'bg-[#2A2D31]' : 'bg-white shadow-sm'
                  }`}
                />
              )}
              <span
                className={`relative z-10 ${
                  active
                    ? 'text-[#0F8A5F]'
                    : dark
                      ? 'text-neutral-400'
                      : 'text-neutral-500'
                }`}
              >
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
