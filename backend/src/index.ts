/**
 * ChatFlow — Backend entry point.
 *
 * Architecture layers wired here (bottom to top):
 *   1. Infrastructure: PostgreSQL (Drizzle), Redis, RabbitMQ, Socket.io
 *   2. Application: Use case functions, DTOs, interfaces
 *   3. Domain: Entities, repository contracts
 *   4. Presentation: Express routes, controller handlers, middleware
 *
 * All dependencies are created at this composition root and passed into
 * factory functions — no classes, no global state.
 */

import express from 'express';
import { createServer } from 'http';
import { env } from './config/env.js';
import { db } from './infrastructure/database/connection.js';
import { createDrizzleUserRepository } from './infrastructure/repositories/drizzle-user-repo.js';
import { createDrizzleRoomRepository } from './infrastructure/repositories/drizzle-room-repo.js';
import { createDrizzleMessageRepository } from './infrastructure/repositories/drizzle-message-repo.js';
import { createDrizzleNotificationRepository } from './infrastructure/repositories/drizzle-notification-repo.js';
import { createJwtAuthService } from './infrastructure/auth/jwt-auth.js';
import { createRedisCacheService } from './infrastructure/redis/redis-cache.js';
import { createRabbitPublisher } from './infrastructure/rabbitmq/publisher.js';
import { createSocketGateway } from './infrastructure/socket/gateway.js';
import { createAuthController } from './presentation/controllers/auth-controller.js';
import { createAuthRoutes } from './presentation/routes/auth.js';
import { createRoomController } from './presentation/controllers/room-controller.js';
import { createRoomRoutes } from './presentation/routes/room.js';
import { createNotificationController } from './presentation/controllers/notification-controller.js';
import { createNotificationRoutes } from './presentation/routes/notification.js';
import { createAuthMiddleware } from './presentation/middlewares/auth-middleware.js';
import { createRateLimiter } from './presentation/middlewares/rate-limiter.js';
import { errorHandler } from './presentation/middlewares/error-handler.js';
import { getMessages } from './application/usecases/message/get-messages.js';
import { startChatWorker } from './infrastructure/workers/chat-worker.js';
import { startNotificationWorker } from './infrastructure/workers/notification-worker.js';
import { startDeadLetterWorker } from './infrastructure/workers/dead-letter-worker.js';

const app = express();
const httpServer = createServer(app);
app.use(express.json());

// ─── Health check ──────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Infrastructure ────────────────────────────────────────────
const userRepo = createDrizzleUserRepository(db);
const roomRepo = createDrizzleRoomRepository(db);
const messageRepo = createDrizzleMessageRepository(db);
const notificationRepo = createDrizzleNotificationRepository(db);
const authService = createJwtAuthService(env.JWT_SECRET);
const cache = createRedisCacheService();
const publisher = createRabbitPublisher();
const socketGateway = createSocketGateway(httpServer, authService, cache, publisher);

// ─── Middleware ─────────────────────────────────────────────────
const authMiddleware = createAuthMiddleware(authService);
const rateLimiter = createRateLimiter(cache);

// ─── Routes ────────────────────────────────────────────────────

// Auth (public — rate limited)
app.use('/auth', rateLimiter, createAuthRoutes(createAuthController(userRepo, authService)));

// Rooms (protected — rate limited)
app.use('/rooms', authMiddleware, rateLimiter, createRoomRoutes(createRoomController(roomRepo)));

// Room messages (protected)
app.get('/rooms/:id/messages', authMiddleware, async (req, res, next) => {
  try {
    const messages = await getMessages(messageRepo, req.params.id as string);
    res.json(messages);
  } catch (err) { next(err); }
});

// Notifications (protected)
app.use('/notifications', authMiddleware, createNotificationRoutes(createNotificationController(notificationRepo)));

// ─── Workers (RabbitMQ consumers) ──────────────────────────────
startChatWorker(messageRepo, cache);
startNotificationWorker(notificationRepo, socketGateway);
startDeadLetterWorker();

// ─── Error handler (must be last) ──────────────────────────────
app.use(errorHandler);

// ─── Start server ──────────────────────────────────────────────
httpServer.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
