/**
 * Settings · privacy
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { CheckCheck, ChevronLeft, Eye, MapPin, Radar, Shield, User } from 'lucide-react';
import CustomSwitch from './CustomSwitch';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function PrivacyView() {
  const {
    neighbors,
    gbFreezeLastSeen,
    setGbFreezeLastSeen,
    gbHideOnline,
    setGbHideOnline,
    settingsSubView,
    setSettingsSubView,
    privacyLocationVisibility,
    setPrivacyLocationVisibility,
    privacyReadReceipts,
    setPrivacyReadReceipts,
    privacyTrustedOnly,
    setPrivacyTrustedOnly,
    isUserVisibleOnRadar,
    setIsUserVisibleOnRadar,
    appTheme,
    triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'privacy' && (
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
                          <h2 className="text-3xl font-bold tracking-tight">Privacy Center</h2>
                          <p className="text-xs text-neutral-400 font-medium mt-0.5">Control your grid coordinates & proximity discovery preferences.</p>
                        </div>

                        <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                          appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                        }`}>
                          {/* Option 1: Location Visibility */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <MapPin className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Location Sharing</span>
                                <span className="text-xs text-neutral-400 block">Share your precise coordinates with near devices</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={privacyLocationVisibility} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setPrivacyLocationVisibility(!privacyLocationVisibility);
                              }} 
                            />
                          </div>

                          {/* Option 2: Radar Visibility */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Radar className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Radar Visibility</span>
                                <span className="text-xs text-neutral-400 block">Appear in neighboring radar proximity sweeps</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={isUserVisibleOnRadar} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setIsUserVisibleOnRadar(!isUserVisibleOnRadar);
                              }} 
                            />
                          </div>

                          {/* Option 3: Online Status */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Eye className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Show Active Status</span>
                                <span className="text-xs text-neutral-400 block">Show active connection lights on dashboard</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={!gbHideOnline} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setGbHideOnline(!gbHideOnline);
                              }} 
                            />
                          </div>

                          {/* Option 4: Read Receipts */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <CheckCheck className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Read Receipts</span>
                                <span className="text-xs text-neutral-400 block">Show double blue ticks when viewing DMs</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={privacyReadReceipts} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setPrivacyReadReceipts(!privacyReadReceipts);
                              }} 
                            />
                          </div>

                          {/* Option 5: Last Seen */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <User className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Show Last Seen Timeline</span>
                                <span className="text-xs text-neutral-400 block">Publish timeline of last active presence</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={!gbFreezeLastSeen} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setGbFreezeLastSeen(!gbFreezeLastSeen);
                              }} 
                            />
                          </div>

                          {/* Option 6: Trusted Only */}
                          <div className={`h-[64px] px-4 flex items-center justify-between`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Shield className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Trusted Connections Only</span>
                                <span className="text-xs text-neutral-400 block">Limit private DMs to accepted neighbors only</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={privacyTrustedOnly} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setPrivacyTrustedOnly(!privacyTrustedOnly);
                              }} 
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
