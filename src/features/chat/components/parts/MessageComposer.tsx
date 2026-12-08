/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { EMOJI_CATEGORIES } from '../../chatShared';
import { Mic, Paperclip, Send, Smile, Trash2, X } from 'lucide-react';

type Props = {
  triggerBeep: any;
  setTextInput: any;
  textInput: any;
  chatFileRef: any;
  handleGalleryUploadForChat: any;
  voiceDuration: any;
  isRecordingVoice: any;
  cancelRecordingVoice: any;
  stopAndSendVoice: any;
  startRecordingVoice: any;
  sendMessage: any;
  showAttachmentSheet: any;
  setShowAttachmentSheet: any;
  voiceRecordingLocked: any;
  setVoiceRecordingLocked: any;
  showEmojiPickerLocal: any;
  setShowEmojiPickerLocal: any;
  emojiSearch: any;
  setEmojiSearch: any;
};

export default function MessageComposer(props: Props) {
  const { showAttachmentSheet, setShowAttachmentSheet, voiceRecordingLocked, setVoiceRecordingLocked, showEmojiPickerLocal, setShowEmojiPickerLocal, emojiSearch, setEmojiSearch, sendMessage, startRecordingVoice, stopAndSendVoice, cancelRecordingVoice, isRecordingVoice, voiceDuration, handleGalleryUploadForChat, chatFileRef, textInput, setTextInput, triggerBeep } = props;

  return (
    <>
      <div className="p-4 bg-transparent border-t border-neutral-200/10 shrink-0 z-20 relative">
        {isRecordingVoice && (
          <div className="absolute top-[-44px] left-4 right-4 bg-red-500/90 text-white rounded-full py-2 px-4 flex items-center justify-between text-xs font-semibold shadow-lg backdrop-blur-sm animate-bounce z-20">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
              <span>Recording: {voiceDuration}s</span>
            </div>
            <span>{voiceRecordingLocked ? '🔒 locked hands-free' : 'Swipe left to cancel 👈'}</span>
          </div>
        )}

        {showEmojiPickerLocal && (
          <div className="absolute bottom-[80px] left-4 z-50 w-[300px] h-[320px] bg-white dark:bg-[#1A1C1F] border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-2xl p-3.5 flex flex-col space-y-2 animate-fade-in text-neutral-900 dark:text-white">
            <div className="flex items-center justify-between pb-1 border-b border-neutral-100 dark:border-neutral-800">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Choose Emoji</span>
              <button 
                type="button"
                onClick={() => {
                  setShowEmojiPickerLocal(false);
                  triggerBeep(320, 0.05);
                }}
                className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-white transition cursor-pointer border-none outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Search Input */}
            <input 
              type="text"
              value={emojiSearch}
              onChange={(e) => setEmojiSearch(e.target.value)}
              placeholder="Search emojis..."
              className="w-full px-3 py-1.5 text-xs rounded-xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-150 dark:border-neutral-800 focus:outline-none focus:border-emerald-500 text-neutral-800 dark:text-neutral-100 placeholder-neutral-400"
            />

            {/* Scrollable grid area */}
            <div className="flex-1 overflow-y-auto scrollbar-none pr-1 space-y-3.5">
              {(() => {
                const queryStr = emojiSearch.trim().toLowerCase();
                if (queryStr) {
                  // Flattened search match
                  const matched: any[] = [];
                  EMOJI_CATEGORIES.forEach(cat => {
                    cat.emojis.forEach(e => {
                      if (e.tags.includes(queryStr) || e.char === queryStr) {
                        matched.push(e);
                      }
                    });
                  });
                  if (matched.length === 0) {
                    return (
                      <div className="py-8 text-center text-xs text-neutral-400">
                        Nothing here yet.
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-6 gap-2 pt-1">
                      {matched.map((e, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setTextInput(textInput + e.char);
                            triggerBeep(450, 0.03);
                          }}
                          className="text-2xl p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition active:scale-90 text-center cursor-pointer border-none outline-none"
                        >
                          {e.char}
                        </button>
                      ))}
                    </div>
                  );
                }

                // Normal category view
                return EMOJI_CATEGORIES.map((category, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <span className="text-xs uppercase tracking-wider font-medium text-neutral-400 block pt-1 ">
                      {category.name}
                    </span>
                    <div className="grid grid-cols-6 gap-2">
                      {category.emojis.map((e, eIdx) => (
                        <button
                          key={eIdx}
                          type="button"
                          onClick={() => {
                            setTextInput(textInput + e.char);
                            triggerBeep(450, 0.03);
                          }}
                          className="text-2xl p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition active:scale-90 text-center cursor-pointer border-none outline-none"
                        >
                          {e.char}
                        </button>
                      ))}
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        )}

        <div className="relative flex flex-col w-full bg-white/95 dark:bg-[#1A1C1F]/95 rounded-3xl shadow-lg border border-neutral-100 dark:border-neutral-800/50 backdrop-blur animate-fade-in">
          <div className="h-16 px-4 flex items-center justify-between">
            <input 
              type="file" 
              ref={chatFileRef} 
              onChange={handleGalleryUploadForChat} 
              className="hidden" 
            />

            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowEmojiPickerLocal(!showEmojiPickerLocal);
                  triggerBeep(450, 0.05);
                }}
                className={`p-2 rounded-full transition ${showEmojiPickerLocal ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}
                title="Add Emoji"
              >
                <Smile className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAttachmentSheet(!showAttachmentSheet);
                  triggerBeep(450, 0.05);
                }}
                className={`p-2 rounded-full transition ${showAttachmentSheet ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}
                title="Attachment Menu"
              >
                <Paperclip className="w-6 h-6" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex-1 flex mx-2 relative"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type a message..."
                className="w-full bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder-neutral-400 rounded-2xl py-2 px-4 text-sm border-0 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                disabled={isRecordingVoice && !voiceRecordingLocked}
              />
            </form>

            <div className="shrink-0 flex items-center">
              {textInput.trim() || voiceRecordingLocked ? (
                <button
                  onClick={() => {
                    if (voiceRecordingLocked) {
                      stopAndSendVoice();
                      setVoiceRecordingLocked(false);
                    } else {
                      sendMessage();
                    }
                    triggerBeep(520, 0.05);
                  }}
                  className="p-2 bg-[#0F8A5F] hover:bg-[#0c7551] text-white rounded-full shadow-md active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                  title="Send Message"
                >
                  <Send className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    startRecordingVoice();
                  }}
                  onMouseUp={() => {
                    if (!voiceRecordingLocked) {
                      stopAndSendVoice();
                    }
                  }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    startRecordingVoice();
                  }}
                  onTouchEnd={() => {
                    if (!voiceRecordingLocked) {
                      stopAndSendVoice();
                    }
                  }}
                  className={`p-2.5 rounded-full shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center ${
                    isRecordingVoice ? 'bg-red-500 text-white animate-pulse' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                  }`}
                  title="Hold to record voice"
                >
                  <Mic className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {voiceRecordingLocked && (
          <div className="flex justify-between items-center px-4 pt-2">
            <button 
              onClick={() => {
                cancelRecordingVoice();
              }}
              className="text-red-500 hover:text-red-600 text-xs font-medium flex items-center space-x-1 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Discard recording</span>
            </button>
            <span className="text-xs text-neutral-400">Locked Mic is active...</span>
          </div>
        )}
      </div>
    </>
  );
}
