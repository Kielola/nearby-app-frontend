/**
 * 👥 GLOBAL CONTACTS AND NEARBY INVITE DIALOG MODAL
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { Instagram, MessageCircle, Music, RefreshCw, Smile } from 'lucide-react';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function ContactsModal() {
  const {
    showContactsModal, setShowContactsModal, newContactName, setNewContactName, newContactPhone, setNewContactPhone, showAddContactForm, setShowAddContactForm, userUsername, contactsList, setContactsList, isRequestingContacts, setAudioFeedback, triggerBeep, saveContactsToFirestore, handleSyncContacts,
  } = useNearbyRuntime();

  return (
    <>
      {showContactsModal && (
        <div className="fixed inset-0 bg-neutral-950/85 backdrop-blur-md z-[1100] flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-[#161616] border border-neutral-800/80 rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] relative p-6 space-y-6 max-h-[85vh] overflow-y-auto scrollbar-thin">
            
            {/* Header row */}
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase font-medium tracking-widest text-[#0F8A5F] bg-[#0F8A5F]/10 px-3.5 py-1 rounded-full">
                Personal Invites
              </span>
              <button 
                onClick={() => {
                  setShowContactsModal(false);
                  triggerBeep(325, 0.05);
                }}
                className="text-neutral-400 hover:text-white text-xs bg-neutral-800/60 hover:bg-neutral-800 px-3.5 py-1.5 rounded-xl transition duration-150 cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Description Text */}
            <div className="text-center space-y-1">
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-tight">Your Block. Your People</h3>
              <p className="text-xs text-neutral-400 leading-normal max-w-[280px] mx-auto">
                Invite friends in your contact list to join your Nearby network o!
              </p>
            </div>

            {/* Shareable Invite Link Box */}
            <div className="space-y-2">
              <label className="block text-xs font-medium tracking-wider text-neutral-500 uppercase">
                Your Shareable invite Link
              </label>
              <div className="flex items-center space-x-1.5 bg-neutral-950 p-1.5 rounded-2xl border border-neutral-800/60 focus-within:border-[#0F8A5F] transition-colors">
                <input 
                  type="text" 
                  readOnly 
                  value={`${window.location.origin}/join/${userUsername || 'fasipelanre'}`}
                  className="bg-transparent text-xs text-neutral-300 flex-1 focus:outline-none pl-3 border-none select-all"
                />
                <button
                  onClick={() => {
                    const l = `${window.location.origin}/join/${userUsername || 'fasipelanre'}`;
                    navigator.clipboard.writeText(l);
                    setAudioFeedback("Link copied.");
                    setTimeout(() => setAudioFeedback(""), 3000);
                    triggerBeep(520, 0.08);
                  }}
                  className="bg-[#0F8A5F] hover:bg-[#0C7A53] hover:scale-[1.02] active:scale-95 text-xs font-medium text-white px-4 py-2 rounded-xl font-sans transition-all cursor-pointer shadow-md"
                >
                  Copy
                </button>
              </div>
            </div>

            {/* Platform Sharing Grid */}
            <div className="space-y-2.5">
              <label className="block text-xs font-medium tracking-wider text-neutral-500 uppercase">
                Share Link Via Platforms
              </label>
              <div className="grid grid-cols-4 gap-2 text-center text-xs font-medium">
                {/* WhatsApp */}
                <button
                  onClick={() => {
                    const l = `${window.location.origin}/join/${userUsername || 'fasipelanre'}`;
                    const text = `Connect with me on Nearby: ${l}`;
                    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                    setAudioFeedback("Opening WhatsApp...");
                    setTimeout(() => setAudioFeedback(""), 3000);
                    triggerBeep(580, 0.1);
                  }}
                  className="flex flex-col items-center space-y-1.5 p-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800/40 rounded-2xl hover:scale-[1.03] active:scale-95 hover:border-emerald-500/20 transition-all duration-200 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-[#0F8A5F] flex items-center justify-center text-white shadow-sm">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <span className="text-neutral-300 font-sans text-xs font-medium">WhatsApp</span>
                </button>

                {/* Snapchat */}
                <button
                  onClick={() => {
                    const l = `${window.location.origin}/join/${userUsername || 'fasipelanre'}`;
                    window.open(`https://www.snapchat.com/share?url=${encodeURIComponent(l)}`, '_blank');
                    setAudioFeedback("Opening Snapchat...");
                    setTimeout(() => setAudioFeedback(""), 3000);
                    triggerBeep(580, 0.1);
                  }}
                  className="flex flex-col items-center space-y-1.5 p-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800/40 rounded-2xl hover:scale-[1.03] active:scale-95 hover:border-neutral-500/30 transition-all duration-200 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-[#0F8A5F] flex items-center justify-center text-black shadow-sm">
                    <Smile className="w-4 h-4" />
                  </div>
                  <span className="text-neutral-300 font-sans text-xs font-medium">Snapchat</span>
                </button>

                {/* Instagram */}
                <button
                  onClick={() => {
                    const l = `${window.location.origin}/join/${userUsername || 'fasipelanre'}`;
                    navigator.clipboard.writeText(l);
                    setAudioFeedback("Copied! Opening Instagram...");
                    setTimeout(() => setAudioFeedback(""), 3500);
                    triggerBeep(580, 0.1);
                    window.open(`https://www.instagram.com/direct/inbox/`, '_blank');
                  }}
                  className="flex flex-col items-center space-y-1.5 p-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800/40 rounded-2xl hover:scale-[1.03] active:scale-95 hover:border-neutral-500/30 transition-all duration-200 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-[#0F8A5F] flex items-center justify-center text-white shadow-sm">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <span className="text-neutral-300 font-sans text-xs font-medium">Instagram</span>
                </button>

                {/* TikTok */}
                <button
                  onClick={() => {
                    const l = `${window.location.origin}/join/${userUsername || 'fasipelanre'}`;
                    navigator.clipboard.writeText(l);
                    setAudioFeedback("Copied! Opening TikTok...");
                    setTimeout(() => setAudioFeedback(""), 3500);
                    triggerBeep(580, 0.1);
                    window.open(`https://www.tiktok.com/`, '_blank');
                  }}
                  className="flex flex-col items-center space-y-1.5 p-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800/40 rounded-2xl hover:scale-[1.03] active:scale-95 hover:border-neutral-500/30 transition-all duration-200 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white shadow-sm border border-neutral-800">
                    <Music className="w-4 h-4" />
                  </div>
                  <span className="text-neutral-300 font-sans text-xs font-medium">TikTok</span>
                </button>
              </div>
            </div>

            {/* Personal Contacts List section */}
            <div className="space-y-3 pt-4 border-t border-neutral-800/60">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-medium tracking-wider text-neutral-500 uppercase">
                  Personal Contacts
                </label>
                <div className="flex space-x-1.5">
                  <button
                    onClick={() => {
                      setShowAddContactForm(!showAddContactForm);
                      triggerBeep(450, 0.05);
                    }}
                    className="text-xs bg-neutral-800 hover:bg-neutral-750 text-neutral-200 font-medium px-2.5 py-1.5 rounded-lg transition active:scale-95 border border-neutral-700/60 flex items-center space-x-1 cursor-pointer"
                  >
                    <span>{showAddContactForm ? 'Close' : '+ Add Contact'}</span>
                  </button>
                  <button
                    onClick={handleSyncContacts}
                    disabled={isRequestingContacts}
                    className="text-xs bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 font-medium px-2.5 py-1.5 rounded-lg transition active:scale-95 border border-emerald-500/20 flex items-center space-x-1 cursor-pointer"
                  >
                    <RefreshCw className={`w-2.5 h-2.5 ${isRequestingContacts ? 'animate-spin' : ''}`} />
                    <span>{isRequestingContacts ? 'Syncing...' : 'Sync Contacts'}</span>
                  </button>
                </div>
              </div>

              {/* Quick Add Contact Form */}
              {showAddContactForm && (
                <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800/60 space-y-3 animate-fade-in">
                  <h4 className="text-xs uppercase font-medium tracking-wider text-white">Add New Contact</h4>
                  <div className="space-y-2">
                    <input 
                      type="text" 
                      placeholder="Contact Name"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      className="w-full h-10 bg-neutral-900 border border-neutral-850 rounded-xl px-3.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#0F8A5F] transition-all font-sans"
                    />
                    <input 
                      type="tel" 
                      placeholder="Phone Number"
                      value={newContactPhone}
                      onChange={(e) => setNewContactPhone(e.target.value)}
                      className="w-full h-10 bg-neutral-900 border border-neutral-850 rounded-xl px-3.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#0F8A5F] transition-all "
                    />
                  </div>
                  <button
                    onClick={async () => {
                      if (!newContactName.trim() || !newContactPhone.trim()) {
                        setAudioFeedback("Please fill in all fields.");
                        setTimeout(() => setAudioFeedback(""), 2200);
                        return;
                      }
                      const newC = {
                        name: newContactName.trim(),
                        phone: newContactPhone.trim(),
                        nearby: Math.random() > 0.4
                      };
                      const updated = [newC, ...contactsList];
                      setContactsList(updated);
                      await saveContactsToFirestore(updated);
                      setNewContactName("");
                      setNewContactPhone("");
                      setShowAddContactForm(false);
                      setAudioFeedback(`Saved ${newC.name}.`);
                      setTimeout(() => setAudioFeedback(""), 3000);
                      triggerBeep(580, 0.1);
                    }}
                    className="w-full h-10 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white font-medium rounded-xl text-xs transition active:scale-95 cursor-pointer flex items-center justify-center shadow-md"
                  >
                    Save Contact to Address Book
                  </button>
                </div>
              )}

              {/* Scrollable list of contacts with premium rows */}
              <div className="space-y-2 max-h-[180px] overflow-y-auto scrollbar-thin">
                {contactsList.length === 0 ? (
                  <p className="text-xs text-neutral-500 text-center py-6">
                    Address book is empty. Sync contacts or add a contact to start.
                  </p>
                ) : (
                  contactsList.map((c, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-neutral-950 hover:bg-neutral-900/60 rounded-xl border border-neutral-800/40 transition-colors">
                      <div className="space-y-0.5">
                        <span className="text-xs font-medium text-white block">{c.name}</span>
                        <span className="text-xs text-neutral-500 ">{c.phone}</span>
                      </div>
                      {c.nearby ? (
                        <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-medium tracking-wide">
                          Nearby
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            const l = `${window.location.origin}/join/${userUsername || 'fasipelanre'}`;
                            const text = `Connect with me on Nearby: ${l}`;
                            setAudioFeedback(`Opening SMS to invite ${c.name}...`);
                            setTimeout(() => setAudioFeedback(""), 3000);
                            triggerBeep(520, 0.08);
                            window.open(`sms:${c.phone}?body=${encodeURIComponent(text)}`, '_blank');
                          }}
                          className="py-1 px-3 bg-[#0F8A5F]/10 hover:bg-[#0F8A5F]/20 text-xs font-medium text-[#0F8A5F] rounded-lg cursor-pointer transition active:scale-95"
                        >
                          Invite
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
