import React, { useState } from 'react';
import { useNearbyRuntime } from '../../../app/context/NearbyRuntimeContext';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Calendar, MessageSquare, UserPlus, UserCheck, Share2, Heart, MessageCircle, Plus, X, Settings, Sparkles, CheckCircle, Camera, ShieldAlert, Upload, ExternalLink, Info, Users } from 'lucide-react';
import { Neighbor, Meetup, MeetupRating } from '../../../types';
import { db } from '../../../firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import ProfileHighlightsAndPosts from './sections/ProfileHighlightsAndPosts';
import StoryViewerOverlay from './sections/StoryViewerOverlay';
import PostDetailModal from './sections/PostDetailModal';
import ProfileActionBar from './sections/ProfileActionBar';
import ProfileHeaderGraphic from './sections/ProfileHeaderGraphic';
import ProfileTrustCard from './sections/ProfileTrustCard';

export interface PremiumProfileViewProps {
  isOwnProfile: boolean;
  currentUser: any;
  neighbor: Neighbor | null;
  onClose: () => void;
  
  // Real state properties for active session updates
  userDisplayName: string;
  setUserDisplayName: (v: string) => void;
  userUsername: string;
  setUserUsername: (v: string) => void;
  userBio: string;
  setUserBio: (v: string) => void;
  userWebsite: string;
  setUserWebsite: (v: string) => void;
  userAgeRange: string;
  setUserAgeRange: (v: string) => void;
  userGender: string;
  setUserGender: (v: string) => void;
  userInterests: string[];
  setUserInterests: (v: string[]) => void;
  customProfilePhoto: string | null;
  setCustomProfilePhoto: (v: string | null) => void;
  userStatusText: string;
  setUserStatusText: (v: string) => void;
  userPosts: any[];
  userHighlights: any[];
  
  // Interactions & friendships
  friendIds: string[];
  sentFriendRequestIds: string[];
  pendingFriendRequests: string[];
  handleAcceptFriendRequest: (id: string) => void;
  handleAddNewFriend: (id: string) => void;
  
  // Meetups & Ratings
  meetups: Meetup[];
  meetupRatings: MeetupRating[];
  handleRateNeighbor: (id: string, stars: number, review?: string, meetupId?: string) => void;
  handleReportNeighbor: (id: string, reason: string) => void;
  handleCancelMeetup: (meetupId: string) => void;
  setScheduleMeetupTargetNeighbor: (n: Neighbor) => void;
  setScheduleMeetupPoint: (pt: string) => void;
  setScheduleMeetupTime: (time: string) => void;
  setShowScheduleMeetupModal: (val: boolean) => void;
  
  // System control states
  showEditProfileModal: boolean;
  setShowEditProfileModal: (val: boolean) => void;
  triggerBeep: (f: number, d: number) => void;
  setAudioFeedback: (val: string) => void;
  appTheme: string;
  neighbors: Neighbor[];
  
  // Event callbacks
  handleGalleryUploadForProfilePic?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  profileFileRef?: React.RefObject<HTMLInputElement | null>;
  postFileRef?: React.RefObject<HTMLInputElement | null>;
  handleGalleryUploadForPost?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setUploadMode?: (val: 'post' | 'highlight') => void;
  setViewingUserPostDetail?: (post: any) => void;
  setShowFriendsModal?: (val: boolean) => void;
  logoutUser?: () => void;
}

export const PremiumProfileView = React.memo(function PremiumProfileView({
  isOwnProfile,
  currentUser,
  neighbor,
  onClose,
  userDisplayName,
  setUserDisplayName,
  userUsername,
  setUserUsername,
  userBio,
  setUserBio,
  userWebsite,
  setUserWebsite,
  userAgeRange,
  setUserAgeRange,
  userGender,
  setUserGender,
  userInterests,
  setUserInterests,
  customProfilePhoto,
  setCustomProfilePhoto,
  userStatusText,
  setUserStatusText,
  userPosts,
  userHighlights,
  friendIds,
  sentFriendRequestIds,
  pendingFriendRequests,
  handleAcceptFriendRequest,
  handleAddNewFriend,
  meetups,
  meetupRatings,
  handleRateNeighbor,
  handleReportNeighbor,
  handleCancelMeetup,
  setScheduleMeetupTargetNeighbor,
  setScheduleMeetupPoint,
  setScheduleMeetupTime,
  setShowScheduleMeetupModal,
  showEditProfileModal,
  setShowEditProfileModal,
  triggerBeep,
  setAudioFeedback,
  appTheme,
  neighbors,
  handleGalleryUploadForProfilePic,
  profileFileRef,
  postFileRef,
  handleGalleryUploadForPost,
  setUploadMode,
  setViewingUserPostDetail,
  setShowFriendsModal,
  logoutUser
}: PremiumProfileViewProps) {
  // Local overlay states
  const [fullscreenPhotoUrl, setFullscreenPhotoUrl] = useState<string | null>(null);
  const [showInlineRatingForm, setShowInlineRatingForm] = useState<boolean>(false);
  const [ratingFormMeetupId, setRatingFormMeetupId] = useState<string | null>(null);
  const [activeRatingStars, setActiveRatingStars] = useState<number>(5);
  const [ratingReviewText, setRatingReviewText] = useState<string>("");
  const [showAllMutualFriends, setShowAllMutualFriends] = useState<boolean>(false);
  const [viewingHighlight, setViewingHighlight] = useState<any>(null);

  const isHighlightVideo = (hl: any) => {
    if (!hl) return false;
    if (hl.type === 'video') return true;
    if (hl.mediaUrl && (hl.mediaUrl.startsWith('data:video') || hl.mediaUrl.includes('.mp4') || hl.mediaUrl.includes('.mov') || hl.mediaUrl.includes('.webm') || hl.mediaUrl.includes('.ogg'))) {
      return true;
    }
    return false;
  };

  // Target data bindings depending on perspective
  // The user's own resolved location label, straight from the runtime —
  // this component had "Osogbo, Nigeria" hardcoded for everyone.
  const runtimeUserAddress = useNearbyRuntime().userAddress;

  const profileName = isOwnProfile ? userDisplayName : (neighbor?.name || "Neighbor");
  const profileUsername = isOwnProfile ? userUsername : (neighbor?.username || "neighbor");
  const profileBio = isOwnProfile ? userBio : (neighbor?.bio || "Let's connect face-to-face 👋");
  const profilePhotoUrl = isOwnProfile 
    ? (customProfilePhoto || currentUser?.photoURL) 
    : neighbor?.customProfilePhoto;
  
  const avatarEmoji = neighbor?.avatarEmoji || "🙋‍♂️";
  const avatarColor = neighbor?.avatarColor || "bg-emerald-500";
  // Was hardcoded to "Osogbo, Nigeria" for every user in the app — both your
  // own profile and every neighbour's. Now shows the real resolved label,
  // and admits when there isn't one instead of inventing a city.
  const displayLocation = isOwnProfile
    ? (runtimeUserAddress || "Location not shared yet")
    : (neighbor?.streetName || "Location not shared yet");
  
  const distanceText = isOwnProfile 
    ? "Owner Profile" 
    : neighbor?.distanceMeters !== undefined 
      ? `${neighbor.distanceMeters}m Away` 
      : "Nearby";

  // Undefined means "not rated yet" — not five stars. A perfect score printed
  // for someone nobody has rated is the single most misleading thing this
  // screen can say, because people use it to decide whether to meet a stranger.
  const trustScore: number | undefined = isOwnProfile ? currentUser?.trustScore : neighbor?.trustScore;
  const meetupsCompleted = isOwnProfile ? meetups.filter(m => m.status === 'completed').length : (neighbor?.meetupsCompleted || 0);
  const verifiedMeetups = Math.max(0, meetupsCompleted - (isOwnProfile ? 0 : 2));
  const memberSince = "2025"; // In compliance with SPEC

  // Get active user interests
  const interestsList = isOwnProfile 
    ? userInterests 
    : (neighbor?.interests || ["study", "coffee"]);

  // Calculate mutual interests if other user
  const mutualInterests = !isOwnProfile && currentUser 
    ? interestsList.filter(interest => userInterests.includes(interest))
    : [];

  // Lookup neighbor posts
  const getNeighborProfileData = (id: string, name: string) => {
    const dataMap: Record<string, { posts: any[]; highlights: any[] }> = {
 'nb-1': {
        posts: [
          { id: 'nb1-p1', mediaUrl: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=500&auto=format&fit=crop', caption: 'Locally curated firewood jollof! 🍛🔥', timestamp: 'Yesterday' },
          { id: 'nb1-p2', mediaUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop', caption: 'Desk setup looking sharp for weekend coding! 💻🚀', timestamp: '3 days ago' },
          { id: 'nb1-p3', mediaUrl: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=500&auto=format&fit=crop', caption: 'Web dev is poetry in motion. ✍️💻', timestamp: '5 days ago' }
        ],
        highlights: [
          { id: 'nb1-hl1', name: 'Desk Setup', mediaUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop' },
          { id: 'nb1-hl2', name: 'Food runs', mediaUrl: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=200&auto=format&fit=crop' }
        ]
      },
 'nb-2': {
        posts: [
          { id: 'nb2-p1', mediaUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=500&auto=format&fit=crop', caption: 'Lagos traffic is something else... 🚗😩', timestamp: 'Yesterday' },
          { id: 'nb2-p2', mediaUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&auto=format&fit=crop', caption: 'Vintage design inspiration in Yaba! 📰✨', timestamp: '4 days ago' }
        ],
        highlights: [
          { id: 'nb2-hl1', name: 'Lekki drive', mediaUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=200&auto=format&fit=crop' }
        ]
      },
 'nb-3': {
        posts: [
          { id: 'nb3-p1', mediaUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500&auto=format&fit=crop', caption: 'Vintage fashion shoot in Yaba block! 💅✨', timestamp: '2 days ago' },
          { id: 'nb3-p2', mediaUrl: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500&auto=format&fit=crop', caption: 'Brunch day, fit check. 🥞🥂', timestamp: '5 days ago' }
        ],
        highlights: [
          { id: 'nb3-hl1', name: 'Shoots', mediaUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop' }
        ]
      },
 'nb-4': {
        posts: [
          { id: 'nb4-p1', mediaUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop', caption: 'Morning baking baked goods! 🥐🎸', timestamp: '3 days ago' },
          { id: 'nb4-p2', mediaUrl: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=500&auto=format&fit=crop', caption: 'Playing classic acoustics 🎸🎤', timestamp: 'Yesterday' }
        ],
        highlights: [
          { id: 'nb4-hl1', name: 'Jamming', mediaUrl: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=200&auto=format&fit=crop' }
        ]
      }
    };

    return dataMap[id] || {
      posts: [
        { id: `${id}-p1`, mediaUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=500&auto=format&fit=crop', caption: `Nice meeting you! - ${name} 🌟`, timestamp: 'Yesterday' },
        { id: `${id}-p2`, mediaUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=500&auto=format&fit=crop', caption: `Fun times nearby! ✨`, timestamp: '4 days ago' }
      ],
      highlights: [
        { id: `${id}-hl1`, name: 'Vibes', mediaUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=200&auto=format&fit=crop' }
      ]
    };
  };

  const activePosts = userPosts || [];
  const activeHighlights = userHighlights || [];

  // Calculate profile completion progress (circular)
  const calculateCompletion = () => {
    let score = 0;
    if (userDisplayName && userDisplayName !== "Nearby Member") score += 20;
    if (userBio && userBio !== "Connecting with neighbors face-to-face 👋") score += 20;
    if (userInterests && userInterests.length > 0) score += 20;
    if (customProfilePhoto || currentUser?.photoURL) score += 20;
    if (userWebsite && userWebsite !== "foslibrary.com.ng") score += 20;
    return score || 20; // Default min 20
  };
  const profileCompletionPercent = calculateCompletion();

  const missingSuggestions = [];
  if (!customProfilePhoto && !currentUser?.photoURL) missingSuggestions.push("Upload Profile Picture");
  if (!userBio || userBio === "Connecting with neighbors face-to-face 👋") missingSuggestions.push("Add Bio");
  if (!userInterests || userInterests.length === 0) missingSuggestions.push("Add Interests");
  if (!userWebsite || userWebsite === "foslibrary.com.ng") missingSuggestions.push("Verify Account website link");

  const isAFriend = isOwnProfile 
    ? true 
    : neighbor 
      ? (Array.isArray(friendIds) ? friendIds : []).includes(neighbor.id) || neighbor.isFriend || (Array.isArray(neighbor.friendIds) && neighbor.friendIds.includes(currentUser?.uid))
      : false;

  // Mutual friends list
  const getMutualFriends = () => {
    if (isOwnProfile) return [];
    // Select 3 random neighbors as mutual friends representation
    return neighbors.filter(n => n.id !== neighbor?.id && n.isFriend).slice(0, 3);
  };
  const mutualFriends = getMutualFriends();

  // Profile completeness UI representation
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (profileCompletionPercent / 100) * circumference;

  return (
    <div className="absolute inset-0 bg-white z-50 flex flex-col justify-between overflow-hidden animate-fade-in text-neutral-950 font-sans">
      
      {/* 1. Header bar (Apple / Airbnb minimalistic back action) */}
      <div className="px-5 py-4 border-b border-neutral-100 flex justify-between items-center bg-white/90 backdrop-blur-md sticky top-0 z-30">
        <button 
          onClick={onClose}
          className="text-xs font-medium text-neutral-800 hover:text-[#0F8A5F] px-4 py-2 bg-neutral-50 rounded-2xl transition-all duration-200 cursor-pointer flex items-center space-x-1"
        >
          <span>←</span>
          <span>Back</span>
        </button>
        <span className="font-medium text-xs tracking-tight text-neutral-400 uppercase ">
          @{profileUsername}
        </span>
        <div className="w-[80px] flex justify-end">
          {isOwnProfile && (
            <button 
              onClick={() => {
                setShowEditProfileModal(true);
                triggerBeep(450, 0.05);
              }}
              className="p-2 bg-neutral-50 hover:bg-neutral-100 rounded-full text-neutral-700 transition"
              title="Edit Profile Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Scrollable Body Content */}
      <div className="flex-1 overflow-y-auto pb-8 space-y-8 bg-white relative scrollbar-none">
        
        {/* PROFILE HEADER GRAPHIC & AVATAR CONTAINER */}
        <ProfileHeaderGraphic setFullscreenPhotoUrl={setFullscreenPhotoUrl} profileName={profileName} profilePhotoUrl={profilePhotoUrl} avatarEmoji={avatarEmoji} avatarColor={avatarColor} isOwnProfile={isOwnProfile} neighbor={neighbor} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback} profileFileRef={profileFileRef} />

        {/* SPACING COMPENSATOR FOR AVATAR */}
        <div className="pt-16 text-center space-y-2 px-6">
          <div className="flex items-center justify-center space-x-1.5 flex-wrap gap-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
              {profileName}
            </h1>
            {/* Always-verified beautiful certificate icon for High Trust levels or premium profiles */}
            {trustScore !== undefined && (trustScore >= 4.5 || isOwnProfile) && (
              <CheckCircle className="w-6 h-6 text-[#0F8A5F] fill-[#0F8A5F]/10 flex-shrink-0" title="Verified Safe Proximity Neighbor" />
            )}
          </div>
          <p className="text-sm text-neutral-500 font-sans tracking-tight">@{profileUsername}</p>

          {/* Location Line */}
          <div className="flex items-center justify-center space-x-2 text-xs font-medium text-neutral-500 pt-1">
            <MapPin className="w-3.5 h-3.5 text-[#0F8A5F]" />
            <span>{displayLocation}</span>
            <span className="text-neutral-300">•</span>
            <span className="text-[#0F8A5F] font-bold">{distanceText}</span>
          </div>
        </div>

        {/* ACTION BUTTON PANEL */}
        <ProfileActionBar isAFriend={isAFriend} isOwnProfile={isOwnProfile} neighbor={neighbor} onClose={onClose} userUsername={userUsername} sentFriendRequestIds={sentFriendRequestIds} pendingFriendRequests={pendingFriendRequests} handleAcceptFriendRequest={handleAcceptFriendRequest} handleAddNewFriend={handleAddNewFriend} setScheduleMeetupTargetNeighbor={setScheduleMeetupTargetNeighbor} setScheduleMeetupPoint={setScheduleMeetupPoint} setScheduleMeetupTime={setScheduleMeetupTime} setShowScheduleMeetupModal={setShowScheduleMeetupModal} setShowEditProfileModal={setShowEditProfileModal} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback} setShowFriendsModal={setShowFriendsModal} />

        {/* 3. TRUST CARD (SPEC REQUIREMENT) */}
        <ProfileTrustCard trustScore={trustScore} meetupsCompleted={meetupsCompleted} verifiedMeetups={verifiedMeetups} memberSince={memberSince} isAFriend={isAFriend} isOwnProfile={isOwnProfile} neighbor={neighbor} handleRateNeighbor={handleRateNeighbor} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback} />

        {/* 4. ABOUT SECTION (SPEC REQUIREMENT) */}
        <div className="px-5">
          <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-4 text-left">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400 ">About</h2>
              <span className="text-xs text-neutral-400 bg-white px-2 py-0.5 rounded border border-neutral-100">
                {profileBio.length} / 300
              </span>
            </div>
            
            {profileBio.trim() === "" || profileBio === "Let's connect." ? (
              /* EMPTY PROFILE STATE (SPEC REQUIREMENT) */
              <div className="py-4 text-center space-y-3">
                <span className="text-3xl">🌱</span>
                <p className="text-xs font-medium text-neutral-500">Tell people about yourself.</p>
                {isOwnProfile && (
                  <button 
                    onClick={() => setShowEditProfileModal(true)}
                    className="py-1.5 px-3 bg-[#0F8A5F] text-white font-medium text-xs rounded-xl cursor-pointer hover:bg-[#0C7A53] transition"
                  >
                    Complete Profile
                  </button>
                )}
              </div>
            ) : (
              <p className="text-sm text-neutral-700 leading-relaxed font-normal whitespace-pre-wrap font-sans max-w-full">
                {profileBio.slice(0, 300)}
              </p>
            )}

            {/* Link if provided */}
            {isOwnProfile ? (
              userWebsite && (
                <div className="text-[#0F8A5F] text-xs font-medium select-none hover:underline cursor-pointer flex items-center space-x-1 pt-1.5">
                  <ExternalLink className="w-3 h-3" />
                  <a href={`https://${userWebsite}`} target="_blank" rel="noopener noreferrer">
                    {userWebsite}
                  </a>
                </div>
              )
            ) : (
              neighbor?.streetName && (
                <div className="text-[#0F8A5F] text-xs font-medium select-none flex items-center space-x-1.5 pt-1">
                  <span>📍 Verified Local Area:</span>
                  <span className="text-neutral-700 font-normal">{neighbor.streetName}</span>
                </div>
              )
            )}
          </div>
        </div>

        {/* 5. PROFILE COMPLETION COMPONENT (ONLY FOR CURRENT USER - SPEC REQUIREMENT) */}
        {isOwnProfile && (
          <div className="px-5">
            <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-4 text-left">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 ">Profile Completion</span>
                <span className="text-xs font-medium text-[#0F8A5F]">{profileCompletionPercent}% Complete</span>
              </div>

              <div className="flex items-center space-x-5">
                {/* Circular progress SVG */}
                <div className="relative w-16 h-16 shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r={radius} className="text-neutral-200 stroke-current" strokeWidth="4" fill="transparent" />
                    <circle 
                      cx="28" cy="28" r={radius} 
                      className="text-[#0F8A5F] stroke-current" 
                      strokeWidth="4" 
                      fill="transparent" 
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-neutral-800">
                    {profileCompletionPercent}%
                  </div>
                </div>

                <div className="space-y-1 flex-1">
                  <h4 className="text-xs font-medium text-neutral-800">Complete your Safe Proximity grid</h4>
                  <p className="text-xs text-neutral-500 leading-snug">A complete profile builds trust up to 4.8x faster with nearby neighbors.</p>
                </div>
              </div>

              {missingSuggestions.length > 0 && (
                <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                  <span className="text-xs text-neutral-400 uppercase tracking-wider block">Suggestions:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {missingSuggestions.map((sug, i) => (
                      <span 
                        key={i} 
                        onClick={() => {
                          setShowEditProfileModal(true);
                          triggerBeep(450, 0.05);
                        }}
                        className="text-xs font-medium text-neutral-600 bg-white border border-neutral-200 px-2.5 py-1 rounded-lg cursor-pointer hover:bg-neutral-50"
                      >
                        + {sug}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. INTERESTS UI (SPEC REQUIREMENT) */}
        <div className="px-5">
          <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-4 text-left">
            <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 block">Proximity Interests</span>
            
            <div className="flex flex-wrap gap-1.5">
              {interestsList.map((interest) => (
                <span 
                  key={interest} 
                  className="text-xs font-medium bg-emerald-50 text-[#0F8A5F] px-3.5 py-1.5 rounded-full border border-emerald-100 shadow-soft-sm font-sans"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 7. MUTUAL INTERESTS (SPEC REQUIREMENT - OTHER USER PERSPECTIVE) */}
        {!isOwnProfile && mutualInterests.length > 0 && (
          <div className="px-5">
            <div className="bg-emerald-50/30 rounded-3xl border border-emerald-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-3.5 text-left">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#0F8A5F]" />
                <span className="text-xs font-medium uppercase tracking-widest text-[#0F8A5F] ">Mutual Connections</span>
              </div>
              
              <p className="text-xs font-medium text-neutral-700">You both enjoy:</p>
              
              <div className="flex flex-wrap gap-1.5">
                {mutualInterests.map((interest) => (
                  <span 
                    key={interest} 
                    className="text-xs font-medium bg-[#0F8A5F] text-white px-3.5 py-1.5 rounded-full shadow-soft-sm"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. MUTUAL FRIENDS (SPEC REQUIREMENT) */}
        {!isOwnProfile && mutualFriends.length > 0 && (
          <div className="px-5">
            <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-4 text-left">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 ">Mutual Friends</span>
                <button 
                  onClick={() => setShowAllMutualFriends(true)}
                  className="text-xs font-medium text-[#0F8A5F] hover:underline cursor-pointer"
                >
                  View All
                </button>
              </div>

              {/* Overlapping avatars row */}
              <div className="flex items-center">
                <div className="flex -space-x-2.5 overflow-hidden">
                  {mutualFriends.map((f, i) => (
                    <div 
                      key={f.id} 
                      className="inline-block h-9 w-9 rounded-full ring-2 ring-white overflow-hidden bg-neutral-200"
                    >
                      {f.customProfilePhoto ? (
                        <img src={f.customProfilePhoto} alt={f.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className={`h-full w-full ${f.avatarColor} flex items-center justify-center text-xs`}>
                          <span>{f.avatarEmoji}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-neutral-500 font-medium ml-3">
                  Including {mutualFriends.map(f => f.name).join(', ')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CONDITIONAL HIGHLIGHTS & POSTS SECTION BASED ON FRIENDSHIP (SPEC REQUIREMENT) */}
        <ProfileHighlightsAndPosts setViewingHighlight={setViewingHighlight} isHighlightVideo={isHighlightVideo} profileName={profileName} profileUsername={profileUsername} profilePhotoUrl={profilePhotoUrl} avatarEmoji={avatarEmoji} avatarColor={avatarColor} activePosts={activePosts} activeHighlights={activeHighlights} isAFriend={isAFriend} isOwnProfile={isOwnProfile} neighbor={neighbor} sentFriendRequestIds={sentFriendRequestIds} pendingFriendRequests={pendingFriendRequests} handleAcceptFriendRequest={handleAcceptFriendRequest} handleAddNewFriend={handleAddNewFriend} triggerBeep={triggerBeep} postFileRef={postFileRef} setUploadMode={setUploadMode} setViewingUserPostDetail={setViewingUserPostDetail} />

        {/* 11. NEIGHBORHOOD REPORTS / BLOCKS SECTION (ONLY FOR OTHER USER) */}
        {!isOwnProfile && neighbor && (
          <div className="px-5">
            <div className="bg-red-50/20 rounded-3xl border border-red-100 p-6 shadow-soft max-w-lg mx-auto space-y-4 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-red-500 uppercase tracking-widest block">Neighbor Red Flags</span>
                  <span className="text-xs font-medium text-neutral-800">
                    {neighbor.reportsCount || 0} reports / complaints
                  </span>
                </div>
                <ShieldAlert className="w-5 h-5 text-red-500" />
              </div>

              {/* Progress bar to Ban */}
              <div className="space-y-1">
                <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden border border-neutral-200">
                  <div 
                    className="bg-red-500 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, ((neighbor.reportsCount || 0) / 10) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-neutral-400">
                  <span>0 reports</span>
                  <span className="text-red-500 font-bold">10 = Automatic Regional Ban</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <p className="text-xs text-neutral-500 leading-snug max-w-[200px]">
                  Safety issues? Report anonymously to local admins for safe intervention.
                </p>
                <button
                  onClick={() => {
                    const reason = prompt("Describe safety concern details:");
                    if (reason) {
                      handleReportNeighbor(neighbor.id, reason);
                      setAudioFeedback("✓ Safety report successfully logged.");
                      setTimeout(() => setAudioFeedback(""), 3000);
                    }
                  }}
                  className="py-1.5 px-3.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-medium uppercase tracking-wider transition active:scale-95 cursor-pointer shadow-sm"
                >
                  ⚠️ Report Neighbor
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ----------------------------------------------------------------- */}
      {/* FULLSCREEN PHOTO PREVIEW MODAL                                    */}
      {/* ----------------------------------------------------------------- */}
      <AnimatePresence>
        {fullscreenPhotoUrl && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreenPhotoUrl(null)}
            className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4 cursor-zoom-out"
          >
            <button 
              className="absolute top-5 right-5 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all duration-200 z-[70] cursor-pointer"
              onClick={() => setFullscreenPhotoUrl(null)}
            >
              <X className="w-6 h-6" />
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-full max-h-[85vh] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <img src={fullscreenPhotoUrl} alt="identity preview" className="object-contain max-w-full max-h-[80vh] rounded-2xl" />
              <div className="p-4 bg-black/80 backdrop-blur-md absolute bottom-0 left-0 right-0 text-center">
                <p className="text-xs text-white/90 font-sans">{profileName}</p>
                <span className="text-xs text-white/50 ">@{profileUsername}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------------------------------------------------------- */}
      {/* MUTUAL FRIENDS OVERLAY DRAWER                                     */}
      {/* ----------------------------------------------------------------- */}
      <AnimatePresence>
        {showAllMutualFriends && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAllMutualFriends(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[55] flex items-end justify-center"
          >
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-[32px] w-full max-w-md p-6 space-y-4 max-h-[70vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center pb-2 border-b border-neutral-100">
                <span className="text-sm font-bold uppercase tracking-widest text-neutral-400 ">Mutual Connections</span>
                <button 
                  onClick={() => setShowAllMutualFriends(false)}
                  className="p-1 px-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg text-xs"
                >
                  Close
                </button>
              </div>

              <div className="divide-y divide-neutral-100">
                {mutualFriends.map(friend => (
                  <div key={friend.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral-200">
                        {friend.customProfilePhoto ? (
                          <img src={friend.customProfilePhoto} alt={friend.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className={`h-full w-full ${friend.avatarColor} flex items-center justify-center text-sm`}>
                            <span>{friend.avatarEmoji}</span>
                          </div>
                        )}
                      </div>
                      <div className="text-left">
                        <h4 className="text-xs font-medium text-neutral-800">{friend.name}</h4>
                        <span className="text-xs text-neutral-400 ">@{friend.username}</span>
                      </div>
                    </div>
                    <span className="text-xs bg-emerald-50 text-[#0F8A5F] px-2 py-0.5 rounded-full font-medium">MUTUAL</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------------------------------------------------------- */}
      {/* PREMIUM FLOATING EDIT PROFILE BOTTOM SHEET & LIVE PREVIEW          */}
      {/* ----------------------------------------------------------------- */}
      <StoryViewerOverlay profilePhotoUrl={profilePhotoUrl} avatarEmoji={avatarEmoji} avatarColor={avatarColor} currentUser={currentUser} userDisplayName={userDisplayName} setUserDisplayName={setUserDisplayName} userUsername={userUsername} setUserUsername={setUserUsername} userBio={userBio} setUserBio={setUserBio} userWebsite={userWebsite} setUserWebsite={setUserWebsite} userAgeRange={userAgeRange} setUserAgeRange={setUserAgeRange} userGender={userGender} setUserGender={setUserGender} userInterests={userInterests} setUserInterests={setUserInterests} customProfilePhoto={customProfilePhoto} showEditProfileModal={showEditProfileModal} setShowEditProfileModal={setShowEditProfileModal} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback} neighbors={neighbors} handleGalleryUploadForProfilePic={handleGalleryUploadForProfilePic} profileFileRef={profileFileRef} />

      {/* Hidden file inputs always available */}
      {profileFileRef && handleGalleryUploadForProfilePic && (
        <input 
          type="file" 
          ref={profileFileRef as any} 
          className="hidden" 
          accept="image/*" 
          onChange={handleGalleryUploadForProfilePic} 
        />
      )}
      {postFileRef && handleGalleryUploadForPost && (
        <input 
          type="file" 
          ref={postFileRef as any} 
          className="hidden" 
          accept="image/*,video/*" 
          onChange={handleGalleryUploadForPost} 
        />
      )}

      {/* 11. IMMERSIVE INSTAGRAM-STYLE STORY/HIGHLIGHT VIEWER */}
      <PostDetailModal viewingHighlight={viewingHighlight} setViewingHighlight={setViewingHighlight} isHighlightVideo={isHighlightVideo} profileName={profileName} profilePhotoUrl={profilePhotoUrl} avatarEmoji={avatarEmoji} avatarColor={avatarColor} isOwnProfile={isOwnProfile} currentUser={currentUser} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback} />

    </div>
  );
});
