/** The discovery filter engine.
 *
 * Distance, interests, search text and category were being recomputed inline in
 * a 2,500-line component. Same rules, moved somewhere they can be reasoned about
 * on their own.
 */
import { useMemo } from 'react';
import { auth } from '../../../firebase';

interface Params {
  activeCategory: any;
  currentUser: any;
  searchQuery: any;
  sortedDiscoverableNeighbors: any[];
  posts: any[];
  communities: any[];
  getRankedSpots: () => any[];
  feedDistance: any;
  radarFilterAgeRange: any;
  radarFilterAvailability: any;
  radarFilterGender: any;
  radarFilterInterest: any;
}

export function useExploreFilters(params: Params) {
  const { activeCategory, currentUser, searchQuery, sortedDiscoverableNeighbors, posts, communities, getRankedSpots, feedDistance, radarFilterAgeRange, radarFilterAvailability, radarFilterGender, radarFilterInterest } = params;

  const activeCategoryLower = activeCategory.toLowerCase();

  // 1. Filter Neighbors
  const filteredNeighbors = sortedDiscoverableNeighbors.filter(nb => {
    const matchesQuery = !searchQuery || 
      nb.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      nb.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
      nb.interests.some(i => i.toLowerCase().includes(searchQuery.toLowerCase())) || 
      (nb.bio && nb.bio.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = activeCategory === 'All' || activeCategory === 'People' || activeCategory === 'Proximity filter search' ||
      nb.interests.some(i => i.toLowerCase() === activeCategoryLower);

    return matchesQuery && matchesCategory;
  });

  // 2. Filter Events (Posts of type 'event')
  const filteredEvents = posts.filter(post => {
    if (post.type !== 'event') return false;

    const matchesQuery = !searchQuery || 
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
      post.authorName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === 'All' || activeCategory === 'Meetups' || activeCategory === 'MeetUps' ||
      post.content.toLowerCase().includes(activeCategoryLower) ||
      activeCategoryLower === 'meetup' ||
      (post.saves && post.saves.includes(auth.currentUser?.uid || 'user') && activeCategory === 'Saved');

    return matchesQuery && matchesCategory;
  });

  // 3. Filter Safe Meetup Spots (Google Places API / fallbacks)
  const filteredPlaces = getRankedSpots().filter(spot => {
    const matchesQuery = !searchQuery || 
      spot.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      spot.desc.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === 'All' || activeCategory === 'Meetups' || activeCategory === 'MeetUps' ||
      spot.type.toLowerCase().includes(activeCategoryLower) || 
      spot.desc.toLowerCase().includes(activeCategoryLower);

    return matchesQuery && matchesCategory;
  });

  // 4. Filter Communities
  const filteredCommunities = communities.filter(comm => {
    const matchesQuery = !searchQuery || 
      comm.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      comm.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === 'All' || activeCategory === 'Meetups' || activeCategory === 'MeetUps' ||
      comm.name.toLowerCase().includes(activeCategoryLower) || 
      comm.description.toLowerCase().includes(activeCategoryLower);

    return matchesQuery && matchesCategory;
  });

  // What the drawer says when it is closed. A filter row that hides its own
  // state is worse than an open panel: you cannot tell why the results changed.

  // The distance slider is always set to something, so it only counts as a
  // filter once it is narrower than the widest setting.
  const DISTANCE_ANYWHERE = 1500;
  const distanceIsFiltered = feedDistance < DISTANCE_ANYWHERE;
  const activeFilterCount =
    (radarFilterInterest !== 'all' ? 1 : 0) +
    (radarFilterGender !== 'all' ? 1 : 0) +
    (radarFilterAgeRange !== 'all' ? 1 : 0) +
    (radarFilterAvailability !== 'all' ? 1 : 0) +
    (distanceIsFiltered ? 1 : 0);

  const filterSummary =
    activeFilterCount === 0
      ? `Everyone within ${(feedDistance / 1000).toFixed(1)} km`
      : [
          radarFilterInterest !== 'all' ? radarFilterInterest : null,
          radarFilterGender !== 'all' ? radarFilterGender : null,
          radarFilterAgeRange !== 'all' ? radarFilterAgeRange : null,
          radarFilterAvailability !== 'all' ? radarFilterAvailability : null,
          distanceIsFiltered ? `${(feedDistance / 1000).toFixed(1)} km` : null,
        ]
          .filter(Boolean)
          .join(' · ');

  const hasSomeContent = activeCategory === 'Safety & Privacy' || activeCategory === 'Crossed Paths' || activeCategory === 'MeetUps' || activeCategory === 'Meetups' || activeCategory === 'Proximity filter search' || 
    filteredNeighbors.length > 0 || filteredEvents.length > 0 || filteredPlaces.length > 0 || filteredCommunities.length > 0;


  return { activeFilterCount, filterSummary, filteredCommunities, filteredEvents, filteredNeighbors, filteredPlaces, hasSomeContent };
}
