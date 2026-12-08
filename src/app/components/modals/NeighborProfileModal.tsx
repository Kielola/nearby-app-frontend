/**
 * 🔒 MUTUAL FRIENDS NEIGHBOR INSTAGRAM PROFILE DIALOG OVERLAY
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { Suspense } from 'react';
import { motion } from 'motion/react';
import { PremiumProfileView } from '../../../features/profile/components/PremiumProfileView';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function NeighborProfileModal() {
  const {
    neighbors, pendingFriendRequests, sentFriendRequestIds, setShowFriendsModal, profileFileRef, postFileRef, userDisplayName, setUserDisplayName, userUsername, setUserUsername, userBio, setUserBio, userWebsite, setUserWebsite, userAgeRange, setUserAgeRange, userGender, setUserGender, userInterests, setUserInterests, viewingNeighborProfile, setViewingNeighborProfile, showEditProfileModal, setShowEditProfileModal, customProfilePhoto, setCustomProfilePhoto, setViewingUserPostDetail, neighborPosts, neighborHighlights, userStatusText, setUserStatusText, userPosts, userHighlights, meetups, meetupRatings, setShowScheduleMeetupModal, setScheduleMeetupTargetNeighbor, setScheduleMeetupPoint, setScheduleMeetupTime, ratingReviewText, setRatingReviewText, activeRatingStars, setActiveRatingStars, showInlineRatingForm, setShowInlineRatingForm, ratingFormMeetupId, setRatingFormMeetupId, handleGalleryUploadForProfilePic, handleGalleryUploadForPost, currentUser, setUploadMode, friendIds, appTheme, setAudioFeedback, logoutUser, triggerBeep, handleRateNeighbor, handleCancelMeetup, handleReportNeighbor, handleAddNewFriend, handleAcceptFriendRequest,
  } = useNearbyRuntime();

  return (
    <>
      {viewingNeighborProfile && (
        <Suspense fallback={<div className="p-8 text-center text-neutral-400 font-sans text-xs">Loading Profile...</div>}>
          <PremiumProfileView 
            isOwnProfile={false}
            currentUser={currentUser}
            neighbor={neighbors.find(n => n.id === viewingNeighborProfile.id) || viewingNeighborProfile}
            onClose={() => setViewingNeighborProfile(null)}
            
            userDisplayName={userDisplayName}
            setUserDisplayName={setUserDisplayName}
            userUsername={userUsername}
            setUserUsername={setUserUsername}
            userBio={userBio}
            setUserBio={setUserBio}
            userWebsite={userWebsite}
            setUserWebsite={setUserWebsite}
            userAgeRange={userAgeRange}
            setUserAgeRange={setUserAgeRange}
            userGender={userGender}
            setUserGender={setUserGender}
            userInterests={userInterests}
            setUserInterests={setUserInterests}
            customProfilePhoto={customProfilePhoto}
            setCustomProfilePhoto={setCustomProfilePhoto}
            userStatusText={userStatusText}
            setUserStatusText={setUserStatusText}
            userPosts={neighborPosts}
            userHighlights={neighborHighlights}
            
            friendIds={friendIds}
            sentFriendRequestIds={sentFriendRequestIds}
            pendingFriendRequests={pendingFriendRequests}
            handleAcceptFriendRequest={handleAcceptFriendRequest}
            handleAddNewFriend={handleAddNewFriend}
            
            meetups={meetups}
            meetupRatings={meetupRatings}
            handleRateNeighbor={handleRateNeighbor}
            handleReportNeighbor={handleReportNeighbor}
            handleCancelMeetup={handleCancelMeetup}
            setScheduleMeetupTargetNeighbor={setScheduleMeetupTargetNeighbor}
            setScheduleMeetupPoint={setScheduleMeetupPoint}
            setScheduleMeetupTime={setScheduleMeetupTime}
            setShowScheduleMeetupModal={setShowScheduleMeetupModal}
            
            showEditProfileModal={showEditProfileModal}
            setShowEditProfileModal={setShowEditProfileModal}
            triggerBeep={triggerBeep}
            setAudioFeedback={setAudioFeedback}
            appTheme={appTheme}
            neighbors={neighbors}
            
            handleGalleryUploadForProfilePic={handleGalleryUploadForProfilePic}
            profileFileRef={profileFileRef}
            postFileRef={postFileRef}
            handleGalleryUploadForPost={handleGalleryUploadForPost}
            setUploadMode={setUploadMode}
            setViewingUserPostDetail={setViewingUserPostDetail}
            setShowFriendsModal={setShowFriendsModal}
            logoutUser={logoutUser}
          />
        </Suspense>
      )}

      {viewingNeighborProfile && false && ((profileParam) => {
        const currentNeighbor = neighbors.find(n => n.id === profileParam.id) || profileParam;
        const isAFriend = (Array.isArray(friendIds) ? friendIds : []).includes(currentNeighbor.id) || currentNeighbor.isFriend || (Array.isArray(currentNeighbor.friendIds) && currentNeighbor.friendIds.includes(currentUser?.uid));
        const viewingNeighborProfile = currentNeighbor; // Shadowing outer state for real-time updates
        
        // Custom lookups for neighbor profile posts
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

        const profileData = getNeighborProfileData(viewingNeighborProfile.id, viewingNeighborProfile.name);
        
        return (
          <div className="absolute inset-0 bg-neutral-950 z-50 flex flex-col justify-between overflow-hidden animate-fade-in text-white font-sans">
            {/* Header */}
            <div className="px-4 py-3.5 bg-neutral-900 border-b border-neutral-800 flex justify-between items-center">
              <button 
                onClick={() => setViewingNeighborProfile(null)}
                className="text-xs bg-neutral-800 font-medium px-3 py-1.5 rounded-xl hover:bg-neutral-700 active:scale-95 transition cursor-pointer"
              >
                ← Back to Chat
              </button>
              <span className="font-medium text-xs tracking-tight text-neutral-400">
                @{viewingNeighborProfile.username}
              </span>
              <div className="w-[80px]" />
            </div>

            {/* Profile Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 relative scrollbar-thin">
              
              {/* SECTION 1: PHOTO */}
              <div className="flex flex-col items-center justify-center pt-2">
                <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-neutral-800 flex items-center justify-center bg-neutral-900 shadow-xl transition-transform hover:scale-105 duration-300">
                  {viewingNeighborProfile.customProfilePhoto ? (
                    <img src={viewingNeighborProfile.customProfilePhoto} alt={viewingNeighborProfile.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full ${viewingNeighborProfile.avatarColor} flex items-center justify-center text-4xl`}>
                      <span>{viewingNeighborProfile.avatarEmoji}</span>
                    </div>
                  )}
                  <div className="absolute bottom-1 right-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-neutral-950 animate-pulse" title="Online now" />
                </div>
              </div>

              {/* SECTION 2: NAME */}
              <div className="text-center space-y-1.5">
                <div className="flex items-center justify-center space-x-2 flex-wrap gap-y-1">
                  <h3 className="font-semibold text-lg text-white tracking-tight">{viewingNeighborProfile.name}</h3>

                  {/* Trusted User Badge */}
                  <span className="inline-flex items-center text-xs bg-emerald-500/20 border border-emerald-500/35 text-[#0F8A5F] px-2 py-0.5 rounded-full font-medium uppercase tracking-wider space-x-1">
                    <span>🤝</span>
                    <span>Trusted ({viewingNeighborProfile.meetupsCompleted || 0} meetups)</span>
                  </span>
                </div>
                <p className="text-xs text-neutral-500 ">@{viewingNeighborProfile.username}</p>
              </div>

              {/* SECTION 3: DISTANCE */}
              <div className="bg-neutral-900/60 border border-neutral-800/80 p-3 rounded-2xl flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-xl">📍</span>
                  <div className="text-left">
                    <span className="text-xs text-neutral-500 uppercase tracking-widest block ">Local Distance</span>
                    <span className="text-xs font-medium text-emerald-400">
                      {(() => {
                        const meters = viewingNeighborProfile.distanceMeters;
                        if (meters === undefined) return 'Distance unavailable';
                        if (meters <= 100) return '0–100m (street level)';
                        if (meters <= 500) return '100–500m (neighborhood)';
                        if (meters <= 1000) return '500m–1km (Area Level)';
                        return 'Over 1km (State Level)';
                      })()}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-neutral-500 uppercase tracking-widest block ">Local Block</span>
                  <span className="text-xs font-medium text-neutral-300 max-w-[150px] block truncate">{viewingNeighborProfile.streetName}</span>
                </div>
              </div>

              {/* SECTION 4: TRUST SCORE & RATINGS */}
              <div className="bg-neutral-900/60 border border-neutral-800/80 p-3.5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-500 uppercase tracking-widest ">Trust Score Rating</span>
                  <div className="flex items-center space-x-1.5 text-[#0F8A5F]">
                    {viewingNeighborProfile.trustScore === undefined ? (
                      <span className="text-xs font-medium text-neutral-400">
                        Not rated yet
                      </span>
                    ) : (
                      <>
                        <span className="text-sm font-bold">
                          {"★".repeat(Math.round(viewingNeighborProfile.trustScore))}
                          {"☆".repeat(5 - Math.round(viewingNeighborProfile.trustScore))}
                        </span>
                        <span className="text-xs font-medium text-neutral-200 bg-neutral-850 px-2 py-0.5 rounded-lg border border-neutral-800">
                          {viewingNeighborProfile.trustScore.toFixed(1)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-neutral-950/40 p-3 rounded-xl border border-neutral-850 flex flex-col items-center justify-center space-y-1 text-center">
                  <span className="text-xs font-medium text-emerald-400 ">
                    🤝 {viewingNeighborProfile.meetupsCompleted || 0} Trusted Meetups
                  </span>
                  <span className="text-xs text-neutral-500 ">
                    Based on {viewingNeighborProfile.ratingsCount || 0} permanent ratings
                  </span>
                </div>
                
                <div className="flex items-center justify-between bg-neutral-950/20 p-2.5 rounded-xl border border-neutral-850/50">
                  <span className="text-xs text-neutral-400 font-medium">Tap stars to rate:</span>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }).map((_, idx) => {
                      const score = viewingNeighborProfile.trustScore ?? 0;
                      const starValue = idx + 1;
                      const isActive = starValue <= Math.round(score);
                      return (
                        <button
                          key={idx}
                          id={`rate-star-${starValue}`}
                          onClick={() => {
                            handleRateNeighbor(viewingNeighborProfile.id, starValue);
                          }}
                          className={`text-lg transition-transform hover:scale-125 focus:scale-125 active:scale-95 cursor-pointer ${
                            isActive ? "text-[#0F8A5F] font-bold" : "text-neutral-800"
                          }`}
                          title={`Rate ${starValue} Stars`}
                        >
                          ★
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SECTION 5: INTENT TAGS */}
              <div className="space-y-1.5">
                <span className="text-xs text-neutral-500 uppercase tracking-widest block">Intent Tags / Interests</span>
                <div className="flex flex-wrap gap-1.5">
                  {(viewingNeighborProfile.interests || ['Tech Partner', 'Street Food']).map((interest) => (
                    <span 
                      key={interest} 
                      className="text-xs font-medium bg-emerald-950/30 border border-emerald-900/40 text-emerald-300 px-3 py-1 rounded-xl shadow-sm"
                    >
                      #{interest}
                    </span>
                  ))}
                </div>
              </div>

              {/* SECTION 6: SHORT BIO */}
              <div className="space-y-1.5">
                <span className="text-xs text-neutral-500 uppercase tracking-widest block">Short Bio</span>
                <div className="bg-neutral-900/40 border border-neutral-850 p-3.5 rounded-2xl">
                  <p className="text-xs text-neutral-200 leading-relaxed whitespace-pre-wrap font-sans">
                    {viewingNeighborProfile.bio || "Let's connect."}
                  </p>
                </div>
              </div>

              {/* SECTION 7: MEETUP & TRUST CENTER */}
              <div className="bg-emerald-950/10 border border-emerald-900/30 p-4 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-emerald-500 uppercase tracking-widest block">Meetups Completed</span>
                    <span className="text-sm font-bold text-white">{viewingNeighborProfile.meetupsCompleted || 0} safe meetups</span>
                  </div>
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center text-lg border border-emerald-500/20">
                    🤝
                  </div>
                </div>

                {/* Meetup scheduler and tracking status */}
                {(() => {
                  const activeMeetup = meetups.find(m => 
                    m.status === 'scheduled' && 
                    ((m.hostUID === currentUser?.uid && m.participantUID === viewingNeighborProfile.id) ||
                     (m.participantUID === currentUser?.uid && m.hostUID === viewingNeighborProfile.id))
                  );

                  const reviews = meetupRatings.filter(r => r.receiverUID === viewingNeighborProfile.id);

                  return (
                    <div className="space-y-3 pt-2 border-t border-neutral-800/40">
                      {activeMeetup ? (
                        <div className="bg-neutral-900/50 p-3 rounded-xl border border-emerald-500/30 space-y-2.5 text-left">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-emerald-400 font-medium uppercase tracking-widest animate-pulse">● Active Scheduled Meetup</span>
                            <span className="text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full ">Pending</span>
                          </div>
                          
                          <div className="space-y-1 text-xs">
                            <p className="text-neutral-300"><span className="text-neutral-500 font-medium">📍 Meeting Point:</span> <strong className="text-white font-semibold">{activeMeetup.meetingPoint}</strong></p>
                            <p className="text-neutral-300"><span className="text-neutral-500 font-medium">📅 Time:</span> <strong className="text-white font-semibold">{new Date(activeMeetup.scheduledTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</strong></p>
                          </div>

                          {showInlineRatingForm && ratingFormMeetupId === activeMeetup.meetupId ? (
                            <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 space-y-3 mt-2 animate-fade-in">
                              <h4 className="text-xs font-medium uppercase text-emerald-400 tracking-wider">Complete & Review Meetup</h4>
                              <div className="space-y-1">
                                <span className="text-xs text-neutral-500 block">Select Trust Rating:</span>
                                <div className="flex items-center space-x-1.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      onClick={() => setActiveRatingStars(star)}
                                      className={`text-2xl transition hover:scale-110 active:scale-95 ${star <= activeRatingStars ? 'text-[#0F8A5F] font-bold' : 'text-neutral-800'}`}
                                    >
                                      ★
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <span className="text-xs text-neutral-500 block">Written Review:</span>
                                <textarea
                                  value={ratingReviewText}
                                  onChange={(e) => setRatingReviewText(e.target.value)}
                                  placeholder="E.g., Wonderful conversation at the coffee spot. Very safe and helpful partner!"
                                  className="w-full text-xs bg-neutral-900 border border-neutral-800 rounded-lg p-2 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-neutral-650"
                                  rows={2}
                                />
                              </div>
                              <div className="flex space-x-2">
                                <button
                                  onClick={async () => {
                                    await handleRateNeighbor(viewingNeighborProfile.id, activeRatingStars, ratingReviewText, activeMeetup.meetupId);
                                    setShowInlineRatingForm(false);
                                    setRatingReviewText("");
                                    setRatingFormMeetupId(null);
                                  }}
                                  className="flex-1 py-1.5 bg-[#0F8A5F] hover:bg-[#0F8A5F] text-neutral-950 font-medium rounded-lg text-xs uppercase tracking-wider transition cursor-pointer"
                                >
                                  Submit & Close
                                </button>
                                <button
                                  onClick={() => {
                                    setShowInlineRatingForm(false);
                                    setRatingFormMeetupId(null);
                                  }}
                                  className="px-3 py-1.5 bg-neutral-850 hover:bg-neutral-800 text-neutral-400 rounded-lg text-xs font-medium transition cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex space-x-2 pt-1">
                              <button
                                onClick={() => {
                                  setRatingFormMeetupId(activeMeetup.meetupId);
                                  setActiveRatingStars(5);
                                  setRatingReviewText("");
                                  setShowInlineRatingForm(true);
                                }}
                                className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium uppercase tracking-wider transition cursor-pointer"
                              >
                                Mark Completed 🤝
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Are you sure you want to cancel this meetup?")) {
                                    handleCancelMeetup(activeMeetup.meetupId);
                                  }
                                }}
                                className="px-3 py-1.5 bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-400 rounded-lg text-xs font-medium uppercase tracking-wider transition cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {isAFriend && (
                            <button
                              onClick={() => {
                                setScheduleMeetupTargetNeighbor(viewingNeighborProfile);
                                setScheduleMeetupPoint(viewingNeighborProfile.streetName || "Safe Neighborhood Spot");
                                setScheduleMeetupTime(new Date(Date.now() + 3600000).toISOString().slice(0, 16)); // Default 1 hour from now
                                setShowScheduleMeetupModal(true);
                              }}
                              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium uppercase tracking-wider shadow-md transition active:scale-98 flex items-center justify-center space-x-1.5 cursor-pointer"
                            >
                              <span>📅 Schedule Safe Meetup</span>
                            </button>
                          )}

                          {isAFriend && !viewingNeighborProfile.meetupHappened && (
                            <div className="bg-neutral-950/20 p-2.5 rounded-xl border border-neutral-850/50 flex flex-col space-y-2 text-left">
                              <div className="flex justify-between items-center">
                                <span className="text-xs text-neutral-400 font-medium">Quick Rating (direct logging):</span>
                                <span className="text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium">Direct Mode</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                {[1, 2, 3, 4, 5].map((star) => {
                                  return (
                                    <button
                                      key={star}
                                      onClick={async () => {
                                        const comment = prompt(`Give feedback review for ${viewingNeighborProfile.name}:`, "Great neighbor, very polite and trustworthy.");
                                        if (comment !== null) {
                                          await handleRateNeighbor(viewingNeighborProfile.id, star, comment);
                                        }
                                      }}
                                      className="text-lg transition hover:scale-125 focus:scale-125 text-[#0F8A5F]"
                                      title={`Rate ${star} Stars Directly`}
                                    >
                                      ★
                                    </button>
                                  );
                                })}
                                <span className="text-xs text-neutral-500 ">Click a star & review</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Neighborhood Reviews History List */}
                      {reviews.length > 0 && (
                        <div className="pt-2 space-y-1.5 border-t border-neutral-800/40 text-left">
                          <span className="text-xs text-neutral-400 uppercase tracking-widest font-medium block ">Neighborhood Reviews ({reviews.length})</span>
                          <div className="space-y-2 max-h-[160px] overflow-y-auto scrollbar-thin pr-1">
                            {reviews.map(rev => (
                              <div key={rev.ratingId} className="bg-neutral-950/40 p-2.5 rounded-xl border border-neutral-850/50 space-y-1">
                                <div className="flex justify-between items-center">
                                  <span className="text-xs text-emerald-400 font-medium">Verified Neighbor</span>
                                  <span className="text-[#0F8A5F] text-xs font-medium">{"★".repeat(rev.stars)}</span>
                                </div>
                                <p className="text-xs text-neutral-300 italic leading-snug">"{rev.review}"</p>
                                <span className="text-xs text-neutral-500 block text-right">{new Date(rev.createdAt).toLocaleDateString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* SECTION 8: REPORTS */}
              <div className="bg-neutral-900/60 border border-neutral-800/80 p-3.5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-red-500 uppercase tracking-widest block">Reports / Complaints</span>
                    <span className="text-xs font-medium text-neutral-200">
                      {viewingNeighborProfile.reportsCount || 0} reports
                    </span>
                  </div>
                  <span className="text-xs text-neutral-500 bg-neutral-950 px-2 py-1 rounded-lg border border-neutral-850">
                    Threshold: 10
                  </span>
                </div>

                {/* Progress bar to Ban */}
                <div className="space-y-1">
                  <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-800">
                    <div 
                      className="bg-red-500 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, ((viewingNeighborProfile.reportsCount || 0) / 10) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs text-neutral-500">
                    <span>0 reports</span>
                    <span className="text-red-400 font-bold">10 = AUTOMATIC BAN SYSTEM</span>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between">
                  <p className="text-xs text-neutral-400 leading-tight max-w-[200px]">
                    Immediate action is taken for harassment or unsafe behavior.
                  </p>
                  <button
                    onClick={() => {
                      const reason = prompt("Describe the reason for reporting:");
                      if (reason) {
                        handleReportNeighbor(viewingNeighborProfile.id, reason);
                      }
                    }}
                    className="py-1.5 px-3 bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-400 rounded-xl text-xs font-medium transition active:scale-95 cursor-pointer shadow-sm"
                  >
                    ⚠️ Report User
                  </button>
                </div>
              </div>

              {/* Grid content conditional - Mutual friends only */}
              {isAFriend ? (
                <>
                  {/* Share Profile button */}
                  <button
                    onClick={() => {
                      const shareLink = `${window.location.origin}/user/${viewingNeighborProfile.username}`;
                      navigator.clipboard.writeText(shareLink);
                      setAudioFeedback(`✓ Link copied for ${viewingNeighborProfile.name}!`);
                      setTimeout(() => setAudioFeedback(""), 3000);
                      triggerBeep(520, 0.05);
                    }}
                    className="w-full py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-neutral-200 text-xs font-medium transition cursor-pointer"
                  >
                    Share Proximity Profile grid
                  </button>

                  {/* Highlights */}
                  <div className="space-y-1.5 pt-1.5">
                    <h4 className="text-xs uppercase font-sans font-medium tracking-wider text-neutral-500">Highlights</h4>
                    <div className="flex space-x-4 overflow-x-auto py-1 scrollbar-none">
                      {neighborHighlights.map(hl => (
                        <div key={hl.id} className="flex flex-col items-center flex-shrink-0">
                          <div className="w-14 h-14 rounded-full p-[1px] border border-neutral-800 overflow-hidden bg-neutral-950">
                            <img src={hl.mediaUrl} alt={hl.name} className="w-full h-full rounded-full object-cover" />
                          </div>
                          <span className="text-xs font-sans font-semibold text-neutral-3.5 mt-1 tracking-tight">{hl.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Posts Grid */}
                  <div className="space-y-2.5 pt-3 border-t border-neutral-900">
                    <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 block mb-1">
                      Personal Grid Feed ({neighborPosts.length})
                    </span>

                    <div className="grid grid-cols-3 gap-1">
                      {neighborPosts.map(post => (
                        <div 
                          key={post.id} 
                          onClick={() => {
                            setViewingUserPostDetail(post);
                            triggerBeep(450, 0.05);
                          }}
                          className="aspect-square bg-neutral-900 relative overflow-hidden rounded-lg cursor-pointer group"
                        >
                          <img src={post.mediaUrl} alt="post item" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* Locked Profile overlay screen - Gamified and interactive! */
                <div className="pt-6 pb-12 px-4 border border-emerald-500/10 bg-neutral-900/40 rounded-3xl flex flex-col items-center justify-center text-center space-y-4 shadow-xl">
                  <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center text-3xl animate-pulse">
                    🔒
                  </div>
                  <div className="space-y-1.5 max-w-[270px]">
                    <h4 className="font-bold text-sm text-white">Profile Locked</h4>
                    <p className="text-xs text-neutral-400 leading-normal">
                      Only mutual friends can view each other's full profiles. Add {viewingNeighborProfile.name} to unlock.
                    </p>
                  </div>

                  {sentFriendRequestIds.includes(viewingNeighborProfile.id) ? (
                    <button
                      onClick={() => {
                        handleAddNewFriend(viewingNeighborProfile.id);
                      }}
                      className="py-2.5 px-5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium text-xs rounded-xl tracking-wide uppercase transition active:scale-95 cursor-pointer shadow-md"
                    >
                      Request sent
                    </button>
                  ) : pendingFriendRequests.includes(viewingNeighborProfile.id) ? (
                    <button
                      onClick={() => {
                        handleAcceptFriendRequest(viewingNeighborProfile.id);
                      }}
                      className="py-2.5 px-5 bg-[#0F8A5F] hover:bg-[#0F8A5F] text-white font-medium text-xs rounded-xl tracking-wide uppercase transition active:scale-95 cursor-pointer shadow-md"
                    >
                      Accept Request
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        handleAddNewFriend(viewingNeighborProfile.id);
                        triggerBeep(520, 0.12);
                      }}
                      className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl tracking-wide uppercase transition active:scale-95 cursor-pointer shadow-md"
                    >
                      Add Friend
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })(viewingNeighborProfile)}
    </>
  );
}
