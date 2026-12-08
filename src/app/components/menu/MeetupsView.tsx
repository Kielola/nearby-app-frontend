/**
 * Settings · meetups
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { ChevronLeft, Shield } from 'lucide-react';
import { Meetup } from '../../../types';
import CustomSwitch from './CustomSwitch';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function MeetupsView() {
  const {
    meetups,
    settingsSubView,
    setSettingsSubView,
    appTheme,
    triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'meetups' && (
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
                          <h2 className="text-3xl font-bold tracking-tight font-display">Meetup Criteria</h2>
                          <p className="text-xs text-neutral-400 font-medium mt-0.5">Control Physical meetups criteria to guarantee safety rules.</p>
                        </div>

                        <div className={`p-5 rounded-3xl border space-y-4 ${
                          appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50 shadow-sm'
                        }`}>
                          <div className="flex items-center space-x-2">
                            <Shield className="text-emerald-500 w-4 h-4" />
                            <span className="text-xs font-medium">Proximity Safety Checks</span>
                          </div>

                          <p className="text-xs text-neutral-400 leading-normal font-sans">
                            Nearby recommends meeting up only at verified, crowded public spaces. We can automatically log meetup checkpoints with local public nodes for double safety assurance.
                          </p>

                          <div className="space-y-2 text-xs">
                            <div className={`p-3 rounded-xl flex items-center justify-between border ${
                              appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800' : 'bg-neutral-50 border-neutral-200'
                            }`}>
                              <div>
                                <span className="block font-medium text-xs">Require Verified Spots Only</span>
                                <span className="block text-xs text-neutral-400">Restricts meetup scheduling outside public points</span>
                              </div>
                              <CustomSwitch checked={true} onChange={() => triggerBeep(420, 0.05)} />
                            </div>

                            <div className={`p-3 rounded-xl flex items-center justify-between border ${
                              appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800' : 'bg-neutral-50 border-neutral-200'
                            }`}>
                              <div>
                                <span className="block font-medium text-xs">Pre-Share Coordinates Route</span>
                                <span className="block text-xs text-neutral-400">Share active walking vectors to trusted contacts</span>
                              </div>
                              <CustomSwitch checked={false} onChange={() => triggerBeep(420, 0.05)} />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
