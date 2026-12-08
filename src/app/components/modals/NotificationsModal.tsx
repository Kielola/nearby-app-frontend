/**
 * 🔔 PREMIUM REDESIGNED NOTIFICATIONS CENTER OVERLAY
 *
 * Extracted from SecondaryModals, which had grown to a single 2,500-line
 * component holding thirteen unrelated pop-ups. Behaviour is unchanged: this
 * is the same markup, reading the same runtime values by the same names.
 */
import { motion } from 'motion/react';
import { Bell, Check, Heart, MapPin, MessageSquare, Star, Trash2, UserPlus } from 'lucide-react';
import { AppNotification } from '../../../firebase';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function NotificationsModal() {
  const {
    setActiveTab, showNotificationsModal, setShowNotificationsModal, notifications, handleMarkAllNotificationsRead, handleClearAllNotifications, handleDeleteNotification, handleToggleReadNotification, getGroupedNotifications, triggerBeep, theme,
  } = useNearbyRuntime();

  return (
    <>
      {showNotificationsModal && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="p-6 bg-[#0E1015] border border-neutral-800/80 rounded-[2.5rem] w-full max-w-sm space-y-4 max-h-[85%] overflow-hidden shadow-2xl flex flex-col font-sans"
          >
            {/* Header section with actions */}
            <div className="flex justify-between items-center pb-2 border-b border-neutral-800/60 flex-shrink-0">
              <div className="flex items-center space-x-2 text-left">
                <Bell className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm text-white tracking-tight">Notification Center</span>
              </div>
              <button 
                onClick={() => {
                  triggerBeep(450, 0.05);
                  setShowNotificationsModal(false);
                }}
                className="text-xs text-neutral-400 hover:text-white bg-neutral-800/60 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-neutral-800 transition active:scale-95 font-medium"
              >
                Close
              </button>
            </div>

            {/* Quick bulk actions bar */}
            {notifications.length > 0 && (
              <div className="flex justify-between items-center text-xs uppercase tracking-wider text-neutral-400 py-1 bg-white/5 px-4 rounded-2xl border border-white/5 flex-shrink-0">
                <button
                  onClick={handleMarkAllNotificationsRead}
                  className="hover:text-emerald-400 transition font-bold cursor-pointer"
                >
                  Mark all read ✓
                </button>
                <div className="w-1 h-1 rounded-full bg-neutral-700" />
                <button
                  onClick={handleClearAllNotifications}
                  className="hover:text-red-400 transition font-bold cursor-pointer"
                >
                  Delete all ✕
                </button>
              </div>
            )}

            {/* Notifications Scrollable area grouped by Today, Yesterday, Earlier */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4 scrollbar-thin text-left">
              {notifications.length === 0 ? (
                /* Premium Empty State */
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 animate-fade-in">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/10 blur-xl animate-pulse" />
                    <div className="w-16 h-16 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
                      <Bell className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="space-y-1 max-w-[200px] mx-auto">
                    <p className="text-xs font-medium text-white">All clean, my neighbor!</p>
                    <p className="text-xs text-neutral-500 font-medium">You have no neighborhood alerts or activity notifications right now.</p>
                  </div>
                </div>
              ) : (() => {
                const grouped = getGroupedNotifications();
                
                const renderNotificationCard = (notif: AppNotification) => {
                  // Determine icon and theme color
                  let iconElement = <Bell className="w-3.5 h-3.5 text-emerald-400" />;
                  let bgIconClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                  
                  if (notif.type === 'friend_request') {
                    iconElement = <UserPlus className="w-3.5 h-3.5 text-red-400" />;
                    bgIconClass = 'bg-red-500/10 text-red-400 border-red-500/20';
                  } else if (notif.type === 'message') {
                    iconElement = <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />;
                    bgIconClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                  } else if (notif.type === 'meetup') {
                    iconElement = <MapPin className="w-3.5 h-3.5 text-emerald-400" />;
                    bgIconClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                  } else if (notif.type === 'rating') {
                    iconElement = <Star className="w-3.5 h-3.5 text-[#0F8A5F] fill-[#0F8A5F]/20" />;
                    bgIconClass = 'bg-[#0F8A5F]/10 text-[#0F8A5F] border-[#0F8A5F]/20';
                  } else if (notif.type === 'post_like') {
                    iconElement = <Heart className="w-3.5 h-3.5 text-[#0F8A5F]" />;
                    bgIconClass = 'bg-[#0F8A5F]/10 text-[#0F8A5F] border-[#0F8A5F]/20';
                  }

                  // Relative time helper
                  const getRelativeTimeStr = (isoString?: string) => {
                    if (!isoString) return '';
                    const msec = Date.now() - new Date(isoString).getTime();
                    const secs = Math.floor(msec / 1000);
                    if (secs < 60) return 'Just now';
                    const mins = Math.floor(secs / 60);
                    if (mins < 60) return `${mins}m ago`;
                    const hrs = Math.floor(mins / 60);
                    if (hrs < 24) return `${hrs}h ago`;
                    return new Date(isoString).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                  };

                  return (
                    <motion.div
                      layout
                      key={notif.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={`p-4 rounded-[1.25rem] border flex items-start justify-between space-x-3 transition duration-200 relative group overflow-hidden ${
                        notif.isUnread 
                          ? 'bg-[#141822] border-emerald-500/20 shadow-sm shadow-emerald-500/5' 
                          : 'bg-neutral-900/40 border-neutral-850'
                      }`}
                    >
                      {/* Left Side: Avatar with miniature type badge */}
                      <div className="relative shrink-0 mt-0.5">
                        <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-750 flex items-center justify-center text-xl shadow-inner select-none">
                          {/* Locate neighbor's real emoji or display letter */}
                          {notif.senderName ? notif.senderName.substring(0, 2) : '🔔'}
                        </div>
                        {/* Type Icon Badge */}
                        <div className={`absolute -bottom-1 -right-1 p-1 rounded-full border shadow-sm ${bgIconClass}`}>
                          {iconElement}
                        </div>
                      </div>

                      {/* Middle: Content details */}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-white leading-none tracking-tight">
                            {notif.title}
                          </span>
                          <span className="text-xs text-neutral-500 ">
                            {getRelativeTimeStr(notif.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 font-sans leading-normal line-clamp-2">
                          {notif.message}
                        </p>
                        
                        {/* Interactive Match Button if Friend request */}
                        {notif.type === 'friend_request' && (
                          <div className="pt-1.5 flex items-center space-x-2">
                            <button
                              onClick={() => {
                                triggerBeep(520, 0.05);
                                setShowNotificationsModal(false);
                                setActiveTab('chat');
                              }}
                              className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium text-xs uppercase tracking-wider cursor-pointer"
                            >
                              Check requests
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Right Side: Swipe / Quick Trigger Action Panel */}
                      <div className="flex flex-col space-y-1.5 shrink-0 self-center pl-1 opacity-60 hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleToggleReadNotification(notif.id, notif.isUnread)}
                          className="p-1 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-emerald-400 transition cursor-pointer"
                          title={notif.isUnread ? "Mark as Read" : "Mark as Unread"}
                        >
                          <Check className={`w-3.5 h-3.5 ${notif.isUnread ? 'text-emerald-400' : 'text-neutral-500'}`} />
                        </button>
                        <button
                          onClick={() => handleDeleteNotification(notif.id)}
                          className="p-1 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-red-400 transition cursor-pointer"
                          title="Delete notification"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-neutral-500 hover:text-red-400" />
                        </button>
                      </div>
                    </motion.div>
                  );
                };

                return (
                  <div className="space-y-4">
                    {/* TODAY SECTION */}
                    {grouped.today.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs uppercase tracking-wider text-neutral-500 font-medium block px-1">
                          Today
                        </span>
                        <div className="space-y-2">
                          {grouped.today.map(renderNotificationCard)}
                        </div>
                      </div>
                    )}

                    {/* YESTERDAY SECTION */}
                    {grouped.yesterday.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs uppercase tracking-wider text-neutral-500 font-medium block px-1">
                          Yesterday
                        </span>
                        <div className="space-y-2">
                          {grouped.yesterday.map(renderNotificationCard)}
                        </div>
                      </div>
                    )}

                    {/* EARLIER SECTION */}
                    {grouped.earlier.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs uppercase tracking-wider text-neutral-500 font-medium block px-1">
                          Earlier
                        </span>
                        <div className="space-y-2">
                          {grouped.earlier.map(renderNotificationCard)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
