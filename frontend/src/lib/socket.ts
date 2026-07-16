import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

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

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
