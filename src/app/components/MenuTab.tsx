import { Suspense } from 'react';
import { motion } from 'motion/react';
import ReferralHub from '../../features/referrals/components/ReferralHub';

import { Meetup } from '../../types';
import { PremiumProfileView } from '../../features/profile/components/PremiumProfileView';
import { useNearbyRuntime } from '../context/NearbyRuntimeContext';
import MainSettingsView from './menu/MainSettingsView';
import ReferralsView from './menu/ReferralsView';
import PrivacyView from './menu/PrivacyView';
import NotificationsView from './menu/NotificationsView';
import AppearanceView from './menu/AppearanceView';
import RadarSettingsView from './menu/RadarSettingsView';
import MeetupsView from './menu/MeetupsView';
import ChatsView from './menu/ChatsView';
import AboutView from './menu/AboutView';

export default function MenuTab() {
  const {
    activeTab,
    neighbors,
    pendingFriendRequests,
    sentFriendRequestIds,
    setShowFriendsModal,
    profileFileRef,
    postFileRef,
    showInstagramProfile,
    setShowInstagramProfile,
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
    showEditProfileModal,
    setShowEditProfileModal,
    customProfilePhoto,
    setCustomProfilePhoto,
    setViewingUserPostDetail,
    userStatusText,
    setUserStatusText,
    userPosts,
    userHighlights,
    meetups,
    meetupRatings,
    setShowScheduleMeetupModal,
    setScheduleMeetupTargetNeighbor,
    setScheduleMeetupPoint,
    setScheduleMeetupTime,
    handleGalleryUploadForProfilePic,
    handleGalleryUploadForPost,
    currentUser,
    setUploadMode,
    friendIds,
    appTheme,
    setAudioFeedback,
    logoutUser,
    triggerBeep,
    handleRateNeighbor,
    handleCancelMeetup,
    handleReportNeighbor,
    handleAddNewFriend,
    handleAcceptFriendRequest,
  } = useNearbyRuntime();

  return (
    <>
          {activeTab === 'menu' && (
            <motion.div
              key="menu-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              {!showInstagramProfile ? (
                (() => {

                  return (
                  /* VIEW A: SETTINGS PAGE */
                  <div className={`p-6 pb-24 space-y-6 overflow-y-auto h-full font-sans max-w-md mx-auto ${appTheme === 'dark' ? 'text-neutral-100' : 'text-neutral-900'}`}>
                    
                    {/* MAIN SETTINGS VIEW */}
                    <MainSettingsView />

                    {/* REFERRAL REWARDS SUBVIEW */}
                    <ReferralsView />

                    {/* PRIVACY SUBVIEW */}
                    <PrivacyView />

                    {/* NOTIFICATIONS SUBVIEW */}
                    <NotificationsView />

                    {/* APPEARANCE SUBVIEW */}
                    <AppearanceView />

                    {/* RADAR SETTINGS SUBVIEW */}
                    <RadarSettingsView />

                    {/* MEETUPS SUBVIEW */}
                    <MeetupsView />

                    {/* CHATS SUBVIEW */}
                    <ChatsView />

                    {/* ABOUT SUBVIEW */}
                    <AboutView />
                  </div>
                );
              })()
            ) : (
                /* VIEW B: PREMIUM APPLE/AIRBNB STYLE PROFILE VIEW */
                <div className={`transition-all duration-300 min-h-full flex flex-col bg-white overflow-y-auto`}>
                  <Suspense fallback={<div className="p-8 text-center text-neutral-400 font-sans text-xs">Loading Profile...</div>}>
                    <PremiumProfileView 
                      isOwnProfile={true}
                      currentUser={currentUser}
                      neighbor={null}
                      onClose={() => {
                        setShowInstagramProfile(false);
                        triggerBeep(450, 0.05);
                      }}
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
                      userPosts={userPosts}
                      userHighlights={userHighlights}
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
                      setScheduleMeetupTargetNeighbor={(n) => {
                        setScheduleMeetupTargetNeighbor(n);
                      }}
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
                </div>
              )}
            </motion.div>
          )}
    </>
  );
}
