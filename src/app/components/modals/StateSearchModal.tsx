/**
 * NIGERIAN STATES MAP CENTRAL ACCURACY LOCATOR SEARCH
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { Compass, Navigation, X } from 'lucide-react';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function StateSearchModal() {
  const {
    updatePresetWithCoordinates, neighbors, meetups, appTheme, setUserCoords, setGpsSynced, setSearchStateQuery, showStateSearchModal, setShowStateSearchModal, setAudioFeedback, theme,
  } = useNearbyRuntime();

  return (
    <>
      {showStateSearchModal && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-5">
          <div className={`p-6 rounded-3xl w-full max-w-sm space-y-6 border transition-all relative ${
            appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200 shadow-2xl'
          }`}>
            <button 
              onClick={() => {
                setShowStateSearchModal(false);
                setSearchStateQuery('');
              }}
              className="absolute top-4 right-4 p-1.5 rounded-full transition-all bg-neutral-800/10 dark:bg-neutral-800 hover:scale-105 active:scale-95 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Premium Animated Radar concentric tracker section */}
            <div className="flex flex-col items-center justify-center pt-2 space-y-3.5 relative overflow-hidden">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-emerald-500/10 border border-emerald-500/20 animate-ping" style={{ animationDuration: '3s' }} />
                <div className="absolute w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/30 animate-pulse" style={{ animationDuration: '2s' }} />
                <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.5)]">
                  <Compass className="w-5 h-5 text-white animate-spin-slow" />
                </div>
              </div>
              <div className="text-center space-y-1.5">
                <h3 className={`font-display font-semibold text-center text-lg uppercase tracking-tight ${theme.textMain}`}>
                  Sync Live GPS Tracker
                </h3>
                <p className={`text-xs text-center leading-relaxed max-w-[260px] mx-auto ${theme.textMuted}`}>
                  Establish high-accuracy satellite signal triangulation o! Nearby auto-tracks your coordinates to map out local streets, find active safe meetups, and connect with neighbors within walking distance.
                </p>
              </div>
            </div>

            {/* GPS accurate flashy pulsing button */}
            <div className="pt-2">
              <button
                onClick={async () => {
                  if (navigator.geolocation) {
                    setAudioFeedback("🛰️ Scanning satellite signals...");
                    
                    const triggerSuccess = async (p: GeolocationPosition) => {
                      const { latitude, longitude } = p.coords;
                      setUserCoords({ lat: latitude, lng: longitude });
                      setGpsSynced(true);
                      
                      const newP = await updatePresetWithCoordinates(latitude, longitude, true);
                      if (newP) {
                        setAudioFeedback(`🛰️ GPS snaps: ${newP.name}`);
                      } else {
                        setAudioFeedback("🛰️ Accurate GPS center enabled!");
                      }
                      
                      setShowStateSearchModal(false);
                      setSearchStateQuery('');
                      setTimeout(() => setAudioFeedback(''), 3000);
                    };

                    navigator.geolocation.getCurrentPosition(
                      triggerSuccess,
                      (err) => {
                        console.warn("High-accuracy teleporter GPS failed o, trying standard-accuracy backup:", err);
                        if (navigator.geolocation) {
                          navigator.geolocation.getCurrentPosition(
                            triggerSuccess,
                            (fbErr) => {
                              console.error("Backup teleporter standard GPS failed too:", fbErr);
                              setAudioFeedback("⚠️ Geolocation blocked or unavailable");
                              setTimeout(() => setAudioFeedback(''), 3500);
                            },
                            { enableHighAccuracy: false, timeout: 15000 }
                          );
                        } else {
                          setAudioFeedback("⚠️ Geolocation blocked or unavailable");
                          setTimeout(() => setAudioFeedback(''), 3500);
                        }
                      },
                      { enableHighAccuracy: true, timeout: 10000 }
                    );
                  } else {
                    setAudioFeedback("⚠️ Your device doesn't support GPS");
                    setTimeout(() => setAudioFeedback(''), 3000);
                  }
                }}
                className="w-full h-[58px] bg-gradient-to-r from-emerald-600 via-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-500 text-white font-bold rounded-2xl text-sm tracking-wider uppercase flex items-center justify-center space-x-2 cursor-pointer shadow-[0_8px_24px_rgba(37,99,235,0.35)] hover:shadow-[0_12px_32px_rgba(37,99,235,0.55)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 animate-pulse-slow"
              >
                <Navigation className="w-4 h-4 fill-white animate-pulse" />
                <span>ENABLE REAL-TIME GPS TRACKER</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
