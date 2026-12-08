/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';

type Props = {
  appTheme: any;
  generatingIcebreakerForNeighbor: any;
  setGeneratingIcebreakerForNeighbor: any;
  icebreakers: any;
  showToast: any;
  handleSendIcebreakerMessage: any;
};

export default function IcebreakersPanel(props: Props) {
  const { generatingIcebreakerForNeighbor, setGeneratingIcebreakerForNeighbor, icebreakers, showToast, handleSendIcebreakerMessage, appTheme } = props;

  return (
    <>
      <AnimatePresence>
        {generatingIcebreakerForNeighbor && icebreakers.length > 0 && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-sm rounded-3xl p-6 space-y-4 border text-xs leading-normal relative ${
                appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-150 text-neutral-900'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium uppercase tracking-widest text-[#0F8A5F] flex items-center">
                  <Sparkles className="w-4 h-4 text-[#0F8A5F]/70 mr-1 animate-pulse" />
                  AI Icebreaker Crafted
                </span>
                <button onClick={() => setGeneratingIcebreakerForNeighbor(null)} className="text-neutral-400 hover:text-white text-base">×</button>
              </div>

              <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850 relative">
                <p className="text-neutral-300 font-sans italic text-xs leading-relaxed">
 "{icebreakers[0]}"
                </p>
              </div>

              <div className="flex pt-1 space-x-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(icebreakers[0]);
                    showToast("Icebreaker copied to clipboard!");
                  }}
                  className="flex-1 py-2 text-center text-xs bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white rounded-xl"
                >
                  Copy Text
                </button>
                <button
                  onClick={() => handleSendIcebreakerMessage(icebreakers[0])}
                  className="flex-1 py-2 text-center text-xs bg-[#0F8A5F] hover:bg-[#0C7A53] text-white font-medium rounded-xl shadow shadow-[#0F8A5F]/20"
                >
                  Start Chat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
