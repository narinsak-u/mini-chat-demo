import { create } from 'zustand';
import type { Message } from '../api/messages';

/**
 * Chat store — manages real-time chat state.
 * - messages: keyed by roomId, appended to as new messages arrive via socket
 * - onlineUsers: updated on socket `user-online` events
 * - typingUsers: keyed by roomId, managed with TTL in Redis (frontend tracks via socket events)
 */
interface ChatStore {
  messages: Record<string, Message[]>;
  onlineUsers: string[];
  typingUsers: Record<string, string[]>;
  addMessage: (roomId: string, message: Message) => void;
  setMessages: (roomId: string, messages: Message[]) => void;
  setOnlineUsers: (users: string[]) => void;
  addTypingUser: (roomId: string, userId: string) => void;
  removeTypingUser: (roomId: string, userId: string) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: {},
  onlineUsers: [],
  typingUsers: {},
  /** Append a single message to a room's message list (used for real-time socket messages). */
  addMessage: (roomId, message) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [roomId]: [...(s.messages[roomId] || []), message],
      },
    })),
  /** Replace the entire message list for a room (used for initial fetch). */
  setMessages: (roomId, messages) =>
    set((s) => ({ messages: { ...s.messages, [roomId]: messages } })),
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  addTypingUser: (roomId, userId) =>
    set((s) => ({
      typingUsers: {
        ...s.typingUsers,
        [roomId]: [...new Set([...(s.typingUsers[roomId] || []), userId])],
      },
    })),
  removeTypingUser: (roomId, userId) =>
    set((s) => ({
      typingUsers: {
        ...s.typingUsers,
        [roomId]: (s.typingUsers[roomId] || []).filter((u) => u !== userId),
      },
    })),
}));
