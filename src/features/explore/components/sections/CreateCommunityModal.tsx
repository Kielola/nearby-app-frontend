/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

type Props = {
  appTheme: any;
  showCreateCommunityModal: any;
  setShowCreateCommunityModal: any;
  newCommName: any;
  setNewCommName: any;
  newCommCategory: any;
  setNewCommCategory: any;
  newCommDescription: any;
  setNewCommDescription: any;
  newCommImage: any;
  setNewCommImage: any;
  handleCreateCommunity: any;
};

export default function CreateCommunityModal(props: Props) {
  const { showCreateCommunityModal, setShowCreateCommunityModal, newCommName, setNewCommName, newCommCategory, setNewCommCategory, newCommDescription, setNewCommDescription, newCommImage, setNewCommImage, handleCreateCommunity, appTheme } = props;

  return (
    <>
      <AnimatePresence>
        {showCreateCommunityModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-sm rounded-3xl p-6 space-y-4 border text-xs leading-normal relative ${
                appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-150 text-neutral-900'
              }`}
            >
              <div className="flex justify-between items-center border-b border-neutral-200/50 dark:border-neutral-800/40 pb-3">
                <span className="text-xs font-medium uppercase tracking-widest text-[#0F8A5F]">Establish a neighborhood board</span>
                <button onClick={() => setShowCreateCommunityModal(false)} className="text-neutral-400 hover:text-white text-base">×</button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs uppercase text-neutral-500 font-medium block mb-1">Board Name</label>
                  <input
                    type="text"
                    value={newCommName}
                    onChange={(e) => setNewCommName(e.target.value)}
                    placeholder="e.g. Surulere Chess Club, Ikeja Photographers..."
                    className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#0F8A5F] text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase text-neutral-500 font-medium block mb-1">Category Theme</label>
                  <select
                    value={newCommCategory}
                    onChange={(e) => setNewCommCategory(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-2.5 py-1.5 focus:outline-none text-white text-xs"
                  >
                    <option value="Study">📚 Study Group</option>
                    <option value="Sports">🏃 Sports / Fitness</option>
                    <option value="Business">💼 Professional Networking</option>
                    <option value="Music">🎸 Music / Art</option>
                    <option value="Faith">🙏 Faith discussion</option>
                    <option value="Food">🍲 Food / Drinks</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase text-neutral-500 font-medium block mb-1">Brief Description</label>
                  <textarea
                    value={newCommDescription}
                    onChange={(e) => setNewCommDescription(e.target.value)}
                    placeholder="What is this community board for?"
                    className="w-full h-16 bg-neutral-950 border border-neutral-850 rounded-xl p-2.5 focus:outline-none focus:border-[#0F8A5F] text-white text-xs resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase text-neutral-500 font-medium block mb-1">Cover Image Link URL (optional)</label>
                  <input
                    type="text"
                    value={newCommImage}
                    onChange={(e) => setNewCommImage(e.target.value)}
                    placeholder="Paste optional photo link..."
                    className="w-full bg-neutral-950 border border-neutral-850 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#0F8A5F] text-white text-xs"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex pt-1 space-x-2">
                <button
                  onClick={() => setShowCreateCommunityModal(false)}
                  className="flex-1 py-1.5 text-center text-xs bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateCommunity}
                  className="flex-1 py-1.5 text-center text-xs bg-[#0F8A5F] hover:bg-[#0C7A53] text-white font-medium rounded-xl shadow shadow-[#0F8A5F]/20"
                >
                  Establish Board
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
