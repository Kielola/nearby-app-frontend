/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { detectUrls } from '../../chatShared';
import { motion } from 'motion/react';
import { Check, CheckCheck, CheckCircle2, Download, FileText, Globe, MessageSquare, Play, Reply, Smile } from 'lucide-react';

type Props = {
  triggerBeep: any;
  setAudioFeedback: any;
  voicePlaybackSpeed: any;
  setVoicePlaybackSpeed: any;
  setReplyingToMessage: any;
  playVoiceNote: any;
  playingVoiceId: any;
  setChatLimit: any;
  chatLimit: any;
  handleAddNewFriend: any;
  handleAcceptFriendRequest: any;
  pendingFriendRequests: any;
  sentFriendRequestIds: any;
  friendIds: any;
  isAiTyping: any;
  neighbors: any;
  selectedNeighbor: any;
  setFullscreenImage: any;
  setSelectedMessageForMenu: any;
  setShowScrollToBottom: any;
  swipeMsgId: any;
  swipeOffset: any;
  chatScrollContainerRef: any;
  chatMessagesEndRef: any;
  currentUid: any;
  formatMessageTime: any;
  getMessageDateGroup: any;
  handleMessageTouchStart: any;
  handleMessageTouchMove: any;
  handleMessageTouchEnd: any;
  totalMessages: any;
  slicedList: any;
};

export default function MessageList(props: Props) {
  const { setFullscreenImage, setSelectedMessageForMenu, setShowScrollToBottom, swipeMsgId, swipeOffset, chatScrollContainerRef, chatMessagesEndRef, currentUid, formatMessageTime, getMessageDateGroup, handleMessageTouchStart, handleMessageTouchMove, handleMessageTouchEnd, totalMessages, slicedList, selectedNeighbor, neighbors, isAiTyping, friendIds, sentFriendRequestIds, pendingFriendRequests, handleAcceptFriendRequest, handleAddNewFriend, chatLimit, setChatLimit, playingVoiceId, playVoiceNote, setReplyingToMessage, triggerBeep, setAudioFeedback, setVoicePlaybackSpeed, voicePlaybackSpeed } = props;

  return (
    <>
      <div 
        ref={chatScrollContainerRef}
        onScroll={(e) => {
          const target = e.currentTarget;
          const isUp = target.scrollHeight - target.scrollTop - target.clientHeight > 350;
          setShowScrollToBottom(isUp);
        }}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin relative z-10"
      >
        <div className="p-4 bg-white/60 dark:bg-neutral-900/60 border border-neutral-200/40 dark:border-neutral-800/40 rounded-3xl text-center space-y-2 mb-6 max-w-[300px] mx-auto shadow-sm backdrop-blur-sm">
          <span className="text-xs uppercase tracking-widest font-medium text-neutral-400 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-800 py-0.5 px-2 rounded-full inline-block">
            Bio & Interests
          </span>
          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed italic">
 "{selectedNeighbor.bio || "No bio description set yet."}"
          </p>
          <div className="flex flex-wrap gap-1 justify-center pt-1">
            {selectedNeighbor.interests?.map((int: string) => (
              <span key={int} className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/30 text-xs px-2 py-0.5 rounded-full font-medium">
                #{int}
              </span>
            )) || <span className="text-xs text-neutral-400">#friendly #nearby</span>}
          </div>

          {!selectedNeighbor.isGroup && selectedNeighbor.id !== 'nb-myai' && (
            <div className="pt-2.5 border-t border-neutral-100 dark:border-neutral-800 mt-2">
              {(Array.isArray(friendIds) ? friendIds : []).includes(selectedNeighbor.id) ? (
                <div className="flex justify-center items-center space-x-1.5 text-xs text-emerald-500 font-medium uppercase py-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Friends on Radar</span>
                </div>
              ) : sentFriendRequestIds.includes(selectedNeighbor.id) ? (
                <div className="text-xs text-neutral-400 font-semibold uppercase">
                  ⏳ Request pending approval
                </div>
              ) : pendingFriendRequests.includes(selectedNeighbor.id) ? (
                <button 
                  onClick={() => {
                    handleAcceptFriendRequest(selectedNeighbor.id);
                    triggerBeep(520, 0.1);
                  }}
                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-xs rounded-xl tracking-wider transition active:scale-95 flex items-center justify-center space-x-1 shadow-sm uppercase cursor-pointer"
                >
                  <span>🤝 Accept Friend Request</span>
                </button>
              ) : (
                <button 
                  onClick={() => {
                    handleAddNewFriend(selectedNeighbor.id);
                    triggerBeep(520, 0.1);
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl tracking-wider transition active:scale-95 flex items-center justify-center space-x-1 shadow-sm uppercase cursor-pointer"
                >
                  <span>Add Friend on Radar</span>
                </button>
              )}
            </div>
          )}
        </div>

        {slicedList.length === 0 ? (
          <div className="text-center py-20 flex flex-col items-center justify-center space-y-3.5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center animate-pulse text-emerald-500">
              <MessageSquare className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-xs">
              <h3 className="font-bold text-neutral-800 dark:text-neutral-100 text-base">Start Your Conversation</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Every great friendship starts with a simple hello. Ask about local spots, or write a casual gist outside!
              </p>
            </div>
          </div>
        ) : (
          <>
            {totalMessages > chatLimit && (
              <div className="flex justify-center my-3.5">
                <button
                  onClick={() => {
                    triggerBeep(400, 0.05);
                    setChatLimit((prev: number) => prev + 50);
                  }}
                  className="px-3.5 py-1.5 bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-medium text-emerald-600 dark:text-emerald-400 cursor-pointer active:scale-95 transition shadow-sm"
                >
                  Load older messages ({totalMessages - chatLimit} remaining)
                </button>
              </div>
            )}

            {(() => {
              let lastDateGroup = '';
              return slicedList.map((msg: any) => {
                const isMy = msg.senderId === 'user' || msg.senderId === currentUid;
                
                if (msg.type === 'call_log') {
                  return (
                    <div key={msg.id} className="flex justify-center my-4 animate-fade-in">
                      <div className="bg-white/80 dark:bg-neutral-900/80 border border-neutral-200/40 dark:border-neutral-800/40 rounded-2xl px-4 py-2 text-center text-xs text-neutral-500 dark:text-neutral-400 font-medium shadow-sm max-w-xs flex items-center space-x-2">
                        <span className="p-1 rounded-full bg-neutral-100 dark:bg-neutral-800">
                          {msg.callLog?.status === 'missed' ? '🚨' : '📞'}
                        </span>
                        <div>
                          {msg.callLog?.status === 'missed' ? (
                            <span className="text-red-500 font-bold">Missed {msg.callLog.type} call</span>
                          ) : (
                            <span>Completed {msg.callLog?.type} call ({msg.callLog?.durationSeconds}s)</span>
                          )}
                          <p className="text-xs text-neutral-400 mt-0.5">{formatMessageTime(msg.timestamp)}</p>
                        </div>
                      </div>
                    </div>
                  );
                }

                const senderNeighbor = selectedNeighbor.isGroup 
                  ? neighbors.find(n => n.id === msg.senderId) 
                  : selectedNeighbor;
                const senderDisplayName = senderNeighbor ? senderNeighbor.name : (msg.senderId === 'nb-myai' ? 'Nearby AI' : 'Member');
                const senderUsername = senderNeighbor ? senderNeighbor.username : (msg.senderId === 'nb-myai' ? 'nearby_ai' : 'member');

                const currentDateGroup = getMessageDateGroup(msg.timestamp);
                const showDateDivider = currentDateGroup !== lastDateGroup;
                lastDateGroup = currentDateGroup;

                const hasUrl = msg.text ? detectUrls(msg.text) : null;
                const firstUrl = hasUrl ? hasUrl[0] : null;

                return (
                  <div key={msg.id} id={`msg-${msg.id}`} className="space-y-1.5">
                    {showDateDivider && (
                      <div className="flex justify-center my-4 animate-fade-in">
                        <span className="px-3.5 py-1 bg-neutral-200/60 dark:bg-neutral-800/60 rounded-full text-xs text-neutral-600 dark:text-neutral-400 font-medium tracking-wide">
                          {currentDateGroup}
                        </span>
                      </div>
                    )}

                    <div
                      onTouchStart={(e) => handleMessageTouchStart(e, msg.id)}
                      onTouchMove={handleMessageTouchMove}
                      onTouchEnd={() => handleMessageTouchEnd(msg)}
                      style={{
                        transform: swipeMsgId === msg.id ? `translateX(${swipeOffset}px)` : 'none',
                        transition: swipeMsgId === msg.id ? 'none' : 'transform 0.15s ease-out'
                      }}
                      className={`flex ${isMy ? 'justify-end' : 'justify-start'} animate-fade-in group relative`}
                    >
                      <div className="max-w-[78%] space-y-1 relative">
                        {!isMy && selectedNeighbor.isGroup && !msg.deletedForEveryone && (
                          <span className="text-xs text-neutral-500 font-semibold block ml-2">
                            {senderDisplayName} (@{senderUsername})
                          </span>
                        )}

                        <div
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setSelectedMessageForMenu(msg);
                            triggerBeep(450, 0.05);
                          }}
                          className={`p-3.5 relative shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-all duration-200 select-all ${
                            msg.deletedForEveryone 
                              ? 'rounded-2xl bg-neutral-200/50 dark:bg-neutral-900/50 text-neutral-400 dark:text-neutral-500 italic'
                              : isMy
                                ? 'rounded-3xl rounded-br-[4px] text-white bg-[#0F8A5F]'
                                : 'rounded-3xl rounded-bl-[4px] text-neutral-900 dark:text-neutral-100 bg-white dark:bg-[#1A1C1F] border border-neutral-200/20 dark:border-neutral-800/20'
                          }`}
                        >
                          {msg.isForwarded && !msg.deletedForEveryone && (
                            <p className="text-xs text-neutral-400 italic flex items-center mb-1 font-sans">
                              <span className="mr-1">↩ Forwarded</span>
                            </p>
                          )}

                          {msg.replyTo && !msg.deletedForEveryone && (
                            <div className="mb-2 p-2 bg-black/10 dark:bg-white/10 border-l-4 border-l-emerald-400 rounded-xl text-left text-xs leading-snug">
                              <span className="font-bold text-emerald-400 block">@{msg.replyTo.senderName || 'user'}</span>
                              <span className="opacity-80 block truncate font-sans">"{msg.replyTo.text}"</span>
                            </div>
                          )}

                          {msg.deletedForEveryone ? (
                            <p className="text-xs font-sans flex items-center space-x-1.5">
                              <span>🚫 This message was deleted</span>
                            </p>
                          ) : (
                            <div className="space-y-1.5">
                              {msg.text && (
                                <p className="text-base leading-relaxed whitespace-pre-wrap font-sans">
                                  {msg.text}
                                </p>
                              )}

                              {firstUrl && (
                                <div className="mt-2 rounded-2xl bg-black/10 dark:bg-white/5 border border-white/10 overflow-hidden text-left shadow-sm">
                                  <div className="h-24 bg-[#0F8A5F]/10 flex items-center justify-center relative">
                                    <Globe className="w-8 h-8 text-emerald-500/40" />
                                    <span className="absolute bottom-1.5 left-2 px-1.5 py-0.5 bg-black/60 rounded text-xs text-white uppercase tracking-wider">Web Link</span>
                                  </div>
                                  <div className="p-2.5 space-y-1">
                                    <p className="text-xs font-medium truncate text-neutral-800 dark:text-neutral-100">{firstUrl.replace('https://', '').replace('http://', '').split('/')[0]}</p>
                                    <p className="text-xs opacity-70 line-clamp-2 leading-tight">Explore the neighborhood, nearby safe meetups, and real-time radar mapping on Nearby!</p>
                                    <a 
                                      href={firstUrl} 
                                      target="_blank" 
                                      rel="noopener noreferrer" 
                                      className="inline-flex items-center space-x-1 text-xs font-medium text-emerald-400 hover:underline pt-1"
                                    >
                                      <span>Open Link</span>
                                    </a>
                                  </div>
                                </div>
                              )}

                              {msg.type === 'image' && msg.mediaUrl && (
                                <div 
                                  onClick={() => {
                                    setFullscreenImage({ url: msg.mediaUrl || '', caption: msg.text });
                                    triggerBeep(450, 0.05);
                                  }}
                                  className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 shadow-inner cursor-pointer hover:opacity-95 transition-all duration-200"
                                >
                                  <img src={msg.mediaUrl} alt="" className="w-full h-auto max-h-[220px] object-cover" />
                                </div>
                              )}

                              {msg.type === 'video' && msg.mediaUrl && (
                                <div className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 shadow-inner relative group">
                                  <video src={msg.mediaUrl} controls className="w-full h-auto max-h-[220px] object-cover" />
                                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/70 rounded-full text-xs text-white font-medium tracking-wide">
                                    0:12
                                  </div>
                                </div>
                              )}

                              {msg.type === 'document' && msg.mediaUrl && (
                                <div className="flex items-center space-x-3 p-3 rounded-2xl bg-black/5 dark:bg-black/25 border border-white/5 mt-1">
                                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                                    <FileText className="w-5 h-5" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium truncate">{msg.fileName || "attachment_document.pdf"}</p>
                                    <p className="text-xs opacity-60 ">{msg.fileSize || "142 KB"}</p>
                                  </div>
                                  <a 
                                    href={msg.mediaUrl} 
                                    download={msg.fileName || "attachment_file"} 
                                    className="p-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-full text-neutral-700 dark:text-neutral-200 transition flex items-center justify-center cursor-pointer"
                                  >
                                    <Download className="w-4 h-4" />
                                  </a>
                                </div>
                              )}

                              {msg.type === 'voice' && (
                                <div className="flex items-center space-x-3 bg-black/5 dark:bg-black/20 p-2.5 rounded-2xl">
                                  <button
                                    onClick={() => {
                                      playVoiceNote(msg, senderDisplayName);
                                    }}
                                    className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                                  >
                                    <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                      <span>Voice Note</span>
                                      <span>{msg.audioDurationSec || 6}s</span>
                                    </div>
                                    <div className="flex items-center space-x-[2px] h-6 mt-1.5 relative overflow-hidden">
                                      {[4, 12, 8, 16, 24, 14, 8, 18, 28, 20, 10, 16, 24, 12, 6, 14, 10, 4].map((barHeight, idx) => (
                                        <div 
                                          key={idx}
                                          style={{ height: `${barHeight}px` }}
                                          className={`w-[3px] rounded-full transition-all duration-150 ${
                                            playingVoiceId === msg.id 
                                              ? 'bg-emerald-400 animate-pulse' 
                                              : 'bg-neutral-300 dark:bg-neutral-700'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => {
                                      const speedMap = { ...voicePlaybackSpeed };
                                      const currentSp = speedMap[msg.id] || 1;
                                      const nextSp = currentSp === 1 ? 1.5 : currentSp === 1.5 ? 2 : 1;
                                      speedMap[msg.id] = nextSp;
                                      setVoicePlaybackSpeed(speedMap);
                                      setAudioFeedback(`Speed: ${nextSp}x`);
                                      triggerBeep(380 + nextSp * 100, 0.05);
                                    }}
                                    className="px-2 py-1 bg-black/10 dark:bg-white/10 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-black/20 dark:hover:bg-white/20"
                                  >
                                    {voicePlaybackSpeed[msg.id] || 1}x
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex justify-between items-center text-xs opacity-75 font-medium mt-1.5 space-x-2">
                            <span>{formatMessageTime(msg.timestamp)}</span>
                            {isMy && !msg.deletedForEveryone && (
                              <span className="flex items-center">
                                {msg.status === 'failed' ? (
                                  /* A failed send used to fall through to the blue double-tick,
                                     i.e. a message that never left the device was displayed as READ. */
                                  <span className="text-xs text-red-400 font-medium" title="Not sent">⚠️ Not sent</span>
                                ) : msg.status === 'sending' ? (
                                  <span className="text-xs animate-spin">⏳</span>
                                ) : msg.status === 'sent' ? (
                                  <Check className="w-[14px] h-[14px] text-neutral-300" />
                                ) : msg.status === 'delivered' ? (
                                  <CheckCheck className="w-[14px] h-[14px] text-neutral-300 animate-fade-in" />
                                ) : (
                                  <motion.span 
                                    initial={{ scale: 0.8 }} 
                                    animate={{ scale: 1 }} 
                                    className="text-[#0F8A5F]"
                                  >
                                    <CheckCheck className="w-[14px] h-[14px] text-[#0F8A5F]" />
                                  </motion.span>
                                )}
                              </span>
                            )}
                          </div>

                          {msg.reactions && msg.reactions.length > 0 && !msg.deletedForEveryone && (
                            <div className="absolute -bottom-2 -right-1 bg-white dark:bg-[#1A1C1F] border border-neutral-200/40 dark:border-neutral-800/40 rounded-full py-0.5 px-2 flex items-center space-x-0.5 text-xs shadow-md select-none z-10 animate-fade-in">
                              {Array.from(new Set(msg.reactions.map((r: any) => r.reaction))).slice(0, 3).map((emoji: any) => (
                                <span key={emoji} className="scale-100 hover:scale-125 transition-transform">{emoji}</span>
                              ))}
                              {msg.reactions.length > 1 && (
                                <span className="text-xs text-neutral-500 font-medium ml-1">{msg.reactions.length}</span>
                              )}
                            </div>
                          )}
                        </div>

                        {!msg.deletedForEveryone && (
                          <div className="absolute top-1/2 -translate-y-1/2 right-full mr-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center space-x-1">
                            <button 
                              onClick={() => {
                                setReplyingToMessage(msg);
                                triggerBeep(380, 0.04);
                              }}
                              className="p-1.5 bg-white dark:bg-[#1A1C1F] border border-neutral-200/60 dark:border-neutral-800/60 rounded-full hover:text-[#0F8A5F] shadow-sm text-neutral-500"
                              title="Reply"
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => {
                                setSelectedMessageForMenu(msg);
                                triggerBeep(450, 0.05);
                              }}
                              className="p-1.5 bg-white dark:bg-[#1A1C1F] border border-neutral-200/60 dark:border-neutral-800/60 rounded-full hover:text-emerald-500 shadow-sm text-neutral-500"
                              title="More Options"
                            >
                              <Smile className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </>
        )}

        {isAiTyping && (
          <div className="flex justify-start items-center space-x-2 animate-pulse pl-2 py-2">
            <span className="text-xs font-medium uppercase tracking-widest text-emerald-500">Nearby AI helper is writing...</span>
          </div>
        )}
        <div ref={chatMessagesEndRef} />
      </div>
    </>
  );
}
