import { AnimatePresence } from 'motion/react';
import ChatTab from './ChatTab';
import RadarTab from './RadarTab';
import StatusTab from './StatusTab';
import ExploreTabView from './ExploreTabView';
import GroupsTabView from './GroupsTabView';
import MarketTabView from './MarketTabView';
import MenuTab from './MenuTab';
import { useNearbyRuntime } from '../context/NearbyRuntimeContext';

export default function MainTabContent() {
  const { theme } = useNearbyRuntime();
  return (
    <div className={`flex-1 overflow-y-auto pb-20 relative ${theme.contentBg}`}>
      {/* Every tab view gates itself on `activeTab` and renders null when it is
          not selected. AnimatePresence still needs a stable key per child —
          without one React logs "two children with the same key" on every
          screen, and exit transitions have nothing to track. */}
      <AnimatePresence mode="wait">
        <ChatTab key="chat" />
        <RadarTab key="radar" />
        <StatusTab key="status" />
        <GroupsTabView key="groups" />
        <MarketTabView key="market" />
        <ExploreTabView key="explore" />
        <MenuTab key="menu" />
      </AnimatePresence>
    </div>
  );
}
