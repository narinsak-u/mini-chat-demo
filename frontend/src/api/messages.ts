import { api } from './client';

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  status: string;
  createdAt: string;
}

export const messagesApi = {
  getByRoom: (roomId: string) => api<Message[]>(`/rooms/${roomId}/messages`),
};
