/**
 * ChatFlow — Backend entry point.
 *
 * Architecture layers wired here (bottom to top):
 *   1. Infrastructure: PostgreSQL (Drizzle), Redis, RabbitMQ, Socket.io
 *   2. Application: Use cases, DTOs, interfaces
 *   3. Domain: Entities, repository contracts
 *   4. Presentation: Express routes, controllers, middleware
 *
 * Dependency injection is manual — repositories and services are instantiated
 * and passed to controllers/use cases at the composition root (this file).
 */

import express from 'express';
import { createServer } from 'http';
import { env } from './config/env.js';
import { db } from './infrastructure/database/connection.js';
import { DrizzleUserRepository } from './infrastructure/repositories/drizzle-user-repo.js';
import { DrizzleRoomRepository } from './infrastructure/repositories/drizzle-room-repo.js';
import { DrizzleMessageRepository } from './infrastructure/repositories/drizzle-message-repo.js';
import { JwtAuthService } from './infrastructure/auth/jwt-auth.js';
import { AuthController } from './presentation/controllers/auth-controller.js';
import { createAuthRoutes } from './presentation/routes/auth.js';
import { RoomController } from './presentation/controllers/room-controller.js';
import { createRoomRoutes } from './presentation/routes/room.js';
import { createAuthMiddleware } from './presentation/middlewares/auth-middleware.js';
import { errorHandler } from './presentation/middlewares/error-handler.js';
import { GetMessagesUseCase } from './application/usecases/message/get-messages.js';
import { SocketGateway } from './infrastructure/socket/gateway.js';
import { RedisCacheService } from './infrastructure/redis/redis-cache.js';
import { RabbitPublisher } from './infrastructure/rabbitmq/publisher.js';
import { DrizzleNotificationRepository } from './infrastructure/repositories/drizzle-notification-repo.js';
import { NotificationController } from './presentation/controllers/notification-controller.js';
import { createNotificationRoutes } from './presentation/routes/notification.js';
import { startChatWorker } from './infrastructure/workers/chat-worker.js';
import { startNotificationWorker } from './infrastructure/workers/notification-worker.js';
import { startDeadLetterWorker } from './infrastructure/workers/dead-letter-worker.js';
import { createRateLimiter } from './presentation/middlewares/rate-limiter.js';

const app = express();
const httpServer = createServer(app);
app.use(express.json());

// ─── Health check ──────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Infrastructure ────────────────────────────────────────────
// Database repositories (Drizzle ORM → PostgreSQL)
const userRepo = new DrizzleUserRepository(db);
const roomRepo = new DrizzleRoomRepository(db);
const messageRepo = new DrizzleMessageRepository(db);

// Auth service (JWT + bcrypt)
const authService = new JwtAuthService(env.JWT_SECRET);

// Redis cache (presence, typing, rate limiting)
const cache = new RedisCacheService();

// RabbitMQ publisher (async message processing)
const publisher = new RabbitPublisher();

// Socket.io gateway (real-time communication)
const socketGateway = new SocketGateway(httpServer, authService, cache, publisher);

// ─── Middleware ─────────────────────────────────────────────────
const authMiddleware = createAuthMiddleware(authService);
const rateLimiter = createRateLimiter(cache);

// ─── Routes ────────────────────────────────────────────────────

// Auth (public — rate limited)
const authController = new AuthController(userRepo, authService);
app.use('/auth', rateLimiter, createAuthRoutes(authController));

// Rooms (protected — rate limited)
const roomController = new RoomController(roomRepo);
app.use('/rooms', authMiddleware, rateLimiter, createRoomRoutes(roomController));

// Room messages (protected)
app.get('/rooms/:id/messages', authMiddleware, async (req, res, next) => {
  try {
    const useCase = new GetMessagesUseCase(messageRepo);
    const messages = await useCase.execute(req.params.id as string);
    res.json(messages);
  } catch (err) { next(err); }
});

// Notifications (protected)
const notificationRepo = new DrizzleNotificationRepository(db);
const notificationController = new NotificationController(notificationRepo);
app.use('/notifications', authMiddleware, createNotificationRoutes(notificationController));

// ─── Workers (RabbitMQ consumers) ──────────────────────────────
startChatWorker(messageRepo, cache, publisher);
startNotificationWorker(notificationRepo, socketGateway);
startDeadLetterWorker();

// ─── Error handler (must be last) ──────────────────────────────
app.use(errorHandler);

// ─── Start server ──────────────────────────────────────────────
httpServer.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
