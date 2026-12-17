import { apiRequest } from '../../lib/api/httpClient';

/**
 * Groups API.
 *
 * Every call goes through apiRequest, so each one carries the Firebase bearer
 * token and inherits the backend's rate limiting — the same rule the rest of
 * the app follows.
 */

export type GroupKind = 'town' | 'interest' | 'custom';
export type GroupRole = 'owner' | 'admin' | 'member';

export interface Group {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  kind: GroupKind;
  town: string | null;
  interest: string | null;
  coverUrl: string | null;
  isOfficial: boolean;
  memberCount: number;
  createdAt: string;
  myRole?: GroupRole | null;
  mutedUntil?: string | null;
}

export interface MyGroup extends Group {
  role: GroupRole;
  lastReadAt: string | null;
  joinedAt: string;
}

export interface GroupMember {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  role: GroupRole;
  joinedAt: string;
}

export interface GroupMessage {
  id: string;
  body: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  replyToMessageId: string | null;
  createdAt: string;
  editedAt: string | null;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
}

export interface MessagePage {
  messages: GroupMessage[];
  hasMore: boolean;
  nextCursor: string | null;
}

export const groupsApi = {
  list: (filters: {
    town?: string;
    interest?: string;
    query?: string;
    limit?: number;
    offset?: number;
  } = {}) => apiRequest<Group[]>('/groups', { query: filters }),

  mine: () => apiRequest<MyGroup[]>('/groups/mine'),

  /** Per-group unread counts, for the badge on the Groups tab. */
  unread: () =>
    apiRequest<{ total: number; groups: { groupId: string; unread: number }[] }>(
      '/groups/unread',
    ),

  bySlug: (slug: string) => apiRequest<Group>(`/groups/${encodeURIComponent(slug)}`),

  create: (payload: {
    name: string;
    description?: string;
    kind?: GroupKind;
    town?: string;
    interest?: string;
    coverUrl?: string;
  }) => apiRequest<Group>('/groups', { method: 'POST', body: payload }),

  join: (groupId: string) =>
    apiRequest<{ joined: boolean; role: GroupRole }>(`/groups/${groupId}/join`, {
      method: 'POST',
    }),

  joinByInviteToken: (token: string) =>
    apiRequest<{ joined: boolean; role: GroupRole; groupSlug: string | null }>(
      `/groups/invites/${encodeURIComponent(token)}/join`,
      { method: 'POST' },
    ),

  leave: (groupId: string) =>
    apiRequest<{ left: boolean }>(`/groups/${groupId}/leave`, { method: 'POST' }),

  markRead: (groupId: string) =>
    apiRequest<{ read: boolean }>(`/groups/${groupId}/read`, { method: 'POST' }),

  mute: (groupId: string, minutes: number | null) =>
    apiRequest<{ mutedUntil: string | null }>(`/groups/${groupId}/mute`, {
      method: 'POST',
      body: { minutes },
    }),

  members: (groupId: string, limit = 50, offset = 0) =>
    apiRequest<GroupMember[]>(`/groups/${groupId}/members`, {
      query: { limit, offset },
    }),

  removeMember: (groupId: string, userId: string) =>
    apiRequest<{ removed: boolean }>(`/groups/${groupId}/members/${userId}`, {
      method: 'DELETE',
    }),

  // Paged from newest backwards: pass the `nextCursor` of the previous page to
  // keep scrolling up without ever loading the whole history.
  messages: (groupId: string, opts: { before?: string; limit?: number } = {}) =>
    apiRequest<MessagePage>(`/groups/${groupId}/messages`, { query: opts }),

  sendMessage: (
    groupId: string,
    payload: { body?: string; mediaUrl?: string; replyToMessageId?: string },
  ) =>
    apiRequest<GroupMessage>(`/groups/${groupId}/messages`, {
      method: 'POST',
      body: payload,
    }),

  deleteMessage: (groupId: string, messageId: string) =>
    apiRequest<{ deleted: boolean }>(`/groups/${groupId}/messages/${messageId}`, {
      method: 'DELETE',
    }),

  report: (
    groupId: string,
    payload: {
      reason: 'harassment' | 'hate' | 'spam' | 'scam' | 'nudity' | 'violence' | 'other';
      details?: string;
      messageId?: string;
      reportedUserId?: string;
    },
  ) =>
    apiRequest<{ id: string }>(`/groups/${groupId}/reports`, {
      method: 'POST',
      body: payload,
    }),

  createInvite: (groupId: string, opts: { expiresInHours?: number; maxUses?: number } = {}) =>
    apiRequest<{ token: string }>(`/groups/${groupId}/invites`, {
      method: 'POST',
      body: opts,
    }),

  revokeInvite: (groupId: string, inviteId: string) =>
    apiRequest<{ revoked: boolean }>(`/groups/${groupId}/invites/${inviteId}`, {
      method: 'DELETE',
    }),
};

/** The link people actually share. One shape, so it can't be typed wrong. */
export function groupInviteLink(token: string): string {
  const base =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://nearby.fashfos.com';
  return `${base}/g/${token}`;
}
