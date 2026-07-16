import { useEffect } from 'react';
import { getSocket, disconnectSocket } from '../lib/socket';
import { useChatStore } from '../stores/chat-store';
import type { Message } from '../api/messages';

/**
 * Socket.io hook — manages a singleton socket connection for the chat page.
 *
 * Effect 1 (runs once on mount):
 *   - Connects socket (or reuses existing connection)
 *   - Registers event listeners: new-message, user-online, typing, stop-typing
 *   - Cleanup: removes listeners and disconnects socket
 *
 * Effect 2 (runs when roomId changes):
 *   - Joins the room's socket.io room
 *   - Cleanup: leaves the previous room
 *
 * Returns helper functions for the UI to emit socket events.
 */
export function useSocket(roomId?: string) {
  const addMessage = useChatStore((s) => s.addMessage);
  const setOnlineUsers = useChatStore((s) => s.setOnlineUsers);
  const addTypingUser = useChatStore((s) => s.addTypingUser);
  const removeTypingUser = useChatStore((s) => s.removeTypingUser);

  // Socket event listeners (setup once)
  useEffect(() => {
    const socket = getSocket();

    socket.on('new-message', (msg: Message) => {
      addMessage(msg.roomId, msg);
    });
    socket.on('user-online', (users: string[]) => {
      setOnlineUsers(users);
    });
    socket.on('typing', ({ roomId: rid, userId }: { roomId: string; userId: string }) => {
      addTypingUser(rid, userId);
    });
    socket.on('stop-typing', ({ roomId: rid, userId }: { roomId: string; userId: string }) => {
      removeTypingUser(rid, userId);
    });

    return () => {
      socket.off('new-message');
      socket.off('user-online');
      socket.off('typing');
      socket.off('stop-typing');
      disconnectSocket();
    };
  }, []);

  // Join/leave socket.io rooms when room changes
  useEffect(() => {
    if (!roomId) return;
    const socket = getSocket();
    socket.emit('join-room', roomId);
    return () => { socket.emit('leave-room', roomId); };
  }, [roomId]);

  // Event emitters for the UI
  const sendMessage = (content: string) => {
    if (!roomId) return;
    getSocket().emit('send-message', { roomId, content });
  };

  const sendTyping = () => {
    if (!roomId) return;
    getSocket().emit('typing', roomId);
  };

  const sendStopTyping = () => {
    if (!roomId) return;
    getSocket().emit('stop-typing', roomId);
  };

  const markRead = (messageId: string) => {
    if (!roomId) return;
    getSocket().emit('read-message', { roomId, messageId });
  };

  return { sendMessage, sendTyping, sendStopTyping, markRead };
}
