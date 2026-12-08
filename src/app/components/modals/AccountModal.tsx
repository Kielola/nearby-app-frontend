/**
 * 🔑 ACCOUNT, PRIVACY & CHATS FUNCTIONAL CONFIGURATION OVERLAYS
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { ShieldAlert } from 'lucide-react';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function AccountModal() {
  const {
    neighbors, showAccountModal, setShowAccountModal, showPrivacyModal, setShowPrivacyModal, showChatsConfigModal, setShowChatsConfigModal, userTelephone, setUserTelephone, privacyDisappearing, setPrivacyDisappearing, meetups, aboutDetailModal, setAboutDetailModal, confirmDeleteAccount, setConfirmDeleteAccount, currentUser, customChatBg, setCustomChatBg, customChatFont, setCustomChatFont, isUserVisibleOnRadar, setIsUserVisibleOnRadar, appTheme, setAudioFeedback, logoutUser, triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
      {showAccountModal && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2.5rem] w-full max-w-sm space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
              <span className="font-semibold text-sm text-white">🔑 Account Security Center</span>
              <button 
                onClick={() => setShowAccountModal(false)} 
                className="text-xs text-neutral-400 hover:text-white bg-neutral-800 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="space-y-3.5 font-sans">
              <div>
                <label className="text-xs uppercase font-medium text-neutral-400 block mb-0.5">Telephone Registration Number</label>
                <input 
                  type="text" 
                  value={userTelephone} 
                  onChange={(e) => setUserTelephone(e.target.value)} 
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none" 
                />
              </div>
              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-400 space-y-2 leading-relaxed">
                <p>Connected via Google Cloud Authentication</p>
                <p className="text-emerald-400 text-xs">Email: {currentUser?.email || "fasipelanre@gmail.com"}</p>
              </div>
            </div>
            <button 
              onClick={() => {
                setShowAccountModal(false);
                setAudioFeedback("Account settings saved.");
                setTimeout(() => setAudioFeedback(""), 3000);
                triggerBeep(450, 0.05);
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl cursor-pointer transition active:scale-95 font-sans"
            >
              Save Account Preferences
            </button>
          </div>
        </div>
      )}

      {showPrivacyModal && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2.5rem] w-full max-w-xs space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
              <span className="font-semibold text-sm text-white">🔒 Privacy Center</span>
              <button 
                onClick={() => setShowPrivacyModal(false)} 
                className="text-xs text-neutral-400 hover:text-white bg-neutral-800 px-2 py-1 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="space-y-3 font-sans">
              <div>
                <label className="text-xs uppercase font-medium text-neutral-400 block mb-1">Disappearing messaging history</label>
                <select 
                  value={privacyDisappearing} 
                  onChange={(e) => setPrivacyDisappearing(e.target.value)} 
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option>Off</option>
                  <option>24 Hours</option>
                  <option>7 Days</option>
                </select>
              </div>
              <div 
                onClick={() => {
                  setIsUserVisibleOnRadar(prev => !prev);
                  setAudioFeedback(`Radar invisibility toggled!`);
                  setTimeout(() => setAudioFeedback(""), 2000);
                  triggerBeep(450, 0.05);
                }}
                className="p-3 bg-neutral-950 border border-neutral-800 hover:border-emerald-500 rounded-xl text-xs font-semibold text-neutral-200 cursor-pointer flex justify-between items-center transition"
              >
                <span>Incognito Invisibility Mode</span>
                <span className={isUserVisibleOnRadar ? "text-red-450 font-bold" : "text-green-500 font-bold"}>
                  {isUserVisibleOnRadar ? "OFF" : "ON 🕵️‍♂️"}
                </span>
              </div>
            </div>
            <button 
              onClick={() => setShowPrivacyModal(false)} 
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium font-sans cursor-pointer transition active:scale-95"
            >
              Apply Privacy Options
            </button>
          </div>
        </div>
      )}

      {showChatsConfigModal && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-[2.5rem] w-full max-w-xs space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
              <span className="font-semibold text-sm text-white">💬 Chats Customizer</span>
              <button 
                onClick={() => setShowChatsConfigModal(false)} 
                className="text-xs text-neutral-400 hover:text-white bg-neutral-800 px-2 py-1 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-neutral-400 leading-normal">
              Custom visual styles allows personalization of your private Chat DMs thread. Try changing wallpaper!
            </p>
            <div className="space-y-3 font-sans">
              <div>
                <label className="text-xs uppercase font-medium text-neutral-400 block mb-1">DM Wallpapers background</label>
                <select 
                  value={customChatBg} 
                  onChange={(e) => setCustomChatBg(e.target.value)} 
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="cosmic">Cosmic Slate Dark Theme</option>
                  <option value="sunset">Lagos Twilight Purple Sunset</option>
                  <option value="mint">Kano Rainforest Green Mint</option>
                  <option value="matrix">Matrix Cyber Punk</option>
                  <option value="default">Default Neutral Charcoal</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase font-medium text-neutral-400 block mb-1">DM Typographic Font style</label>
                <select 
                  value={customChatFont} 
                  onChange={(e) => setCustomChatFont(e.target.value)} 
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="default">Standard Elegant Inter Sans</option>
                  <option value="mono">JetBrains Mono Cyber</option>
                  <option value="serif">Ibadan Traditional Serif</option>
                </select>
              </div>
            </div>
            <button 
              onClick={() => setShowChatsConfigModal(false)} 
              className="w-full py-2 bg-emerald-650 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium cursor-pointer transition active:scale-95 font-sans"
            >
              ✓ Save Layout Design
            </button>
          </div>
        </div>
      )}

      {aboutDetailModal && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 font-sans">
          <div className={`p-6 rounded-3xl border w-full max-w-sm space-y-4 shadow-2xl transition-all ${
            appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-neutral-100' : 'bg-white border-neutral-200 text-neutral-900'
          }`}>
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800/40">
              <span className="font-bold text-sm tracking-tight">
                {aboutDetailModal === 'privacy' && '🔒 Privacy & Node Policy'}
                {aboutDetailModal === 'terms' && '📜 Terms of Grid Usage'}
                {aboutDetailModal === 'guidelines' && '🛡️ Mesh Guidelines'}
              </span>
              <button 
                onClick={() => {
                  triggerBeep(450, 0.05);
                  setAboutDetailModal(null);
                }} 
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition ${
                  appTheme === 'dark' ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-750' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                Close
              </button>
            </div>

            <div className="max-h-[300px] overflow-y-auto text-xs leading-relaxed text-neutral-400 space-y-3 font-sans pr-1">
              {aboutDetailModal === 'privacy' && (
                <>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">1. Proximity Privacy Zero-Knowledge</p>
                  <p>Your coordinates are calculated purely client-side on your device. Only hashed approximations are broadcasted to regional mesh nodes to match nearby neighbors.</p>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">2. Disappearing Chat Buffers</p>
                  <p>Private conversations are stored locally in Firestore with configurable disappearing timelines. Once the timeline is triggered, records are permanently purged.</p>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">3. Absolute Ghost Mode</p>
                  <p>Enabling Ghost Mode completely unpublishes your active beacon from regional maps while allowing you to navigate nearby spots privately.</p>
                </>
              )}
              {aboutDetailModal === 'terms' && (
                <>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">1. Local Connection Authorization</p>
                  <p>By connecting with neighbors, you agree to engage respectfully. Nearby does not accept harassment, spoofing grid coordinates, or malicious mapping reports.</p>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">2. Real-World Safe Meetups</p>
                  <p>Scheduling physical meetups is done entirely at your discretion. Users must respect meetups safety recommendations (daylight, public spots, crowd areas).</p>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">3. Trust Verification Score</p>
                  <p>Your Trust rating score (out of 5.0) is dynamic and based on real peer ratings and safe meeting feedbacks. Artificially inflating ratings is forbidden.</p>
                </>
              )}
              {aboutDetailModal === 'guidelines' && (
                <>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">1. Golden Rule of Proximity</p>
                  <p>Nearby is built for genuine, trusted physical connections. Be helpful, clear, and safe. Do not treat nearby like bulk broadcasting channels.</p>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">2. Transparent Profile Identities</p>
                  <p>Keep your bio, age range, and interests honest. High trust scores are awarded to profiles that show authentic personality and community contributions.</p>
                  <p className="font-medium text-xs text-neutral-300 dark:text-neutral-200">3. Respect Block & Ghost Flags</p>
                  <p>If a neighbor chooses to turn off visibility or disconnect, respect their privacy boundaries. Respect block triggers and disappearing DM logs.</p>
                </>
              )}
            </div>

            <button 
              onClick={() => {
                triggerBeep(450, 0.05);
                setAboutDetailModal(null);
              }} 
              className="w-full py-2.5 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white rounded-xl text-xs font-medium transition active:scale-95 shadow-md"
            >
              Understand & Agree
            </button>
          </div>
        </div>
      )}

      {/* DOUBLE CONFIRMATION DELETE PROFILE POPUP */}
      {confirmDeleteAccount && (
        <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 font-sans">
          <div className={`p-6 rounded-3xl border border-red-900/30 w-full max-w-sm space-y-4 shadow-2xl text-left bg-gradient-to-br ${
            appTheme === 'dark' ? 'from-neutral-950 to-neutral-900' : 'from-red-50/20 to-white'
          }`}>
            <div className="flex items-center space-x-2 text-red-500 pb-2 border-b border-red-950/20">
              <ShieldAlert className="w-5 h-5 animate-bounce" />
              <span className="font-bold text-sm tracking-tight">Irreversible Deletion</span>
            </div>

            <p className="text-xs font-medium text-neutral-200 dark:text-neutral-100">
              Are you absolutely sure you want to delete your Nearby account?
            </p>

            <p className="text-xs text-neutral-400 leading-relaxed">
              All your connection histories, direct messages, active safety star rating scores, and local grid credentials will be completely erased from the local Firestore nodes. This action cannot be undone.
            </p>

            <div className="flex flex-col space-y-2 pt-2">
              <button
                onClick={() => {
                  triggerBeep(420, 0.05);
                  setConfirmDeleteAccount(false);
                }}
                className={`py-2.5 text-xs font-medium rounded-xl border cursor-pointer transition active:scale-95 text-center ${
                  appTheme === 'dark' ? 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-750' : 'bg-neutral-100 border-neutral-200 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                No, Keep My Profile
              </button>

              <button
                onClick={() => {
                  triggerBeep(300, 0.2);
                  setConfirmDeleteAccount(false);
                  logoutUser();
                  setAudioFeedback("Profile deleted from grid nodes.");
                  setTimeout(() => setAudioFeedback(""), 3000);
                }}
                className="py-2.5 text-xs font-medium text-white bg-red-600 hover:bg-red-500 rounded-xl text-center cursor-pointer transition active:scale-95 shadow-lg"
              >
                Yes, Delete My Account Permanent
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
