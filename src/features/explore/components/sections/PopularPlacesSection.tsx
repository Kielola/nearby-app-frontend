/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { motion } from 'motion/react';
import { MapPin } from 'lucide-react';

type Props = {
  triggerBeep: any;
  appTheme: any;
  activeCategory: any;
  placesUnavailableReason: any;
  showToast: any;
  filteredPlaces: any;
};

export default function PopularPlacesSection(props: Props) {
  const { activeCategory, placesUnavailableReason, showToast, filteredPlaces, appTheme, triggerBeep } = props;

  return (
    <>
                {(activeCategory === 'All' || activeCategory === 'MeetUps') &&
                  filteredPlaces.length === 0 &&
                  placesUnavailableReason && (
                    <section className="space-y-3">
                      <h2 className={`text-sm font-bold uppercase tracking-widest ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-400'}`}>
                        📍 Popular Places &amp; Meetup Spots
                      </h2>
                      <div className={`rounded-2xl border px-4 py-4 flex items-start gap-3 ${
                        appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
                      }`}>
                        <MapPin className="w-4.5 h-4.5 mt-[2px] shrink-0 text-[#0F8A5F]" />
                        <div className="space-y-1">
                          <p className="text-sm font-bold">No places to show right now</p>
                          <p className={`text-sm leading-relaxed ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-500'}`}>
                            {placesUnavailableReason}
                          </p>
                          <p className={`text-xs leading-relaxed pt-0.5 ${appTheme === 'dark' ? 'text-neutral-500' : 'text-neutral-400'}`}>
                            We only list real, publicly accessible venues. Nothing is shown
                            rather than suggesting somewhere we cannot verify.
                          </p>
                        </div>
                      </div>
                    </section>
                  )}

                {(activeCategory === 'All' || activeCategory === 'MeetUps') && filteredPlaces.length > 0 && (
                  <section className="space-y-4">
                    <h2 className={`text-sm font-bold uppercase tracking-widest ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-400'}`}>
                      📍 Popular Places & Meetup Spots
                    </h2>

                    <div className="flex space-x-4 overflow-x-auto scrollbar-none pb-2" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
                      {filteredPlaces.map((spot) => (
                        <motion.div
                          key={spot.id}
                          whileHover={{ y: -4 }}
                          className={`w-72 shrink-0 rounded-3xl overflow-hidden border flex flex-col justify-between snap-start ${
                            appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150'
                          }`}
                        >
                          <div className="h-36 relative bg-neutral-200">
                            {/* No photo from Google means no photo. It used to
                                fall back to a stock image of a different venue of
                                the same category — see the note in the builder. */}
                            {spot.img ? (
                              <img src={spot.img} alt={spot.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-neutral-100 dark:bg-neutral-800">
                                <MapPin className="w-7 h-7 text-neutral-300 dark:text-neutral-600" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"></div>
                            
                            <span className="absolute top-3 left-3 text-xs bg-white text-neutral-800 font-medium px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow border border-neutral-100">
                              ☕ {spot.type}
                            </span>
                            <span className="absolute bottom-3 left-3 text-xs text-white font-medium flex items-center">
                              <MapPin className="w-3.5 h-3.5 text-[#0F8A5F] mr-0.5 animate-pulse" />
                              {spot.distanceMeters}m away
                            </span>
                          </div>

                          <div className="p-5 flex-1 flex flex-col justify-between space-y-3.5">
                            <div>
                              <div className="flex items-start justify-between gap-1.5">
                                <h4 className={`font-medium text-xs truncate leading-tight flex-1 ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                                  {spot.name}
                                </h4>
                                {/* Rendered only when the places API actually
                                    returned a rating. This used to read
 `spot.rating.toFixed(1)` against a number that
                                    defaulted to 4.5, so every venue displayed a
                                    score — and with strictNullChecks off, the
                                    nullable version would have crashed here
                                    instead of failing to compile. */}
                                {typeof spot.rating === 'number' && (
                                  <div className="flex items-center space-x-0.5 bg-[#0F8A5F]/15 px-1.5 py-0.5 rounded text-[#0F8A5F] text-xs font-medium shrink-0">
                                    <span>⭐</span>
                                    <span>{spot.rating.toFixed(1)}</span>
                                  </div>
                                )}
                              </div>
                              <p className="text-xs text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                                {spot.desc}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-2.5 border-t border-neutral-100 dark:border-neutral-800/60 text-xs">
                              {/* Never assume open. This used to hardcode the
                                  string "Open Now" and paint it green for every
                                  venue, which is how you send someone to a locked
                                  door at a library that closed at 5pm. */}
                              {spot.openNow === 'Open Now' ? (
                                <span className="font-semibold text-[#0F8A5F]">🟢 Open now</span>
                              ) : spot.openNow === 'Closed' ? (
                                <span className="font-semibold text-neutral-400">🔴 Closed</span>
                              ) : (
                                <span className="font-semibold text-neutral-400">Hours unknown</span>
                              )}
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(`Let's meet at ${spot.name}, address: ${spot.address}`);
                                  showToast(`Suggested "${spot.name}" as safe meetup spot!`);
                                  triggerBeep(480, 0.05);
                                }}
                                className="py-1.5 px-3 bg-[#0F8A5F]/15 hover:bg-[#0F8A5F]/25 text-[#0F8A5F] font-bold rounded-lg transition active:scale-95"
                              >
                                Meet Here
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}
    </>
  );
}
