/**
 * Where a group invite link is remembered between the click and the join.
 *
 * ## Why the token is stored rather than used immediately
 *
 * Someone opening a shared group link is usually not signed in — often they do
 * not have an account at all. The invite has to survive the entire signup flow,
 * which can include a page reload and a trip to their email. So the token goes
 * into `localStorage` on arrival and is only spent after an account exists.
 *
 * ## Why the joined group is remembered separately
 *
 * A person who taps an invite should land inside the group they were invited
 * to, not on a list of groups wondering which one it was. The slug is handed
 * over through the store so the Groups tab can open it on its next render,
 * without the capture code having to know anything about navigation.
 */

const TOKEN_KEY = 'nearby_pending_group_invite';
const OPEN_SLUG_KEY = 'nearby_open_group_slug';
const ERROR_KEY = 'nearby_group_invite_error';

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    // Private mode or blocked storage: the feature degrades to "no invite",
    // which is the same as never having clicked the link.
    return null;
  }
}

function safeSet(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* blocked storage — nothing to do */
  }
}

/**
 * Reads an invite token out of a URL.
 *
 * Three shapes are accepted because links get shared in different places:
 *
 *   - `/g/<token>`      the canonical share link
 *   - `?group=<token>`  handy for messaging apps that mangle paths
 *   - `?invite=<token>` the older wording, still in some threads
 */
export function groupInviteTokenFromUrl(href: string): string | null {
  try {
    const url = new URL(href);

    const pathMatch = url.pathname.match(/\/g\/([A-Za-z0-9_-]{8,64})\/?$/);
    if (pathMatch) return pathMatch[1];

    const query = url.searchParams.get('group') ?? url.searchParams.get('invite');
    if (query && /^[A-Za-z0-9_-]{8,64}$/.test(query)) return query;

    return null;
  } catch {
    return null;
  }
}

/** True when this URL is a group invite link, so the path can be tidied. */
export function looksLikeGroupInvitePath(href: string): boolean {
  try {
    return /^\/g\/[A-Za-z0-9_-]{8,64}\/?$/.test(new URL(href).pathname);
  } catch {
    return false;
  }
}

export const readPendingGroupInvite = () => safeGet(TOKEN_KEY);
export const writePendingGroupInvite = (token: string | null) => {
  safeSet(TOKEN_KEY, token);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('nearby:group-invite'));
  }
};

export function subscribeToPendingGroupInvite(cb: (token: string | null) => void) {
  if (typeof window === 'undefined') return () => undefined;
  const handler = () => cb(readPendingGroupInvite());
  window.addEventListener('nearby:group-invite', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener('nearby:group-invite', handler);
    window.removeEventListener('storage', handler);
  };
}

/** Hand a slug to the Groups tab: "open this one when you next render". */
export const requestOpenGroup = (slug: string) => safeSet(OPEN_SLUG_KEY, slug);

/** Read and clear in one step, so a slug can only ever open one screen. */
export function consumeOpenGroupSlug(): string | null {
  const slug = safeGet(OPEN_SLUG_KEY);
  if (slug) safeSet(OPEN_SLUG_KEY, null);
  return slug;
}

export const setGroupInviteError = (message: string | null) => safeSet(ERROR_KEY, message);

export function consumeGroupInviteError(): string | null {
  const message = safeGet(ERROR_KEY);
  if (message) safeSet(ERROR_KEY, null);
  return message;
}
