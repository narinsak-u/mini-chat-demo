import { api } from './client';

/** Message as returned by the API — matches the backend's MessageResponse. */
export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  /** Delivery status: sending → sent → delivered → read. */
  status: string;
  createdAt: string;
}

/** Messages API — fetch message history for a room. */
export const messagesApi = {
  getByRoom: (roomId: string) => api<Message[]>(`/rooms/${roomId}/messages`),
};
