/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';
import { Plus, Users } from 'lucide-react';
import { useNearbyRuntime } from '../../../../app/context/NearbyRuntimeContext';

type Props = {
  triggerBeep: any;
  appTheme: any;
  activeCategory: any;
  joinedCommunityIds: any;
  setJoinedCommunityIds: any;
  setSelectedCommunityId: any;
  showToast: any;
  filteredCommunities: any;
};

export default function InterestPicksSection(props: Props) {
  const { activeCategory, joinedCommunityIds, setJoinedCommunityIds, setSelectedCommunityId, showToast, filteredCommunities, appTheme, triggerBeep } = props;
  // Communities now live in Groups — the same idea (a town group, a football
  // group) already exists there with real messages, real members and an invite
  // link. Keeping a second, fake discussion board alive next to it was the
  // confusing part, so this section is a signpost to the real thing.
  const { setActiveTab } = useNearbyRuntime();

  return (
    <>
                {(activeCategory === 'All' || activeCategory === 'MeetUps') && (
                  <section className="space-y-4">
                    <h2 className={`text-sm font-bold uppercase tracking-widest ${appTheme === 'dark' ? 'text-neutral-400' : 'text-neutral-400'}`}>
                      ✨ Based On Your Interests
                    </h2>

                    <button
                      onClick={() => setActiveTab('groups')}
                      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left ${
                        appTheme === 'dark' ? 'border-[#0F8A5F]/40 bg-[#0F8A5F]/10' : 'border-[#0F8A5F]/30 bg-[#0F8A5F]/5'
                      }`}
                    >
                      <Users className="h-4 w-4 shrink-0 text-[#0F8A5F]" />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-xs font-semibold ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                          Communities live in Groups
                        </span>
                        <span className="block text-[11px] text-neutral-400">
                          Town and interest groups with real members and invite links
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-[#0F8A5F]">Open</span>
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredCommunities.slice(0, 4).map((comm) => {
                        const isJoined = joinedCommunityIds.includes(comm.id);
                        return (
                          <div key={comm.id} className={`p-4 rounded-3xl border flex items-center space-x-3.5 ${
                            appTheme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150'
                          }`}>
                            <div className="w-13 h-13 rounded-2xl overflow-hidden bg-neutral-950 shrink-0">
                              <img src={comm.image} alt={comm.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className={`font-medium text-xs truncate ${appTheme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>{comm.name}</h4>
                              <p className="text-xs text-neutral-400 truncate mt-0.5">{comm.description}</p>
                              <span className="text-xs font-medium text-[#0F8A5F] block mt-1 uppercase tracking-wider">{comm.memberCount} members active</span>
                            </div>
                            {isJoined ? (
                              <button
                                onClick={() => {
                                  setSelectedCommunityId(comm.id);
                                  triggerBeep(400, 0.05);
                                }}
                                className="p-2 bg-[#0F8A5F]/10 hover:bg-[#0F8A5F]/15 text-[#0F8A5F] rounded-xl text-xs font-medium transition cursor-pointer"
                              >
                                View Chat
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setJoinedCommunityIds([...joinedCommunityIds, comm.id]);
                                  showToast(`Joined ${comm.name}!`);
                                  triggerBeep(450, 0.05);
                                }}
                                className="p-2 bg-[#0F8A5F] hover:bg-[#0C7A53] text-white rounded-xl transition cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
    </>
  );
}
