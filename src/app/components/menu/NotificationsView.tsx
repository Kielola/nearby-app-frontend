/**
 * Settings · notifications
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import { ChevronLeft, Compass, MapPin, MessageSquare, Radio, Sparkles, UserPlus } from 'lucide-react';
import CustomSwitch from './CustomSwitch';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function NotificationsView() {
  const {
    notifications,
    settingsSubView,
    setSettingsSubView,
    notifMessages,
    setNotifMessages,
    notifFriendRequests,
    setNotifFriendRequests,
    notifMeetups,
    setNotifMeetups,
    notifRatings,
    setNotifRatings,
    notifNearbyUsers,
    setNotifNearbyUsers,
    notifEvents,
    setNotifEvents,
    appTheme,
    triggerBeep,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'notifications' && (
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
                          <h2 className="text-3xl font-bold tracking-tight">Notifications</h2>
                          <p className="text-xs text-neutral-400 font-medium mt-0.5">Control when and how you are notified of neighborhood activities.</p>
                        </div>

                        <div className={`border rounded-3xl overflow-hidden shadow-sm ${
                          appTheme === 'dark' ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200/50'
                        }`}>
                          {/* Option 1: Messages */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <MessageSquare className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Direct Message DMs</span>
                                <span className="text-xs text-neutral-400 block">Tones and vibration for private text replies</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={notifMessages} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setNotifMessages(!notifMessages);
                              }} 
                            />
                          </div>

                          {/* Option 2: Friend Requests */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <UserPlus className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Connection Requests</span>
                                <span className="text-xs text-neutral-400 block">Alerts for inbound neighbor match invites</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={notifFriendRequests} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setNotifFriendRequests(!notifFriendRequests);
                              }} 
                            />
                          </div>

                          {/* Option 3: Meetups */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <MapPin className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Meetups Scheduling</span>
                                <span className="text-xs text-neutral-400 block">Coordination confirmations, active safety times</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={notifMeetups} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setNotifMeetups(!notifMeetups);
                              }} 
                            />
                          </div>

                          {/* Option 4: Ratings */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Sparkles className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Safety Star Ratings</span>
                                <span className="text-xs text-neutral-400 block">Alerts for trust endorsements on your profile</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={notifRatings} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setNotifRatings(!notifRatings);
                              }} 
                            />
                          </div>

                          {/* Option 5: Nearby Users */}
                          <div className={`h-[64px] px-4 flex items-center justify-between border-b ${
                            appTheme === 'dark' ? 'border-neutral-800/60' : 'border-neutral-100'
                          }`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Compass className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Nearby Proximity alerts</span>
                                <span className="text-xs text-neutral-400 block">Alert when a connection enters 500m radius</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={notifNearbyUsers} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setNotifNearbyUsers(!notifNearbyUsers);
                              }} 
                            />
                          </div>

                          {/* Option 6: Events */}
                          <div className={`h-[64px] px-4 flex items-center justify-between`}>
                            <div className="flex items-center space-x-3.5">
                              <div className="p-2.5 rounded-xl bg-neutral-500/10 text-neutral-500 dark:text-neutral-400">
                                <Radio className="w-4 h-4 animate-pulse" />
                              </div>
                              <div>
                                <span className="text-xs font-medium block">Local Broadcast Events</span>
                                <span className="text-xs text-neutral-400 block">Neighborhood safety bulletins and announcements</span>
                              </div>
                            </div>
                            <CustomSwitch 
                              checked={notifEvents} 
                              onChange={() => {
                                triggerBeep(450, 0.05);
                                setNotifEvents(!notifEvents);
                              }} 
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
    </>
  );
}
