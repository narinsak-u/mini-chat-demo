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
import { getRabbitChannel } from './infrastructure/rabbitmq/connection.js';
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

// Health
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Dependencies
const userRepo = new DrizzleUserRepository(db);
const roomRepo = new DrizzleRoomRepository(db);
const messageRepo = new DrizzleMessageRepository(db);
const authService = new JwtAuthService(env.JWT_SECRET);

// Socket.io + infrastructure
const cache = new RedisCacheService();
const publisher = new RabbitPublisher();
const socketGateway = new SocketGateway(httpServer, authService, cache, publisher);

// Middleware
const authMiddleware = createAuthMiddleware(authService);
const rateLimiter = createRateLimiter(cache);

// Auth routes
const authController = new AuthController(userRepo, authService);
app.use('/auth', rateLimiter, createAuthRoutes(authController));

// Protected routes
const roomController = new RoomController(roomRepo);
app.use('/rooms', authMiddleware, rateLimiter, createRoomRoutes(roomController));

// Messages route
app.get('/rooms/:id/messages', authMiddleware, async (req, res, next) => {
  try {
    const useCase = new GetMessagesUseCase(messageRepo);
    const messages = await useCase.execute(req.params.id as string);
    res.json(messages);
  } catch (err) { next(err); }
});

// Notifications
const notificationRepo = new DrizzleNotificationRepository(db);
const notificationController = new NotificationController(notificationRepo);
app.use('/notifications', authMiddleware, createNotificationRoutes(notificationController));

// Start workers
startChatWorker(messageRepo, cache, publisher);
startNotificationWorker(notificationRepo, socketGateway);
startDeadLetterWorker();

// Error handler (must be last)
app.use(errorHandler);

httpServer.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
