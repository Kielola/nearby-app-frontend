/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Crown, FileText, ImageIcon, MapPin, Music, User } from 'lucide-react';

type Props = {
  setAudioFeedback: any;
  triggerBeep: any;
  chatFileRef: any;
  startCamera: any;
  showAttachmentSheet: any;
  setShowAttachmentSheet: any;
};

export default function EmojiPickerSheet(props: Props) {
  const { showAttachmentSheet, setShowAttachmentSheet, startCamera, chatFileRef, triggerBeep, setAudioFeedback } = props;

  return (
    <>
      <AnimatePresence>
        {showAttachmentSheet && (
          <>
            <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm animate-fade-in" onClick={() => setShowAttachmentSheet(false)} />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1A1C1F] border-t border-neutral-200 dark:border-neutral-800 rounded-t-[32px] p-6 z-50 text-neutral-800 dark:text-neutral-100 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] select-none"
            >
              <div className="w-12 h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full mx-auto mb-6" />
              <h3 className="text-center font-bold text-base mb-6">Select Attachment</h3>
              
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 text-center max-w-md mx-auto">
                <button
                  onClick={() => {
                    setShowAttachmentSheet(false);
                    startCamera();
                    triggerBeep(450, 0.05);
                  }}
                  className="flex flex-col items-center space-y-1.5 active:scale-95 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0F8A5F] text-white flex items-center justify-center shadow-md">
                    <Camera className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Camera</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachmentSheet(false);
                    chatFileRef.current?.click();
                    triggerBeep(450, 0.05);
                  }}
                  className="flex flex-col items-center space-y-1.5 active:scale-95 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0F8A5F] text-white flex items-center justify-center shadow-md">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Gallery</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachmentSheet(false);
                    chatFileRef.current?.click();
                    triggerBeep(450, 0.05);
                  }}
                  className="flex flex-col items-center space-y-1.5 active:scale-95 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0F8A5F] text-white flex items-center justify-center shadow-md">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Document</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachmentSheet(false);
                    setAudioFeedback("Attaching location Presets...");
                    triggerBeep(450, 0.05);
                  }}
                  className="flex flex-col items-center space-y-1.5 active:scale-95 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0F8A5F] text-white flex items-center justify-center shadow-md">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Location</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachmentSheet(false);
                    setAudioFeedback("Contact attached.");
                    triggerBeep(450, 0.05);
                  }}
                  className="flex flex-col items-center space-y-1.5 active:scale-95 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0F8A5F] text-white flex items-center justify-center shadow-md">
                    <User className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Contact</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachmentSheet(false);
                    setAudioFeedback("Attaching audio note tracks...");
                    triggerBeep(450, 0.05);
                  }}
                  className="flex flex-col items-center space-y-1.5 active:scale-95 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0F8A5F] text-white flex items-center justify-center shadow-md">
                    <Music className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Audio</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachmentSheet(false);
                    setAudioFeedback("Synthesizing Meetup Invite card...");
                    triggerBeep(450, 0.05);
                  }}
                  className="flex flex-col items-center space-y-1.5 active:scale-95 transition cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0F8A5F] text-white flex items-center justify-center shadow-md">
                    <Crown className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Invite</span>
                </button>
              </div>

              <button
                onClick={() => setShowAttachmentSheet(false)}
                className="w-full mt-6 py-3.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-sm font-semibold rounded-2xl transition text-center cursor-pointer"
              >
                Cancel
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
