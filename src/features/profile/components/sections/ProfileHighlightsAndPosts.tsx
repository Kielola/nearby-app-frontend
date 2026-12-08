/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { Camera, Heart, MessageCircle, Plus, Share2 } from 'lucide-react';

type Props = {
  setViewingHighlight: any;
  isOwnProfile: any;
  neighbor: any;
  sentFriendRequestIds: any;
  pendingFriendRequests: any;
  handleAcceptFriendRequest: any;
  handleAddNewFriend: any;
  triggerBeep: any;
  postFileRef: any;
  setUploadMode: any;
  setViewingUserPostDetail: any;
  isHighlightVideo: any;
  profileName: any;
  profileUsername: any;
  profilePhotoUrl: any;
  avatarEmoji: any;
  avatarColor: any;
  activePosts: any;
  activeHighlights: any;
  isAFriend: any;
};

export default function ProfileHighlightsAndPosts(props: Props) {
  const { setViewingHighlight, isHighlightVideo, profileName, profileUsername, profilePhotoUrl, avatarEmoji, avatarColor, activePosts, activeHighlights, isAFriend, isOwnProfile, neighbor, sentFriendRequestIds, pendingFriendRequests, handleAcceptFriendRequest, handleAddNewFriend, triggerBeep, postFileRef, setUploadMode, setViewingUserPostDetail } = props;

  return (
    <>
        {isAFriend ? (
          <>
            {/* INSTAGRAM-STYLE HIGHLIGHTS ROW (SPEC REQUIREMENT) */}
            <div className="px-5">
              <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-3 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 ">Highlights</span>
                  {isOwnProfile && setUploadMode && postFileRef && (
                    <button 
                      onClick={() => {
                        setUploadMode('highlight');
                        setTimeout(() => {
                          postFileRef.current?.click();
                        }, 50);
                        triggerBeep(450, 0.08);
                      }}
                      className="text-xs font-medium text-[#0F8A5F] hover:underline flex items-center space-x-1 cursor-pointer"
                    >
                      <span>+ New Highlight</span>
                    </button>
                  )}
                </div>
                
                <div className="flex items-center space-x-4 overflow-x-auto py-2 scrollbar-none">
                  {/* Add Highlight Circle if Own Profile and empty */}
                  {isOwnProfile && setUploadMode && postFileRef && (
                    <div className="flex flex-col items-center shrink-0 space-y-1.5">
                      <button
                        onClick={() => {
                          setUploadMode('highlight');
                          setTimeout(() => {
                            postFileRef.current?.click();
                          }, 50);
                          triggerBeep(450, 0.08);
                        }}
                        className="w-16 h-16 rounded-full border-2 border-dashed border-neutral-300 hover:border-[#0F8A5F] flex items-center justify-center bg-white hover:bg-neutral-50 transition-all duration-200 cursor-pointer"
                        title="Add Highlight"
                      >
                        <Plus className="w-5 h-5 text-neutral-400" />
                      </button>
                      <span className="text-xs font-medium text-neutral-500 font-sans tracking-tight">New</span>
                    </div>
                  )}

                  {/* Display existing Highlights */}
                  {activeHighlights.length === 0 ? (
                    !isOwnProfile && (
                      <span className="text-xs font-medium text-neutral-400 py-3 block">No highlights uploaded yet.</span>
                    )
                  ) : (
                    activeHighlights.map((hl: any) => {
                      const isVideo = isHighlightVideo(hl);
                      return (
                        <div 
                          key={hl.id} 
                          className="flex flex-col items-center shrink-0 space-y-1.5 cursor-pointer group"
                          onClick={() => {
                            setViewingHighlight(hl);
                            triggerBeep(450, 0.05);
                          }}
                        >
                          {/* Circle Ring like IG */}
                          <div className="w-16 h-16 rounded-full p-[2px] bg-[#0F8A5F] hover:scale-105 transition duration-200 shadow-sm">
                            <div className="w-full h-full rounded-full border-2 border-white overflow-hidden bg-neutral-100 relative">
                              {isVideo ? (
                                <div className="w-full h-full relative">
                                  <video 
                                    src={hl.mediaUrl} 
                                    className="w-full h-full object-cover rounded-full" 
                                    muted 
                                    playsInline 
                                  />
                                  <span className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                    <Camera className="w-3.5 h-3.5 text-white" />
                                  </span>
                                </div>
                              ) : (
                                <img src={hl.mediaUrl} alt={hl.name} className="w-full h-full object-cover rounded-full" />
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-medium text-neutral-600 font-sans tracking-tight max-w-[64px] truncate">
                            {hl.name}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* 9. INSTAGRAM-STYLE SECURE GRAPHICS GALLERY (SPEC REQUIREMENT) */}
            <div className="px-5">
              <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 ">Personal Grid Feed</span>
                  {isOwnProfile && setUploadMode && postFileRef && (
                    <button 
                      onClick={() => {
                        setUploadMode('post');
                        setTimeout(() => {
                          postFileRef.current?.click();
                        }, 50);
                        triggerBeep(450, 0.08);
                      }}
                      className="text-xs font-medium text-[#0F8A5F] hover:underline flex items-center space-x-1 cursor-pointer"
                    >
                      <span>+ Add Post</span>
                    </button>
                  )}
                </div>

                {activePosts.length === 0 ? (
                  <div className="py-6 text-center text-xs font-medium text-neutral-400">
                    No personal captures logged yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5">
                    {activePosts.map((post: any) => (
                      <div 
                        key={post.id}
                        onClick={() => {
                          if (setViewingUserPostDetail) {
                            setViewingUserPostDetail(post);
                            triggerBeep(450, 0.05);
                          }
                        }}
                        className="aspect-square bg-white rounded-xl overflow-hidden relative border border-neutral-100/70 hover:opacity-90 cursor-pointer shadow-soft-sm transition-all duration-200 group"
                      >
                        {post.type === 'video' ? (
                          <div className="w-full h-full relative">
                            <video 
                              src={post.mediaUrl} 
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                              muted 
                              playsInline 
                            />
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/60 rounded text-xs text-white font-bold tracking-wider">VIDEO</span>
                          </div>
                        ) : (
                          <img 
                            src={post.mediaUrl} 
                            alt="capture grid" 
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 10. RECENT POST DETAILS (Apple/Airbnb style Feed Cards - SPEC REQUIREMENT) */}
            <div className="px-5">
              <div className="max-w-lg mx-auto space-y-5">
                <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 block text-left">Recent Proximity Timeline</span>
                
                {activePosts.length === 0 ? (
                  <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 text-center text-xs font-medium text-neutral-400">
                    Nothing posted recently.
                  </div>
                ) : (
                  activePosts.map((post: any) => (
                    <div 
                      key={post.id}
                      className="bg-white rounded-3xl border border-neutral-100 overflow-hidden shadow-soft-sm hover:shadow-soft transition-all duration-300 text-left"
                    >
                      {/* Card Header */}
                      <div className="p-4 flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-neutral-100">
                          {profilePhotoUrl ? (
                            <img src={profilePhotoUrl} alt="author" className="w-full h-full object-cover" />
                          ) : (
                            <div className={`w-full h-full ${avatarColor} flex items-center justify-center text-xs`}>
                              <span>{avatarEmoji}</span>
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-medium text-neutral-800">{profileName}</h4>
                          <span className="text-xs text-neutral-400 ">{post.timestamp || "Just now"}</span>
                        </div>
                      </div>

                      {/* Card Media (Image or Video) */}
                      <div className="aspect-video w-full bg-neutral-100 overflow-hidden relative flex items-center justify-center">
                        {post.type === 'video' ? (
                          <video 
                            src={post.mediaUrl} 
                            controls 
                            playsInline
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <img src={post.mediaUrl} alt="post" className="w-full h-full object-cover" />
                        )}
                      </div>

                      {/* Card Actions & Caption */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center space-x-4">
                          <button className="flex items-center space-x-1.5 text-neutral-600 hover:text-red-500 transition cursor-pointer">
                            <Heart className="w-4 h-4" />
                            <span className="text-xs font-medium">12</span>
                          </button>
                          <button className="flex items-center space-x-1.5 text-neutral-600 hover:text-[#0F8A5F] transition cursor-pointer">
                            <MessageCircle className="w-4 h-4" />
                            <span className="text-xs font-medium">3</span>
                          </button>
                          <button className="flex items-center space-x-1.5 text-neutral-600 hover:text-neutral-900 transition cursor-pointer">
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-neutral-700 leading-normal">
                          <strong className="text-neutral-900 font-bold mr-1.5">@{profileUsername}</strong>
                          {post.caption || "Safe gatherings at the local square, drop by neighbor!"}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        ) : (
          /* LOCKED PROFILE OVERLAY CARD - GAMIFIED AND INTERACTIVE! (SPEC REQUIREMENT) */
          <div className="px-5 pb-6">
            <div className="pt-8 pb-10 px-6 border border-neutral-100 bg-neutral-50/50 rounded-3xl flex flex-col items-center justify-center text-center space-y-5 max-w-lg mx-auto shadow-sm hover:shadow-soft transition duration-300">
              <div className="w-16 h-16 bg-[#0F8A5F]/10 text-[#0F8A5F] rounded-full flex items-center justify-center text-3xl animate-pulse">
                🔒
              </div>
              <div className="space-y-1.5 max-w-[270px]">
                <h4 className="font-semibold text-sm text-neutral-800">Grid Feed & Highlights Locked</h4>
                <p className="text-xs text-neutral-500 leading-normal">
                  Only mutual friends can view each other's full profiles, highlights, and posts. Add {profileName} to unlock.
                </p>
              </div>

              {(sentFriendRequestIds || []).includes(neighbor?.id || "") ? (
                <button
                  className="py-2.5 px-6 bg-neutral-200 text-neutral-500 font-medium text-xs rounded-2xl tracking-wide uppercase transition shadow-sm cursor-not-allowed"
                  disabled
                >
                  Request sent
                </button>
              ) : (pendingFriendRequests || []).includes(neighbor?.id || "") ? (
                <button
                  onClick={() => {
                    if (neighbor) {
                      handleAcceptFriendRequest(neighbor.id);
                      triggerBeep(520, 0.08);
                    }
                  }}
                  className="py-2.5 px-6 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white font-medium text-xs rounded-2xl tracking-wide uppercase transition active:scale-95 cursor-pointer shadow-sm animate-pulse"
                >
                  Accept Request
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (neighbor) {
                      handleAddNewFriend(neighbor.id);
                      triggerBeep(520, 0.12);
                    }
                  }}
                  className="py-2.5 px-6 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white font-medium text-xs rounded-2xl tracking-wide uppercase transition active:scale-95 cursor-pointer shadow-sm"
                >
                  Add Friend
                </button>
              )}
            </div>
          </div>
        )}
    </>
  );
}
