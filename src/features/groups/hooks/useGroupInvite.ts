import { useCallback, useEffect, useRef, useState } from 'react';
import { groupsApi } from '../api';
import {
  groupInviteTokenFromUrl,
  looksLikeGroupInvitePath,
  readPendingGroupInvite,
  requestOpenGroup,
  setGroupInviteError,
  subscribeToPendingGroupInvite,
  writePendingGroupInvite,
} from '../inviteLink';

export type GroupInviteStatus = 'idle' | 'pending' | 'joining' | 'joined' | 'error';

/**
 * Turns a shared group link into a group membership.
 *
 * The order matters and is the same one the referral capture uses:
 *
 *   1. On load, take the token out of the URL and store it.
 *   2. Tidy the URL so a reload or a forwarded address does not resend it.
 *   3. Wait until there is an account.
 *   4. Join, then hand the group's slug to the Groups tab to open.
 *
 * A failure is not fatal and is not swallowed: an expired or revoked link is
 * exactly the kind of thing the person needs to be told about, so the message
 * is left in the store for the Groups tab to show.
 */
export function useGroupInvite(isSignedIn: boolean) {
  const [status, setStatus] = useState<GroupInviteStatus>('idle');
  const [groupSlug, setGroupSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const attemptedRef = useRef<string | null>(null);

  // 1–2. Capture from the URL once per page load.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const href = window.location.href;
      const token = groupInviteTokenFromUrl(href);

      if (token) {
        writePendingGroupInvite(token);

        // Replace the invite path with the app root. The token is already
        // stored, so the address bar no longer needs to carry it.
        try {
          const url = new URL(href);
          url.searchParams.delete('group');
          url.searchParams.delete('invite');
          if (looksLikeGroupInvitePath(href)) url.pathname = '/';
          window.history.replaceState({}, '', url.toString());
        } catch {
          /* non-standard URL: harmless, the token is stored */
        }
      }
    } catch {
      /* blocked storage: fall through to the store read */
    }

    const pending = readPendingGroupInvite();
    if (pending) setStatus('pending');
    return subscribeToPendingGroupInvite((token) => {
      if (token) setStatus('pending');
    });
  }, []);

  // 3–4. Join once signed in, exactly once per token.
  const join = useCallback(async () => {
    if (!isSignedIn) return;
    const token = readPendingGroupInvite();
    if (!token) return;
    if (attemptedRef.current === token) return;

    attemptedRef.current = token;
    setStatus('joining');

    try {
      const result = await groupsApi.joinByInviteToken(token);

      // The token is spent either way: it worked, or it is expired/revoked and
      // retrying will not change that.
      writePendingGroupInvite(null);

      if (result.groupSlug) {
        requestOpenGroup(result.groupSlug);
        setGroupSlug(result.groupSlug);
      }
      setStatus('joined');
      setGroupInviteError(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'That invite link is not valid any more';
      // Keep a bad token out of the way, but tell the user why nothing happened.
      writePendingGroupInvite(null);
      setGroupInviteError(message);
      setError(message);
      setStatus('error');
      attemptedRef.current = null;
    }
  }, [isSignedIn]);

  useEffect(() => {
    void join();
  }, [join]);

  return { status, groupSlug, error };
}
