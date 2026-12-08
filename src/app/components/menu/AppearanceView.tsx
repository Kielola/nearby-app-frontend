/**
 * Settings · appearance
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { Check, ChevronLeft, Compass, Moon, Sun } from 'lucide-react';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function AppearanceView() {
  const {
    settingsSubView,
    setSettingsSubView,
    appearanceMode,
    setAppearanceMode,
    appTheme,
    triggerBeep,
    theme,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'appearance' && (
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
                          <h2 className="text-3xl font-bold tracking-tight font-display">Appearance</h2>
                          <p className="text-xs text-neutral-400 font-medium mt-0.5">Configure theme appearance layouts according to light comfort.</p>
                        </div>

                        <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                          appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                        }`}>
                          {/* Option 1: Light Theme */}
                          <div 
                            onClick={() => {
                              triggerBeep(420, 0.05);
                              setAppearanceMode('light');
                            }}
                            className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition ${
                              appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                            }`}
                          >
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Sun className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Light Theme</span>
                                <span className="text-xs text-neutral-400 block">Clean, high-contrast crisp day design</span>
                              </div>
                            </div>
                            {appearanceMode === 'light' && <Check className="w-4.5 h-4.5 text-emerald-500 shrink-0" />}
                          </div>

                          {/* Option 2: Dark Theme */}
                          <div 
                            onClick={() => {
                              triggerBeep(420, 0.05);
                              setAppearanceMode('dark');
                            }}
                            className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition ${
                              appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                            }`}
                          >
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Moon className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Dark Slate Theme</span>
                                <span className="text-xs text-neutral-400 block">Eye-safe slate twilight night visual theme</span>
                              </div>
                            </div>
                            {appearanceMode === 'dark' && <Check className="w-4.5 h-4.5 text-emerald-500 shrink-0" />}
                          </div>

                          {/* Option 3: System Theme */}
                          <div 
                            onClick={() => {
                              triggerBeep(420, 0.05);
                              setAppearanceMode('system');
                            }}
                            className="h-[64px] px-4 flex items-center justify-between cursor-pointer transition hover:bg-neutral-100/40 dark:hover:bg-white/5"
                          >
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Compass className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">System Default</span>
                                <span className="text-xs text-neutral-400 block">Matches device settings schedule automatically</span>
                              </div>
                            </div>
                            {appearanceMode === 'system' && <Check className="w-4.5 h-4.5 text-emerald-500 shrink-0" />}
                          </div>
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
