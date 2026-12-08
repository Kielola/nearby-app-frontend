/**
 * PERSONAL FRIENDS MODAL
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function FriendsModal() {
  const {
    neighbors, showFriendsModal, setShowFriendsModal, friendIds, setFriendIds, triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
      {showFriendsModal && (() => {
        const safeFriendIds = Array.isArray(friendIds) ? friendIds : [];
        return (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-5">
            <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2rem] w-full max-w-sm space-y-4 shadow-2xl">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
                <span className="font-display font-medium text-white text-sm flex items-center space-x-1.5">
                  <span className="text-electric-blue text-base">👥</span>
                  <span>Your Friends List ({safeFriendIds.length})</span>
                </span>
                <button 
                  onClick={() => setShowFriendsModal(false)}
                  className="text-xs text-muted-silver hover:text-white bg-neutral-800 hover:bg-neutral-750 px-2.5 py-1 rounded-xl cursor-pointer transition-all"
                >
                  Close
                </button>
              </div>

              <p className="text-xs text-muted-silver leading-normal font-sans">
                These are your mutual high-priority connections within trekking distance in Yaba grid.
              </p>

              <div className="space-y-2.5 max-h-[220px] overflow-y-auto scrollbar-thin">
                {safeFriendIds.length === 0 ? (
                  <p className="text-center text-xs text-neutral-500 py-6 ">No friends added yet.</p>
                ) : (
                  safeFriendIds.map(fid => {
                    const friend = neighbors.find(n => n.id === fid);
                    if (!friend) return null;
                    return (
                      <div key={fid} className="flex items-center justify-between p-2.5 bg-neutral-950/50 rounded-xl border border-neutral-800/60">
                        <div className="flex items-center space-x-2.5">
                          <div className={`w-8 h-8 rounded-full ${friend.avatarColor} flex items-center justify-center text-sm`}>
                            <span>{friend.avatarEmoji}</span>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-white block">{friend.name}</span>
                            <span className="text-xs text-muted-silver">{friend.streetName}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setFriendIds(prev => (Array.isArray(prev) ? prev : []).filter(p => p !== fid));
                            triggerBeep(320, 0.1);
                          }}
                          className="text-xs text-red-450 hover:underline px-2 py-1 transition"
                        >
                          Disconnect 💔
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
              <button
                onClick={() => setShowFriendsModal(false)}
                className="w-full py-2.5 bg-electric-blue hover:bg-electric-blue/90 text-white font-sans text-xs font-medium rounded-xl transition cursor-pointer"
              >
                Done Checking
              </button>
            </div>
          </div>
        );
      })()}
    </>
  );
}
