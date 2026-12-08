/**
 * 📝 NEW CUSTOM EDIT PROFILE DIALOG MODAL (NEARBY COHESIVE STYLE)
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { db, doc, setDoc } from '../../../firebase';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function EditProfileModal() {
  const {
    neighbors, userDisplayName, setUserDisplayName, userUsername, setUserUsername, userBio, setUserBio, userWebsite, setUserWebsite, userAgeRange, setUserAgeRange, userGender, setUserGender, userInterests, setUserInterests, userCommunities, showEditProfileModal, setShowEditProfileModal, currentUser, setAudioFeedback, triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
      {showEditProfileModal && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="p-6 rounded-[2.5rem] w-full max-w-sm border transition-all space-y-4 bg-neutral-900 border-neutral-800 shadow-2xl">
            <div className="flex justify-between items-center">
              <span className="font-bold text-sm tracking-tight text-white flex items-center space-x-1.5">
                <span>📝 Edit Proximity Profile</span>
              </span>
              <button 
                onClick={() => setShowEditProfileModal(false)}
                className="p-1 px-2.5 bg-neutral-800 text-neutral-400 hover:text-white rounded-lg text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
            
            <div className="space-y-3.5 font-sans">
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-0.5">Full Name</label>
                <input 
                  type="text"
                  value={userDisplayName}
                  onChange={(e) => setUserDisplayName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  placeholder="e.g. Lanre Fasipe"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-0.5">Username Handle</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-neutral-500 text-xs ">@</span>
                  <input 
                    type="text"
                    value={userUsername}
                    onChange={(e) => setUserUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-7 pr-3 py-2 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none font-medium"
                    placeholder="e.g. fashfos"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-0.5">Grid Website/Link</label>
                <input 
                  type="text"
                  value={userWebsite}
                  onChange={(e) => setUserWebsite(e.target.value.toLowerCase())}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none "
                  placeholder="e.g. foslibrary.com.ng"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-0.5">Bio / Agriculture Metier (Linebreaks Supported)</label>
                <textarea 
                  rows={2}
                  value={userBio}
                  onChange={(e) => setUserBio(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none leading-relaxed"
                  placeholder="Tell neighbors your story o..."
                />
              </div>

              {/* Age Range & Gender */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-0.5">Age Range</label>
                  <select
                    value={userAgeRange}
                    onChange={(e) => setUserAgeRange(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none font-sans"
                  >
                    <option value="18-24">18-24 years</option>
                    <option value="25-34">25-34 years</option>
                    <option value="35-44">35-44 years</option>
                    <option value="45+">45+ years</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-0.5">Gender</label>
                  <select
                    value={userGender}
                    onChange={(e) => setUserGender(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:ring-1 focus:ring-emerald-500 focus:outline-none font-sans"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>

              {/* Interests multi-select tags */}
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-1">Your Interests (Tap to Toggle)</label>
                <div className="flex flex-wrap gap-1">
                  {[
 '📚 Study Partner',
 '🏃 Stroll Buddy',
 '💼 Business Networking',
 '🏋️ Gym Partner',
 '🎮 Gaming Buddy',
 '🙏 Christian Faith Discussion',
 '🙏 Muslim Faith Discussion',
 '🎨 Creative Collaboration',
 '🍲 Food Hangout',
 '🌍 New In Town'
                  ].map(interest => {
                    const isSel = userInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => {
                          triggerBeep(450, 0.04);
                          if (isSel) {
                            setUserInterests(userInterests.filter(i => i !== interest));
                          } else {
                            setUserInterests([...userInterests, interest]);
                          }
                        }}
                        className={`px-2 py-1 rounded-lg text-xs font-medium transition-all border outline-none cursor-pointer ${
                          isSel 
                            ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300' 
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={async () => {
                if (currentUser) {
                  try {
                    const userDocRef = doc(db, 'users', currentUser.uid);
                    await setDoc(userDocRef, {
                      name: userDisplayName,
                      username: userUsername,
                      website: userWebsite,
                      bio: userBio,
                      ageRange: userAgeRange,
                      gender: userGender,
                      interests: userInterests,
                      communities: userCommunities,
                      updatedAt: new Date().toISOString()
                    }, { merge: true });
                    setAudioFeedback("Profile updated.");
                  } catch (e) {
                    console.error("Profile save error:", e);
                    setAudioFeedback("Error saving profile.");
                  }
                  setTimeout(() => setAudioFeedback(""), 4000);
                }
                setShowEditProfileModal(false);
                triggerBeep(520, 0.1);
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl tracking-wider uppercase shadow-md active:scale-95 transition cursor-pointer"
            >
              ✓ Save Custom Grid Info
            </button>
          </div>
        </div>
      )}
    </>
  );
}
