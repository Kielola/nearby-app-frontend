/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion } from 'motion/react';
import { Calendar, MessageSquare, Share2, Sparkles, UserCheck, UserPlus, Users } from 'lucide-react';

type Props = {
  isOwnProfile: any;
  neighbor: any;
  onClose: any;
  userUsername: any;
  sentFriendRequestIds: any;
  pendingFriendRequests: any;
  handleAcceptFriendRequest: any;
  handleAddNewFriend: any;
  setScheduleMeetupTargetNeighbor: any;
  setScheduleMeetupPoint: any;
  setScheduleMeetupTime: any;
  setShowScheduleMeetupModal: any;
  setShowEditProfileModal: any;
  triggerBeep: any;
  setAudioFeedback: any;
  setShowFriendsModal: any;
  isAFriend: any;
};

export default function ProfileActionBar(props: Props) {
  const { isAFriend, isOwnProfile, neighbor, onClose, userUsername, sentFriendRequestIds, pendingFriendRequests, handleAcceptFriendRequest, handleAddNewFriend, setScheduleMeetupTargetNeighbor, setScheduleMeetupPoint, setScheduleMeetupTime, setShowScheduleMeetupModal, setShowEditProfileModal, triggerBeep, setAudioFeedback, setShowFriendsModal } = props;

  return (
    <>
        <div className="px-5">
          <div className="flex gap-2 justify-center max-w-lg mx-auto">
            {isOwnProfile ? (
              <>
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowEditProfileModal(true);
                    triggerBeep(520, 0.05);
                  }}
                  className="flex-1 h-[56px] bg-[#0F8A5F] hover:bg-[#0C7A53] text-white rounded-3xl font-bold text-sm transition-all duration-180 flex items-center justify-center space-x-2 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Edit Profile</span>
                </motion.button>
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    if (setShowFriendsModal) setShowFriendsModal(true);
                    triggerBeep(520, 0.05);
                  }}
                  className="flex-1 h-[56px] bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-3xl font-bold text-sm transition-all duration-180 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-neutral-600" />
                  <span>My Friends</span>
                </motion.button>
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const customLink = `${window.location.origin}/user/${userUsername}`;
                    navigator.clipboard.writeText(customLink);
                    setAudioFeedback(`✓ Link copied: ${customLink}`);
                    setTimeout(() => setAudioFeedback(""), 3000);
                    triggerBeep(520, 0.05);
                  }}
                  className="w-[56px] h-[56px] bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-3xl flex items-center justify-center cursor-pointer transition-all duration-180"
                  title="Share Profile Link"
                >
                  <Share2 className="w-4 h-4 text-neutral-600" />
                </motion.button>
              </>
            ) : (
              neighbor && (
                <>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      onClose(); // Just go to chat room
                      triggerBeep(520, 0.05);
                    }}
                    className="flex-1 h-[56px] bg-[#0F8A5F] hover:bg-[#0C7A53] text-white rounded-3xl font-bold text-sm transition-all duration-180 flex items-center justify-center space-x-2 cursor-pointer shadow-sm"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Message</span>
                  </motion.button>
                  {isAFriend && (
                    <motion.button 
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setScheduleMeetupTargetNeighbor(neighbor);
                        setScheduleMeetupPoint(neighbor.streetName || "Safe Neighborhood Spot");
                        setScheduleMeetupTime(new Date(Date.now() + 3600000).toISOString().slice(0, 16));
                        setShowScheduleMeetupModal(true);
                        triggerBeep(520, 0.05);
                      }}
                      className="flex-1 h-[56px] bg-neutral-900 hover:bg-neutral-850 text-white rounded-3xl font-bold text-sm transition-all duration-180 flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      <span>Meet Up</span>
                    </motion.button>
                  )}
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      triggerBeep(520, 0.05);
                      if (isAFriend) {
                        setAudioFeedback("You are already secure friends!");
                      } else if (sentFriendRequestIds.includes(neighbor.id)) {
                        setAudioFeedback("Friend request is currently pending.");
                      } else if (pendingFriendRequests.includes(neighbor.id)) {
                        handleAcceptFriendRequest(neighbor.id);
                        setAudioFeedback(`✓ Friendship accepted with ${neighbor.name}`);
                      } else {
                        handleAddNewFriend(neighbor.id);
                        setAudioFeedback(`✓ Friend request sent to ${neighbor.name}`);
                      }
                      setTimeout(() => setAudioFeedback(""), 3500);
                    }}
                    className={`flex-1 h-[56px] rounded-3xl font-bold text-sm transition-all duration-180 flex items-center justify-center space-x-2 cursor-pointer ${
                      isAFriend 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : sentFriendRequestIds.includes(neighbor.id)
                          ? 'bg-neutral-50 text-neutral-400 border border-neutral-200 cursor-not-allowed'
                          : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-800'
                    }`}
                  >
                    {isAFriend ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Friend</span>
                      </>
                    ) : sentFriendRequestIds.includes(neighbor.id) ? (
                      <span>Pending</span>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Add Friend</span>
                      </>
                    )}
                  </motion.button>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      const shareLink = `${window.location.origin}/user/${neighbor.username}`;
                      navigator.clipboard.writeText(shareLink);
                      setAudioFeedback(`✓ Profile link copied: ${shareLink}`);
                      setTimeout(() => setAudioFeedback(""), 3500);
                      triggerBeep(520, 0.05);
                    }}
                    className="w-[56px] h-[56px] bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-3xl flex items-center justify-center cursor-pointer transition-all duration-180"
                    title="Share Proximity Grid"
                  >
                    <Share2 className="w-4 h-4 text-neutral-600" />
                  </motion.button>
                </>
              )
            )}
          </div>
        </div>
    </>
  );
}
