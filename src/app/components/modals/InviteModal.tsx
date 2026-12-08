/**
 * 🔗 SOCIAL INVITE A FRIEND REFERRAL PROXIMITY DIALOG
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function InviteModal() {
  const {
    userUsername, showInviteModal, setShowInviteModal, setAudioFeedback, triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
      {showInviteModal && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2.5rem] w-full max-w-sm space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
              <span className="font-semibold text-sm text-white">🔗 Tell customized friend!</span>
              <button 
                onClick={() => setShowInviteModal(false)} 
                className="text-xs text-neutral-400 hover:text-white bg-neutral-800 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>

            <p className="text-xs text-neutral-400 leading-normal">
              Send this custom proximity reference link to your friends in Nigeria so they can teleport onto your local radar map!
            </p>

            <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-2xl flex items-center justify-between space-x-2">
              <span className="text-xs text-emerald-400 select-all truncate">
                {window.location.origin}/join-nearby-radar?ref={userUsername}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/join-nearby-radar?ref=${userUsername}`);
                  setAudioFeedback("✓ Proximity referral link copied to clipboard!");
                  setTimeout(() => setAudioFeedback(""), 3505);
                  triggerBeep(520, 0.1);
                }}
                className="py-1 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium text-xs uppercase tracking-wider transition active:scale-95 cursor-pointer flex-shrink-0"
              >
                Copy
              </button>
            </div>

            {/* Simulated social links */}
            <div className="grid grid-cols-2 gap-2 pt-2 text-center text-xs font-semibold text-neutral-400">
              <div 
                onClick={() => {
                  setAudioFeedback("Redirecting to Whatsapp conversation room o...");
                  window.open(`https://api.whatsapp.com/send?text=How%20far!%20Join%20me%20on%20Nearby%20Proximity%20Radar%2520so%2520we%2520can%20connect%20and%20gist!%20Join%20here:%20${window.location.origin}/join-nearby-radar?ref=${userUsername}`);
                }}
                className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-xl hover:bg-emerald-950/40 cursor-pointer text-emerald-400 hover:text-emerald-300 transition"
              >
                💬 Ask on WhatsApp
              </div>
              <div 
                onClick={() => {
                  setAudioFeedback("Opening share options...");
                  if (navigator.share) {
                    navigator.share({
                      title: 'Nearby Proximity Radar',
                      text: 'Join me on Nearby Radar so we can talk and see each other on map!',
                      url: `${window.location.origin}/join-nearby-radar?ref=${userUsername}`,
                    }).catch(() => {});
                  } else {
                    navigator.clipboard.writeText(`${window.location.origin}/join-nearby-radar?ref=${userUsername}`);
                    setAudioFeedback("Link copied.");
                    setTimeout(() => setAudioFeedback(""), 3000);
                  }
                }}
                className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl hover:bg-neutral-850 cursor-pointer text-white transition font-bold animate-pulse text-center"
              >
                📲 Quick Universal Share
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
