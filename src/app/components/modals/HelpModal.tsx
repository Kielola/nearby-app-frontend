/**
 * 💁‍♂️ CUSTOM HELP AND DIRECT SUPPORT ENQUIRY PORTAL
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { db, doc, setDoc } from '../../../firebase';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function HelpModal() {
  const {
    showHelpModal, setShowHelpModal, helpEmail, setHelpEmail, helpCategory, setHelpCategory, helpMessage, setHelpMessage, currentUser, setAudioFeedback, triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
      {showHelpModal && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2.5rem] w-full max-w-sm space-y-4 max-h-[90%] overflow-y-auto scrollbar-thin shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-850">
              <span className="font-semibold text-sm text-white">💁‍♂️ Help & Support Desk</span>
              <button 
                onClick={() => setShowHelpModal(false)} 
                className="text-xs text-neutral-400 hover:text-white bg-neutral-800 px-2 py-1 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-900/30 p-3 rounded-2xl text-xs text-emerald-305 leading-relaxed font-sans">
              <strong>Need help?</strong><br />
              Send us a message below and we will get back to you at <strong>{currentUser?.email || "fasipelanre@gmail.com"}</strong> as soon as possible.
            </div>

            <div className="space-y-3 font-sans">
              <div>
                <label className="text-xs uppercase font-medium text-neutral-400 block mb-0.5">Contact Support Email</label>
                <input 
                  type="email"
                  value={helpEmail || currentUser?.email || "fasipelanre@gmail.com"}
                  onChange={(e) => setHelpEmail(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs uppercase font-medium text-neutral-400 block mb-0.5">Category of Issue</label>
                <select 
                  value={helpCategory}
                  onChange={(e) => setHelpCategory(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option>Location and GPS issues</option>
                  <option>Account support</option>
                  <option>Language options</option>
                  <option>Profile and photos</option>
                  <option>General enquiry</option>
                </select>
              </div>

              <div>
                <label className="text-xs uppercase font-medium text-neutral-400 block mb-0.5">Describe encounter problem</label>
                <textarea 
                  rows={3}
                  value={helpMessage}
                  onChange={(e) => setHelpMessage(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none leading-relaxed"
                  placeholder="Describe your issue..."
                />
              </div>
            </div>

            <button
              onClick={async () => {
                if (!helpMessage.trim()) {
                  setAudioFeedback("Please describe your issue.");
                  return;
                }
                const ticketId = `tkt-${Date.now()}`;
                try {
                  if (currentUser) {
                    const ticketRef = doc(db, 'users', currentUser.uid, 'stories', ticketId);
                    await setDoc(ticketRef, {
                      id: ticketId,
                      category: helpCategory,
                      email: helpEmail || currentUser.email || "fasipelanre@gmail.com",
                      message: helpMessage,
                      timestamp: new Date().toISOString(),
                      type: 'ticket'
                    });
                  }
                } catch (err) {
                   console.error("Error logging support ticket onto Firebase, fallback to simulation: ", err);
                }
                
                setHelpMessage("");
                setShowHelpModal(false);
                setAudioFeedback("Issue submitted. We will find a fix within 24 hours.");
                setTimeout(() => setAudioFeedback(""), 4500);
                triggerBeep(580, 0.1);
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl uppercase tracking-wider transition active:scale-95 cursor-pointer font-sans"
            >
              🚀 Submit Issue for Assistance
            </button>
          </div>
        </div>
      )}
    </>
  );
}
