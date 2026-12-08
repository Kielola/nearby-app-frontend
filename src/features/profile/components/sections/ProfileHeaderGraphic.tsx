/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion } from 'motion/react';
import { Camera } from 'lucide-react';

type Props = {
  setFullscreenPhotoUrl: any;
  isOwnProfile: any;
  neighbor: any;
  triggerBeep: any;
  setAudioFeedback: any;
  profileFileRef: any;
  profileName: any;
  profilePhotoUrl: any;
  avatarEmoji: any;
  avatarColor: any;
};

export default function ProfileHeaderGraphic(props: Props) {
  const { setFullscreenPhotoUrl, profileName, profilePhotoUrl, avatarEmoji, avatarColor, isOwnProfile, neighbor, triggerBeep, setAudioFeedback, profileFileRef } = props;

  return (
    <>
        <div className="relative">
          {/* PROFILE HEADER WITH SOFT GRADIENT & subtle animation */}
          <div className="h-[280px] w-full bg-gradient-to-b from-[#0F8A5F] to-emerald-50 relative overflow-hidden flex items-center justify-center">
            {/* Very subtle animated floating lights */}
            <motion.div 
              animate={{ 
                y: [0, -18, 0], 
                x: [0, 15, 0], 
                opacity: [0.15, 0.35, 0.15] 
              }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
              className="absolute top-10 left-12 w-48 h-48 rounded-full bg-white blur-3xl pointer-events-none"
            />
            <motion.div 
              animate={{ 
                y: [0, 20, 0], 
                x: [0, -12, 0], 
                opacity: [0.1, 0.25, 0.1] 
              }}
              transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
              className="absolute bottom-4 right-10 w-40 h-40 rounded-full bg-emerald-300 blur-3xl pointer-events-none"
            />
            
            {/* Apple-styled floating greeting accent */}
            <div className="absolute inset-0 flex flex-col justify-center items-center p-6 text-center space-y-1 select-none">
              <span className="text-xs uppercase font-medium text-white/70 tracking-widest ">Nearby Safe Proximity</span>
              <h2 className="text-3xl font-bold text-white drop-shadow-sm tracking-tight">
                {isOwnProfile ? "My Identity" : `${profileName}`}
              </h2>
            </div>
          </div>

          {/* PROFILE PHOTO CONTAINER FLOATING OVER THE BORDER */}
          <div className="absolute bottom-[-70px] left-1/2 transform -translate-x-1/2 flex flex-col items-center">
            <div className="relative">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                onClick={() => {
                  if (profilePhotoUrl) {
                    setFullscreenPhotoUrl(profilePhotoUrl);
                    triggerBeep(520, 0.08);
                  } else {
                    if (isOwnProfile && profileFileRef) {
                      profileFileRef.current?.click();
                    } else {
                      setAudioFeedback("Tap the Camera button to set an identity photo.");
                      setTimeout(() => setAudioFeedback(""), 2000);
                    }
                  }
                }}
                className="relative w-[140px] h-[140px] rounded-full overflow-hidden border-[5px] border-white flex items-center justify-center bg-white shadow-[0_12px_24px_rgba(0,0,0,0.12)] cursor-pointer"
              >
                {profilePhotoUrl ? (
                  <img 
                    src={profilePhotoUrl} 
                    alt={profileName} 
                    className="w-full h-full object-cover rounded-full" 
                  />
                ) : (
                  <div className={`w-full h-full ${avatarColor} flex items-center justify-center text-5xl rounded-full`}>
                    <span>{avatarEmoji}</span>
                  </div>
                )}
                {/* Online pulse bubble if other user */}
                {!isOwnProfile && neighbor?.onlineStatus === 'active' && (
                  <span className="absolute bottom-1 right-2 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full animate-pulse shadow-md" />
                )}
              </motion.div>

              {/* Direct Profile Photo Upload Button Overlay if Own Profile */}
              {isOwnProfile && profileFileRef && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    profileFileRef.current?.click();
                    triggerBeep(520, 0.05);
                  }}
                  className="absolute bottom-1 right-1 p-2.5 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white rounded-full border-2 border-white shadow-lg cursor-pointer transition active:scale-90 flex items-center justify-center"
                  title="Update Profile Picture"
                >
                  <Camera className="w-4 h-4 text-white" />
                </button>
              )}
            </div>
          </div>
        </div>
    </>
  );
}
