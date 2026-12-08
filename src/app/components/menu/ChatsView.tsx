/**
 * Settings · chats
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { CheckCheck, ChevronLeft, Lock } from 'lucide-react';
import CustomSwitch from './CustomSwitch';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function ChatsView() {
  const {
    privacyDisappearing,
    setPrivacyDisappearing,
    gbAntiDelete,
    setGbAntiDelete,
    gbBlueTickOnReply,
    setGbBlueTickOnReply,
    settingsSubView,
    setSettingsSubView,
    setCustomAccentColor,
    customChatBg,
    setCustomChatBg,
    appTheme,
    triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'chats' && (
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
                          <h2 className="text-3xl font-bold tracking-tight font-display">Chats & Stealth</h2>
                          <p className="text-xs text-neutral-400 font-medium mt-0.5">Customize chat thread wallpaper skins, custom colors and GB privacy features.</p>
                        </div>

                        <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                          appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                        }`}>
                          {/* Option 1: Anti-Delete Messages */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5 pr-2">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Lock className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Anti-Delete Messages</span>
                                <span className="text-xs text-neutral-400 block">Keep original text even if sender deletes it</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={gbAntiDelete} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setGbAntiDelete(!gbAntiDelete);
                              }} 
                            />
                          </div>

                          {/* Option 2: Blue Tick on Reply */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5 pr-2">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <CheckCheck className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Blue Tick on Reply</span>
                                <span className="text-xs text-neutral-400 block">Only register blue read tick when you reply back</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={gbBlueTickOnReply} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setGbBlueTickOnReply(!gbBlueTickOnReply);
                              }} 
                            />
                          </div>

                          {/* Option 3: Disappearing Messaging select */}
                          <div className={`px-4 py-3 flex flex-col justify-center border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-1.5">Disappearing messaging history</label>
                            <select 
                              value={privacyDisappearing} 
                              onChange={(e) => {
                                setPrivacyDisappearing(e.target.value);
                                triggerBeep(450, 0.05);
                              }} 
                              className={`w-full bg-transparent border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium ${
                                appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-neutral-50 border-neutral-200 text-neutral-800'
                              }`}
                            >
                              <option value="Off">Off (Keep History Forever)</option>
                              <option value="24 Hours">24 Hours (Automatic Wipes)</option>
                              <option value="7 Days">7 Days (Weekly Purges)</option>
                            </select>
                          </div>

                          {/* Option 4: DM Wallpapers select */}
                          <div className={`px-4 py-3 flex flex-col justify-center border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <label className="text-xs font-medium uppercase tracking-wider text-neutral-400 block mb-1.5">Chat DM Wallpaper background</label>
                            <select 
                              value={customChatBg || "default"} 
                              onChange={(e) => {
                                setCustomChatBg(e.target.value);
                                triggerBeep(450, 0.05);
                              }} 
                              className={`w-full bg-transparent border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium ${
                                appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-neutral-50 border-neutral-200 text-neutral-800'
                              }`}
                            >
                              <option value="default">Default Neutral Texture</option>
                              <option value="safari">Lagos Sunset Orange</option>
                              <option value="mint">Emerald Oasis Mint</option>
                              <option value="lavender">Cosmic Lavender Purple</option>
                              <option value="charcoal">Deep Space Slate</option>
                            </select>
                          </div>

                          {/* The "Accent Color Theme" swatches used to sit here: six coloured
                                      circles (indigo, emerald, blue, rose, amber, purple)
                                      that called setCustomAccentColor. Nothing rendered
                                      that value — getAccentBg/Text/Border were exported by
                                      the controller and imported by no component — so the
                                      control changed nothing while telling the user it
                                      changed everything. A picker that does nothing is
                                      worse than no picker, and six accent colours is the
                                      opposite of one green accent. */}
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
