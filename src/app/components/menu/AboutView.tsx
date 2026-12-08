/**
 * Settings · about
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Compass, FileText, Lock, Shield } from 'lucide-react';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function AboutView() {
  const {
    settingsSubView,
    setSettingsSubView,
    setAboutDetailModal,
    appTheme,
    triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'about' && (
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
                          <h2 className="text-3xl font-bold tracking-tight font-display">About Nearby</h2>
                          <p className="text-xs text-neutral-400 font-medium mt-0.5">Learn more about our local physical mesh-network grid standards.</p>
                        </div>

                        <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                          appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                        }`}>
                          {/* Option 1: Version */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Compass className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Grid Mesh Version</span>
                                <span className="text-xs text-neutral-400 block">Nearby proximity client protocol</span>
                              </div>
                            </div>
                            <span className="text-xs font-medium text-neutral-400">v2.4.0 (Build 904)</span>
                          </div>

                          {/* Option 2: Privacy Policy */}
                          <div 
                            onClick={() => {
                              triggerBeep(450, 0.05);
                              setAboutDetailModal('privacy');
                            }}
                            className={`h-[64px] px-4 flex items-center justify-between cursor-pointer border-b ${
                              appTheme === 'dark' ? 'border-neutral-800/60 hover:bg-white/5' : 'border-neutral-100 hover:bg-neutral-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Lock className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Privacy Policy</span>
                                <span className="text-xs text-neutral-400 block">Read how your offline-first profile coordinates stay safe</span>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-neutral-400" />
                          </div>

                          {/* Option 3: Terms of Service */}
                          <div 
                            onClick={() => {
                              triggerBeep(450, 0.05);
                              setAboutDetailModal('terms');
                            }}
                            className={`h-[64px] px-4 flex items-center justify-between cursor-pointer border-b ${
                              appTheme === 'dark' ? 'border-neutral-800/60 hover:bg-white/5' : 'border-neutral-100 hover:bg-neutral-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <FileText className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Terms of Grid Usage</span>
                                <span className="text-xs text-neutral-400 block">Nearby digital credentials agreement norms</span>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-neutral-400" />
                          </div>

                          {/* Option 4: Community Guidelines */}
                          <div 
                            onClick={() => {
                              triggerBeep(450, 0.05);
                              setAboutDetailModal('guidelines');
                            }}
                            className={`h-[64px] px-4 flex items-center justify-between cursor-pointer ${
                              appTheme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-neutral-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Shield className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Community Guidelines</span>
                                <span className="text-xs text-neutral-400 block">Trust score norms, respectful walk meets protocols</span>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-neutral-400" />
                          </div>
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
