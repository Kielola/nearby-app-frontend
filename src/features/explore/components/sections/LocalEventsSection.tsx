/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { auth, db, doc, setDoc } from '../../../../firebase';
import { motion } from 'motion/react';
import { Bookmark, MapPin } from 'lucide-react';

type Props = {
  triggerBeep: any;
  currentUser: any;
  appTheme: any;
  activeCategory: any;
  showToast: any;
  handleSavePost: any;
  filteredEvents: any;
};

export default function LocalEventsSection(props: Props) {
  const { activeCategory, showToast, handleSavePost, filteredEvents, appTheme, currentUser, triggerBeep } = props;

  return (
    <>
                {(activeCategory === 'All' || activeCategory === 'MeetUps') && filteredEvents.length > 0 && (
                  <section className="space-y-4">
                    <h2 className={`text-sm font-bold uppercase tracking-widest ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-400'}`}>
                      📅 Local Activities & Events
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {filteredEvents.map((post) => {
                        const hasSaved = post.saves?.includes(auth.currentUser?.uid || 'user') || false;
                        return (
                          <motion.div
                            key={post.id}
                            whileHover={{ y: -4 }}
                            className={`rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between ${
                              appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150'
                            }`}
                          >
                            <div className="h-44 relative bg-neutral-200">
                              <img src={post.mediaUrl || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&auto=format&fit=crop'} alt="Banner" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"></div>
                              
                              <button
                                onClick={() => {
                                  handleSavePost(post.id);
                                  triggerBeep(420, 0.05);
                                }}
                                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition backdrop-blur-md cursor-pointer border border-white/10"
                              >
                                <Bookmark className={`w-4 h-4 ${hasSaved ? 'fill-[#0F8A5F] text-[#0F8A5F]' : ''}`} />
                              </button>
                              <span className="absolute bottom-3 left-3 text-xs bg-[#0F8A5F] text-white font-medium px-2.5 py-1 rounded-md uppercase tracking-wider">
                                📅 Activities
                              </span>
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                              <div className="space-y-2">
                                <h3 className={`font-semibold text-sm leading-snug line-clamp-2 ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                                  {post.content}
                                </h3>
                                <div className="flex items-center space-x-3 text-xs font-medium text-neutral-400">
                                  <span className="flex items-center text-[#0F8A5F]">
                                    <MapPin className="w-3.5 h-3.5 mr-0.5 animate-pulse" />
                                    {post.streetName}
                                  </span>
                                  <span>•</span>
                                  <span>{post.timestamp || 'Today'}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-3 border-t border-neutral-100 dark:border-neutral-800/60">
                                <span className="text-xs font-medium text-neutral-500">🙋‍♂️ Dynamic local meetup</span>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(`Meetup invitation: ${post.content} at ${post.streetName}`);
                                    showToast("Event details copied to clipboard!");
                                    triggerBeep(520, 0.05);
                                  }}
                                  className="h-8 px-4 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white rounded-lg text-xs font-medium transition active:scale-95"
                                >
                                  Meetup
                                </button>
                              </div>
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
