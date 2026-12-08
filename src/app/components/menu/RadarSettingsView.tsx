/**
 * Settings · radar
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { ChevronLeft, Radar } from 'lucide-react';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function RadarSettingsView() {
  const {
    neighbors,
    settingsSubView,
    setSettingsSubView,
    appTheme,
    triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'radar' && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6 text-left"
                      >
                        <button 
                          onClick={() => {
                            triggerBeep(450, 0.05);
                            setSettingsSubView('main');
                          }}
                          className="flex items-center space-x-1.5 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white text-xs font-medium py-1 select-none"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>Back to Settings</span>
                        </button>

                        <div>
                          <h2 className="text-3xl font-bold tracking-tight">Radar Settings</h2>
                          <p className="text-xs text-neutral-400 font-medium mt-0.5">Customize nearby neighbor scan sweeps and walking range caps.</p>
                        </div>

                        <div className={`p-5 rounded-3xl space-y-4 border ${
                          appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50 shadow-sm'
                        }`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Radar className="w-4 h-4 text-[#0F8A5F]" />
                              <span className="text-xs font-medium">Proximity Scan Ranges</span>
                            </div>
                            <span className="text-xs text-[#0F8A5F] font-medium bg-[#0F8A5F]/10 px-2 py-0.5 rounded-full">ACTIVE</span>
                          </div>

                          <p className="text-xs text-neutral-400 leading-normal font-sans">
                            Configuring a smaller walking sweep radius decreases signal consumption and shows localized neighbors closer to your real-world coordinates.
                          </p>

                          <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                            {[
                              { label: "100m Proximity", sub: "Urban Close" },
                              { label: "1km Area", sub: "Standard Walking" },
                              { label: "5km Region", sub: "Wide Sweep" }
                            ].map((item, idx) => (
                              <div 
                                key={idx}
                                onClick={() => triggerBeep(480 + (idx * 30), 0.08)}
                                className={`p-3 rounded-xl border cursor-pointer transition duration-200 hover:scale-[1.02] ${
                                  idx === 1 
                                    ? 'border-[#0F8A5F] bg-[#0F8A5F]/10 text-[#0F8A5F] font-bold' 
                                    : (appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300' : 'bg-neutral-50 border-neutral-200 hover:border-neutral-300 text-neutral-700')
                                }`}
                              >
                                <span className="block text-xs font-medium">{item.label}</span>
                                <span className="block text-xs text-neutral-400 mt-0.5 font-sans font-medium">{item.sub}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
