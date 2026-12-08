/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { db, doc, setDoc, deleteDoc } from '../../../../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

type Props = {
  setViewingHighlight: any;
  isOwnProfile: any;
  currentUser: any;
  triggerBeep: any;
  setAudioFeedback: any;
  viewingHighlight: any;
  isHighlightVideo: any;
  profileName: any;
  profilePhotoUrl: any;
  avatarEmoji: any;
  avatarColor: any;
};

export default function PostDetailModal(props: Props) {
  const { viewingHighlight, setViewingHighlight, isHighlightVideo, profileName, profilePhotoUrl, avatarEmoji, avatarColor, isOwnProfile, currentUser, triggerBeep, setAudioFeedback } = props;

  return (
    <>
      <AnimatePresence>
        {viewingHighlight && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex flex-col justify-between p-4"
          >
            {/* Top Bar with Profile Info and Progress Indicators */}
            <div className="space-y-4">
              {/* Instagram-style segmented progress bar */}
              <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 5, ease: "linear" }}
                  onAnimationComplete={() => {
                    setViewingHighlight(null);
                  }}
                  className="h-full bg-white rounded-full"
                />
              </div>

              {/* Header Info */}
              <div className="flex justify-between items-center text-white">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-white/20">
                    {profilePhotoUrl ? (
                      <img src={profilePhotoUrl} alt="author" className="w-full h-full object-cover" />
                    ) : (
                      <div className={`w-full h-full ${avatarColor} flex items-center justify-center text-xs`}>
                        <span>{avatarEmoji}</span>
                      </div>
                    )}
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-medium">{profileName}</h4>
                    <span className="text-xs text-white/60 ">Highlight • {viewingHighlight.name}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {isOwnProfile && currentUser && (
                    <button
                      onClick={async () => {
                        if (!confirm("Delete this highlight?")) return;
                        try {
                          const hlRef = doc(db, 'users', currentUser.uid, 'highlights', viewingHighlight.id);
                          await deleteDoc(hlRef);
                          setAudioFeedback("Highlight deleted.");
                        } catch (err) {
                          console.error("Delete highlight error:", err);
                        }
                        setViewingHighlight(null);
                        triggerBeep(320, 0.1);
                      }}
                      className="px-2.5 py-1 bg-red-600/80 hover:bg-red-600 text-white rounded-full text-xs font-medium transition flex items-center space-x-1 cursor-pointer"
                      title="Delete Highlight"
                    >
                      <span>Delete</span>
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      setViewingHighlight(null);
                      triggerBeep(400, 0.05);
                    }}
                    className="p-1.5 bg-white/10 hover:bg-white/25 rounded-full transition text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Content Body (Centered Image or Auto-Playing Video) */}
            <div className="flex-1 flex items-center justify-center my-4 overflow-hidden rounded-2xl relative bg-black">
              {isHighlightVideo(viewingHighlight) ? (
                <video 
                  src={viewingHighlight.mediaUrl} 
                  className="max-w-full max-h-full object-contain" 
                  autoPlay 
                  playsInline 
                  controls={false}
                  loop={false}
                  onEnded={() => setViewingHighlight(null)}
                />
              ) : (
                <img 
                  src={viewingHighlight.mediaUrl} 
                  alt={viewingHighlight.name} 
                  className="max-w-full max-h-full object-contain" 
                />
              )}
            </div>

            {/* Bottom Bar Caption / Title */}
            <div className="py-2 text-center text-white space-y-1 select-none">
              <span className="text-xs font-medium tracking-widest uppercase text-[#0F8A5F] ">
                {viewingHighlight.name}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
