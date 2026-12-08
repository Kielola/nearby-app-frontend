/**
 * Settings · main
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { Bell, ChevronRight, Gift, HelpCircle, Info, Lock, LogOut, MapPin, MessageSquare, Palette, Radar, Search, ShieldAlert, Trash2, User } from 'lucide-react';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function MainSettingsView() {
  const {
    setShowNotificationsModal,
    notifications,
    unreadNotificationsCount,
    setShowInstagramProfile,
    userDisplayName,
    userUsername,
    setShowHelpModal,
    setShowEditProfileModal,
    customProfilePhoto,
    userStatusText,
    meetups,
    settingsSubView,
    setSettingsSubView,
    setConfirmDeleteAccount,
    currentUser,
    appTheme,
    logoutUser,
    triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'main' && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                      >
                        {/* HEADER */}
                        <div className="flex justify-between items-center text-left">
                          <div>
                            <h2 className="text-3xl font-bold tracking-tight font-display">Settings</h2>
                            <p className="text-xs text-neutral-400 font-medium mt-0.5">Manage your Nearby experience.</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            {/* Notification Bell Button */}
                            <button
                              onClick={() => {
                                triggerBeep(450, 0.05);
                                setShowNotificationsModal(true);
                              }}
                              className={`p-2.5 rounded-full transition active:scale-95 relative cursor-pointer ${
                                appTheme === 'dark' ? 'bg-neutral-850 text-neutral-300 hover:bg-neutral-800' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                              }`}
                              title="Notifications Center"
                            >
                              <Bell className="w-4 h-4" />
                              {unreadNotificationsCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white ring-2 ring-neutral-900">
                                  {unreadNotificationsCount}
                                </span>
                              )}
                            </button>

                            <button 
                              onClick={() => {
                                triggerBeep(450, 0.05);
                                setShowHelpModal(true);
                              }}
                              className={`p-2.5 rounded-full transition active:scale-95 cursor-pointer ${
                                appTheme === 'dark' ? 'bg-neutral-850 text-neutral-300 hover:bg-neutral-800' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                              }`}
                              title="Search Help"
                            >
                              <Search className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* PROFILE CARD */}
                        <div 
                          onClick={() => {
                            setShowInstagramProfile(true);
                            triggerBeep(520, 0.08);
                          }}
                          className={`p-5 rounded-3xl border flex items-center justify-between cursor-pointer transition active:scale-98 shadow-sm hover:shadow-md ${
                            appTheme === 'dark' 
                              ? 'bg-neutral-900/60 border-neutral-800 backdrop-blur-md' 
                              : 'bg-white border-neutral-200/50 shadow-soft-sm'
                          }`}
                        >
                          <div className="flex items-center space-x-4 min-w-0">
                            {/* Large Profile Picture */}
                            <div className="relative shrink-0">
                              {customProfilePhoto ? (
                                <div className="p-[2.5px] bg-gradient-to-tr from-[#0F8A5F] via-[#0F8A5F] to-[#0F8A5F] rounded-full">
                                  <img 
                                    src={customProfilePhoto} 
                                    alt="my custom profile" 
                                    className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-neutral-900"
                                  />
                                </div>
                              ) : currentUser?.photoURL ? (
                                <div className="p-[2.5px] bg-gradient-to-tr from-[#0F8A5F] via-[#0F8A5F] to-[#0F8A5F] rounded-full">
                                  <img 
                                    src={currentUser.photoURL} 
                                    alt="google profile" 
                                    referrerPolicy="no-referrer"
                                    className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-neutral-900"
                                  />
                                </div>
                              ) : (
                                <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-inner">
                                  🙋‍♂️
                                </div>
                              )}
                              <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#0F8A5F] border-2 border-white dark:border-neutral-900 rounded-full shadow-md" />
                            </div>

                            {/* Info */}
                            <div className="min-w-0 text-left">
                              <h4 className="font-semibold text-base tracking-tight truncate flex items-center space-x-1.5">
                                <span>{userDisplayName}</span>
                                {/* An "ACTIVE" pill sat here permanently. It is your own
                                    profile — of course you are active, you are looking at
                                    it. It competed for space with the Edit Profile button
                                    and clipped to "ACTIV". */}

                              </h4>
                              <p className="text-xs text-neutral-400 mt-0.5">@{userUsername}</p>
                              {/* Quotes around an empty status render as "" — two
                                  stray marks under the handle. Say nothing instead. */}
                              {userStatusText?.trim() && (
                                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 truncate max-w-[190px] italic">
                                  {userStatusText}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerBeep(450, 0.05);
                                setShowEditProfileModal(true);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition active:scale-95 ${
                                appTheme === 'dark' ? 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200' : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                              }`}
                            >
                              Edit Profile
                            </button>
                            <ChevronRight className="w-4 h-4 text-neutral-400" />
                          </div>
                        </div>

                        {/* SETTING GROUP 1: PERSONAL & SECURITY */}
                        <div className="space-y-2 text-left">
                          <span className="text-xs font-medium uppercase tracking-wider text-neutral-400 px-1">Account & Privacy</span>
                          <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                            appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                          }`}>
                            {/* Row 1: Account (Edit Profile) */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setShowEditProfileModal(true);
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <User className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Account Info</span>
                                  <span className="text-xs text-neutral-400 block">Edit name, avatar, website, and bio biography</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>

                            {/* Row 2: Privacy */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('privacy');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <Lock className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Privacy & Security</span>
                                  <span className="text-xs text-neutral-400 block">Location visibility, radar ghost, read receipts</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>

                            {/* Row 3: Notifications */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('notifications');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-neutral-50'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <Bell className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Notifications</span>
                                  <span className="text-xs text-neutral-400 block">Alert sound preferences, alerts toggles</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>
                          </div>
                        </div>

                        {/* SETTING GROUP 2a: REWARDS */}
                        <div className="space-y-2 text-left">
                          <span className="text-xs font-medium uppercase tracking-wider text-neutral-400 px-1">Rewards & Growth</span>
                          <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                            appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                          }`}>
                            {/* Row 1: Referral programme hub */}
                            <div
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('referrals');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-neutral-50'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <Gift className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Rewards & Invites</span>
                                  <span className="text-xs text-neutral-400 block">Invite friends, milestones, area challenge, earnings</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>
                          </div>
                        </div>

                        {/* SETTING GROUP 2: DISCOVERY & UTILITIES */}
                        <div className="space-y-2 text-left">
                          <span className="text-xs font-medium uppercase tracking-wider text-neutral-400 px-1">Connection & Proximity</span>
                          <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                            appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                          }`}>
                            {/* Row 1: Radar */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('radar');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <Radar className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Radar Configuration</span>
                                  <span className="text-xs text-neutral-400 block">Proximity scans, range limits, background grid</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>

                            {/* Row 2: Meetups */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('meetups');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <MapPin className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Meetups & Safe Spots</span>
                                  <span className="text-xs text-neutral-400 block">Physical meetup criteria, safe spots mapping</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>

                            {/* Row 3: Chats */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('chats');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-neutral-50'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <MessageSquare className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Chats Customizer & Stealth</span>
                                  <span className="text-xs text-neutral-400 block">Wallpapers, color accents, advanced anti-delete</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>
                          </div>
                        </div>

                        {/* SETTING GROUP 3: SYSTEM PREFERENCES */}
                        <div className="space-y-2 text-left">
                          <span className="text-xs font-medium uppercase tracking-wider text-neutral-400 px-1">Personalization & Info</span>
                          <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                            appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                          }`}>
                            {/* Row 1: Appearance */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('appearance');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <Palette className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Appearance Theme</span>
                                  <span className="text-xs text-neutral-400 block">Light, Dark, or System mode choice</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>

                            {/* Row 2: Help */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setShowHelpModal(true);
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5 border-b border-neutral-800/60' : 'hover:bg-neutral-50 border-b border-neutral-100'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <HelpCircle className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">Help & Community support</span>
                                  <span className="text-xs text-neutral-400 block">FAQ forums, feedback submission, report grid errors</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>

                            {/* Row 3: About */}
                            <div 
                              onClick={() => {
                                triggerBeep(420, 0.05);
                                setSettingsSubView('about');
                              }}
                              className={`h-[64px] px-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${
                                appTheme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-neutral-50'
                              }`}
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                  <Info className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-medium block">About Nearby</span>
                                  <span className="text-xs text-neutral-400 block">Version, policies, guidelines</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-neutral-400" />
                            </div>
                          </div>
                        </div>

                        {/* DANGER ZONE - EXPANDED APPLE RED CARD */}
                        <div className="space-y-2 text-left">
                          <span className="text-xs font-medium uppercase tracking-wider text-red-500 px-1">Danger Zone</span>
                          <div className={`p-4 border rounded-3xl space-y-4 shadow-sm bg-gradient-to-br ${
                            appTheme === 'dark' 
                              ? 'from-red-950/25 to-neutral-900/40 border-red-950 text-neutral-300' 
                              : 'from-red-50/40 to-white border-red-100 text-neutral-700'
                          }`}>
                            <div className="flex items-start space-x-3">
                              <ShieldAlert className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                              <div>
                                <p className="text-xs font-medium text-red-500">Caution Account Area</p>
                                <p className="text-xs text-neutral-400 leading-normal mt-0.5">
                                  Logging out removes active local node session caches. Deleting account is irreversible and removes your safety scores and grid credentials.
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2">
                              <button
                                onClick={() => {
                                  triggerBeep(420, 0.05);
                                  logoutUser();
                                }}
                                className={`py-3 text-xs font-medium rounded-xl border flex items-center justify-center space-x-1.5 cursor-pointer transition active:scale-95 ${
                                  appTheme === 'dark' 
                                    ? 'bg-neutral-900 border-neutral-800 hover:bg-neutral-800 hover:text-white' 
                                    : 'bg-white border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900'
                                }`}
                              >
                                <LogOut className="w-3.5 h-3.5" />
                                <span>Log Out</span>
                              </button>

                              <button
                                onClick={() => {
                                  triggerBeep(350, 0.15);
                                  setConfirmDeleteAccount(true);
                                }}
                                className="py-3 text-xs font-medium text-white bg-red-600 hover:bg-red-500 rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer transition active:scale-95 shadow-sm"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Profile</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
