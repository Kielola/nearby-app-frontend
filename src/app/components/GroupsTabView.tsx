import { Suspense, useEffect, useState } from 'react';
import GroupsTab from '../../features/groups/components/GroupsTab';
import GroupRoom from '../../features/groups/components/GroupRoom';
import { groupsApi, type Group } from '../../features/groups/api';
import { consumeGroupInviteError, consumeOpenGroupSlug } from '../../features/groups/inviteLink';
import { useNearbyRuntime } from '../context/NearbyRuntimeContext';

/**
 * The Groups tab.
 *
 * Same shape as the other tab views: it reads the active tab from the runtime
 * and renders only when that tab is selected, so AnimatePresence can cross-fade
 * between tabs.
 */
export default function GroupsTabView() {
  const { activeTab, appTheme, currentUser, selectedPreset } = useNearbyRuntime();
  const [openGroup, setOpenGroup] = useState<Group | null>(null);
  const [inviteMessage, setInviteMessage] = useState<string | null>(null);

  const isDark = appTheme === 'dark';
  const town = (selectedPreset as { city?: string } | null)?.city;

  // An invite that was just accepted leaves its slug behind; open that group
  // rather than dropping the person on a list and letting them guess.
  useEffect(() => {
    const slug = consumeOpenGroupSlug();
    const inviteError = consumeGroupInviteError();
    if (inviteError) setInviteMessage(inviteError);
    if (!slug) return;
    groupsApi
      .bySlug(slug)
      .then((group) => setOpenGroup(group))
      .catch(() => undefined);
  }, []);

  return (
    <>
      {activeTab === 'groups' && (
        <div className="h-full overflow-hidden">
          <Suspense
            fallback={<div className="p-6 text-sm text-neutral-500">Loading groups…</div>}
          >
            {openGroup ? (
              <GroupRoom
                group={openGroup}
                isDark={isDark}
                currentUserId={(currentUser as { id?: string } | null)?.id}
                onBack={() => setOpenGroup(null)}
              />
            ) : (
              <>
                {inviteMessage && (
                  <div className="mx-5 mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-600">
                    {inviteMessage}
                    <button
                      onClick={() => setInviteMessage(null)}
                      className="ml-2 underline"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
                <GroupsTab
                  isDark={isDark}
                  town={town}
                  onOpenGroup={(group) => setOpenGroup(group)}
                />
              </>
            )}
          </Suspense>
        </div>
      )}
    </>
  );
}
