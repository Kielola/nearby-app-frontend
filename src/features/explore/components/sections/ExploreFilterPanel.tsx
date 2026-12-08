/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { Filter } from 'lucide-react';

type Props = {
  triggerBeep: any;
  appTheme: any;
  activeCategory: any;
  filtersOpen: any;
  feedDistance: any;
  setFeedDistance: any;
  radarFilterInterest: any;
  setRadarFilterInterest: any;
  radarFilterAvailability: any;
  setRadarFilterAvailability: any;
  radarFilterGender: any;
  setRadarFilterGender: any;
  radarFilterAgeRange: any;
  setRadarFilterAgeRange: any;
  allInterests: any;
};

export default function ExploreFilterPanel(props: Props) {
  const { activeCategory, filtersOpen, feedDistance, setFeedDistance, radarFilterInterest, setRadarFilterInterest, radarFilterAvailability, setRadarFilterAvailability, radarFilterGender, setRadarFilterGender, radarFilterAgeRange, setRadarFilterAgeRange, allInterests, appTheme, triggerBeep } = props;

  return (
    <>
                {activeCategory === 'Proximity filter search' && filtersOpen && (
                  <div className={`p-5 rounded-3xl border space-y-4 ${
                    appTheme === 'dark' ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
                  }`}>
                    <div className="flex items-center space-x-2 text-xs font-medium uppercase tracking-wider text-[#0F8A5F]">
                      <Filter className="w-4 h-4" />
                      <span>Advanced Proximity Filters</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3.5">
                      {/* Interest Select */}
                      <div className="space-y-1">
                        <label className="text-xs text-neutral-450 font-medium block uppercase">By Interest / Goal</label>
                        <select
                          value={radarFilterInterest}
                          onChange={(e) => {
                            setRadarFilterInterest(e.target.value);
                            triggerBeep(420, 0.05);
                          }}
                          className={`w-full text-xs h-9 px-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0F8A5F] border ${
                            appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
                          }`}
                        >
                          <option value="all">🔍 All Interests</option>
                          {allInterests.map((interest, i) => (
                            <option key={i} value={interest}>{interest}</option>
                          ))}
                        </select>
                      </div>

                      {/* Availability Select */}
                      <div className="space-y-1">
                        <label className="text-xs text-neutral-450 font-medium block uppercase">Availability</label>
                        <select
                          value={radarFilterAvailability}
                          onChange={(e) => {
                            setRadarFilterAvailability(e.target.value);
                            triggerBeep(420, 0.05);
                          }}
                          className={`w-full text-xs h-9 px-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0F8A5F] border ${
                            appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
                          }`}
                        >
                          <option value="all">📅 Any Time</option>
                          <option value="now">⚡ Available Now</option>
                          <option value="today">Today</option>
                          <option value="tomorrow">Tomorrow</option>
                          <option value="weekend">This Weekend</option>
                        </select>
                      </div>

                      {/* Gender Select */}
                      <div className="space-y-1">
                        <label className="text-xs text-neutral-450 font-medium block uppercase">Gender</label>
                        <select
                          value={radarFilterGender}
                          onChange={(e) => {
                            setRadarFilterGender(e.target.value);
                            triggerBeep(420, 0.05);
                          }}
                          className={`w-full text-xs h-9 px-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0F8A5F] border ${
                            appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
                          }`}
                        >
                          <option value="all">👫 All Genders</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>

                      {/* Age Range Select */}
                      <div className="space-y-1">
                        <label className="text-xs text-neutral-450 font-medium block uppercase">Age Range</label>
                        <select
                          value={radarFilterAgeRange}
                          onChange={(e) => {
                            setRadarFilterAgeRange(e.target.value);
                            triggerBeep(420, 0.05);
                          }}
                          className={`w-full text-xs h-9 px-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0F8A5F] border ${
                            appTheme === 'dark' ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
                          }`}
                        >
                          <option value="all">Any Age</option>
                          <option value="18-24">18-24 years</option>
                          <option value="25-34">25-34 years</option>
                          <option value="35-44">35-44 years</option>
                          <option value="45+">45+ years</option>
                        </select>
                      </div>
                    </div>

                    {/* Distance Slider Filter */}
                    <div className="space-y-2 pt-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-neutral-450 font-medium block uppercase">Maximum Distance</span>
                        <span className="text-xs font-medium text-[#0F8A5F]">{feedDistance} meters ({Math.round(feedDistance / 1000 * 10) / 10} km)</span>
                      </div>
                      <input
                        type="range"
                        min="100"
                        max="5000"
                        step="100"
                        value={feedDistance}
                        onChange={(e) => {
                          setFeedDistance(parseInt(e.target.value));
                        }}
                        className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#0F8A5F]"
                      />
                    </div>
                  </div>
                )}
    </>
  );
}
