/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

type Props = {
  appTheme: any;
  showNewPostModal: any;
  setShowNewPostModal: any;
  newPostType: any;
  setNewPostType: any;
  newPostContent: any;
  setNewPostContent: any;
  newPostMedia: any;
  setNewPostMedia: any;
  handleCreatePost: any;
};

export default function NewPostModal(props: Props) {
  const { showNewPostModal, setShowNewPostModal, newPostType, setNewPostType, newPostContent, setNewPostContent, newPostMedia, setNewPostMedia, handleCreatePost, appTheme } = props;

  return (
    <>
      <AnimatePresence>
        {showNewPostModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md rounded-3xl p-6 space-y-5 border text-xs leading-normal relative ${
                appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-150 text-neutral-900'
              }`}
            >
              <div className="flex justify-between items-center border-b border-neutral-200/50 dark:border-neutral-800/40 pb-3">
                <span className="text-xs font-medium uppercase tracking-widest text-[#0F8A5F]">Share a local post vibe</span>
                <button onClick={() => setShowNewPostModal(false)} className="text-neutral-400 hover:text-white text-base">×</button>
              </div>

              {/* Text Area */}
              <div className="space-y-1">
                <label className="text-xs text-neutral-500 font-medium block uppercase">Details Content</label>
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="What's going on around this neighborhood block? Meetups, garage sales, or lost pets..."
                  className="w-full h-24 bg-neutral-950 border border-neutral-850 rounded-2xl p-3 focus:outline-none focus:border-[#0F8A5F] text-xs font-sans text-white resize-none"
                />
              </div>

              {/* Type Select */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-neutral-500 font-medium block uppercase mb-1">Post Type</label>
                  <select
                    value={newPostType}
                    onChange={(e) => setNewPostType(e.target.value as any)}
                    className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none"
                  >
                    <option value="general">💬 General Post</option>
                    <option value="activity">🏃 Activity Link</option>
                    <option value="event">📅 Event Invitation</option>
                    <option value="community_update">⚠️ Local Alert</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-neutral-500 font-medium block uppercase mb-1">Photo Attachment Link</label>
                  <input
                    type="text"
                    value={newPostMedia}
                    onChange={(e) => setNewPostMedia(e.target.value)}
                    placeholder="Optional image URL..."
                    className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Publish button */}
              <div className="flex space-x-2 pt-2">
                <button
                  onClick={() => setShowNewPostModal(false)}
                  className="flex-1 py-2 text-center text-xs bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreatePost}
                  className="flex-1 py-2 text-center text-xs bg-[#0F8A5F] hover:bg-[#0C7A53] text-white font-medium rounded-xl shadow shadow-[#0F8A5F]/20"
                >
                  Publish Vibe
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
