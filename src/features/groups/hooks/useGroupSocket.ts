import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { getChatSocket } from '../../../lib/socket/chatSocket';
import type { GroupMessage } from '../api';

export type SocketGroupMessage = GroupMessage & {
  groupId?: string;
  clientId?: string;
};

type Options = {
  groupId: string;
  enabled?: boolean;
  onMessage: (message: SocketGroupMessage) => void;
  onTyping?: (userId: string, isTyping: boolean) => void;
  onError?: (payload: { clientId?: string; reason?: string }) => void;
};

/**
 * Live group messages over the SAME authenticated socket the chat uses.
 *
 * The server is the only authority: it checks membership before letting a
 * socket into `group:<id>` and again before accepting a message, so nothing
 * here is trusted to decide who may read a room. This hook only subscribes,
 * and offers a send path used when the socket is up — the caller keeps its
 * HTTP fallback for the case where the socket is still waking up.
 */
export function useGroupSocket({
  groupId,
  enabled = true,
  onMessage,
  onTyping,
  onError,
}: Options) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // Callbacks live in a ref so a parent re-render never tears down the
  // subscription — a re-join would leave a gap where messages are dropped.
  const handlers = useRef({ onMessage, onTyping, onError });
  handlers.current = { onMessage, onTyping, onError };

  useEffect(() => {
    if (!enabled || !groupId) return;
    let cancelled = false;
    let detach: (() => void) | null = null;

    void (async () => {
      let socket: Socket;
      try {
        socket = await getChatSocket();
      } catch {
        // Signed out, or a free-tier backend still waking up. The caller falls
        // back to HTTP; this is not worth surfacing as an error.
        return;
      }
      if (cancelled) return;
      socketRef.current = socket;

      const join = () => {
        setConnected(true);
        socket.emit('join_group', { groupId });
      };
      const onDisconnect = () => setConnected(false);

      const onGroupMessage = (payload: SocketGroupMessage) => {
        if (!payload) return;
        if (payload.groupId && payload.groupId !== groupId) return;
        handlers.current.onMessage(payload);
      };
      const onGroupTyping = (payload: {
        groupId?: string;
        userId: string;
        isTyping: boolean;
      }) => {
        if (!payload) return;
        if (payload.groupId && payload.groupId !== groupId) return;
        handlers.current.onTyping?.(payload.userId, payload.isTyping);
      };
      const onGroupError = (payload: {
        groupId?: string;
        clientId?: string;
        reason?: string;
      }) => {
        if (payload?.groupId && payload.groupId !== groupId) return;
        handlers.current.onError?.(payload ?? {});
      };

      if (socket.connected) join();

      socket.on('connect', join);
      socket.on('disconnect', onDisconnect);
      socket.on('new_group_message', onGroupMessage);
      socket.on('group_typing', onGroupTyping);
      socket.on('group:error', onGroupError);

      detach = () => {
        socket.off('connect', join);
        socket.off('disconnect', onDisconnect);
        socket.off('new_group_message', onGroupMessage);
        socket.off('group_typing', onGroupTyping);
        socket.off('group:error', onGroupError);
        if (socket.connected) socket.emit('leave_group', { groupId });
      };
    })();

    return () => {
      cancelled = true;
      detach?.();
      socketRef.current = null;
      setConnected(false);
    };
  }, [groupId, enabled]);

  /** Returns false when the socket is not up — the caller should use HTTP. */
  const send = useCallback(
    (payload: { clientId: string; body?: string; mediaUrl?: string }) => {
      const socket = socketRef.current;
      if (!socket?.connected) return false;
      socket.emit('send_group_message', { groupId, ...payload });
      return true;
    },
    [groupId],
  );

  const setTyping = useCallback(
    (isTyping: boolean) => {
      const socket = socketRef.current;
      if (!socket?.connected) return;
      socket.emit('group_typing', { groupId, isTyping });
    },
    [groupId],
  );

  return { connected, send, setTyping };
}
