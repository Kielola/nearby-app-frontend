/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Pin, Reply, Share2, ShieldAlert, Trash2 } from 'lucide-react';

type Props = {
  setPinnedMessages: any;
  setAudioFeedback: any;
  triggerBeep: any;
  setShowForwardModal: any;
  handleDeleteForEveryone: any;
  handleDeleteForMe: any;
  handleReaction: any;
  setReplyingToMessage: any;
  selectedNeighbor: any;
  selectedMessageForMenu: any;
  setSelectedMessageForMenu: any;
};

export default function AttachmentSheet(props: Props) {
  const { selectedMessageForMenu, setSelectedMessageForMenu, selectedNeighbor, setReplyingToMessage, handleReaction, handleDeleteForMe, handleDeleteForEveryone, setShowForwardModal, triggerBeep, setAudioFeedback, setPinnedMessages } = props;

  return (
    <>
      <AnimatePresence>
        {selectedMessageForMenu && (
          <>
            <div className="fixed inset-0 bg-black/60 z-45 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedMessageForMenu(null)} />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1A1C1F] border-t border-neutral-200 dark:border-neutral-800 rounded-t-[32px] p-6 z-50 text-neutral-800 dark:text-neutral-100 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] select-none"
            >
              <div className="w-12 h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full mx-auto mb-5" />
              
              {/* Reactions popup */}
              <div className="flex space-x-2 bg-neutral-50 dark:bg-neutral-900 p-2.5 rounded-2xl justify-around select-none mb-4 shadow-inner max-w-sm mx-auto">
                {['❤️', '😂', '👍', '🔥', '😮', '😢'].map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => {
                      handleReaction(selectedMessageForMenu, emoji);
                      setSelectedMessageForMenu(null);
                    }}
                    className="hover:scale-130 active:scale-95 transition-transform text-2xl p-1 cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 max-w-sm mx-auto font-sans">
                <button
                  onClick={() => {
                    setReplyingToMessage(selectedMessageForMenu);
                    setSelectedMessageForMenu(null);
                    triggerBeep(330, 0.04);
                  }}
                  className="w-full text-left p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl flex items-center space-x-3 transition font-medium cursor-pointer"
                >
                  <Reply className="w-5 h-5 text-emerald-500" />
                  <span>Reply Message</span>
                </button>

                <button
                  onClick={() => {
                    setShowForwardModal(selectedMessageForMenu);
                    setSelectedMessageForMenu(null);
                    triggerBeep(380, 0.05);
                  }}
                  className="w-full text-left p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl flex items-center space-x-3 transition font-medium cursor-pointer"
                >
                  <Share2 className="w-5 h-5 text-emerald-500" />
                  <span>Forward Message</span>
                </button>

                <button
                  onClick={() => {
                    if (selectedMessageForMenu.text) {
                      navigator.clipboard.writeText(selectedMessageForMenu.text);
                      setAudioFeedback("✓ Message text copied to clipboard");
                    } else {
                      setAudioFeedback("Nothing to copy!");
                    }
                    setSelectedMessageForMenu(null);
                    triggerBeep(380, 0.05);
                  }}
                  className="w-full text-left p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl flex items-center space-x-3 transition font-medium cursor-pointer"
                >
                  <FileText className="w-5 h-5 text-neutral-400" />
                  <span>Copy Text Content</span>
                </button>

                <button
                  onClick={() => {
                    setPinnedMessages((prev: any) => ({
                      ...prev,
                      [selectedNeighbor.id]: selectedMessageForMenu
                    }));
                    setAudioFeedback("Message pinned to chat room");
                    setSelectedMessageForMenu(null);
                    triggerBeep(520, 0.08);
                  }}
                  className="w-full text-left p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl flex items-center space-x-3 transition font-medium cursor-pointer"
                >
                  <Pin className="w-5 h-5 text-[#0F8A5F]" />
                  <span>Pin to Conversation</span>
                </button>

                <button
                  onClick={() => {
                    handleDeleteForMe(selectedMessageForMenu);
                    setSelectedMessageForMenu(null);
                  }}
                  className="w-full text-left p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl flex items-center space-x-3 transition font-medium text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-5 h-5" />
                  <span>Delete For Me</span>
                </button>

                {selectedMessageForMenu.senderId === 'user' && (
                  <button
                    onClick={() => {
                      handleDeleteForEveryone(selectedMessageForMenu);
                      setSelectedMessageForMenu(null);
                    }}
                    className="w-full text-left p-3 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl flex items-center space-x-3 transition font-bold text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" />
                    <span>Delete For Everyone</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setAudioFeedback("Thank you. We've received your report.");
                    setSelectedMessageForMenu(null);
                    triggerBeep(300, 0.15);
                  }}
                  className="w-full text-left p-3 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl flex items-center space-x-3 transition font-medium text-amber-500 cursor-pointer"
                >
                  <ShieldAlert className="w-5 h-5" />
                  <span>Report Message</span>
                </button>
              </div>

              <button
                onClick={() => setSelectedMessageForMenu(null)}
                className="w-full mt-4 py-3.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-sm font-semibold rounded-2xl transition text-center cursor-pointer"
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
