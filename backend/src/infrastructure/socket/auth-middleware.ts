import type { Socket } from 'socket.io';
import type { AuthService } from '../../application/interfaces/auth-service.js';

/**
 * Socket.io middleware that authenticates connections using JWT.
 * The token is passed in the connection handshake as `auth.token` or `query.token`.
 * On success, `socket.userId` is set for use by event handlers.
 */
export function createSocketAuthMiddleware(authService: AuthService) {
  return (socket: Socket, next: (err?: Error) => void) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    const payload = authService.verifyToken(token as string);
    if (!payload) {
      return next(new Error('Invalid token'));
    }
    (socket as any).userId = payload.userId;
    next();
  };
}
