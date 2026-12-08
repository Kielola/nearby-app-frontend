/**
 * NEIGHBOR FRIENDS MODAL (Check & Connect)
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { auth, db, doc, setDoc, deleteDoc } from '../../../firebase';
import { DirectMessage } from '../../../types';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function NeighborFriendsModal() {
  const {
    neighbors, setSelectedNeighbor, showNeighborFriendsModal, setShowNeighborFriendsModal, viewingUserPostDetail, setViewingUserPostDetail, setUserPosts, _setChatMessages, currentUser, setIsAiTyping, friendIds, setFriendIds, setAudioFeedback, showForwardModal, setShowForwardModal, saveOrUpdateMessageInFirestore, triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
      {showNeighborFriendsModal && (() => {
        const targetNeighbor = neighbors.find(n => n.id === showNeighborFriendsModal);
        if (!targetNeighbor) return null;

        // Custom list of virtual friends for this neighbor to connect with
        const sourceFriends = targetNeighbor.id === 'nb-1' 
          ? ['nb-2', 'nb-3', 'nb-4'] 
          : targetNeighbor.id === 'nb-2' 
            ? ['nb-1', 'nb-3', 'nb-4'] 
            : ['nb-1', 'nb-2'];

        return (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-5">
            <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2rem] w-full max-w-sm space-y-4 shadow-2xl">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
                <div className="flex items-center space-x-2">
                  <span className="text-xs">{targetNeighbor.avatarEmoji}</span>
                  <span className="font-display font-medium text-white text-sm">
                    {targetNeighbor.name}'s Friends ({sourceFriends.length})
                  </span>
                </div>
                <button 
                  onClick={() => setShowNeighborFriendsModal(null)}
                  className="text-xs text-muted-silver hover:text-white bg-neutral-800 hover:bg-neutral-750 px-2.5 py-1 rounded-xl cursor-pointer transition"
                >
                  Close
                </button>
              </div>

              <p className="text-xs text-muted-silver leading-normal font-sans">
                You can check {targetNeighbor.name}'s connections and click <b>Connect</b> to add them to your own list!
              </p>

              <div className="space-y-2.5 max-h-[220px] overflow-y-auto scrollbar-thin">
                {sourceFriends.map(fid => {
                  const possibleFriend = neighbors.find(n => n.id === fid);
                  if (!possibleFriend) return null;
                  const isAlreadyMyFriend = (Array.isArray(friendIds) ? friendIds : []).includes(fid);

                  return (
                    <div key={fid} className="flex items-center justify-between p-2.5 bg-neutral-950/50 rounded-xl border border-neutral-800/60">
                      <div className="flex items-center space-x-2.5">
                        <div className={`w-8 h-8 rounded-full ${possibleFriend.avatarColor} flex items-center justify-center text-sm`}>
                          <span>{possibleFriend.avatarEmoji}</span>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-white block">{possibleFriend.name}</span>
                          <span className="text-xs text-muted-silver">{possibleFriend.streetName}</span>
                        </div>
                      </div>

                      {isAlreadyMyFriend ? (
                        <span className="text-xs text-green-400 font-medium bg-green-500/10 px-2 py-0.5 rounded-lg">
                          Connected ✓
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setFriendIds(prev => [...(Array.isArray(prev) ? prev : []), fid]);
                            triggerBeep(490, 0.12);
                            setAudioFeedback(`Connected with ${possibleFriend.name}!`);
                            setTimeout(() => setAudioFeedback(""), 2000);
                          }}
                          className="bg-electric-blue hover:bg-electric-blue/90 text-xs text-white px-2.5 py-1 rounded-lg font-medium transition duration-200"
                        >
                          Connect
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => setShowNeighborFriendsModal(null)}
                className="w-full py-2.5 bg-neutral-800 hover:bg-neutral-750 text-white font-sans text-xs font-medium rounded-xl transition cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        );
      })()}

      {/* 📸 FULL INSTAGRAM POST DETAIL VIEW & REMOVAL / CAPTION EDIT MODAL */}
      {viewingUserPostDetail && (
        <div className="absolute inset-0 bg-neutral-950/95 backdrop-blur-md z-50 flex flex-col justify-between overflow-hidden text-white font-sans animate-fade-in">
          {/* Header */}
          <div className="px-4 py-3.5 bg-neutral-900 border-b border-neutral-800 flex justify-between items-center">
            <button 
              onClick={() => setViewingUserPostDetail(null)}
              className="text-xs bg-neutral-800 font-medium px-3 py-1.5 rounded-xl hover:bg-neutral-700 active:scale-95 transition cursor-pointer"
            >
              ← Back
            </button>
            <span className="font-medium text-xs tracking-tight text-neutral-400">
              Media Coordinates Detail
            </span>
            <div className="w-[50px]" />
          </div>

          {/* Center media viewer */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 bg-neutral-950 scrollbar-none overflow-y-auto w-full">
            <div className="w-full max-w-sm rounded-[2.5rem] overflow-hidden bg-neutral-900 border border-neutral-800 shadow-2xl relative">
              <div className="aspect-square bg-neutral-950">
                <img 
                  src={viewingUserPostDetail.mediaUrl} 
                  alt="selected visual coordinate" 
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Information body with action lines */}
              <div className="p-5 space-y-4">
                <div className="flex justify-between items-start text-xs font-sans font-medium text-neutral-400">
                  <span>Uploaded {viewingUserPostDetail.timestamp || 'Just now'}</span>
                  <span className="uppercase text-emerald-400 font-bold">{viewingUserPostDetail.type || 'IMAGE'}</span>
                </div>

                {/* Edit Caption Field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-sans font-medium tracking-wider text-muted-silver uppercase">Caption / Description</label>
                  <textarea
                    value={viewingUserPostDetail.caption || ''}
                    onChange={(e) => {
                      const newCap = e.target.value;
                      setViewingUserPostDetail(prev => prev ? { ...prev, caption: newCap } : null);
                    }}
                    rows={2}
                    placeholder="Provide description o..."
                    className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl p-3 text-xs text-white focus:outline-none resize-none font-sans"
                  />
                </div>

                {/* Interactive Controls - Edit Action & Delete Action */}
                <div className="grid grid-cols-2 gap-2 text-xs font-medium pt-1.5">
                  {/* EDIT/SAVE BUTTON */}
                  <button
                    onClick={async () => {
                      const fUser = auth.currentUser;
                      if (fUser) {
                        try {
                          const postRef = doc(db, 'users', fUser.uid, 'posts', viewingUserPostDetail.id);
                          await setDoc(postRef, {
                            caption: viewingUserPostDetail.caption || ''
                          }, { merge: true });
                          setAudioFeedback("Saved.");
                        } catch (err) {
                          console.error("Save description error:", err);
                          setAudioFeedback("Couldn't save. Try again.");
                        }
                      } else {
                        // Fallback state update for offline prototype testing too
                        setUserPosts(prev => prev.map(p => p.id === viewingUserPostDetail.id ? { ...p, caption: viewingUserPostDetail.caption } : p));
                        setAudioFeedback("Caption updated.");
                      }
                      setTimeout(() => setAudioFeedback(""), 3500);
                      triggerBeep(520, 0.05);
                    }}
                    className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition cursor-pointer active:scale-95 text-center flex items-center justify-center space-x-1"
                  >
                    <span>Save Changes</span>
                  </button>

                  {/* DESTRUCTION / REMOVE BUTTON */}
                  <button
                    onClick={async () => {
                      if (!confirm("Delete this post?")) return;
                      const fUser = auth.currentUser;
                      if (fUser) {
                        try {
                          const postRef = doc(db, 'users', fUser.uid, 'posts', viewingUserPostDetail.id);
                          await deleteDoc(postRef);
                          setAudioFeedback("Post deleted.");
                        } catch (err) {
                          console.error("Delete post error:", err);
                          setAudioFeedback("Couldn't delete post.");
                        }
                      } else {
                        setUserPosts(prev => prev.filter(p => p.id !== viewingUserPostDetail.id));
                        setAudioFeedback("Post deleted.");
                      }
                      setViewingUserPostDetail(null);
                      setTimeout(() => setAudioFeedback(""), 3500);
                      triggerBeep(320, 0.1);
                    }}
                    className="py-2.5 bg-red-650 hover:bg-neutral-800 border border-neutral-700 text-red-400 rounded-xl transition cursor-pointer active:scale-95 text-center flex items-center justify-center space-x-1"
                  >
                    <span>Delete Post</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ↩ WhatsApp Forward picker modal */}
      {showForwardModal && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-5 animate-fade-in">
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2rem] w-full max-w-sm space-y-4 shadow-2xl text-white">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
              <span className="font-display font-medium text-sm flex items-center space-x-1.5">
                <span className="text-[#0F8A5F] text-base">↩</span>
                <span>Forward Message to...</span>
              </span>
              <button 
                onClick={() => {
                  setShowForwardModal(null);
                  triggerBeep(320, 0.05);
                }} 
                className="text-xs text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-750 px-2.5 py-1 rounded-xl cursor-pointer transition"
              >
                Close
              </button>
            </div>
            
            <p className="text-xs text-neutral-400 leading-normal font-sans">
              Choose a friend or group from your list to forward this message.
            </p>
            
            <div className="space-y-2 max-h-[220px] overflow-y-auto scrollbar-thin">
              {neighbors.map((nb) => (
                <div key={nb.id} className="flex items-center justify-between p-2.5 bg-neutral-950/70 rounded-xl border border-neutral-800/60">
                  <div className="flex items-center space-x-2.5">
                    <div className={`w-8 h-8 rounded-full ${nb.avatarColor} flex items-center justify-center text-sm`}>
                      <span>{nb.avatarEmoji}</span>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-white block">{nb.name}</span>
                      <span className="text-xs text-neutral-400">{nb.isGroup ? 'Group Conversation' : 'Buddy'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      // Trigger upgraded Forward message logic on destination neighbor
                      const contentText = showForwardModal.text || "";
                      const type = showForwardModal.type || 'text';
                      const mediaUrl = showForwardModal.mediaUrl || undefined;
                      const fileName = showForwardModal.fileName || undefined;
                      const fileSize = showForwardModal.fileSize || undefined;
                      const audioDurationSec = showForwardModal.audioDurationSec || undefined;

                      // Trigger forward
                      setSelectedNeighbor(nb);
                      
                      // Run in timeout so selected neighbor is active context
                      setTimeout(() => {
                        const currentUid = currentUser?.uid || 'user';
                        const newMsgId = `msg-${Date.now()}`;
                        const payload: DirectMessage = {
                          id: newMsgId,
                          senderId: currentUid,
                          receiverId: nb.id,
                          text: contentText,
                          type: type as any,
                          mediaUrl: mediaUrl,
                          fileName: fileName,
                          fileSize: fileSize,
                          audioDurationSec: audioDurationSec,
                          timestamp: new Date().toISOString(),
                          isUnread: true,
                          isForwarded: true,
                          status: 'sent',
                          reactions: []
                        };

                        _setChatMessages(prev => ({
                          ...prev,
                          [nb.id]: [...(prev[nb.id] || []), payload]
                        }));

                        // Trigger companion AI simulation response if forwarded to AI
                        if (nb.id === 'nb-myai') {
                          setIsAiTyping(true);
                          setTimeout(() => {
                            setIsAiTyping(false);
                            const response: DirectMessage = {
                              id: `msg-${Date.now() + 1}`,
                              senderId: 'nb-myai',
                              receiverId: currentUid,
                              text: "Thanks for forwarding this. That's very helpful detail about our neighborhood.",
                              type: 'text',
                              timestamp: new Date().toISOString(),
                              isUnread: true,
                              status: 'read'
                            };
                            _setChatMessages(prev => ({
                              ...prev,
                              [nb.id]: [...(prev[nb.id] || []), response]
                            }));
                            triggerBeep(520, 0.08);
                          }, 1500);
                        }

                        // Save to firestore if online!
                        saveOrUpdateMessageInFirestore(payload, nb.id);
                      }, 100);

                      setAudioFeedback(`✓ Forwarded message to ${nb.name}!`);
                      setShowForwardModal(null);
                      setTimeout(() => setAudioFeedback(""), 3550);
                      triggerBeep(560, 0.1);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-xs text-white px-3 py-1.5 rounded-lg font-medium transition duration-205"
                  >
                    Forward ↩
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
