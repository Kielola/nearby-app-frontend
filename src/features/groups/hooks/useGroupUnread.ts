import { useCallback, useEffect, useRef, useState } from 'react';
import { groupsApi } from '../api';

/**
 * Total unread group messages, for the badge on the Groups tab.
 *
 * The server already had the watermark (`group_members.last_read_at`, written
 * by POST /groups/:id/read) but nothing read it, so the tab could not show
 * anything. Polling is deliberate: group messages arrive over a socket owned by
 * the open room, and a second socket just for the badge would be a second
 * thing to keep authenticated. A 20 s poll plus a refresh on tab focus is
 * cheap — it is one indexed count query — and a badge that is 20 s late is
 * still a badge that is right.
 */
export function useGroupUnread(enabled: boolean) {
  const [total, setTotal] = useState(0);
  const alive = useRef(true);

  const refresh = useCallback(() => {
    if (!enabled) return;
    groupsApi
      .unread()
      .then((res) => {
        if (alive.current) setTotal(Number(res?.total) || 0);
      })
      .catch(() => undefined);
  }, [enabled]);

  useEffect(() => {
    alive.current = true;
    if (!enabled) {
      setTotal(0);
      return;
    }

    refresh();
    const timer = window.setInterval(refresh, 20_000);
    const onWake = () => refresh();
    window.addEventListener('focus', onWake);
    document.addEventListener('visibilitychange', onWake);

    return () => {
      alive.current = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', onWake);
      document.removeEventListener('visibilitychange', onWake);
    };
  }, [enabled, refresh]);

  return { total, refresh };
}
