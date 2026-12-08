/**
 * 🛡️ SIMULATED OS CONTACTS ACCESS PERMISSION DIALOG OVERLAY
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function ContactsPermissionModal() {
  const {
    showContactsPermissionPrompt, setShowContactsPermissionPrompt, setAudioFeedback, triggerBeep, executeContactsSyncAfterPermission,
  } = useNearbyRuntime();

  return (
    <>
      {showContactsPermissionPrompt && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-[1300] flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-xs bg-[#1c1c1e] text-white rounded-2xl overflow-hidden shadow-2xl p-5 border border-neutral-800 text-center space-y-4">
            <div className="flex flex-col items-center space-y-2">
              <span className="text-3xl">👥</span>
              <h4 className="text-sm font-bold text-white">"Nearby" Would Like to Access Your Contacts</h4>
            </div>
            <p className="text-xs text-neutral-400 leading-normal">
              This allows Nearby to read your address book to discover friends already nearby, sync your connection circle, and let you invite friends directly via secure SMS.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                onClick={() => {
                  setShowContactsPermissionPrompt(false);
                  setAudioFeedback("Permission denied.");
                  triggerBeep(300, 0.1);
                  setTimeout(() => setAudioFeedback(""), 2000);
                }}
                className="py-2 bg-neutral-800 hover:bg-neutral-750 text-xs font-medium text-neutral-400 rounded-xl transition cursor-pointer"
              >
                Don't Allow
              </button>
              <button
                onClick={() => {
                  setShowContactsPermissionPrompt(false);
                  triggerBeep(600, 0.1);
                  executeContactsSyncAfterPermission();
                }}
                className="py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white rounded-xl transition cursor-pointer"
              >
                Allow Access
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
