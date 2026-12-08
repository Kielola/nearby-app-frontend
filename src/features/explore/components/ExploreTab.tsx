// Notifications go through the backend, like every other writer in the app.
// This file used to import the Firestore copy from '../../../firebase', which
// wrote to a `/notifications` collection the backend no longer reads — so the
// notification was created and then never seen by anyone. One writer, one
// source of truth.
import React, { useState, } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, MapPin, X, Sparkles, ShieldAlert, SlidersHorizontal, Filter } from 'lucide-react';
import { auth, } from '../../../firebase';
import { } from '../../notifications/services/createNotification';
import { Neighbor } from '../../../types';
import { } from '../../../lib/api';
import { } from '@vis.gl/react-google-maps';
import ExploreFilterPanel from './sections/ExploreFilterPanel';
import PeopleYouMayLike from './sections/PeopleYouMayLike';
import LocalEventsSection from './sections/LocalEventsSection';
import PopularPlacesSection from './sections/PopularPlacesSection';
import InterestPicksSection from './sections/InterestPicksSection';
import CreateCommunityModal from './sections/CreateCommunityModal';
import NewPostModal from './sections/NewPostModal';
import IcebreakersPanel from './sections/IcebreakersPanel';
import { useExploreFilters } from '../hooks/useExploreFilters';
import { useExploreFeed } from '../hooks/useExploreFeed';
import { useLiveMeetupPlaces } from '../hooks/useLiveMeetupPlaces';

import { Post, Community, CrossedPath } from '../types';
interface ExploreTabProps {
  currentUser: any;
  userCoords: { lat: number; lng: number } | null;
  selectedPreset: any;
  neighbors: Neighbor[];
  appTheme: 'dark' | 'light';
  theme: any;
  triggerBeep: (freq: number, duration: number) => void;
  onSendDirectMessage: (neighborId: string, text: string) => void;
  onOpenNeighborChat: (neighborId: string) => void;
  friendIds: string[];
  friendRequests: string[];
  onAddFriend: (neighborId: string) => void;
  onViewNeighborProfile?: (neighbor: Neighbor) => void;
}

const ExploreTab = React.memo(function ExploreTab({
  currentUser,
  userCoords,
  selectedPreset,
  neighbors,
  appTheme,
  theme,
  triggerBeep,
  onSendDirectMessage,
  onOpenNeighborChat,
  friendIds,
  friendRequests,
  onAddFriend,
  onViewNeighborProfile
}: ExploreTabProps) {
  // Navigation inside Explore
  const [exploreSubTab, setExploreSubTab] = useState<'proximity' | 'meetups' | 'crossed' | 'safety'>('proximity');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Proximity filter search');
  // The filter panel used to be permanently open, so the first thing anyone saw
  // on Explore was a control panel rather than people. It is a drawer now.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [] = useState(false);




  const {
    allInterests,
    communities,
    communityDiscussions,
    feedDistance,
    generatingIcebreakerForNeighbor,
    handleAddCommunityDiscussion,
    handleCreateCommunity,
    handleCreatePost,
    handleSavePost,
    handleSendIcebreakerMessage,
    handleToggleEmergencyHide,
    icebreakers,
    isEmergencyHide,
    isFriendsOnly,
    isGhostMode,
    joinedCommunityIds,
    newCommCategory,
    newCommDescription,
    newCommImage,
    newCommName,
    newCommunityDiscussionText,
    newPostContent,
    newPostMedia,
    newPostType,
    posts,
    privacyBlockCrossed,
    privacyFuzzyLocation,
    radarFilterAgeRange,
    radarFilterAvailability,
    radarFilterGender,
    radarFilterInterest,
    selectedCommunityId,
    setFeedDistance,
    setGeneratingIcebreakerForNeighbor,
    setIsFriendsOnly,
    setIsGhostMode,
    setJoinedCommunityIds,
    setNewCommCategory,
    setNewCommDescription,
    setNewCommImage,
    setNewCommName,
    setNewCommunityDiscussionText,
    setNewPostContent,
    setNewPostMedia,
    setNewPostType,
    setPrivacyBlockCrossed,
    setPrivacyFuzzyLocation,
    setRadarFilterAgeRange,
    setRadarFilterAvailability,
    setRadarFilterGender,
    setRadarFilterInterest,
    setSelectedCommunityId,
    setShowCreateCommunityModal,
    setShowNewPostModal,
    showCreateCommunityModal,
    showNewPostModal,
    showToast,
    sortedDiscoverableNeighbors,
    toastMessage,
    crossedPathsData
  } = useExploreFeed({
    currentUser, neighbors, onOpenNeighborChat, onSendDirectMessage, selectedPreset, triggerBeep,
  });

  // --- GOOGLE MAPS PLACES API MEETUP SYSTEM ---
  const { getRankedSpots, isFetchingGps, loadingPlaces, placesUnavailableReason } = useLiveMeetupPlaces({
    activeCategory, exploreSubTab, feedDistance, setExploreSubTab, userCoords,
  });

  // --- DETAILED DISCOVERY FILTERING ENGINE ---
  const { activeFilterCount, filterSummary, filteredCommunities, filteredEvents, filteredNeighbors, filteredPlaces, hasSomeContent } = useExploreFilters({
    activeCategory, currentUser, searchQuery, sortedDiscoverableNeighbors, posts, communities, getRankedSpots, feedDistance, radarFilterAgeRange, radarFilterAvailability, radarFilterGender, radarFilterInterest,
  });
  return (
    <div className={`h-full flex flex-col font-sans transition-all pb-16 overflow-hidden ${
      appTheme === 'dark' ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
    }`}>
      
      {/* Toast Alert Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-16 left-4 right-4 z-50 bg-[#0F8A5F] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-2 text-xs font-medium border border-white/20"
          >
            <Sparkles className="w-4 h-4 text-[#0F8A5F]/70 animate-pulse flex-shrink-0" />
            <span className="flex-1">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>


      {/* ======================================= */}
      {/*     PREMIUM SIGNATURE DISCOVERY HUB     */}
      {/* ======================================= */}
      <div className="flex-1 overflow-y-auto scrollbar-none pb-24 scroll-smooth" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
        
        {/* Top Safe Area & Greeting (32px top padding) */}
        <div className="pt-8 px-5 space-y-6">
          <div className="flex justify-between items-start">
            <div className="space-y-1.5">
              <h1 className={`text-3xl font-bold tracking-tight font-sans ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                Discover Around You
              </h1>
              <p className={`text-xs font-semibold ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-500'}`}>
                Find people and experiences that match your interests.
              </p>
            </div>
            
            {/* There was a hardcoded "GPS Connected" pill here — green, pulsing,
                and unconditional. It said "Connected" even when the header was
                correctly reporting "GPS Link: BLOCKED", so a user whose location
                was denied was told the opposite in two places at once. It was
                decoration imitating state, so it is gone. The header is the one
                place that reports location, and it reports the truth. */}
          </div>

          {/* Large Premium Search Bar (height 58px, radius 20px) */}
          <div className={`relative flex items-center h-[58px] rounded-2xl px-4 border transition-all duration-300 shadow-sm focus-within:ring-4 focus-within:ring-[#0F8A5F]/15 focus-within:border-[#0F8A5F] ${
            appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150'
          }`}>
            <span className="text-neutral-400 mr-3">
              <Compass className="w-5.5 h-5.5 text-neutral-400" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people, hobbies, places..."
              className={`w-full bg-transparent border-none outline-none text-xs font-semibold placeholder-neutral-400 font-sans ${
                appTheme === 'dark' ? 'text-white' : 'text-neutral-900'
              }`}
            />
            {/* A slider icon inside a search bar means "filter this search".
                It used to jump to the Safety tab, which is already one of the
                chips below it — so the same destination had two controls and
                the obvious meaning of this one was being used for something else. */}
            <button
              onClick={() => {
                setFiltersOpen(v => !v);
                triggerBeep(450, 0.05);
              }}
              className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition cursor-pointer flex items-center justify-center"
              title="Filters"
              aria-label="Filters"
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal className="w-5 h-5 text-[#0F8A5F]" />
            </button>
          </div>

          {/* Category Chips Horizontal Scroll (height 42px) */}
          <div className="flex space-x-1.5 md:space-x-3 overflow-x-auto scrollbar-none py-1" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
            {['Proximity filter search', 'MeetUps', 'Crossed Paths', 'Safety & Privacy'].map((cat) => {
              const isActive = activeCategory === cat;
              // Shorten labels on mobile
              const shortLabel = cat === 'Proximity filter search' ? 'Proximity' :
                                 cat === 'Crossed Paths' ? 'Crossed' :
                                 cat === 'Safety & Privacy' ? 'Safety' :
                                 cat === 'MeetUps' ? 'Meetups' : cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    triggerBeep(400, 0.04);
                  }}
                  className={`h-9 md:h-[42px] px-3.5 md:px-5 rounded-full text-xs md:text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center justify-center select-none ${
                    isActive
                      ? 'bg-[#0F8A5F] text-white shadow-md shadow-[#0F8A5F]/20 hover:bg-[#0C7A53]'
                      : appTheme === 'dark'
                        ? 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
                        : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800'
                  }`}
                >
                  <span className="md:hidden">{shortLabel}</span>
                  <span className="hidden md:inline">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── FILTER DRAWER HANDLE ──────────────────────────────────────
            One row: how many filters are on, what they are, and a way in.
            The full panel lives behind this, not in front of the content. */}
        {activeCategory === 'Proximity filter search' && (
          <div className="px-5 mt-1 mb-1">
            <button
              onClick={() => {
                setFiltersOpen(v => !v);
                triggerBeep(430, 0.05);
              }}
              aria-expanded={filtersOpen}
              className={`w-full h-11 px-4 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                appTheme === 'dark'
                  ? 'bg-neutral-900 border-neutral-800 text-white'
                  : 'bg-white border-neutral-150 text-neutral-900 shadow-sm'
              }`}
            >
              <span className="flex items-center space-x-2">
                <SlidersHorizontal className="w-4 h-4 text-[#0F8A5F]" />
                <span className="text-xs font-semibold">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F8A5F] text-white text-xs font-semibold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <span className="text-xs text-neutral-500 truncate max-w-[55%]">{filterSummary}</span>
              <span className={`text-neutral-400 transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`}>
                <Filter className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}

        {/* ============================================== */}
        {/*   COMMUNITY DETAIL VIEW (WITH DISCUSSION ROOM) */}
        {/* ============================================== */}
        {selectedCommunityId ? (() => {
          const comm = communities.find(c => c.id === selectedCommunityId);
          if (!comm) return null;
          const discussions = communityDiscussions[selectedCommunityId] || [];
          
          return (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-5 space-y-5"
            >
              {/* Back Header */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setSelectedCommunityId(null)}
                  className="p-1.5 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F8A5F]">Community Discussion Board</h2>
                  <span className="text-xs text-neutral-400 ">Residing in {comm.locationName}</span>
                </div>
              </div>

              {/* Cover Banner */}
              <div className="h-40 rounded-3xl overflow-hidden relative bg-neutral-900 shadow-sm border border-neutral-800">
                <img src={comm.image} alt={comm.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white text-base font-bold truncate">{comm.name}</h3>
                  <p className="text-neutral-300 text-xs mt-0.5 line-clamp-1">{comm.description}</p>
                </div>
              </div>

              {/* Member stats */}
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-neutral-500">🟢 {comm.memberCount} Physical neighbors active</span>
                <button
                  onClick={() => {
                    setJoinedCommunityIds(joinedCommunityIds.filter(id => id !== comm.id));
                    setSelectedCommunityId(null);
                    showToast(`Left ${comm.name}`);
                  }}
                  className="text-red-500 text-xs font-medium uppercase hover:underline"
                >
                  Leave Board
                </button>
              </div>

              {/* Discussions Lists */}
              <div className="space-y-3">
                <span className="text-xs text-neutral-400 uppercase font-medium block">Discussions Logs</span>
                <div className="space-y-3">
                  {discussions.map((disc) => (
                    <div key={disc.id} className={`p-4 rounded-2xl border space-y-1.5 ${
                      appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
                    }`}>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">@{disc.authorName}</span>
                        <span className="text-xs text-neutral-400 ">{disc.time}</span>
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed font-sans">{disc.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discussion Compose typing */}
              <div className="space-y-1.5 pt-2 border-t border-neutral-200/50 dark:border-neutral-800/40">
                <label className="text-xs uppercase text-neutral-500 font-medium block">Start new discussion thread</label>
                <div className="flex space-x-1.5">
                  <input
                    type="text"
                    value={newCommunityDiscussionText}
                    onChange={(e) => setNewCommunityDiscussionText(e.target.value)}
                    placeholder="Write details or ask neighbors warm questions..."
                    className={`flex-1 text-xs border rounded-xl px-3 py-2 outline-none h-10 ${
                      appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
                    }`}
                  />
                  <button
                    onClick={handleAddCommunityDiscussion}
                    className="h-10 px-4 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white text-xs font-medium rounded-xl transition active:scale-95"
                  >
                    Post
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })() : (
          
          /* ============================================== */
          /*          DISCOVERY MAGAZINE MAIN FEED          */
          /* ============================================== */
          <div className="p-5 space-y-8">
            
            {/* 1. SKELETON LOADING SHIMMER STATE (No spinners!) */}
            {(isFetchingGps || loadingPlaces) ? (
              <div className="space-y-6 animate-pulse">
                <div className="h-6 bg-neutral-200 dark:bg-neutral-850 rounded w-1/4" />
                <div className="flex space-x-4 overflow-x-auto pb-2">
                  {[1, 2].map(n => (
                    <div key={n} className="w-64 h-48 bg-neutral-200 dark:bg-neutral-850 rounded-3xl shrink-0" />
                  ))}
                </div>
                <div className="space-y-4">
                  {[1, 2].map(n => (
                    <div key={n} className="p-5 bg-neutral-200 dark:bg-neutral-850 rounded-3xl h-32" />
                  ))}
                </div>
              </div>
            ) : !hasSomeContent ? (
              
              /* 2. PREMIUM EMPTY STATE */
              <div className="py-12">
                <div className="text-center py-16 px-5 flex flex-col items-center justify-center space-y-4 bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 shadow-[0_8px_30px_rgb(0,0,0,0.01)] max-w-md mx-auto">
                  <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center text-3xl">
                    🔍
                  </div>
                  <div className="space-y-1.5">
                    <h3 className={`font-bold text-lg font-sans ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                      Nothing New Yet
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xs mx-auto leading-relaxed">
                      Try adjusting your interests or expanding your search distance.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('All');
                      setFeedDistance(1500);
                      setRadarFilterInterest('all');
                      setRadarFilterGender('all');
                      setRadarFilterAgeRange('all');
                      setRadarFilterAvailability('all');
                      triggerBeep(520, 0.08);
                      showToast('Filters reset successfully!');
                    }}
                    className="px-5 py-2.5 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white text-xs font-medium rounded-xl transition cursor-pointer active:scale-95 shadow-sm"
                  >
                    Refresh Recommendations
                  </button>
                </div>
              </div>
            ) : (
              
              /* 3. MAGAZINE CONTENTS CONTAINER */
              <div className="space-y-10">
                
                {/* A. TRENDING NEARBY — REMOVED.
                    Three invented gatherings ("Tech & Ideas Café", "Weekend Board
                    Games Club", "Sunrise Running Collective") with invented
                    distances (350m, 600m, 1.2km) and invented participant counts
                    (12, 8, 15), presented as things happening near the user now.

                    Removed for the same reason as the fabricated venue list: on an
                    app whose whole purpose is helping people meet strangers in
                    person, telling someone a group is gathering 350m away when it
                    is not sends a real person to a real place expecting people who
                    were never going to be there.

                    What replaces it: the real activity feed and the real posts
                    people write. Thin engagement without it is an honest signal
                    that we need users — not a reason to invent them. */}


                {/* ADVANCED PROXIMITY FILTER CONTROLS */}
                <ExploreFilterPanel activeCategory={activeCategory} filtersOpen={filtersOpen} feedDistance={feedDistance} setFeedDistance={setFeedDistance} radarFilterInterest={radarFilterInterest} setRadarFilterInterest={setRadarFilterInterest} radarFilterAvailability={radarFilterAvailability} setRadarFilterAvailability={setRadarFilterAvailability} radarFilterGender={radarFilterGender} setRadarFilterGender={setRadarFilterGender} radarFilterAgeRange={radarFilterAgeRange} setRadarFilterAgeRange={setRadarFilterAgeRange} allInterests={allInterests}  appTheme={appTheme} triggerBeep={triggerBeep} />

                {/* B. PEOPLE YOU MAY LIKE (Vertical cards - spacing 24px) */}
                <PeopleYouMayLike activeCategory={activeCategory} privacyFuzzyLocation={privacyFuzzyLocation} showToast={showToast} filteredNeighbors={filteredNeighbors}  appTheme={appTheme} currentUser={currentUser} friendIds={friendIds} friendRequests={friendRequests} onAddFriend={onAddFriend} onOpenNeighborChat={onOpenNeighborChat} onViewNeighborProfile={onViewNeighborProfile} triggerBeep={triggerBeep} />

                {/* C. LOCAL EVENTS SECTION */}
                <LocalEventsSection activeCategory={activeCategory} showToast={showToast} handleSavePost={handleSavePost} filteredEvents={filteredEvents}  appTheme={appTheme} currentUser={currentUser} triggerBeep={triggerBeep} />

                {/* D. POPULAR PLACES SECTION.
                    When there are no real places we say why, in the same slot the
                    list would have occupied. This replaces a fabricated fallback
                    that invented venues — including invented safety guarantees —
                    whenever Google Places failed or returned nothing. */}
                <PopularPlacesSection activeCategory={activeCategory} placesUnavailableReason={placesUnavailableReason} showToast={showToast} filteredPlaces={filteredPlaces}  appTheme={appTheme} triggerBeep={triggerBeep} />

                {/* E. BASED ON YOUR INTERESTS SECTION */}
                <InterestPicksSection activeCategory={activeCategory} joinedCommunityIds={joinedCommunityIds} setJoinedCommunityIds={setJoinedCommunityIds} setSelectedCommunityId={setSelectedCommunityId} showToast={showToast} filteredCommunities={filteredCommunities}  appTheme={appTheme} triggerBeep={triggerBeep} />

                {/* -------------------------------------------------- */}
                {/* CROSSED PATHS TAB */}
                {/* -------------------------------------------------- */}
                {activeCategory === 'Crossed Paths' && (
                  <section className="space-y-6">
                    {(() => {
                      const currentCellName = selectedPreset?.name || "your active GPS area";
                      return (
                        <>
                          <div className="space-y-2">
                            <h2 className={`text-sm font-bold uppercase tracking-widest ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-400'}`}>
                              📍 Venue Logs & Crossed Paths
                            </h2>
                            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                              These are the real physical spots where you and active neighbors were within 50m of each other around the {currentCellName} grid.
                            </p>
                          </div>

                          {crossedPathsData.length === 0 ? (
                            <div className="text-center py-16 px-5 flex flex-col items-center justify-center space-y-4 bg-white dark:bg-neutral-900 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800">
                              <div className="text-3xl">📡</div>
                              <h3 className="font-semibold text-sm">No Crossed Paths Logged</h3>
                              <p className="text-xs text-neutral-500 max-w-xs leading-normal">
                                Go out and walk around {currentCellName} to cross paths with neighbors offline! Your phone logs connections securely.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {crossedPathsData.map((cp) => (
                                <motion.div
                                  key={cp.id}
                                  whileHover={{ scale: 1.01 }}
                                  className={`p-4.5 rounded-3xl border flex items-center justify-between transition ${
                                    appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
                                  }`}
                                >
                                  <div className="flex items-center space-x-3.5 min-w-0">
                                    <div className={`w-11 h-11 rounded-full ${cp.neighborColor} flex items-center justify-center text-xl shrink-0`}>
                                      {cp.neighborEmoji}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <h4 className={`font-medium text-xs truncate ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                                        Crossed paths with {cp.neighborName}
                                      </h4>
                                      <p className="text-xs text-neutral-450 font-sans mt-0.5 flex items-center">
                                        <MapPin className="w-3 h-3 text-[#0F8A5F] mr-0.5 animate-pulse" />
                                        at <span className="font-semibold text-neutral-500 ml-1 truncate">{cp.locationName}</span>
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <span className="text-xs text-neutral-450 block">{cp.timestamp}</span>
                                    <button
                                      onClick={() => {
                                        onOpenNeighborChat(cp.neighborId);
                                        triggerBeep(450, 0.05);
                                      }}
                                      className="mt-1 text-xs font-medium uppercase text-[#0F8A5F] hover:underline"
                                    >
                                      Chat
                                    </button>
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </section>
                )}

                {/* -------------------------------------------------- */}
                {/* SAFETY & PRIVACY TAB */}
                {/* -------------------------------------------------- */}
                {activeCategory === 'Safety & Privacy' && (
                  <section className="space-y-6">
                    <div className="space-y-1.5">
                      <h2 className={`text-sm font-bold uppercase tracking-widest ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-400'}`}>
                        🛡️ Safety, Ghost Mode & Privacy
                      </h2>
                      <p className="text-xs text-neutral-400 leading-normal font-sans">
                        Manage your proximity visibility, exact coordinates, and trust parameters instantly.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* Ghost Mode Card */}
                      <div className={`p-5 rounded-3xl border flex items-start justify-between space-x-4 ${
                        appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
                      }`}>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-sm">👻</span>
                            <span className={`text-xs font-medium ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>Ghost Mode Proximity</span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">
                            Your profile will be completely hidden from all neighbor radars, and you won't show up in any proximity filter searches.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setIsGhostMode(!isGhostMode);
                            triggerBeep(450, 0.06);
                            showToast(isGhostMode ? 'Ghost mode turned OFF' : 'Ghost mode active! You are now hidden 👻');
                          }}
                          className={`w-11 h-6 rounded-full transition-all duration-300 relative shrink-0 ${
                            isGhostMode ? 'bg-emerald-500' : 'bg-neutral-350 dark:bg-neutral-800'
                          }`}
                        >
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow ${
                            isGhostMode ? 'right-0.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>

                      {/* Fuzzy Location Card */}
                      <div className={`p-5 rounded-3xl border flex items-start justify-between space-x-4 ${
                        appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
                      }`}>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-sm">📍</span>
                            <span className={`text-xs font-medium ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>Fuzzy Coordinates (~100m)</span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">
                            Instead of exposing your precise street number, your coordinate location is randomized within a ~100m radius to preserve home privacy.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setPrivacyFuzzyLocation(!privacyFuzzyLocation);
                            triggerBeep(450, 0.06);
                            showToast(privacyFuzzyLocation ? 'Precise location active' : 'Fuzzy coordinates active 📍');
                          }}
                          className={`w-11 h-6 rounded-full transition-all duration-300 relative shrink-0 ${
                            privacyFuzzyLocation ? 'bg-emerald-500' : 'bg-neutral-350 dark:bg-neutral-800'
                          }`}
                        >
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow ${
                            privacyFuzzyLocation ? 'right-0.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>

                      {/* Block Crossed Paths */}
                      <div className={`p-5 rounded-3xl border flex items-start justify-between space-x-4 ${
                        appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
                      }`}>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-sm">🚷</span>
                            <span className={`text-xs font-medium ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>Block Crossed Paths log</span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">
                            Prevent neighbors from seeing if you have crossed paths with them at local spots. Clears crossed history log immediately.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setPrivacyBlockCrossed(!privacyBlockCrossed);
                            triggerBeep(450, 0.06);
                            showToast(privacyBlockCrossed ? 'Crossed paths enabled' : 'Crossed paths log blocked');
                          }}
                          className={`w-11 h-6 rounded-full transition-all duration-300 relative shrink-0 ${
                            privacyBlockCrossed ? 'bg-emerald-500' : 'bg-neutral-350 dark:bg-neutral-800'
                          }`}
                        >
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow ${
                            privacyBlockCrossed ? 'right-0.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>

                      {/* Friends Only Messaging */}
                      <div className={`p-5 rounded-3xl border flex items-start justify-between space-x-4 ${
                        appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
                      }`}>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-sm">🔒</span>
                            <span className={`text-xs font-medium ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>Friends Only Connection</span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">
                            Only verified friends and people with connections in common can send direct chat messages or see your profile bio tags.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setIsFriendsOnly(!isFriendsOnly);
                            triggerBeep(450, 0.06);
                            showToast(isFriendsOnly ? 'Open messages active' : 'Friends-only connections enforced');
                          }}
                          className={`w-11 h-6 rounded-full transition-all duration-300 relative shrink-0 ${
                            isFriendsOnly ? 'bg-emerald-500' : 'bg-neutral-350 dark:bg-neutral-800'
                          }`}
                        >
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow ${
                            isFriendsOnly ? 'right-0.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>

                      {/* SOS Emergency Lock (Red Alert Card) */}
                      <div className="p-5 rounded-3xl border border-red-950/40 bg-red-950/15 flex items-start justify-between space-x-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center space-x-1.5 text-red-550 dark:text-red-500">
                            <ShieldAlert className="w-4 h-4" />
                            <span className="text-xs font-medium">SOS Emergency Hide Mode</span>
                          </div>
                          <p className="text-xs text-red-650 dark:text-red-400 leading-relaxed font-sans">
                            CRITICAL SAFETY SHIELD: Instantly turns off GPS transmission, blanks out your profile on nearby devices, and enforces complete stealth.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            handleToggleEmergencyHide();
                            triggerBeep(700, 0.15);
                          }}
                          className={`w-11 h-6 rounded-full transition-all duration-300 relative shrink-0 ${
                            isEmergencyHide ? 'bg-red-600' : 'bg-neutral-350 dark:bg-neutral-800'
                          }`}
                        >
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 shadow ${
                            isEmergencyHide ? 'right-0.5' : 'left-0.5'
                          }`} />
                        </button>
                      </div>
                    </div>
                  </section>
                )}

              </div>
            )}

          </div>
        )}

      </div>

      {/* ================================== */}
      {/* MODAL WINDOW: PUBLISH NEW BOARD POST */}
      {/* ================================== */}
      <NewPostModal showNewPostModal={showNewPostModal} setShowNewPostModal={setShowNewPostModal} newPostType={newPostType} setNewPostType={setNewPostType} newPostContent={newPostContent} setNewPostContent={setNewPostContent} newPostMedia={newPostMedia} setNewPostMedia={setNewPostMedia} handleCreatePost={handleCreatePost}  appTheme={appTheme} />

      {/* ================================== */}
      {/* MODAL WINDOW: AI ICEBREAKER RESULT */}
      {/* ================================== */}
      <IcebreakersPanel generatingIcebreakerForNeighbor={generatingIcebreakerForNeighbor} setGeneratingIcebreakerForNeighbor={setGeneratingIcebreakerForNeighbor} icebreakers={icebreakers} showToast={showToast} handleSendIcebreakerMessage={handleSendIcebreakerMessage}  appTheme={appTheme} />

      {/* ================================== */}
      {/* MODAL WINDOW: CREATE NEW COMMUNITY */}
      {/* ================================== */}
      <CreateCommunityModal showCreateCommunityModal={showCreateCommunityModal} setShowCreateCommunityModal={setShowCreateCommunityModal} newCommName={newCommName} setNewCommName={setNewCommName} newCommCategory={newCommCategory} setNewCommCategory={setNewCommCategory} newCommDescription={newCommDescription} setNewCommDescription={setNewCommDescription} newCommImage={newCommImage} setNewCommImage={setNewCommImage} handleCreateCommunity={handleCreateCommunity}  appTheme={appTheme} />

    </div>
  );
});

export default ExploreTab;
