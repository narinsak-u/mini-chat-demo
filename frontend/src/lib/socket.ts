import { io, type Socket } from 'socket.io-client';

/** Singleton socket connection — reused across the app. */
let socket: Socket | null = null;

/**
 * Get or create the Socket.io connection.
 * - Creates the socket on first call with the current auth token
 * - If the token changes (e.g. after login), disconnects and reconnects with the new token
 * - In dev mode, connects via Vite proxy to the backend
 */
export function getSocket(): Socket {
  const token = localStorage.getItem('accessToken');
  if (!socket) {
    socket = io('/', { auth: { token } });
  } else if ((socket as any).auth?.token !== token) {
    (socket as any).auth = { token };
    socket.disconnect().connect();
  }
  return socket;
}

/** Disconnect and reset the socket connection. */
export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
