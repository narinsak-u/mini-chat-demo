import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import type { AuthService } from '../../application/interfaces/auth-service.js';
import type { SocketEmitter } from '../../application/interfaces/socket-emitter.js';
import type { CacheService } from '../../application/interfaces/cache-service.js';
import type { EventPublisher } from '../../application/interfaces/event-publisher.js';
import { createSocketAuthMiddleware } from './auth-middleware.js';

const TYPING_TTL = 5;

export class SocketGateway implements SocketEmitter {
  private io: Server;

  constructor(
    httpServer: HttpServer,
    authService: AuthService,
    private cache: CacheService,
    private publisher: EventPublisher,
  ) {
    this.io = new Server(httpServer, {
      cors: { origin: '*', methods: ['GET', 'POST'] },
    });
    this.io.use(createSocketAuthMiddleware(authService));
    this.io.on('connection', (socket) => this.handleConnection(socket));
  }

  private async handleConnection(socket: Socket) {
    const userId = (socket as any).userId;
    await this.cache.sadd('online:users', userId);
    await this.cache.set(`online:user:${userId}`, '1', 120);
    socket.join(`user:${userId}`);
    await this.broadcastOnlineUsers();

    socket.on('join-room', (roomId: string) => {
      socket.join(`room:${roomId}`);
    });

    socket.on('leave-room', (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });

    socket.on('typing', (roomId: string) => {
      this.cache.set(`typing:room:${roomId}:${userId}`, '1', TYPING_TTL);
      socket.to(`room:${roomId}`).emit('typing', { roomId, userId });
    });

    socket.on('stop-typing', (roomId: string) => {
      this.cache.del(`typing:room:${roomId}:${userId}`);
      socket.to(`room:${roomId}`).emit('stop-typing', { roomId, userId });
    });

    socket.on('send-message', async (data: { roomId: string; content: string }) => {
      try {
        if (!data.content || typeof data.content !== 'string' || data.content.length < 1 || data.content.length > 5000) {
          socket.emit('error', { message: 'Message must be 1-5000 characters' });
          return;
        }
        const messagePayload = {
          id: crypto.randomUUID(),
          roomId: data.roomId,
          senderId: userId,
          content: data.content,
          status: 'sending',
          createdAt: new Date().toISOString(),
        };
        await this.publisher.publish('chat.send', messagePayload);
        this.io.to(`room:${data.roomId}`).emit('new-message', { ...messagePayload, status: 'sent' });
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('read-message', async (data: { roomId: string; messageId: string }) => {
      socket.to(`room:${data.roomId}`).emit('message-read', {
        messageId: data.messageId,
        userId,
        roomId: data.roomId,
      });
    });

    socket.on('disconnect', async () => {
      await this.cache.srem('online:users', userId);
      await this.cache.del(`online:user:${userId}`);
      await this.broadcastOnlineUsers();
    });
  }

  private async broadcastOnlineUsers(): Promise<void> {
    const users = await this.cache.smembers('online:users');
    this.io.emit('user-online', users);
  }

  emitToUser(userId: string, event: string, data: any): void {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  emitToRoom(roomId: string, event: string, data: any): void {
    this.io.to(`room:${roomId}`).emit(event, data);
  }
}
