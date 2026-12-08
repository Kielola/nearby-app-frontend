import { useEffect } from 'react';
import { useNearbyRuntime } from '../../../app/context/NearbyRuntimeContext';
import { useGroupInvite } from '../hooks/useGroupInvite';

/**
 * Invisible. Mounted once at the app root so a shared group link works no
 * matter where the visitor lands — which is usually the landing screen, before
 * they have an account.
 *
 * When a join succeeds it switches to the Groups tab, where the group opens by
 * itself. Rendering nothing is deliberate: this is a side effect, not a screen.
 */
export default function GroupInviteCapture() {
  const { currentUser, setActiveTab } = useNearbyRuntime();
  const { status } = useGroupInvite(Boolean(currentUser));

  useEffect(() => {
    if (status !== 'joined') return;
    try {
      (setActiveTab as (tab: string) => void)('groups');
    } catch {
      /* the tab may not accept the value yet; the group still opens on next visit */
    }
  }, [status, setActiveTab]);

  return null;
}
