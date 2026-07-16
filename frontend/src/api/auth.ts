import { api } from './client';

export interface AuthResponse {
  user: { id: string; username: string; email: string; avatar: string | null };
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    api<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  refresh: (refreshToken: string) =>
    api<AuthResponse>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }),
};
