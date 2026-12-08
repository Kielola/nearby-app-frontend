/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, MoreVertical, Phone, Search, Video as VideoIcon } from 'lucide-react';

type Props = {
  triggerBeep: any;
  setAudioFeedback: any;
  handleExportChat: any;
  handleToggleBlockNeighbor: any;
  blockedNeighborIds: any;
  handleToggleMuteNeighbor: any;
  mutedNeighborIds: any;
  startCall: any;
  setViewingNeighborProfile: any;
  setCustomChatBg: any;
  customChatBg: any;
  setChatMessages: any;
  chatMessages: any;
  setSelectedNeighbor: any;
  selectedNeighbor: any;
  showActiveChatSearch: any;
  setShowActiveChatSearch: any;
  setActiveChatSearchQuery: any;
  showActiveChatDropdown: any;
  setShowActiveChatDropdown: any;
  distanceStr: any;
};

export default function ChatHeader(props: Props) {
  const { showActiveChatSearch, setShowActiveChatSearch, setActiveChatSearchQuery, showActiveChatDropdown, setShowActiveChatDropdown, distanceStr, selectedNeighbor, setSelectedNeighbor, chatMessages, setChatMessages, customChatBg, setCustomChatBg, setViewingNeighborProfile, startCall, mutedNeighborIds, handleToggleMuteNeighbor, blockedNeighborIds, handleToggleBlockNeighbor, handleExportChat, triggerBeep, setAudioFeedback } = props;

  return (
    <>
      <div className="h-[72px] px-3 bg-white/95 dark:bg-[#1A1C1F]/95 border-b border-neutral-200/40 dark:border-neutral-800/40 flex justify-between items-center backdrop-blur-lg z-30 relative shrink-0 shadow-sm">
        <div className="flex items-center space-x-2 min-w-0">
          <button
            onClick={() => {
              setSelectedNeighbor(null);
              triggerBeep(465, 0.08);
            }}
            className="p-1.5 rounded-full text-[#0F8A5F] dark:text-emerald-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center transition-all active:scale-95 duration-100"
          >
            <ArrowLeft className="w-[22px] h-[22px]" />
          </button>
          
          <div 
            onClick={() => {
              if (!selectedNeighbor.isGroup) {
                setViewingNeighborProfile(selectedNeighbor);
                triggerBeep(520, 0.08);
              }
            }}
            className={`flex items-center space-x-2.5 min-w-0 ${!selectedNeighbor.isGroup ? 'cursor-pointer hover:opacity-85 active:scale-98 transition' : ''}`}
          >
            <div className={`w-11 h-11 rounded-full ${selectedNeighbor.avatarColor} flex items-center justify-center text-xl flex-shrink-0 relative overflow-hidden shadow-sm border border-neutral-200/10`}>
              {selectedNeighbor.customProfilePhoto ? (
                <img 
                  src={selectedNeighbor.customProfilePhoto} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                  alt="" 
                />
              ) : (
                <span>{selectedNeighbor.avatarEmoji}</span>
              )}
              {(() => {
                const status = selectedNeighbor.id === 'nb-myai' ? 'active' :
                               selectedNeighbor.id === 'nb-1' ? 'active' :
                               selectedNeighbor.id === 'nb-2' ? 'away' :
                               selectedNeighbor.id === 'nb-3' ? 'offline' :
                               selectedNeighbor.id === 'nb-4' ? 'away' :
                               (selectedNeighbor.onlineStatus || 'offline');
                if (status === 'active') {
                  return <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-[#1A1C1F] animate-pulse" />;
                } else if (status === 'away') {
                  return <span className="absolute bottom-0 right-0 w-3 h-3 bg-amber-500 rounded-full border-2 border-white dark:border-[#1A1C1F]" />;
                } else {
                  return <span className="absolute bottom-0 right-0 w-3 h-3 bg-neutral-400 rounded-full border-2 border-white dark:border-[#1A1C1F]" />;
                }
              })()}
            </div>
            <div className="min-w-0 flex flex-col justify-center">
              <div className="flex items-center space-x-1">
                <h4 className="font-bold text-base leading-tight truncate text-neutral-900 dark:text-neutral-50">{selectedNeighbor.name}</h4>
                {selectedNeighbor.isGroup && (
                  <span className="text-xs bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 font-medium rounded px-1.5 py-0.2">GROUP</span>
                )}
              </div>
              
              <div className="flex items-center space-x-1.5 text-xs text-neutral-500 dark:text-neutral-400 leading-none mt-0.5 whitespace-nowrap">
                <span className="text-emerald-500 dark:text-emerald-400 font-semibold">
                  {selectedNeighbor.onlineStatus === 'active' ? 'online' : 'offline'}
                </span>
                <span>•</span>
                {/* The star read "⭐ 5.0" for anyone with no trust score at all,
                    because the fallback was a literal 5.0. A perfect rating,
                    invented, for every stranger. And in a header this narrow it
                    wrapped onto a second line and squeezed the name to an
                    ellipsis. The score lives on the profile. */}
                <span className="truncate">{distanceStr}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Triggers in unified theme and exact same color */}
        <div className="flex items-center space-x-0.5 shrink-0">
          <button
            onClick={() => {
              setShowActiveChatSearch(!showActiveChatSearch);
              if (showActiveChatSearch) setActiveChatSearchQuery('');
              triggerBeep(450, 0.05);
            }}
            className={`p-2 rounded-full transition-all duration-100 active:scale-95 ${showActiveChatSearch ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' : 'text-[#0F8A5F] dark:text-emerald-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}
            title="Search Messages"
          >
            <Search className="w-[21px] h-[21px]" />
          </button>
          
          <button
            onClick={() => startCall(selectedNeighbor.id, 'audio')}
            className="p-2 text-[#0F8A5F] dark:text-emerald-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-all duration-100 active:scale-95"
            title="Voice Call"
          >
            <Phone className="w-[21px] h-[21px]" />
          </button>
          
          <button
            onClick={() => startCall(selectedNeighbor.id, 'video')}
            className="p-2 text-[#0F8A5F] dark:text-emerald-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-all duration-100 active:scale-95"
            title="Video Call"
          >
            <VideoIcon className="w-[21px] h-[21px]" />
          </button>

          <button
            onClick={() => {
              setShowActiveChatDropdown(!showActiveChatDropdown);
              triggerBeep(320, 0.05);
            }}
            className={`p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-100 active:scale-95 ${showActiveChatDropdown ? 'text-emerald-600' : 'text-[#0F8A5F] dark:text-emerald-400'}`}
            title="More options"
          >
            <MoreVertical className="w-[21px] h-[21px]" />
          </button>

          {/* Kebab Dropdown Menu */}
          <AnimatePresence>
            {showActiveChatDropdown && (
              <>
                <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setShowActiveChatDropdown(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-13 w-52 rounded-2xl shadow-xl border p-1.5 z-50 overflow-hidden bg-white dark:bg-[#1A1C1F] border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-100"
                >
                  <button
                    onClick={() => {
                      if (!selectedNeighbor.isGroup) {
                        setViewingNeighborProfile(selectedNeighbor);
                      } else {
                        setAudioFeedback(`Group: ${selectedNeighbor.name}`);
                      }
                      setShowActiveChatDropdown(false);
                      triggerBeep(380, 0.05);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition"
                  >
                    View Profile
                  </button>

                  <button
                    onClick={() => {
                      setShowActiveChatSearch(true);
                      setShowActiveChatDropdown(false);
                      triggerBeep(380, 0.05);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition"
                  >
                    Search Conversation
                  </button>

                  <button
                    onClick={() => {
                      handleToggleMuteNeighbor(selectedNeighbor.id);
                      setShowActiveChatDropdown(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition"
                  >
                    {mutedNeighborIds.includes(selectedNeighbor.id) ? 'Unmute Notifications' : 'Mute Notifications'}
                  </button>

                  <button
                    onClick={() => {
                      const themes = ['slate', 'cosmic', 'sunset', 'mint', 'royal', 'matrix'];
                      const idx = themes.indexOf(customChatBg);
                      const nextTheme = themes[(idx + 1) % themes.length];
                      setCustomChatBg(nextTheme as any);
                      setShowActiveChatDropdown(false);
                      setAudioFeedback(`Wallpaper: ${nextTheme.charAt(0).toUpperCase() + nextTheme.slice(1)}`);
                      triggerBeep(420, 0.05);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition font-medium text-emerald-600 dark:text-emerald-400"
                  >
                    Change Wallpaper
                  </button>

                  <button
                    onClick={() => {
                      handleExportChat(selectedNeighbor);
                      setShowActiveChatDropdown(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition"
                  >
                    Export Chat
                  </button>

                  <button
                    onClick={() => {
                      handleToggleBlockNeighbor(selectedNeighbor.id);
                      setShowActiveChatDropdown(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition text-red-500 font-semibold"
                  >
                    {blockedNeighborIds.includes(selectedNeighbor.id) ? 'Unblock User' : 'Block User'}
                  </button>

                  <div className="h-px bg-neutral-100 dark:bg-neutral-800 my-1" />

                  <button
                    onClick={() => {
                      if (confirm("Clear chat history with " + selectedNeighbor.name + "?")) {
                        setChatMessages({
                          ...chatMessages,
                          [selectedNeighbor.id]: []
                        });
                        setAudioFeedback("Chat history cleared.");
                      }
                      setShowActiveChatDropdown(false);
                      triggerBeep(330, 0.05);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition text-red-600 font-semibold"
                  >
                    Clear Chat History
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
