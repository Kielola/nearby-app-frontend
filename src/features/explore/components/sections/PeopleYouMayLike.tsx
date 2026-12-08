/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion } from 'motion/react';
import { Check, CheckCheck, MapPin, MessageSquare, Plus, Sparkles } from 'lucide-react';

type Props = {
  triggerBeep: any;
  onViewNeighborProfile: any;
  onOpenNeighborChat: any;
  onAddFriend: any;
  friendRequests: any;
  friendIds: any;
  currentUser: any;
  appTheme: any;
  activeCategory: any;
  privacyFuzzyLocation: any;
  showToast: any;
  filteredNeighbors: any;
};

export default function PeopleYouMayLike(props: Props) {
  const { activeCategory, privacyFuzzyLocation, showToast, filteredNeighbors, appTheme, currentUser, friendIds, friendRequests, onAddFriend, onOpenNeighborChat, onViewNeighborProfile, triggerBeep } = props;

  return (
    <>
                {(activeCategory === 'All' || activeCategory === 'Proximity filter search') && filteredNeighbors.length > 0 && (
                  <section className="space-y-4">
                    <h2 className={`text-sm font-bold uppercase tracking-widest ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-400'}`}>
                      People You May Like
                    </h2>
                    
                    <div className="space-y-6">
                      {filteredNeighbors.map((nb) => {
                        const alreadyRequested = friendRequests.includes(nb.id);
                        const isFriend = (Array.isArray(friendIds) ? friendIds : []).includes(nb.id);
                        const mutualsCount = nb.interests?.filter(i => currentUser?.interests?.includes(i)).length || 0;
                        
                        return (
                          <motion.div
                            key={nb.id}
                            whileHover={{ y: -4 }}
                            className={`p-5 rounded-3xl border transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.01)] ${
                              appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150'
                            }`}
                          >
                            <div className="flex items-start space-x-4">
                              {/* Profile Photo 72px */}
                              <div className="relative w-[72px] h-[72px] shrink-0 cursor-pointer" onClick={() => onViewNeighborProfile?.(nb)}>
                                {nb.customProfilePhoto ? (
                                  <img src={nb.customProfilePhoto} alt={nb.name} className="w-full h-full rounded-full object-cover border-2 border-[#0F8A5F]" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className={`w-full h-full rounded-full ${nb.avatarColor || 'bg-neutral-200'} flex items-center justify-center text-3xl shadow-sm`}>
                                    {nb.avatarEmoji || '👤'}
                                  </div>
                                )}
                                {nb.verificationLevel === 'Verified' && (
                                  <span className="absolute -bottom-1 -right-1 bg-[#0F8A5F] text-white p-1 rounded-full border-2 border-white dark:border-neutral-900 shadow">
                                    <Check className="w-3 h-3" strokeWidth={3} />
                                  </span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <h3 className="font-semibold text-sm truncate leading-tight cursor-pointer hover:text-[#0F8A5F] transition" onClick={() => onViewNeighborProfile?.(nb)}>
                                    {nb.name}
                                  </h3>
                                  {/* A trust score used to sit here, defaulting to a
                                      perfect 5.0 for anyone who had never been rated —
                                      a fabricated rating printed next to a stranger's
                                      name on a card about meeting them in person. The
                                      score lives on the profile, next to the ratings
                                      it is calculated from, and only when it exists. */}
                                </div>
                                <p className="text-xs text-neutral-400 mt-0.5 font-sans">@{nb.username}</p>
                                
                                <div className="flex items-center space-x-2 mt-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                                  <span className="flex items-center text-[#0F8A5F]">
                                    <MapPin className="w-3.5 h-3.5 mr-0.5 animate-pulse" />
                                    {privacyFuzzyLocation 
                                      ? `~${Math.round(nb.distanceMeters / 100) * 100}m away (Fuzzed)` 
                                      : `${nb.distanceMeters}m away`
                                    }
                                  </span>
                                  <span>•</span>
                                  <span className="truncate">{nb.streetName || 'Nearby'}</span>
                                </div>
                              </div>
                            </div>

                            {nb.bio && (
                              <p className={`text-xs mt-3.5 leading-relaxed font-sans ${appTheme === 'dark' ? 'text-neutral-300' : 'text-neutral-600'}`}>
                                {nb.bio}
                              </p>
                            )}

                            {/* Interests tags */}
                            <div className="mt-4 space-y-2">
                              {mutualsCount > 0 && (
                                <p className="text-xs font-medium text-[#0F8A5F] flex items-center">
                                  <Sparkles className="w-3 h-3 mr-1 animate-spin-slow" />
                                  <span>{mutualsCount} Mutual Connections / Shared Interests</span>
                                </p>
                              )}
                              <div className="flex flex-wrap gap-1.5">
                                {nb.interests?.slice(0, 4).map((interest, i) => (
                                  <span key={i} className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${
                                    appTheme === 'dark'
                                      ? 'bg-neutral-950 border-neutral-800 text-neutral-400'
                                      : 'bg-neutral-50 border-neutral-150 text-neutral-600'
                                  }`}>
                                    {interest}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Actions buttons */}
                            <div className="flex items-center space-x-3.5 mt-4.5 pt-3.5 border-t border-neutral-100 dark:border-neutral-800/60">
                              <button
                                onClick={() => {
                                  onOpenNeighborChat(nb.id);
                                  triggerBeep(450, 0.05);
                                }}
                                className={`flex-1 h-11 rounded-xl text-xs font-medium transition flex items-center justify-center space-x-2 active:scale-95 cursor-pointer border ${
                                  appTheme === 'dark' 
                                    ? 'bg-neutral-950 border-neutral-800 hover:bg-neutral-850 text-neutral-300' 
                                    : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-700'
                                }`}
                              >
                                <MessageSquare className="w-4 h-4 text-neutral-400" />
                                <span>Message</span>
                              </button>

                              {alreadyRequested ? (
                                <button className="flex-1 h-11 bg-neutral-100/50 dark:bg-neutral-900/50 text-neutral-400 text-xs font-medium rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 cursor-not-allowed flex items-center justify-center space-x-1.5">
                                  <CheckCheck className="w-3.5 h-3.5 text-[#0F8A5F]" />
                                  <span>Pending...</span>
                                </button>
                              ) : isFriend ? (
                                <button className="flex-1 h-11 bg-[#0F8A5F]/10 text-[#0F8A5F] text-xs font-medium rounded-xl flex items-center justify-center space-x-1 cursor-default border border-[#0F8A5F]/15">
                                  <span>Connected 🤝</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    onAddFriend(nb.id);
                                    triggerBeep(520, 0.08);
                                    showToast(`Connect requested to ${nb.name}`);
                                  }}
                                  className="flex-1 h-11 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white text-xs font-medium rounded-xl transition cursor-pointer flex items-center justify-center space-x-1.5 active:scale-95 shadow shadow-[#0F8A5F]/10"
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>Connect</span>
                                </button>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </section>
                )}
    </>
  );
}
