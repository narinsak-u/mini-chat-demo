import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import type { AuthService } from '../../application/interfaces/auth-service.js';
import type { SocketEmitter } from '../../application/interfaces/socket-emitter.js';
import type { CacheService } from '../../application/interfaces/cache-service.js';
import type { EventPublisher } from '../../application/interfaces/event-publisher.js';
import { createSocketAuthMiddleware } from './auth-middleware.js';

/** Typing indicator auto-expires after this many seconds. */
const TYPING_TTL = 5;

/**
 * Socket.io gateway — the central hub for real-time communication.
 *
 * Connection flow:
 * 1. Client connects with JWT → socket auth middleware validates
 * 2. On connect: adds user to online presence set, joins private channel
 * 3. On message: publishes to RabbitMQ for async processing, broadcasts optimistically
 * 4. On disconnect: removes from online presence
 *
 * Event flow:
 *   send-message → RabbitMQ → Chat Worker → DB → (broadcast handled by gateway)
 */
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

  /** Handle a new authenticated socket connection. */
  private async handleConnection(socket: Socket) {
    const userId = (socket as any).userId;

    // --- Presence ---
    // Add to Redis set of online users, join private room for direct messages
    await this.cache.sadd('online:users', userId);
    await this.cache.set(`online:user:${userId}`, '1', 120);
    socket.join(`user:${userId}`);
    await this.broadcastOnlineUsers();

    // --- Room subscription ---
    socket.on('join-room', (roomId: string) => {
      socket.join(`room:${roomId}`);
    });

    socket.on('leave-room', (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });

    // --- Typing indicators (auto-expire via Redis TTL) ---
    socket.on('typing', (roomId: string) => {
      this.cache.set(`typing:room:${roomId}:${userId}`, '1', TYPING_TTL);
      socket.to(`room:${roomId}`).emit('typing', { roomId, userId });
    });

    socket.on('stop-typing', (roomId: string) => {
      this.cache.del(`typing:room:${roomId}:${userId}`);
      socket.to(`room:${roomId}`).emit('stop-typing', { roomId, userId });
    });

    // --- Message sending (validated, then published to RabbitMQ) ---
    socket.on('send-message', async (data: { roomId: string; content: string }) => {
      try {
        // Validate content before publishing
        if (!data.content || typeof data.content !== 'string' || data.content.length < 1 || data.content.length > 5000) {
          socket.emit('error', { message: 'Message must be 1-5000 characters' });
          return;
        }
        // Generate the message ID here so the optimistic broadcast and persisted record share the same ID
        const messagePayload = {
          id: crypto.randomUUID(),
          roomId: data.roomId,
          senderId: userId,
          content: data.content,
          status: 'sending',
          createdAt: new Date().toISOString(),
        };
        // Publish to RabbitMQ for async processing (chat worker persists to DB)
        await this.publisher.publish('chat.send', messagePayload);
        // Optimistically broadcast to room — UI updates immediately
        this.io.to(`room:${data.roomId}`).emit('new-message', { ...messagePayload, status: 'sent' });
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // --- Read receipts ---
    socket.on('read-message', async (data: { roomId: string; messageId: string }) => {
      socket.to(`room:${data.roomId}`).emit('message-read', {
        messageId: data.messageId,
        userId,
        roomId: data.roomId,
      });
    });

    // --- Cleanup on disconnect ---
    socket.on('disconnect', async () => {
      await this.cache.srem('online:users', userId);
      await this.cache.del(`online:user:${userId}`);
      await this.broadcastOnlineUsers();
    });
  }

  /** Notify all connected clients of the current online user set. */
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
