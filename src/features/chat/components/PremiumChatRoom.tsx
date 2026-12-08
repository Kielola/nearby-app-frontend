import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Search, Phone, Video as VideoIcon, MoreVertical, CheckCircle2, MessageSquare, Smile, Paperclip, Send, Mic, Trash2, Camera, Image as ImageIcon, FileText, MapPin, User, Music, Crown, X, Pin, Play, Download, Check, CheckCheck, Reply, Share2, ShieldAlert, Globe } from 'lucide-react';
import ChatHeader from './parts/ChatHeader';
import MessageList from './parts/MessageList';
import MessageComposer from './parts/MessageComposer';
import EmojiPickerSheet from './parts/EmojiPickerSheet';
import AttachmentSheet from './parts/AttachmentSheet';
import { detectUrls, EMOJI_CATEGORIES } from '../chatShared';

export interface PremiumChatRoomProps {
  selectedNeighbor: any;
  setSelectedNeighbor: (val: any) => void;
  currentUser: any;
  chatMessages: Record<string, any[]>;
  setChatMessages: (val: any) => void;
  neighbors: any[];
  isAiTyping: boolean;
  appTheme: string;
  customChatBg: string;
  setCustomChatBg: (val: any) => void;
  customChatFont: string;
  setViewingNeighborProfile: (val: any) => void;
  startCall: (id: string, type: 'audio' | 'video') => void;
  mutedNeighborIds: string[];
  handleToggleMuteNeighbor: (id: string) => void;
  blockedNeighborIds: string[];
  handleToggleBlockNeighbor: (id: string) => void;
  handleExportChat: (neighbor: any) => void;
  friendIds: string[];
  sentFriendRequestIds: string[];
  pendingFriendRequests: string[];
  handleAcceptFriendRequest: (id: string) => void;
  handleAddNewFriend: (id: string) => void;
  chatLimit: number;
  setChatLimit: any;
  sendMessage: (text?: string, mediaUrl?: string, audioDuration?: number, type?: string) => void;
  startRecordingVoice: () => void;
  stopAndSendVoice: () => void;
  cancelRecordingVoice: () => void;
  isRecordingVoice: boolean;
  voiceDuration: number;
  playingVoiceId: string | null;
  playVoiceNote: (msg: any, senderName: string) => void;
  replyingToMessage: any;
  setReplyingToMessage: (val: any) => void;
  handleReaction: (msg: any, emoji: string) => void;
  handleDeleteForMe: (msg: any) => void;
  handleDeleteForEveryone: (msg: any) => void;
  showForwardModal: any;
  setShowForwardModal: (val: any) => void;
  startCamera: () => void;
  handleGalleryUploadForChat: (e: React.ChangeEvent<HTMLInputElement>) => void;
  chatFileRef: any;
  textInput: string;
  setTextInput: (val: string) => void;
  triggerBeep: (freq: number, duration: number, type?: string) => void;
  setAudioFeedback: (msg: string) => void;
}



export const PremiumChatRoom = React.memo(function PremiumChatRoom({
  selectedNeighbor,
  setSelectedNeighbor,
  currentUser,
  chatMessages,
  setChatMessages,
  neighbors,
  isAiTyping,
  appTheme,
  customChatBg,
  setCustomChatBg,
  customChatFont,
  setViewingNeighborProfile,
  startCall,
  mutedNeighborIds,
  handleToggleMuteNeighbor,
  blockedNeighborIds,
  handleToggleBlockNeighbor,
  handleExportChat,
  friendIds,
  sentFriendRequestIds,
  pendingFriendRequests,
  handleAcceptFriendRequest,
  handleAddNewFriend,
  chatLimit,
  setChatLimit,
  sendMessage,
  startRecordingVoice,
  stopAndSendVoice,
  cancelRecordingVoice,
  isRecordingVoice,
  voiceDuration,
  playingVoiceId,
  playVoiceNote,
  replyingToMessage,
  setReplyingToMessage,
  handleReaction,
  handleDeleteForMe,
  handleDeleteForEveryone,
  showForwardModal,
  setShowForwardModal,
  startCamera,
  handleGalleryUploadForChat,
  chatFileRef,
  textInput,
  setTextInput,
  triggerBeep,
  setAudioFeedback,
}: PremiumChatRoomProps) {
  
  // Local premium chat states
  const [fullscreenImage, setFullscreenImage] = useState<{ url: string; caption?: string } | null>(null);
  const [voicePlaybackSpeed, setVoicePlaybackSpeed] = useState<Record<string, number>>({}); // msgId -> speed
  const [showAttachmentSheet, setShowAttachmentSheet] = useState<boolean>(false);
  const [selectedMessageForMenu, setSelectedMessageForMenu] = useState<any | null>(null);
  const [pinnedMessages, setPinnedMessages] = useState<Record<string, any>>({}); // neighborId -> msg
  const [showScrollToBottom, setShowScrollToBottom] = useState<boolean>(false);
  const [showActiveChatSearch, setShowActiveChatSearch] = useState<boolean>(false);
  const [activeChatSearchQuery, setActiveChatSearchQuery] = useState<string>('');
  const [showActiveChatDropdown, setShowActiveChatDropdown] = useState<boolean>(false);
  const [voiceRecordingLocked, setVoiceRecordingLocked] = useState<boolean>(false);
  const [showEmojiPickerLocal, setShowEmojiPickerLocal] = useState<boolean>(false);
  const [emojiSearch, setEmojiSearch] = useState<string>('');
  
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
  const chatMessagesEndRef = useRef<HTMLDivElement>(null);

  // Swipe to reply tracking
  const [swipeMsgId, setSwipeMsgId] = useState<string | null>(null);
  const [swipeOffset, setSwipeOffset] = useState<number>(0);
  const touchStartXRef = useRef<number>(0);

  const currentUid = currentUser?.uid || 'user';

  // Auto scroll to bottom when neighbor or message list updates
  useEffect(() => {
    scrollToBottom();
  }, [selectedNeighbor?.id, chatMessages[selectedNeighbor?.id]?.length]);

  const scrollToBottom = () => {
    setTimeout(() => {
      chatMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const formatMessageTime = (timestamp: any): string => {
    if (!timestamp) return '';
    const str = String(timestamp);
    if (str.includes('PM') || str.includes('AM') || str.toLowerCase() === 'just now' || str.toLowerCase() === 'yesterday') {
      return str;
    }
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) {
      return str;
    }
    try {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return str;
    }
  };

  const getMessageDateGroup = (timestampStr: string) => {
    if (!timestampStr) return 'Today';
    const date = new Date(timestampStr);
    if (isNaN(date.getTime())) {
      const lower = timestampStr.toLowerCase();
      if (lower.includes('yesterday')) return 'Yesterday';
      if (lower.includes('today')) return 'Today';
      return 'Recent';
    }
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    try {
      if (date.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
      }
    } catch (e) {
      return 'Recent';
    }
  };

  // Touch handlers for swipe to reply
  const handleMessageTouchStart = (e: React.TouchEvent, msgId: string) => {
    touchStartXRef.current = e.touches[0].clientX;
    setSwipeMsgId(msgId);
    setSwipeOffset(0);
  };

  const handleMessageTouchMove = (e: React.TouchEvent) => {
    if (!swipeMsgId) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStartXRef.current;
    
    // Swipe right only up to 80px limit
    if (diff > 0 && diff < 85) {
      setSwipeOffset(diff);
    }
  };

  const handleMessageTouchEnd = (msg: any) => {
    if (swipeOffset > 50) {
      setReplyingToMessage(msg);
      triggerBeep(380, 0.05);
    }
    setSwipeMsgId(null);
    setSwipeOffset(0);
  };

  // Get and filter messages
  let list = (chatMessages[selectedNeighbor.id] || []).filter(msg => {
    if (msg.deletedForUsers && msg.deletedForUsers.includes(currentUid)) {
      return false;
    }
    return true;
  });

  if (showActiveChatSearch && activeChatSearchQuery) {
    list = list.filter(m => m.text && m.text.toLowerCase().includes(activeChatSearchQuery.toLowerCase()));
  }

  const totalMessages = list.length;
  const slicedList = list.slice(-chatLimit);

  // Proximity details
  // Never invent a distance. The old fallback printed a hardcoded "320m Away"
  // for anyone whose position we don't actually know - which is worse than
  // saying nothing in an app whose entire premise is real physical proximity.
  const distanceStr = selectedNeighbor.distanceMeters !== undefined
    ? (selectedNeighbor.distanceMeters < 1000 ? `${selectedNeighbor.distanceMeters}m Away` : `${(selectedNeighbor.distanceMeters/1000).toFixed(1)}km Away`)
    : 'Distance unknown';

  const getTrustStars = (score?: number) => {
    if (selectedNeighbor.id === 'nb-myai') return '⭐⭐⭐⭐⭐';
    const val = score ? Math.round(score / 20) : 4;
    return '⭐'.repeat(val) + '☆'.repeat(5 - val);
  };

  const pinnedMessage = pinnedMessages[selectedNeighbor.id];

  return (
    <div 
      className="absolute inset-0 flex flex-col justify-between z-40 overflow-hidden bg-neutral-100 dark:bg-[#111315]"
      style={{ 
        fontFamily: 
          customChatFont === 'mono' ? '"JetBrains Mono", monospace' :
          customChatFont === 'serif' ? 'Georgia, serif' :
          customChatFont === 'chunky' ? 'Impact, sans-serif' :
 'inherit'
      }}
    >
      {/* Subtle Textured Gradient Background */}
      <div className="absolute inset-0 pointer-events-none select-none z-0">
        <div 
          className={`absolute inset-0 transition-colors duration-300 ${
            appTheme === 'dark' 
              ? 'bg-gradient-to-tr from-[#111215] via-[#16181C] to-[#1A1C1F]' 
              : 'bg-gradient-to-tr from-[#F7F8FA] via-[#F7F8FA] to-[#ECECEC]'
          }`} 
        />
        <div 
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><path d="M0 30 Q25 15 50 30 T100 30 M0 70 Q25 55 50 70 T100 70" fill="none" stroke="${appTheme === 'dark' ? '%23FFFFFF' : '%231C1917'}" stroke-width="0.75"/></svg>')`,
            backgroundSize: '180px 180px'
          }}
        />
      </div>

      {/* 1. GLASSMORPHIC HEADER (Height: 72px) */}
      <ChatHeader showActiveChatSearch={showActiveChatSearch} setShowActiveChatSearch={setShowActiveChatSearch} setActiveChatSearchQuery={setActiveChatSearchQuery} showActiveChatDropdown={showActiveChatDropdown} setShowActiveChatDropdown={setShowActiveChatDropdown} distanceStr={distanceStr} selectedNeighbor={selectedNeighbor} setSelectedNeighbor={setSelectedNeighbor} chatMessages={chatMessages} setChatMessages={setChatMessages} customChatBg={customChatBg} setCustomChatBg={setCustomChatBg} setViewingNeighborProfile={setViewingNeighborProfile} startCall={startCall} mutedNeighborIds={mutedNeighborIds} handleToggleMuteNeighbor={handleToggleMuteNeighbor} blockedNeighborIds={blockedNeighborIds} handleToggleBlockNeighbor={handleToggleBlockNeighbor} handleExportChat={handleExportChat} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback}              />

      {/* TYPING INDICATOR - Floating */}
      {(() => {
        const isTyping = isAiTyping || selectedNeighbor.typingTo === currentUid;
        if (!isTyping) return null;
        return (
          <div className="absolute top-[96px] left-4 bg-white/90 dark:bg-[#1A1C1F]/90 border border-neutral-200/50 dark:border-neutral-800/50 py-1.5 px-3 rounded-full text-xs text-[#0F8A5F] flex items-center space-x-2 shadow-sm backdrop-blur-md z-20 animate-fade-in font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>{selectedNeighbor.name} is typing</span>
            <span className="flex space-x-0.5 items-center pb-0.5">
              <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce delay-100" />
              <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce delay-200" />
              <span className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce delay-300" />
            </span>
          </div>
        );
      })()}

      {/* SEARCH BAR ROW */}
      <AnimatePresence>
        {showActiveChatSearch && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-white/80 dark:bg-[#1A1C1F]/80 border-b border-neutral-100 dark:border-neutral-800 backdrop-blur-md px-4 py-2 flex items-center space-x-2 z-20 relative overflow-hidden"
          >
            <Search className="w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={activeChatSearchQuery}
              onChange={(e) => setActiveChatSearchQuery(e.target.value)}
              placeholder="Search messages in this thread..."
              className="bg-transparent text-sm w-full focus:outline-none text-neutral-800 dark:text-neutral-100 placeholder-neutral-400"
            />
            {activeChatSearchQuery && (
              <button 
                onClick={() => setActiveChatSearchQuery('')} 
                className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* PINNED MESSAGE CARD */}
      {pinnedMessage && (
        <div className="px-4 pt-2.5 z-10 relative">
          <div 
            onClick={() => {
              const element = document.getElementById(`msg-${pinnedMessage.id}`);
              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                element.classList.add('ring-2', 'ring-[#0F8A5F]', 'transition-all');
                setTimeout(() => {
                  element.classList.remove('ring-2', 'ring-[#0F8A5F]');
                }, 2000);
              }
              triggerBeep(450, 0.05);
            }}
            className="p-2.5 bg-white/90 dark:bg-[#1A1C1F]/90 border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl flex items-center justify-between shadow-sm cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-850 transition-all backdrop-blur-md"
          >
            <div className="flex items-center space-x-2.5 min-w-0 flex-1">
              <div className="w-7 h-7 rounded-lg bg-neutral-500/10 flex items-center justify-center shrink-0">
                <Pin className="w-3.5 h-3.5 text-[#0F8A5F] fill-[#0F8A5F]" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider block leading-none">Pinned Message</span>
                <p className="text-xs text-neutral-700 dark:text-neutral-300 truncate mt-1 font-sans">
                  {pinnedMessage.text || '📷 Attachment file'}
                </p>
              </div>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setPinnedMessages(prev => {
                  const copy = { ...prev };
                  delete copy[selectedNeighbor.id];
                  return copy;
                });
                setAudioFeedback("Message unpinned");
                triggerBeep(320, 0.05);
              }}
              className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-600 rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 2. MAIN MESSAGE STREAM SCROLL CONTAINER */}
      <MessageList setFullscreenImage={setFullscreenImage} setSelectedMessageForMenu={setSelectedMessageForMenu} setShowScrollToBottom={setShowScrollToBottom} swipeMsgId={swipeMsgId} swipeOffset={swipeOffset} chatScrollContainerRef={chatScrollContainerRef} chatMessagesEndRef={chatMessagesEndRef} currentUid={currentUid} formatMessageTime={formatMessageTime} getMessageDateGroup={getMessageDateGroup} handleMessageTouchStart={handleMessageTouchStart} handleMessageTouchMove={handleMessageTouchMove} handleMessageTouchEnd={handleMessageTouchEnd} totalMessages={totalMessages} slicedList={slicedList} selectedNeighbor={selectedNeighbor} neighbors={neighbors} isAiTyping={isAiTyping} friendIds={friendIds} sentFriendRequestIds={sentFriendRequestIds} pendingFriendRequests={pendingFriendRequests} handleAcceptFriendRequest={handleAcceptFriendRequest} handleAddNewFriend={handleAddNewFriend} chatLimit={chatLimit} setChatLimit={setChatLimit} playingVoiceId={playingVoiceId} playVoiceNote={playVoiceNote} setReplyingToMessage={setReplyingToMessage} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback}               setVoicePlaybackSpeed={setVoicePlaybackSpeed} voicePlaybackSpeed={voicePlaybackSpeed} />

      {/* FLOATING SCROLL TO BOTTOM */}
      {showScrollToBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-20 right-6 w-11 h-11 bg-white dark:bg-[#1A1C1F] border border-neutral-200/60 dark:border-neutral-800/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all z-20"
        >
          <ArrowLeft className="w-5 h-5 -rotate-90" />
        </button>
      )}

      {/* REPLY PREVIEW BAR */}
      {replyingToMessage && (
        <div className="px-4 py-3 bg-white/95 dark:bg-[#1A1C1F]/95 border-t border-neutral-200/40 dark:border-neutral-800/40 flex items-center justify-between text-neutral-800 dark:text-neutral-200 border-l-4 border-l-[#0F8A5F] rounded-t-2xl shadow-inner backdrop-blur-md z-20 relative">
          <div className="min-w-0 flex-1 pr-4">
            <p className="text-xs text-[#0F8A5F] font-medium uppercase tracking-wider">Replying to {replyingToMessage.senderId === 'user' ? 'yourself' : selectedNeighbor.name}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-1 italic font-sans">"{replyingToMessage.text || 'Media attachment files'}"</p>
          </div>
          <button 
            onClick={() => {
              setReplyingToMessage(null);
              triggerBeep(320, 0.05);
            }} 
            className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-600 rounded-full transition flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4. PREMIUM FLOATING CHAT COMPOSER BAR */}
      <MessageComposer showAttachmentSheet={showAttachmentSheet} setShowAttachmentSheet={setShowAttachmentSheet} voiceRecordingLocked={voiceRecordingLocked} setVoiceRecordingLocked={setVoiceRecordingLocked} showEmojiPickerLocal={showEmojiPickerLocal} setShowEmojiPickerLocal={setShowEmojiPickerLocal} emojiSearch={emojiSearch} setEmojiSearch={setEmojiSearch} sendMessage={sendMessage} startRecordingVoice={startRecordingVoice} stopAndSendVoice={stopAndSendVoice} cancelRecordingVoice={cancelRecordingVoice} isRecordingVoice={isRecordingVoice} voiceDuration={voiceDuration} handleGalleryUploadForChat={handleGalleryUploadForChat} chatFileRef={chatFileRef} textInput={textInput} setTextInput={setTextInput} triggerBeep={triggerBeep}            />

      {/* 5. ATTACHMENT MENU BOTTOM SHEET */}
      <EmojiPickerSheet showAttachmentSheet={showAttachmentSheet} setShowAttachmentSheet={setShowAttachmentSheet} startCamera={startCamera} chatFileRef={chatFileRef} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback}     />

      {/* 6. MESSAGE OPTIONS BOTTOM SHEET */}
      <AttachmentSheet selectedMessageForMenu={selectedMessageForMenu} setSelectedMessageForMenu={setSelectedMessageForMenu} selectedNeighbor={selectedNeighbor} setReplyingToMessage={setReplyingToMessage} handleReaction={handleReaction} handleDeleteForMe={handleDeleteForMe} handleDeleteForEveryone={handleDeleteForEveryone} setShowForwardModal={setShowForwardModal} triggerBeep={triggerBeep} setAudioFeedback={setAudioFeedback}          setPinnedMessages={setPinnedMessages} />

      {/* 7. FULLSCREEN LIGHTBOX MODAL */}
      <AnimatePresence>
        {fullscreenImage && (
          <div className="fixed inset-0 bg-black/95 z-55 flex flex-col justify-between p-4 animate-fade-in text-white overflow-hidden">
            <div className="flex justify-end p-4 z-20">
              <button
                onClick={() => setFullscreenImage(null)}
                className="p-3 bg-neutral-900/80 hover:bg-neutral-800 rounded-full text-white backdrop-blur-md transition-all active:scale-95 duration-100 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center relative p-4 select-none z-10">
              <motion.img 
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                src={fullscreenImage.url} 
                alt="Zoom Preview" 
                className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl" 
              />
            </div>

            <div className="text-center pb-12 z-20 space-y-1.5 px-6 max-w-md mx-auto">
              {fullscreenImage.caption && (
                <p className="text-sm text-neutral-100 leading-relaxed font-medium bg-neutral-900/80 py-2.5 px-5 rounded-2xl shadow-md border border-neutral-800/40 inline-block">
                  {fullscreenImage.caption}
                </p>
              )}
              <p className="text-xs text-neutral-500 tracking-widest uppercase select-none">Tap close to exit fullscreen</p>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
});
