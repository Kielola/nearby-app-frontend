/**
 * 🤝 SCHEDULE SAFE MEETUP MODAL OVERLAY
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function ScheduleMeetupModal() {
  const {
    showScheduleMeetupModal, setShowScheduleMeetupModal, scheduleMeetupTargetNeighbor, setScheduleMeetupTargetNeighbor, scheduleMeetupPoint, setScheduleMeetupPoint, scheduleMeetupTime, setScheduleMeetupTime, triggerBeep, handleScheduleMeetup,
  } = useNearbyRuntime();

  return (
    <>
      {showScheduleMeetupModal && scheduleMeetupTargetNeighbor && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-[2rem] w-full max-w-sm space-y-4 shadow-2xl text-white">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
              <span className="font-medium text-xs uppercase tracking-wider text-emerald-400">🤝 Propose Safe Meetup</span>
              <button 
                onClick={() => {
                  setShowScheduleMeetupModal(false);
                  setScheduleMeetupTargetNeighbor(null);
                }} 
                className="text-xs bg-neutral-800 hover:bg-neutral-750 text-neutral-300 px-2.5 py-1.5 rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-neutral-500 uppercase tracking-wider ">Meeting Partner</span>
              <p className="text-sm font-bold">{scheduleMeetupTargetNeighbor.name} (@{scheduleMeetupTargetNeighbor.username})</p>
            </div>

            {/* Meeting Spot with suggested chips */}
            <div className="space-y-1.5 text-left">
              <span className="text-xs text-neutral-500 uppercase tracking-wider ">Meeting Point / Spot</span>
              <input
                type="text"
                value={scheduleMeetupPoint}
                onChange={(e) => setScheduleMeetupPoint(e.target.value)}
                placeholder="E.g., Linden Cafe, Sweet Sensation, etc."
                className="w-full bg-neutral-900 border border-neutral-800 text-xs rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <div className="space-y-1 pt-1">
                <span className="text-xs text-neutral-500 block uppercase font-medium">Suggested Safe Spots (Tap to copy):</span>
                <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto scrollbar-none">
                  {[
 "Linden Cafe ☕",
 "Central Gardens 🌳",
 "Public Library 📚",
 "Admiralty Boardwalk 🌊",
 "Wuse Food Court 🍔"
                  ].map(spot => (
                    <button
                      key={spot}
                      type="button"
                      onClick={() => {
                        setScheduleMeetupPoint(spot);
                        triggerBeep(480, 0.05);
                      }}
                      className="text-xs bg-neutral-900 border border-neutral-800 hover:border-emerald-500/50 px-2 py-1 rounded-lg text-neutral-400 hover:text-white transition cursor-pointer"
                    >
                      {spot}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Date & Time Input */}
            <div className="space-y-1.5 text-left">
              <span className="text-xs text-neutral-500 uppercase tracking-wider ">Scheduled Date & Time</span>
              <input
                type="datetime-local"
                value={scheduleMeetupTime}
                onChange={(e) => setScheduleMeetupTime(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 text-xs rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <button
              disabled={!scheduleMeetupPoint || !scheduleMeetupTime}
              onClick={async () => {
                await handleScheduleMeetup(
                  scheduleMeetupTargetNeighbor.id, 
                  scheduleMeetupPoint, 
                  scheduleMeetupTime,
                  scheduleMeetupTargetNeighbor.latitude || 0,
                  scheduleMeetupTargetNeighbor.longitude || 0
                );
                setShowScheduleMeetupModal(false);
                setScheduleMeetupTargetNeighbor(null);
              }}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-xs rounded-xl tracking-widest uppercase shadow-lg active:scale-95 transition cursor-pointer"
            >
              Propose Meetup 🚀
            </button>
          </div>
        </div>
      )}
    </>
  );
}
