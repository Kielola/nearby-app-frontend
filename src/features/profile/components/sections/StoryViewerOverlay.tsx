/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { db, doc, setDoc, deleteDoc } from '../../../../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, CheckCircle, ExternalLink, Sparkles } from 'lucide-react';

type Props = {
  currentUser: any;
  userDisplayName: any;
  setUserDisplayName: any;
  userUsername: any;
  setUserUsername: any;
  userBio: any;
  setUserBio: any;
  userWebsite: any;
  setUserWebsite: any;
  userAgeRange: any;
  setUserAgeRange: any;
  userGender: any;
  setUserGender: any;
  userInterests: any;
  setUserInterests: any;
  customProfilePhoto: any;
  showEditProfileModal: any;
  setShowEditProfileModal: any;
  triggerBeep: any;
  setAudioFeedback: any;
  neighbors: any;
  handleGalleryUploadForProfilePic: any;
  profileFileRef: any;
  profilePhotoUrl: any;
  avatarEmoji: any;
  avatarColor: any;
};

export default function StoryViewerOverlay(props: Props) {
  const { profilePhotoUrl, avatarEmoji, avatarColor, currentUser, userDisplayName, setUserDisplayName, userUsername, setUserUsername, userBio, setUserBio, userWebsite, setUserWebsite, userAgeRange, setUserAgeRange, userGender, setUserGender, userInterests, setUserInterests, customProfilePhoto, showEditProfileModal, setShowEditProfileModal, triggerBeep, setAudioFeedback, neighbors, handleGalleryUploadForProfilePic, profileFileRef } = props;

  return (
    <>
      <AnimatePresence>
        {showEditProfileModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowEditProfileModal(false)}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-md z-[55] flex items-end justify-center"
          >
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-[32px] w-full max-w-md p-6 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl border-t border-neutral-100 text-neutral-800 relative scrollbar-none"
            >
              {/* Sliding handle */}
              <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-12 h-1.5 bg-neutral-200 rounded-full" />

              {/* Title & Close */}
              <div className="flex justify-between items-center pt-2 border-b border-neutral-100 pb-3">
                <div className="text-left">
                  <h3 className="font-bold text-lg text-neutral-900 tracking-tight flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-[#0F8A5F]" />
                    <span>Edit Profile</span>
                  </h3>
                  <p className="text-xs text-neutral-400 font-medium">Configure your nearby proximity identity.</p>
                </div>
                <button 
                  onClick={() => setShowEditProfileModal(false)}
                  className="p-1 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-medium transition"
                >
                  Close
                </button>
              </div>

              {/* LIVE PROFILE PREVIEW CARD */}
              <div className="space-y-2 text-left">
                <span className="text-xs font-medium uppercase tracking-wider text-[#0F8A5F] block">Live Profile Preview</span>
                <div className="bg-gradient-to-b from-emerald-500/10 to-white rounded-2xl border border-emerald-500/10 p-5 shadow-soft space-y-3 relative overflow-hidden">
                  <div className="flex items-center space-x-3.5">
                    {/* Preview Photo */}
                    <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-white flex items-center justify-center bg-white shadow-soft-sm shrink-0">
                      {profilePhotoUrl ? (
                        <img src={profilePhotoUrl} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className={`w-full h-full ${avatarColor} flex items-center justify-center text-2xl`}>
                          <span>{avatarEmoji}</span>
                        </div>
                      )}
                    </div>
                    {/* Names */}
                    <div>
                      <h4 className="text-sm font-bold text-neutral-900 flex items-center space-x-1">
                        <span>{userDisplayName || "Nearby Member"}</span>
                        <CheckCircle className="w-3.5 h-3.5 text-[#0F8A5F] fill-emerald-50" />
                      </h4>
                      <p className="text-xs text-neutral-400 ">@{userUsername || "nearby_member"}</p>
                      <p className="text-xs text-[#0F8A5F] font-medium mt-0.5">📍 Osogbo, Nigeria</p>
                    </div>
                  </div>

                  {/* Bio */}
                  <div className="text-xs text-neutral-600 leading-normal italic bg-white/60 p-2.5 rounded-xl border border-neutral-50/50">
 "{userBio || "No biography added yet."}"
                  </div>

                  {/* Website link */}
                  {userWebsite && (
                    <div className="text-xs font-medium text-[#0F8A5F] flex items-center space-x-1">
                      <ExternalLink className="w-2.5 h-2.5" />
                      <span>{userWebsite}</span>
                    </div>
                  )}

                  {/* Interests Preview */}
                  {userInterests.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {userInterests.map((interest) => (
                        <span key={interest} className="text-xs font-medium bg-emerald-50 text-[#0F8A5F] px-2 py-0.5 rounded-full border border-emerald-100">
                          {interest}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BEAUTIFUL INPUT CARDS */}
              <div className="space-y-4 text-left">
                
                {/* Profile Photo Uploader Card */}
                {profileFileRef && handleGalleryUploadForProfilePic && (
                  <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 flex items-center justify-between shadow-soft-sm">
                    <div className="space-y-1">
                      <h4 className="text-xs font-medium text-neutral-800">Profile Photo</h4>
                      <p className="text-xs text-neutral-400 font-medium">Upload a verified face capture.</p>
                    </div>
                    <input 
                      type="file" 
                      ref={profileFileRef as any} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleGalleryUploadForProfilePic} 
                    />
                    <button 
                      onClick={() => profileFileRef.current?.click()}
                      className="p-2.5 bg-white hover:bg-neutral-100 text-neutral-700 rounded-full border border-neutral-200 transition-all flex items-center justify-center cursor-pointer shadow-soft-sm"
                      title="Upload Avatar Image"
                    >
                      <Camera className="w-4 h-4 text-[#0F8A5F]" />
                    </button>
                  </div>
                )}

                {/* Name Card */}
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 space-y-1.5 shadow-soft-sm">
                  <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 ">Full Name</label>
                  <input 
                    type="text"
                    value={userDisplayName}
                    onChange={(e) => setUserDisplayName(e.target.value)}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 focus:ring-1 focus:ring-[#0F8A5F] focus:outline-none focus:border-[#0F8A5F] font-medium shadow-soft-sm"
                    placeholder="e.g. Samuel Adebayo"
                  />
                </div>

                {/* Username Handle Card */}
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 space-y-1.5 shadow-soft-sm">
                  <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 ">Username Handle</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-[#0F8A5F] text-xs font-medium">@</span>
                    <input 
                      type="text"
                      value={userUsername}
                      onChange={(e) => setUserUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                      className="w-full bg-white border border-neutral-200 rounded-xl pl-7 pr-3 py-2.5 text-xs text-neutral-800 focus:ring-1 focus:ring-[#0F8A5F] focus:outline-none focus:border-[#0F8A5F] font-medium shadow-soft-sm"
                      placeholder="e.g. samuel"
                    />
                  </div>
                </div>

                {/* Grid Website Card */}
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 space-y-1.5 shadow-soft-sm">
                  <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 ">Grid Website / link</label>
                  <input 
                    type="text"
                    value={userWebsite}
                    onChange={(e) => setUserWebsite(e.target.value.toLowerCase())}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 focus:ring-1 focus:ring-[#0F8A5F] focus:outline-none focus:border-[#0F8A5F] shadow-soft-sm"
                    placeholder="e.g. samuel.ng"
                  />
                </div>

                {/* Biography Card */}
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 space-y-1.5 shadow-soft-sm">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 ">Short Biography</label>
                    <span className="text-xs text-neutral-400 font-medium">{userBio.length}/300</span>
                  </div>
                  <textarea 
                    rows={3}
                    maxLength={300}
                    value={userBio}
                    onChange={(e) => setUserBio(e.target.value)}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 focus:ring-1 focus:ring-[#0F8A5F] focus:outline-none focus:border-[#0F8A5F] leading-relaxed shadow-soft-sm"
                    placeholder="Tell neighbors your story face-to-face o..."
                  />
                </div>

                {/* Age & Gender Selection Card */}
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 grid grid-cols-2 gap-3 shadow-soft-sm">
                  <div className="space-y-1">
                    <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 ">Age Range</label>
                    <select
                      value={userAgeRange}
                      onChange={(e) => setUserAgeRange(e.target.value)}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-2 py-2 text-xs text-neutral-800 focus:ring-1 focus:ring-[#0F8A5F] focus:outline-none font-sans font-medium"
                    >
                      <option value="18-24">18-24 years</option>
                      <option value="25-34">25-34 years</option>
                      <option value="35-44">35-44 years</option>
                      <option value="45+">45+ years</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 ">Gender</label>
                    <select
                      value={userGender}
                      onChange={(e) => setUserGender(e.target.value)}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-2 py-2 text-xs text-neutral-800 focus:ring-1 focus:ring-[#0F8A5F] focus:outline-none font-sans font-medium"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                </div>

                {/* Interests Card */}
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 space-y-3 shadow-soft-sm">
                  <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block">Proximity Interests (Tap to Toggle)</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
 '📚 Study Partner',
 '🏃 Stroll Buddy',
 '💼 Business Networking',
 '🏋️ Gym Partner',
 '🎮 Gaming Buddy',
 '🙏 Christian Discussion',
 '🙏 Muslim Discussion',
 '🎨 Creative Collaboration',
 '🍲 Food Hangout',
 '🌍 New In Town'
                    ].map(interest => {
                      const isSel = userInterests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => {
                            triggerBeep(450, 0.04);
                            if (isSel) {
                              setUserInterests(userInterests.filter(i => i !== interest));
                            } else {
                              setUserInterests([...userInterests, interest]);
                            }
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border outline-none cursor-pointer ${
                            isSel 
                              ? 'bg-[#0F8A5F] border-[#0F8A5F] text-white shadow-soft-sm' 
                              : 'bg-white border-neutral-200 text-neutral-600 hover:text-neutral-900 shadow-soft-xs'
                          }`}
                        >
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* SAVE BUTTON */}
              <button
                onClick={async () => {
                  if (currentUser) {
                    try {
                      const userDocRef = doc(db, 'users', currentUser.uid);
                      await setDoc(userDocRef, {
                        name: userDisplayName,
                        username: userUsername,
                        website: userWebsite,
                        bio: userBio,
                        customProfilePhoto: customProfilePhoto,
                        ageRange: userAgeRange,
                        gender: userGender,
                        interests: userInterests,
                        updatedAt: new Date().toISOString()
                      }, { merge: true });
                      setAudioFeedback("✓ Proximity identity updated securely!");
                    } catch (e) {
                      console.error("Profile save error:", e);
                      setAudioFeedback("⚠ Error saving proximity identity.");
                    }
                    setTimeout(() => setAudioFeedback(""), 4000);
                  }
                  setShowEditProfileModal(false);
                  triggerBeep(520, 0.1);
                }}
                className="w-full py-4 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white font-bold text-sm rounded-3xl tracking-wider uppercase shadow-md active:scale-95 transition cursor-pointer"
              >
                ✓ Save Proximity Identity
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
