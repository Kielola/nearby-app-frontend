import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Send,
  Loader2,
  MoreVertical,
  Link2,
  BellOff,
  Flag,
  LogOut,
} from 'lucide-react';
import { groupsApi, groupInviteLink, type Group, type GroupMessage } from '../api';
import { useGroupSocket, type SocketGroupMessage } from '../hooks/useGroupSocket';

interface Props {
  group: Group;
  isDark: boolean;
  currentUserId?: string;
  onBack: () => void;
  onToast?: (message: string) => void;
}

/**
 * A group conversation.
 *
 * Messages load newest-first, one page at a time; "Load older messages" walks
 * the cursor backwards. That is what keeps a group with months of history from
 * pulling all of it on open — the same thing that would break first once a town
 * group gets busy.
 *
 * New messages arrive over the socket. Every message this client sends carries
 * a `clientId`, so the copy the server broadcasts back to us reconciles with
 * the optimistic bubble instead of appearing twice. If the socket is not up,
 * sending falls back to the HTTP route — the screen never becomes read-only
 * because of a flaky connection.
 */
export default function GroupRoom({ group, isDark, currentUserId, onBack, onToast }: Props) {
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [typingCount, setTypingCount] = useState(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Optimistic bubbles awaiting an echo, keyed by their clientId.
  const pendingRef = useRef<Set<string>>(new Set());
  // userId → expiry timer for "someone is typing".
  const typingRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }));
  }, []);

  const loadFirstPage = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await groupsApi.messages(group.id, { limit: 30 });
      // Server returns newest-first; the screen reads oldest at the top.
      setMessages([...page.messages].reverse());
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
      void groupsApi.markRead(group.id).catch(() => undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load messages');
    } finally {
      setLoading(false);
    }
  }, [group.id]);

  useEffect(() => {
    void loadFirstPage();
  }, [loadFirstPage]);

  const appendIncoming = useCallback(
    (incoming: SocketGroupMessage) => {
      setMessages((prev) => {
        const normalized: GroupMessage = {
          id: incoming.id,
          body: incoming.body,
          mediaUrl: incoming.mediaUrl,
          mediaType: incoming.mediaType,
          replyToMessageId: incoming.replyToMessageId,
          createdAt: incoming.createdAt,
          editedAt: incoming.editedAt,
          senderId: incoming.senderId,
          senderName: incoming.senderName ?? 'Member',
          senderAvatarUrl: incoming.senderAvatarUrl ?? null,
        };

        // 1. Our own message coming back: replace the optimistic bubble.
        if (incoming.clientId && pendingRef.current.has(incoming.clientId)) {
          pendingRef.current.delete(incoming.clientId);
          const at = prev.findIndex((m) => m.id === incoming.clientId);
          if (at >= 0) {
            const next = prev.slice();
            next[at] = normalized;
            return next;
          }
        }

        // 2. Already on screen (our HTTP send raced the broadcast, or a
        //    reconnect replayed it). Never render two copies.
        if (prev.some((m) => m.id === incoming.id)) return prev;

        return [...prev, normalized];
      });
      setSending(false);
      scrollToBottom();
    },
    [scrollToBottom],
  );

  const failSend = useCallback(
    (clientId: string | undefined, reason: string) => {
      if (!clientId || !pendingRef.current.has(clientId)) return;
      pendingRef.current.delete(clientId);
      setMessages((prev) => {
        const bubble = prev.find((m) => m.id === clientId);
        if (bubble?.body) setDraft((d) => (d ? d : bubble.body ?? ''));
        return prev.filter((m) => m.id !== clientId);
      });
      setSending(false);
      onToast?.(reason === 'not-a-member' ? 'You are no longer in this group' : 'Message did not send');
    },
    [onToast],
  );

  const { connected, send: sendOverSocket, setTyping } = useGroupSocket({
    groupId: group.id,
    onMessage: (incoming) => {
      appendIncoming(incoming);
      // A message arriving in the open room is read by definition.
      void groupsApi.markRead(group.id).catch(() => undefined);
    },
    onError: (payload) => failSend(payload.clientId, payload.reason ?? 'send-failed'),
    onTyping: (userId, isTyping) => {
      if (userId === currentUserId) return;
      const timers = typingRef.current;
      const existing = timers.get(userId);
      if (existing) clearTimeout(existing);
      if (isTyping) {
        timers.set(
          userId,
          setTimeout(() => {
            timers.delete(userId);
            setTypingCount(timers.size);
          }, 4000),
        );
      } else {
        timers.delete(userId);
      }
      setTypingCount(timers.size);
    },
  });

  useEffect(
    () => () => {
      typingRef.current.forEach((t) => clearTimeout(t));
      typingRef.current.clear();
    },
    [],
  );

  // Publish "typing" at most once per 1.5s while the draft changes, and send a
  // single stop when the draft goes empty or the screen unmounts.
  const lastTypingSent = useRef(0);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!connected) return;
    const now = Date.now();
    if (draft.trim()) {
      if (now - lastTypingSent.current > 1500) {
        lastTypingSent.current = now;
        setTyping(true);
      }
      if (stopTimer.current) clearTimeout(stopTimer.current);
      stopTimer.current = setTimeout(() => setTyping(false), 3000);
    } else if (lastTypingSent.current) {
      setTyping(false);
    }
  }, [draft, connected, setTyping]);

  useEffect(
    () => () => {
      if (stopTimer.current) clearTimeout(stopTimer.current);
      setTyping(false);
    },
    [setTyping],
  );

  const loadOlder = async () => {
    if (!cursor || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const page = await groupsApi.messages(group.id, { before: cursor, limit: 30 });
      setMessages((prev) => [...page.messages.slice().reverse(), ...prev]);
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not load older messages');
    } finally {
      setLoadingOlder(false);
    }
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;

    // Optimistic append first: the composer clears immediately and the bubble
    // is reconciled with the server's row (real id and timestamp).
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const optimistic: GroupMessage = {
      id: tempId,
      body,
      mediaUrl: null,
      mediaType: null,
      replyToMessageId: null,
      createdAt: new Date().toISOString(),
      editedAt: null,
      senderId: currentUserId ?? 'me',
      senderName: 'You',
      senderAvatarUrl: null,
    };
    pendingRef.current.add(tempId);
    setMessages((prev) => [...prev, optimistic]);
    setDraft('');
    setSending(true);
    scrollToBottom();

    if (sendOverSocket({ clientId: tempId, body })) {
      setTyping(false);
      // The echo (or a group:error) settles this. Give it a few seconds, then
      // stop the spinner without removing the bubble — a slow mobile network
      // should not erase a message that may well have been delivered.
      setTimeout(() => {
        if (pendingRef.current.has(tempId)) setSending(false);
      }, 8000);
      return;
    }

    try {
      const saved = await groupsApi.sendMessage(group.id, { body });
      pendingRef.current.delete(tempId);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempId ? { ...saved, senderName: m.senderName, senderId: m.senderId } : m,
        ),
      );
    } catch (err) {
      pendingRef.current.delete(tempId);
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setDraft(body);
      onToast?.(err instanceof Error ? err.message : 'Message did not send');
    } finally {
      setSending(false);
    }
  };

  const shareInvite = async () => {
    setMenuOpen(false);
    try {
      const invite = await groupsApi.createInvite(group.id);
      const link = groupInviteLink(invite.token);
      try {
        await navigator.clipboard.writeText(link);
        onToast?.('Invite link copied');
      } catch {
        onToast?.(link);
      }
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not create an invite link');
    }
  };

  const mute = async () => {
    setMenuOpen(false);
    try {
      await groupsApi.mute(group.id, 60 * 24 * 7);
      onToast?.('Muted for a week');
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not mute');
    }
  };

  const leave = async () => {
    setMenuOpen(false);
    try {
      await groupsApi.leave(group.id);
      onToast?.(`Left ${group.name}`);
      onBack();
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not leave the group');
    }
  };

  const shell = isDark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const bubble = isDark ? 'bg-[#22262A]' : 'bg-white';

  return (
    <div className={`flex h-full flex-col ${shell}`}>
      <header
        className={`flex items-center gap-3 border-b px-4 py-3 ${
          isDark ? 'border-[#2A2D31]' : 'border-[#ECECEC]'
        }`}
      >
        <button onClick={onBack} aria-label="Back to groups">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{group.name}</p>
          <p className={`truncate text-xs ${muted}`}>
            {group.memberCount} members{group.town ? ` · ${group.town}` : ''}
            {connected ? ' · live' : ''}
          </p>
        </div>
        <div className="relative">
          <button onClick={() => setMenuOpen((v) => !v)} aria-label="Group options">
            <MoreVertical className="h-5 w-5" />
          </button>
          {menuOpen && (
            <div
              className={`absolute right-0 top-8 z-20 w-52 overflow-hidden rounded-xl border shadow-lg ${
                isDark ? 'border-[#2A2D31] bg-[#1A1C1F]' : 'border-neutral-200 bg-white'
              }`}
            >
              <MenuItem icon={Link2} label="Share invite link" onClick={() => void shareInvite()} />
              <MenuItem icon={BellOff} label="Mute for a week" onClick={() => void mute()} />
              <MenuItem
                icon={Flag}
                label="Report a problem"
                onClick={() => {
                  setMenuOpen(false);
                  onToast?.('Reporting is available from any message');
                }}
              />
              <MenuItem icon={LogOut} label="Leave group" onClick={() => void leave()} danger />
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {hasMore && (
          <button
            onClick={() => void loadOlder()}
            disabled={loadingOlder}
            className={`mx-auto flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
              isDark ? 'bg-[#1A1C1F] text-neutral-300' : 'bg-white text-neutral-600'
            }`}
          >
            {loadingOlder && <Loader2 className="h-3 w-3 animate-spin" />}
            Load older messages
          </button>
        )}

        {loading && (
          <p className={`py-6 text-center text-xs ${muted}`}>Loading messages…</p>
        )}
        {error && (
          <div className="py-6 text-center text-xs text-red-500">
            {error}
            <button onClick={() => void loadFirstPage()} className="ml-2 underline">
              Retry
            </button>
          </div>
        )}
        {!loading && !error && messages.length === 0 && (
          <p className={`py-10 text-center text-sm ${muted}`}>
            No messages yet. Say hello to {group.name}.
          </p>
        )}

        {messages.map((m) => {
          const mine = m.senderId === currentUserId || m.senderId === 'me';
          const pending = m.id.startsWith('temp-');
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2 ${
                  mine ? 'bg-[#0F8A5F] text-white' : bubble
                } ${pending ? 'opacity-70' : ''}`}
              >
                {!mine && (
                  <p className={`mb-0.5 text-[11px] font-semibold ${muted}`}>
                    {m.senderName}
                  </p>
                )}
                <p className="whitespace-pre-wrap break-words text-sm">{m.body}</p>
                <p className={`mt-1 text-[10px] ${mine ? 'text-white/70' : muted}`}>
                  {formatTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        {typingCount > 0 && (
          <p className={`pl-1 text-[11px] ${muted}`}>
            {typingCount === 1 ? 'Someone is typing…' : `${typingCount} people are typing…`}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <div
        className={`flex items-center gap-2 border-t px-3 py-2 ${
          isDark ? 'border-[#2A2D31]' : 'border-[#ECECEC]'
        }`}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          placeholder="Message the group"
          className={`flex-1 rounded-full px-4 py-2.5 text-sm outline-none ${
            isDark
              ? 'bg-[#22262A] text-white placeholder:text-neutral-500'
              : 'bg-white text-neutral-900 placeholder:text-neutral-400'
          }`}
        />
        <button
          onClick={() => void send()}
          disabled={!draft.trim() || sending}
          aria-label="Send"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F8A5F] text-white disabled:opacity-50"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: typeof Link2;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm ${
        danger ? 'text-red-500' : ''
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
