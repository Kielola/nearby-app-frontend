/** Explore feed, communities, icebreakers and safety toggles.
 *
 * Lifted out of ExploreTab so the component only describes what is on screen.
 * The behaviour — same handlers, same effects, same fallbacks — is unchanged.
 */
import React, { useEffect, useRef, useState } from 'react';
import { db, auth, doc, getDoc, setDoc, addDoc, deleteDoc, collection, getDocs, query, orderBy, onSnapshot, updateDoc, arrayUnion, arrayRemove, uploadToStorage } from '../../../firebase';
import { Neighbor } from '../../../types';
import { Post, Community, CrossedPath } from '../types';
import { createNotification } from '../../../features/notifications/services/createNotification';
import { aiApi } from '../../../lib/api';

interface Params {
  currentUser: any;
  neighbors: any;
  onOpenNeighborChat: any;
  onSendDirectMessage: any;
  selectedPreset: any;
  triggerBeep: any;
}

export function useExploreFeed(params: Params) {
  const { currentUser, neighbors, onOpenNeighborChat, onSendDirectMessage, selectedPreset, triggerBeep } = params;

  // --- STATE FOR DISCOVERY FEED ---
  const [posts, setPosts] = useState<Post[]>([]);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newPostType, setNewPostType] = useState<'post' | 'event' | 'community_update'>('post');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostMedia, setNewPostMedia] = useState('');
  const [feedDistance, setFeedDistance] = useState<number>(1500); // meters slider filter
  const [commentingPostId, setCommentingPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [postIdForSharing, setPostIdForSharing] = useState<string | null>(null);

  // --- STATE FOR COMMUNITIES ---
  const [joinedCommunityIds, setJoinedCommunityIds] = useState<string[]>(['comm-1', 'comm-3']);
  const [selectedCommunityId, setSelectedCommunityId] = useState<string | null>(null);
  const [communityAnnouncment, setCommunityAnnouncement] = useState('');
  const [communityDiscussions, setCommunityDiscussions] = useState<Record<string, Array<{id: string, authorName: string, text: string, time: string}>>>({
 'comm-1': [
      { id: 'cd-1', authorName: 'Tunde Yaba', text: 'Does anyone know if the local market is open today?', time: '2 hours ago' },
      { id: 'cd-2', authorName: 'Chidi Lekki', text: 'Yes, it is open until 6pm.', time: '1 hour ago' }
    ]
  });
  const [newCommunityDiscussionText, setNewCommunityDiscussionText] = useState('');

  // --- STATE FOR AI ICEBREAKER ---
  const [generatingIcebreakerForNeighbor, setGeneratingIcebreakerForNeighbor] = useState<Neighbor | null>(null);
  const [icebreakers, setIcebreakers] = useState<string[]>([]);
  const [loadingIcebreakers, setLoadingIcebreakers] = useState(false);
  const [customStarterText, setCustomStarterText] = useState('');

  // --- STATE FOR TRUST AND SAFETY ---
  const [isGhostMode, setIsGhostMode] = useState(false);
  const [isFriendsOnly, setIsFriendsOnly] = useState(false);
  const [isEmergencyHide, setIsEmergencyHide] = useState(false);
  const [reportedUser, setReportedUser] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [privacyBlockCrossed, setPrivacyBlockCrossed] = useState(false);
  const [privacyFuzzyLocation, setPrivacyFuzzyLocation] = useState(false);

  // --- COMPONENT LEVEL FEEDBACK ---
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // --- STATE FOR DYNAMIC LOCAL COMMUNITIES ---
  const [showCreateCommunityModal, setShowCreateCommunityModal] = useState(false);
  const [newCommName, setNewCommName] = useState('');
  const [newCommCategory, setNewCommCategory] = useState<'campus' | 'neighborhood' | 'estate' | 'professional' | 'general'>('general');
  const [newCommDescription, setNewCommDescription] = useState('');
  const [newCommImage, setNewCommImage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    triggerBeep(520, 0.08);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- RECONSTRUCTING NEIGHBORHOOD COMMUNITIES ---
  const defaultCommunities: Community[] = [];

  const [communities, setCommunities] = useState<Community[]>(() => {
    const saved = localStorage.getItem('explore_p2p_communities');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Safe to ignore, fallback
      }
    }
    return defaultCommunities;
  });

  // --- GENERATING CROSSED PATHS SIMULATION ---
  const currentPresetName = selectedPreset?.name || 'Local';
  const crossedPathsData: CrossedPath[] = privacyBlockCrossed
    ? []
    : (neighbors || [])
        .filter(n => n.id !== 'user' && n.id !== 'nb-myai')
        .slice(0, 4)
        .map((n, idx) => {
          const locations = ["Central Plaza Mall", "Main Tech Café", "Bistro & Grill", "Recreation Park", "City Public Library"];
          const times = ["2 hours ago", "5 hours ago", "Yesterday", "3 days ago"];
          return {
            id: `cp-${n.id}-${idx}`,
            neighborId: n.id,
            neighborName: n.name,
            neighborEmoji: n.avatarEmoji || '👤',
            neighborColor: n.avatarColor || 'bg-brand-blue',
            locationName: locations[idx % locations.length],
            timestamp: times[idx % times.length]
          };
        });

  // --- FRIEND RADAR STATE & FILTERING ---
  const [radarFilterInterest, setRadarFilterInterest] = useState<string>('all');
  const [radarFilterAvailability, setRadarFilterAvailability] = useState<string>('all');
  const [radarFilterGender, setRadarFilterGender] = useState<string>('all');
  const [radarFilterAgeRange, setRadarFilterAgeRange] = useState<string>('all');

  // Extract all unique interests from neighbors
  const allInterests = Array.from(new Set([
 '📚 Study Partner',
 '🏃 Stroll Buddy',
 '💼 Business Networking',
 '🏋️ Gym Partner',
 '🎮 Gaming Buddy',
 '🙏 Christian Faith Discussion',
 '🙏 Muslim Faith Discussion',
 '🎨 Creative Collaboration',
 '🍲 Food Hangout',
 '🌍 New In Town',
    ...neighbors.flatMap(n => n.interests || [])
  ]));

  // Filter neighbors dynamically based on criteria
  const discoverableNeighbors = neighbors.filter(neighbor => {
    // Exclude myself
    if (neighbor.id === 'user' || neighbor.id === currentUser?.uid) return false;
    // Exclude blocked list
    if (blockedUsers.includes(neighbor.id)) return false;
    // Exclude My AI if looking for physical people
    if (neighbor.id === 'nb-myai') return false;
    
    // Check Radar Settings / Privacy modes in neighbors (Simulation)
    if (isEmergencyHide) return false;
    
    // Distance check
    if (neighbor.distanceMeters !== undefined && neighbor.distanceMeters > feedDistance) return false;

    // Filters
    if (radarFilterInterest !== 'all' && !neighbor.interests?.includes(radarFilterInterest)) return false;
    
    // Filter by Gender
    if (radarFilterGender !== 'all') {
      const g = neighbor.gender || 'Male';
      if (g.toLowerCase() !== radarFilterGender.toLowerCase()) return false;
    }

    // Filter by Age Range
    if (radarFilterAgeRange !== 'all') {
      const a = neighbor.ageRange || '25-34';
      if (a !== radarFilterAgeRange) return false;
    }

    // Filter by Day/Time Availability
    if (radarFilterAvailability !== 'all') {
      const avail = neighbor.dayTimeAvailability || 'Available Right Now';
      if (radarFilterAvailability === 'now' && avail !== 'Available Right Now') return false;
      if (radarFilterAvailability === 'today' && avail !== 'Today') return false;
      if (radarFilterAvailability === 'tomorrow' && avail !== 'Tomorrow') return false;
      if (radarFilterAvailability === 'weekend' && avail !== 'This Weekend') return false;
    }
    
    // Location state coords safety
    return true;
  });

  // Prioritize nearby users with the most mutual interests, followed by general users
  const sortedDiscoverableNeighbors = [...discoverableNeighbors].sort((a, b) => {
    const myInterests = ['☕ Chat', '🎨 Creative Collaboration', '🍲 Food Hangout', '🌍 New In Town'];
    const aMutualCount = (a.interests || []).filter(interest => myInterests.includes(interest)).length;
    const bMutualCount = (b.interests || []).filter(interest => myInterests.includes(interest)).length;
    
    if (bMutualCount !== aMutualCount) {
      return bMutualCount - aMutualCount;
    }
    return (a.distanceMeters ?? Number.MAX_SAFE_INTEGER) - (b.distanceMeters ?? Number.MAX_SAFE_INTEGER);
  });

  // --- FETCH / LOAD POSTS ---
  useEffect(() => {
    let unsubscribeFirestore: (() => void) | null = null;
    try {
      const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
      unsubscribeFirestore = onSnapshot(postsQuery, (snapshot) => {
        const firestorePosts: Post[] = [];
        snapshot.forEach((doc) => {
          firestorePosts.push({ id: doc.id, ...doc.data() } as Post);
        });
        setPosts(firestorePosts);
      }, (err) => {
        console.warn("Firestore onSnapshot error on posts collection:", err);
        setPosts([]);
      });
    } catch (e) {
      console.warn("Firebase post collection listener setup failed.", e);
      setPosts([]);
    }

    return () => {
      if (unsubscribeFirestore) unsubscribeFirestore();
    };
  }, []);

  const loadLocalFallbackPosts = () => {
    setPosts([]);
  };

  const getSeedPosts = (): Post[] => {
    return [];
  };

  // --- ACTIONS ON FEED ---
  const handleCreatePost = async () => {
    if (!newPostContent.trim()) {
      showToast('Please enter some text.');
      return;
    }

    const currentUid = currentUser?.uid || auth.currentUser?.uid || 'user';
    let finalMediaUrl = newPostMedia;
    if (newPostMedia && newPostMedia.startsWith('data:')) {
      try {
        const fileExtension = newPostMedia.includes('image/png') ? 'png' : newPostMedia.includes('image/gif') ? 'gif' : 'jpeg';
        const storagePath = `posts/${currentUid}/${Date.now()}.${fileExtension}`;
        finalMediaUrl = await uploadToStorage(newPostMedia, storagePath);
      } catch (uploadErr) {
        console.warn("Storage upload failed for post image, using original:", uploadErr);
      }
    }

    const newPost: Omit<Post, 'id'> = {
      authorId: currentUid,
      authorName: currentUser?.name || 'My Profile',
      authorEmoji: currentUser?.avatarEmoji || '🌟',
      authorColor: currentUser?.avatarColor || 'bg-brand-blue',
      type: newPostType,
      content: newPostContent,
      mediaUrl: finalMediaUrl || undefined,
      likes: [],
      saves: [],
      comments: [],
      distanceMeters: 10, // Always close
      streetName: selectedPreset?.streets[0] || 'Epicenter St',
      timestamp: 'Just now'
    };

    try {
      await addDoc(collection(db, 'posts'), {
        ...newPost,
        createdAt: new Date().toISOString()
      });
      showToast('Post published.');
    } catch (e) {
      console.error("Could not publish post to Firestore:", e);
      showToast('Failed to publish post.');
    }

    setNewPostContent('');
    setNewPostMedia('');
    setShowNewPostModal(false);
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'posts', postId));
      showToast('Post deleted.');
    } catch (e) {
      console.error("Failed to delete post from Firestore:", e);
      showToast('Failed to delete post.');
    }
  };

  const handleCreateCommunity = () => {
    if (!newCommName.trim() || !newCommDescription.trim()) {
      showToast('Please enter a community name and description.');
      return;
    }
    const newCommId = 'comm-' + Date.now();
    const newComm: Community = {
      id: newCommId,
      name: newCommName,
      category: newCommCategory,
      description: newCommDescription,
      memberCount: 1, // Created by current user
      locationName: selectedPreset?.city || 'Lagos',
      image: newCommImage || 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=400&auto=format&fit=crop',
      moderator: currentUser?.name || 'Administrator',
      isCustom: true
    };

    const updated = [newComm, ...communities];
    setCommunities(updated);
    localStorage.setItem('explore_p2p_communities', JSON.stringify(updated));
    setJoinedCommunityIds([...joinedCommunityIds, newCommId]);

    // Clear form fields
    setNewCommName('');
    setNewCommDescription('');
    setNewCommImage('');
    setShowCreateCommunityModal(false);
    showToast(`Created ${newCommName}.`);
  };

  const handleDeleteCommunity = (commId: string) => {
    const updated = communities.filter(c => c.id !== commId);
    setCommunities(updated);
    localStorage.setItem('explore_p2p_communities', JSON.stringify(updated));
    showToast('Community deleted.');
    if (selectedCommunityId === commId) {
      setSelectedCommunityId(null);
    }
  };

  const handleLikePost = async (postId: string) => {
    const userUid = auth.currentUser?.uid || 'user';
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;

    const post = posts[postIndex];
    let newLikes = [...post.likes];
    if (newLikes.includes(userUid)) {
      newLikes = newLikes.filter(id => id !== userUid);
      triggerBeep(320, 0.05);
    } else {
      newLikes.push(userUid);
      triggerBeep(450, 0.05);
    }

    const updatedPosts = [...posts];
    updatedPosts[postIndex] = { ...post, likes: newLikes };
    setPosts(updatedPosts);

    const isLiking = !post.likes.includes(userUid);

    // Async try update Firestore
    try {
      const pDoc = doc(db, 'posts', postId);
      await updateDoc(pDoc, { likes: newLikes });

      if (isLiking && post.authorId && post.authorId !== userUid) {
        let likerName = 'A neighbor';
        if (auth.currentUser) {
          try {
            const userSnap = await getDoc(doc(db, 'users', auth.currentUser.uid));
            if (userSnap.exists()) {
              likerName = userSnap.data().name || 'A neighbor';
            }
          } catch (err) {
            console.warn("Failed to get user name for like notification:", err);
          }
        }
        await createNotification({
          userId: post.authorId,
          senderId: userUid,
          senderName: likerName,
          type: 'post_like',
          title: 'Post Liked',
          message: `${likerName} liked your post!`
        });
      }
    } catch (err) {
      console.log("Firestore update failed for likes.");
    }
  };

  const handleSavePost = (postId: string) => {
    const userUid = auth.currentUser?.uid || 'user';
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;

    const post = posts[postIndex];
    let newSaves = [...post.saves];
    if (newSaves.includes(userUid)) {
      newSaves = newSaves.filter(id => id !== userUid);
      showToast('Removed from saved list! 📂');
    } else {
      newSaves.push(userUid);
      showToast('Discovery post saved securely to shelf! 📁');
    }

    const updatedPosts = [...posts];
    updatedPosts[postIndex] = { ...post, saves: newSaves };
    setPosts(updatedPosts);

    // Try Firestore
    try {
      const pDoc = doc(db, 'posts', postId);
      updateDoc(pDoc, { saves: newSaves });
    } catch (err) {}
  };

  const handleAddComment = async (postId: string) => {
    if (!commentText.trim()) return;

    const userUid = auth.currentUser?.uid || 'user';
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;

    const post = posts[postIndex];
    const newComment = {
      id: 'comment-' + Date.now(),
      authorName: currentUser?.name || 'Local User',
      authorEmoji: currentUser?.avatarEmoji || '🌟',
      text: commentText,
      timestamp: 'Just now'
    };

    const newComments = [...post.comments, newComment];
    const updatedPosts = [...posts];
    updatedPosts[postIndex] = { ...post, comments: newComments };
    
    setPosts(updatedPosts);
    setCommentText('');
    setCommentingPostId(null);
    showToast('Comment published! 💬');

    try {
      const pDoc = doc(db, 'posts', postId);
      await updateDoc(pDoc, { comments: newComments });
    } catch (err) {}
  };

  // --- GENERATING ICEBREAKERS ONLINE/FALLBACK ---
  const handleOpenIcebreaker = async (neighbor: Neighbor) => {
    setGeneratingIcebreakerForNeighbor(neighbor);
    setLoadingIcebreakers(true);
    setIcebreakers([]);
    triggerBeep(450, 0.1);

    try {
      // Goes through the API layer now (Firebase token attached, rate
      // limited server-side) instead of a separate Express process.
      const data = await aiApi.icebreakers({
        userProfile: {
          name: currentUser?.name || 'Physical Neighbor',
          interests: currentUser?.interests || ['football', 'agriculture', 'music', 'tech'],
          streetName: selectedPreset?.streets[0] || '',
        },
        neighborProfile: {
          name: neighbor.name,
          interests: neighbor.interests || [],
          streetName: neighbor.streetName || '',
        },
      });
      setIcebreakers(data.starters || []);
    } catch (e) {
      // Local high quality rule matching fallback
      setTimeout(() => {
        const fallback = [
 `How far ${neighbor.name}! 🇳🇬 I noticed you live around here and are interested in ${neighbor.interests[0] || 'local things'}. Let's chat!`,
 `No wahala neighbor! Saw your profile and noticed we both share a lot in common. What's the latest at ${selectedPreset?.name}?`,
 `Nice meeting you on the radar, ${neighbor.name}! Saw you enjoy agriculture. Let's talk crops & farming! 🌾`
        ];
        setIcebreakers(fallback);
      }, 800);
    } finally {
      setLoadingIcebreakers(false);
    }
  };

  const handleSendIcebreakerMessage = (text: string) => {
    if (!generatingIcebreakerForNeighbor) return;
    onSendDirectMessage(generatingIcebreakerForNeighbor.id, text);
    triggerBeep(520, 0.08);
    setGeneratingIcebreakerForNeighbor(null);
    onOpenNeighborChat(generatingIcebreakerForNeighbor.id);
  };

  // --- TOGGLING VISIBILITY & SAFETY ---
  const handleToggleEmergencyHide = () => {
    const nextState = !isEmergencyHide;
    setIsEmergencyHide(nextState);
    if (nextState) {
      setIsGhostMode(true);
      showToast('⚠️ Emergency Hide Mode enabled! You are fully off the grid!');
    } else {
      showToast('Emergency Hide unlocked. Proximity radar connected! 📡');
    }
  };

  const handleAddCommunityDiscussion = () => {
    if (!selectedCommunityId || !newCommunityDiscussionText.trim()) return;
    const discussions = communityDiscussions[selectedCommunityId] || [];
    const newDisc = {
      id: 'cd-' + Date.now(),
      authorName: currentUser?.name || 'Anonymous Neighbor',
      text: newCommunityDiscussionText,
      time: 'Just now'
    };
    setCommunityDiscussions({
      ...communityDiscussions,
      [selectedCommunityId]: [...discussions, newDisc]
    });
    setNewCommunityDiscussionText('');
    triggerBeep(450, 0.05);
    showToast('Discussion thread started!');
  };


  return { allInterests, communities, communityDiscussions, feedDistance, generatingIcebreakerForNeighbor, handleAddCommunityDiscussion, handleCreateCommunity, handleCreatePost, handleSavePost, handleSendIcebreakerMessage, handleToggleEmergencyHide, icebreakers, isEmergencyHide, isFriendsOnly, isGhostMode, joinedCommunityIds, newCommCategory, newCommDescription, newCommImage, newCommName, newCommunityDiscussionText, newPostContent, newPostMedia, newPostType, posts, privacyBlockCrossed, privacyFuzzyLocation, radarFilterAgeRange, radarFilterAvailability, radarFilterGender, radarFilterInterest, selectedCommunityId, setFeedDistance, setGeneratingIcebreakerForNeighbor, setIsFriendsOnly, setIsGhostMode, setJoinedCommunityIds, setNewCommCategory, setNewCommDescription, setNewCommImage, setNewCommName, setNewCommunityDiscussionText, setNewPostContent, setNewPostMedia, setNewPostType, setPrivacyBlockCrossed, setPrivacyFuzzyLocation, setRadarFilterAgeRange, setRadarFilterAvailability, setRadarFilterGender, setRadarFilterInterest, setSelectedCommunityId, setShowCreateCommunityModal, setShowNewPostModal, showCreateCommunityModal, showNewPostModal, showToast, sortedDiscoverableNeighbors, toastMessage, crossedPathsData };
}
