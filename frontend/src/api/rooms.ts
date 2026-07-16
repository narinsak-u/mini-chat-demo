import { api } from './client';

/** A chat room the user is a member of. */
export interface Room {
  id: string;
  name: string;
  type: 'direct' | 'group';
  createdBy: string | null;
  createdAt: string;
}

/** Rooms API — list, create, join, leave. */
export const roomsApi = {
  list: () => api<Room[]>('/rooms'),
  create: (data: { name: string }) => api<Room>('/rooms', { method: 'POST', body: JSON.stringify(data) }),
  join: (roomId: string) => api<void>(`/rooms/${roomId}/join`, { method: 'POST' }),
  leave: (roomId: string) => api<void>(`/rooms/${roomId}/leave`, { method: 'POST' }),
};
